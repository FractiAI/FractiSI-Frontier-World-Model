/**
 * Run a repository's tests against an approved change.
 * Tests run in a container with no network. Without one they are reported as not_run,
 * unless the person explicitly allows running on the host.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TIMEOUT_MS = 120_000;

export function detectTests(dir, override) {
  if (override) return { command: ['sh', '-c', override], image: fs.existsSync(path.join(dir, 'package.json')) ? 'node:22-bookworm-slim' : 'python:3.12-slim' };
  const pkg = path.join(dir, 'package.json');
  if (fs.existsSync(pkg)) {
    let script = '';
    try { script = JSON.parse(fs.readFileSync(pkg, 'utf8')).scripts?.test || ''; } catch { script = ''; }
    if (script && !script.includes('no test specified')) return { command: ['npm', 'test', '--silent'], image: 'node:22-bookworm-slim' };
  }
  if (['pytest.ini', 'pyproject.toml', 'setup.cfg', 'tox.ini'].some((f) => fs.existsSync(path.join(dir, f)))) {
    return { command: ['python', '-m', 'pytest', '-q'], image: 'python:3.12-slim' };
  }
  return null;
}

export function containerArgs(dir, tests, name) {
  const user = typeof process.getuid === 'function' ? ['--user', `${process.getuid()}:${process.getgid()}`] : [];
  return ['run', '--rm', '--name', name, '--network', 'none', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--pids-limit', '256', '--memory', '1g', '--read-only', '--tmpfs', '/tmp', '-e', 'HOME=/tmp', '-e', 'CI=1',
    ...user, '-v', `${dir}:/work`, '-w', '/work', tests.image, ...tests.command];
}

const tail = (run) => `${run.stdout || ''}${run.stderr || ''}`.trim().slice(-4000);

function outcome(run, isolation, command) {
  const base = { isolation, command: command.join(' '), output: tail(run) };
  if (run.error?.code === 'ETIMEDOUT') return { ...base, status: 'failed', reason: 'Tests timed out.' };
  if (run.error) return { ...base, status: 'not_run', reason: `Could not start tests: ${run.error.message}` };
  return { ...base, status: run.status === 0 ? 'passed' : 'failed', exitCode: run.status };
}

export function findContainerRuntime(exec = spawnSync) {
  return ['docker', 'podman'].find((bin) => exec(bin, ['info'], { encoding: 'utf8', timeout: 8000 }).status === 0) || null;
}

/**
 * @param {string} dir worktree holding the change
 * @param {{command?: string, allowHost?: boolean, trustedSample?: string[], exec?: Function}} opts
 *   trustedSample lists test files only when every byte in dir was written by this kit.
 */
export function runTests(dir, { command, allowHost = false, trustedSample = null, exec = spawnSync } = {}) {
  const opts = { cwd: dir, encoding: 'utf8', timeout: TIMEOUT_MS, maxBuffer: 16 * 1024 * 1024 };
  const env = { PATH: process.env.PATH, HOME: dir, CI: '1', ...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}) };
  if (trustedSample) {
    const cmd = [process.execPath, '--test', ...trustedSample];
    return outcome(exec(cmd[0], cmd.slice(1), { ...opts, env }), 'bundled sample code', ['node', '--test']);
  }
  const tests = detectTests(dir, command);
  if (!tests) return { status: 'not_run', isolation: 'none', reason: 'No test command found. Pass one with --test.' };
  const runtime = findContainerRuntime(exec);
  if (runtime) {
    const name = `fractisi-gateway-${process.pid}-${Date.now()}`;
    const run = exec(runtime, containerArgs(dir, tests, name), opts);
    if (run.error?.code === 'ETIMEDOUT') exec(runtime, ['rm', '-f', name], { encoding: 'utf8' });
    if (run.status === 125) return { status: 'not_run', isolation: runtime, reason: `${runtime} could not start the container.`, output: tail(run) };
    return outcome(run, runtime, tests.command);
  }
  if (allowHost) return outcome(exec(tests.command[0], tests.command.slice(1), { ...opts, env, shell: process.platform === 'win32' }), 'host (allowed by user)', tests.command);
  return { status: 'not_run', isolation: 'none', command: tests.command.join(' '), reason: 'Docker or Podman is needed to run tests in isolation. Use --allow-host-tests to run them on this machine.' };
}
