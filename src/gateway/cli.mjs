/** Command-line interface for FractiSI Gateway. */
import fs from 'node:fs';
import path from 'node:path';
import { describeDifference } from './patterns.mjs';
import { patternReport, receiptHtml } from './render.mjs';
import { startDashboard } from './server.mjs';
import { openWorkspace } from './workspace.mjs';

export const HELP = `FractiSI Gateway (preview)

  sample                         Open the sample repository
  connect [path]                 Map a Git repository (read-only)
  repos | use <id> | refresh | disconnect
  map                            Show files, imports and tests
  patterns [--out report.md]     List candidate patterns or save the report
  accept <id> | dismiss <id>     Keep or drop a pattern
  task "<objective>" [--out f]   Gather context for a task
  context <task> [--out f]       Print that context for your coding agent
  guided                         Create the prepared sample proposal
  propose <task> --summary "..." --file <repo path> --from <local file> [--author name]
  review <proposal>              Show a proposal before deciding
  approve <proposal> --by <name> [--test "<cmd>"] [--allow-host-tests]
  reject <proposal> [--by name]
  receipts | receipt <id> [--out file.html|file.json]
  compare [--tasks tasks.json]   Compare file retrieval with keyword search
  export --out backup.json       Save everything the Gateway stored
  dashboard [--port 4317]        Open the local dashboard

Add --json to most commands for machine-readable output.`;

const SWITCHES = new Set(['json', 'allow-host-tests', 'help']);

export function parseArgs(argv) {
  const args = []; const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith('--')) { args.push(a); continue; }
    const key = a.slice(2);
    if (SWITCHES.has(key)) flags[key] = true;
    else if (i + 1 < argv.length) { flags[key] = argv[i + 1]; i += 1; } else throw new Error(`--${key} needs a value.`);
  }
  return { args, flags };
}

const need = (v, what) => { if (!v) throw new Error(`Missing ${what}. Run "help" for usage.`); return v; };

