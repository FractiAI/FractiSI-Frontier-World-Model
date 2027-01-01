import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, tempDir, workspace } from '../fixtures/gateway-fixture.mjs';
import { containerArgs, detectTests, runTests } from '../../src/gateway/runner.mjs';

function project(t) {
  const dir = tempDir(t);
  fs.writeFileSync(path.join(dir, 'package.json'), '{"scripts":{"test":"node --test"}}');
  return dir;
}

test('tests do not run without isolation unless allowed', (t) => {
  const dir = project(t); const calls = [];
  const exec = (bin) => { calls.push(bin); return bin === 'npm' ? { status: 0, stdout: 'ok' } : { status: 1 }; };
  assert.equal(runTests(dir, { exec }).status, 'not_run');
  assert.ok(!calls.includes('npm'));
  const host = runTests(dir, { exec, allowHost: true });
  assert.equal(host.status, 'passed');
  assert.match(host.isolation, /host/);
  assert.equal(runTests(tempDir(t), { exec }).status, 'not_run');
});

test('container runs are isolated and failures are reported', (t) => {
  const dir = project(t);
  const args = containerArgs(dir, detectTests(dir), 'n').join(' ');
  assert.match(args, /--network none/);
  assert.match(args, /--cap-drop ALL/);
  const fake = (status) => (bin, a) => ({ status: a[0] === 'info' ? 0 : status, stdout: '' });
  assert.equal(runTests(dir, { exec: fake(0) }).isolation, 'docker');
  assert.equal(runTests(dir, { exec: fake(1) }).status, 'failed');
  assert.equal(runTests(dir, { exec: fake(125) }).status, 'not_run');
  assert.deepEqual(detectTests(dir, 'make test').command, ['sh', '-c', 'make test']);
});