export async function runCli(argv, { out = console.log, err = console.error, workspace, cwd = process.cwd() } = {}) {
  try {
    const { args: [cmd = 'help', ...rest], flags } = parseArgs(argv);
    if (cmd === 'help' || flags.help) { out(HELP); return 0; }
    const ws = workspace || openWorkspace();
    const at = (p) => path.resolve(cwd, p);
    const emit = (data, text) => out(flags.json ? JSON.stringify(data, null, 2) : text());
    const write = (text) => { fs.writeFileSync(at(flags.out), text); out(`Saved ${at(flags.out)}`); };
    const summary = (r) => `${r.name}${r.id === 'sample' ? '' : ` (${r.id})`} at ${r.map.head.slice(0, 8)}: ${r.map.files.length} source files, ${r.patterns.length} candidate patterns.`;
    const ctx = (t) => [`${t.id}: ${t.objective}`, ...(t.context.files.length ? t.context.files.map((f) => `  ${f.path}  (${f.reason})`) : ['  No matching files.']), ...t.context.patterns.map((p) => `  pattern ${p}`)].join('\n');
    const prop = (p) => [`${p.id} [${p.status}] ${p.summary}`, `  from ${p.author} for ${p.taskId}`, ...p.changes.map((c) => `  ${c.path} +${c.added} -${c.removed}`)].join('\n');
    const rcpt = (r) => [`${r.id} [${r.status}] ${r.proposal.summary}`, `  ${r.decision.verdict} by ${r.decision.by}`,
      r.execution?.kept ? `  branch ${r.execution.branch} (${r.execution.commit.slice(0, 8)})` : null,
      r.tests ? `  tests: ${r.tests.status} (${r.tests.isolation})${r.tests.reason ? `. ${r.tests.reason}` : ''}` : null,
      r.tests?.status === 'failed' ? r.tests.output : null, r.error].filter(Boolean).join('\n');

    const commands = {
      sample: () => { const r = ws.sample(); emit(r, () => `${summary(r)}\nNext: patterns, guided, or dashboard`); },
      connect: () => { const r = ws.connect(at(rest[0] || '.')); emit(r, () => summary(r)); },
      repos: () => { const l = ws.list(); emit(l, () => l.map((r) => `${r.active ? '*' : ' '} ${r.id}  ${r.name}  ${r.root}`).join('\n') || 'No repositories connected.'); },
      use: () => { const r = ws.use(need(rest[0], 'repository id')); emit(r, () => summary(r)); },
      refresh: () => { const r = ws.refresh(); emit(r, () => summary(r)); },
      disconnect: () => out(`Disconnected ${ws.disconnect()}.`),
      map: () => { const r = ws.repo(); emit(r.map, () => [summary(r), ...r.map.files.map((f) => `  ${f.path}${f.imports.length ? ` -> ${f.imports.join(', ')}` : ''}`)].join('\n')); },
      patterns: () => {
        const r = ws.repo();
        if (flags.out) return write(patternReport(r));
        return emit(r.patterns, () => r.patterns.map((p) => [`${p.id} [${p.status}] ${p.title}`, `  ${p.summary}`, ...p.differences.map((d) => `  - ${describeDifference(d)}`)].join('\n')).join('\n') || 'No repeated patterns found.');
      },
      accept: () => { const p = ws.decidePattern(need(rest[0], 'pattern id'), 'accepted'); emit(p, () => `Accepted: ${p.title}`); },
      dismiss: () => { const p = ws.decidePattern(need(rest[0], 'pattern id'), 'rejected'); emit(p, () => `Dismissed: ${p.title}`); },
      task: () => { const t = ws.createTask(rest.join(' ')); if (flags.out) write(ws.contextText(t.id)); emit(t, () => ctx(t)); },
      context: () => { const text = ws.contextText(need(rest[0], 'task id')); if (flags.out) write(text); else out(text); },
      guided: () => { const p = ws.guided(); emit(p, () => `${prop(p)}\nNext: review ${p.id}`); },
      propose: () => {
        const file = need(flags.file, '--file'); const from = need(flags.from, '--from');
        const p = ws.propose(need(rest[0], 'task id'), { summary: need(flags.summary, '--summary'), author: flags.author || 'user', files: { [file]: fs.readFileSync(at(from), 'utf8') } });
        emit(p, () => prop(p));
      },
      review: () => { const p = ws.proposal(need(rest[0], 'proposal id')); emit(p, () => [prop(p), ...Object.entries(p.files).map(([f, c]) => `\n--- ${f} ---\n${c}`)].join('\n')); },
      approve: () => {
        const r = ws.approve(need(rest[0], 'proposal id'), { by: need(flags.by, '--by <name>'), test: flags.test, allowHost: Boolean(flags['allow-host-tests']) });
        emit(r, () => rcpt(r));
        return r.status === 'failed' ? 1 : 0;
      },
      reject: () => { const r = ws.reject(need(rest[0], 'proposal id'), flags.by); emit(r, () => rcpt(r)); },
      receipts: () => { const l = ws.receipts(); emit(l, () => l.map(rcpt).join('\n') || 'No receipts yet.'); },
      receipt: () => { const r = ws.receipt(need(rest[0], 'receipt id')); if (flags.out) write(flags.out.endsWith('.json') ? JSON.stringify(r, null, 2) : receiptHtml(r)); else emit(r, () => rcpt(r)); },
      compare: () => {
        const c = ws.compare(flags.tasks ? JSON.parse(fs.readFileSync(at(flags.tasks), 'utf8')) : undefined);
        emit(c, () => [`Expected files found (${c.source}, up to ${c.budget} files per task):`, `  Keyword search:         ${c.totals.keyword}/${c.relevant}`, `  Gateway, patterns off:  ${c.totals.gatewayWithoutPatterns}/${c.relevant}`, `  Gateway:                ${c.totals.gateway}/${c.relevant}`, c.scope].join('\n'));
      },
      export: () => { need(flags.out, '--out'); write(JSON.stringify(ws.exportAll(), null, 2)); },
      dashboard: async () => {
        const server = await startDashboard(ws, Number(flags.port || 4317));
        out(`Dashboard running at http://127.0.0.1:${server.address().port}/  (Ctrl+C to stop)`);
        await new Promise((resolve) => server.once('close', resolve));
      },
    };
    if (!Object.hasOwn(commands, cmd)) throw new Error(`Unknown command: ${cmd}. Run "help" for usage.`);
    return (await commands[cmd]()) ?? 0;
  } catch (e) {
    err(`Error: ${e.message}`);
    return 1;
  }
}
