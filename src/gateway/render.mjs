/** Markdown and HTML views of the workspace. Every interpolated value in HTML is escaped. */
import { escapeHtml as e } from '../core/html.mjs';
import { describeDifference } from './patterns.mjs';

const ARMS = { keyword: 'Keyword search', gatewayWithoutPatterns: 'Gateway, patterns off', gateway: 'Gateway' };
const loc = (m) => `${m.path}:${m.line}`;
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

export function patternReport(repo) {
  const out = [`# Pattern report: ${repo.name}`, '', `Commit ${repo.map.head.slice(0, 10)} · ${repo.map.files.length} files · ${repo.functionsScanned} functions scanned`, '',
    'These are candidates found by heuristic scans. Review each one before relying on it.', ''];
  if (!repo.patterns.length) out.push('No repeated patterns found.', '');
  for (const p of repo.patterns) {
    out.push(`## ${p.title}`, '', `\`${p.id}\` · ${p.status} · ${p.confidence} confidence`, '', p.summary);
    if (p.shared.length) out.push(`Shared: ${p.shared.join(', ')}.`);
    out.push(`Suggested example: \`${p.exemplar.name}\` in \`${loc(p.exemplar)}\``, '');
    for (const d of p.differences) out.push(`- Difference: ${describeDifference(d)}`);
    for (const u of p.unique || []) out.push(`- Only \`${u.name}\` calls ${u.only.join(', ')}`);
    for (const m of p.members) out.push(`- \`${m.name}\` in \`${loc(m)}\``);
    out.push('');
  }
  if (repo.lookalikes.length) {
    out.push('## Lookalikes left out', '');
    for (const l of repo.lookalikes) out.push(`- \`${l.name}\` in ${l.members.map((m) => `\`${loc(m)}\``).join(' and ')}: ${l.reason}`);
  }
  return `${out.join('\n')}\n`;
}

const CSS = `
:root{--ink:#0b0c0b;--muted:#62666b;--line:#e4e4de;--soft:#f2f2ec;--accent:#0e4a38;--warn:#8a5a00;--bad:#a12a2a}
*{box-sizing:border-box}body{margin:0;background:#fafaf7;color:var(--ink);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
header{display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between;padding:.8rem 1.5rem;border-bottom:1px solid var(--line);background:#fff}
header b{font-size:1.1rem}nav{display:flex;flex-wrap:wrap;gap:.3rem}nav a{padding:.35rem .8rem;border-radius:99px;text-decoration:none;color:var(--muted)}
nav a[aria-current]{background:var(--accent);color:#fff}
main{max-width:62rem;margin:0 auto;padding:1.5rem}h1{font-size:1.7rem;margin:.2rem 0}h2{font-size:1.15rem;margin:1.8rem 0 .6rem}h3{margin:0 0 .3rem;font-size:1.02rem}
a{color:var(--accent)}code,pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85em}pre{background:#0a0d0c;color:#dfe7e2;padding:1rem;border-radius:8px;overflow:auto;max-height:28rem}
.muted{color:var(--muted)}.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:1rem 1.2rem;margin:.8rem 0}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:1rem;margin:1.2rem 0}.stats div{border-top:1px solid var(--ink);padding-top:.5rem}.stats b{display:block;font-size:1.6rem}
.tag{display:inline-block;font-size:.75rem;padding:.05rem .55rem;border-radius:99px;background:var(--soft);color:var(--muted);margin-left:.3rem}
.ok{background:#e1f0e9;color:var(--accent)}.warn{background:#fbf0d9;color:var(--warn)}.bad{background:#f8e3e3;color:var(--bad)}
.note{padding:.7rem 1rem;border-radius:8px;margin:1rem 0}.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;background:#fff;font-size:.9rem}th,td{text-align:left;padding:.45rem .6rem;border-bottom:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}th{background:var(--soft);font-weight:600}
form.inline{display:inline}form.row,.row{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.6rem 0}
input,textarea{font:inherit;padding:.45rem .6rem;border:1px solid #cfd0c8;border-radius:8px;background:#fff;max-width:100%}input[type=text]{flex:1;min-width:12rem}textarea{width:100%;font-family:ui-monospace,monospace;font-size:.85rem}
button{font:inherit;font-weight:600;padding:.42rem 1rem;border-radius:99px;border:1px solid #cfd0c8;background:#fff;cursor:pointer;color:var(--ink)}button.go{background:var(--accent);border-color:var(--accent);color:#fff}
summary{cursor:pointer;color:var(--accent)}ul{padding-left:1.2rem;margin:.4rem 0}dt{font-weight:600;margin-top:.8rem}dd{margin:0}`;

const tone = (s) => (['accepted', 'verified', 'passed'].includes(s) ? 'ok' : ['rejected', 'failed', 'stale'].includes(s) ? 'bad' : 'warn');
const tag = (s) => `<span class="tag ${tone(s)}">${e(s)}</span>`;
const page = (title, body, head = '') => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title><style>${CSS}</style></head><body>${head}<main>${body}</main></body></html>`;
const table = (heads, rows) => `<div class="scroll"><table><thead><tr>${heads.map((h) => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const code = (s) => `<code>${e(s)}</code>`;
const changeList = (changes) => `<ul>${changes.map((c) => `<li>${code(c.path)} ${c.created ? '(new file) ' : ''}+${e(c.added)} −${e(c.removed)} lines</li>`).join('')}</ul>`;

function receiptBody(r) {
  const t = r.tests;
  return `<h1>Receipt ${e(r.id)} ${tag(r.status)}</h1><p class="muted">${e(r.repo)} · ${e(r.at)}</p><dl>
<dt>Task</dt><dd>${e(r.task.objective)}</dd>
<dt>What was looked at</dt><dd><ul>${r.lookedAt.map((f) => `<li>${code(f.path)} <span class="muted">${e(f.reason)}</span></li>`).join('') || '<li>No matching files</li>'}</ul></dd>
<dt>Proposal</dt><dd>${e(r.proposal.summary)} <span class="muted">by ${e(r.proposal.author)}</span>${changeList(r.proposal.changes)}</dd>
<dt>Decision</dt><dd>${e(r.decision.verdict)} by ${e(r.decision.by)} at ${e(r.decision.at)}</dd>
<dt>Execution</dt><dd>${e(r.origin)}${r.execution?.commit ? `<br>Commit ${code(r.execution.commit.slice(0, 10))} on ${code(r.execution.branch)}${r.execution.kept ? '. Your checked-out branch was not changed.' : '. The branch was removed.'}` : ''}${r.error ? `<br>${e(r.error)}` : ''}</dd>
<dt>Tests</dt><dd>${t ? `${tag(t.status)} ${e(t.isolation)}${t.reason ? `<br>${e(t.reason)}` : ''}${t.output ? `<pre>${e(t.output)}</pre>` : ''}` : 'None'}</dd>
<dt>Fingerprint</dt><dd>${code(r.sha256)}</dd></dl>`;
}

export const receiptHtml = (r) => page(`Receipt ${r.id}`, receiptBody(r));

export const VIEWS = Object.freeze({ map: 'Map', patterns: 'Patterns', tasks: 'Tasks', receipts: 'Receipts', compare: 'Compare' });

export function dashboardHtml(ws, { view = 'map', id = '', token, notice = '', error = '', user = '' }) {
  const form = (action, fields, inner, cls = 'inline') => `<form class="${cls}" method="post" action="/${action}"><input type="hidden" name="token" value="${e(token)}">${Object.entries(fields).map(([k, v]) => `<input type="hidden" name="${k}" value="${e(v)}">`).join('')}${inner}</form>`;
  const btn = (label, go) => `<button${go ? ' class="go"' : ''}>${e(label)}</button>`;
  const flash = `${notice ? `<p class="note ok" role="status">${e(notice)}</p>` : ''}${error ? `<p class="note bad" role="alert">${e(error)}</p>` : ''}`;
  const nav = ws.hasRepo() ? `<nav>${Object.entries(VIEWS).map(([k, v]) => `<a href="/?view=${k}"${k === view ? ' aria-current="page"' : ''}>${v}</a>`).join('')}</nav>` : '';
  const head = `<header><b>FractiSI Gateway</b>${nav}<span class="muted">${e(ws.limits.label)} edition</span></header>`;
  const connect = form('connect', {}, `<input type="text" name="path" aria-label="Repository path" placeholder="/path/to/your/repo" required>${btn('Connect repository')}`, 'row');

  if (!ws.hasRepo()) {
    return page('FractiSI Gateway', `${flash}<h1>Start with a repository</h1><p>Try the sample shop backend, or connect one of your own Git repositories. Connecting only reads it.</p>${form('sample', {}, btn('Open the sample repository', true))}<h2>Your repository</h2>${connect}`, head);
  }
  const repo = ws.repo();
  const stale = ws.isStale() ? `<div class="note warn">This repository has changed since the map was built. ${form('refresh', {}, btn('Refresh map'))}</div>` : '';
  let body = '';

  if (view === 'map') {
    const files = repo.map.files;
    const shown = [...files].sort((a, b) => b.changes - a.changes || b.imports.length - a.imports.length).slice(0, 200);
    body = `<h1>${e(repo.name)}</h1><p class="muted">${code(repo.root)} · ${e(repo.map.branch)} @ ${code(repo.map.head.slice(0, 8))}</p>
<div class="stats">${[[files.length, 'source files'], [repo.map.modules.length, 'folders'], [repo.functionsScanned, 'functions scanned'], [files.filter((f) => f.test).length, 'test files'], [repo.patterns.length, 'patterns']].map(([n, l]) => `<div><b>${e(n)}</b><span class="muted">${l}</span></div>`).join('')}</div>
<div class="row">${form('refresh', {}, btn('Refresh map'))}${repo.sample ? form('guided', {}, btn('Start the guided task', true)) : ''}<a href="/export">Export all data</a></div>
<h2>Files</h2>${files.length ? table(['File', 'Functions', 'Imports', 'Tested by', 'Recent changes'], shown.map((f) => [code(f.path) + (f.test ? ' <span class="tag">test</span>' : ''), e(f.functions.length), f.imports.map(code).join('<br>') || '–', f.test ? '–' : f.testedBy.map(code).join('<br>') || '<span class="muted">none found</span>', e(f.changes)])) : '<p>No JavaScript, TypeScript or Python files were found in this repository.</p>'}
${files.length > shown.length ? `<p class="muted">Showing 200 of ${files.length} files. The export holds all of them.</p>` : ''}
<h2>Recent commits</h2><ul>${repo.map.commits.slice(0, 8).map((c) => `<li>${code(c.sha.slice(0, 8))} ${e(c.subject)} <span class="muted">${e(c.date)}</span></li>`).join('')}</ul>
<h2>Repositories</h2><ul>${ws.list().map((r) => `<li>${e(r.name)} ${r.active ? '<span class="tag ok">open</span>' : form('use', { id: r.id }, btn('Open'))}</li>`).join('')}</ul>
${repo.sample ? connect : form('sample', {}, btn('Open the sample repository'))}
<details><summary>Disconnect this repository</summary><p>This deletes the Gateway's saved map, decisions and receipts for ${e(repo.name)}.${repo.sample ? '' : ' Your repository is untouched.'}</p>${form('disconnect', {}, btn('Disconnect and delete saved data'))}</details>`;
  } else if (view === 'patterns') {
    body = `<h1>Patterns</h1><p class="muted">Candidates found by scanning code structure. Accept the ones worth reusing. <a href="/report.md">Download report</a></p>
${repo.patterns.map((p) => `<section class="card"><h3>${e(p.title)} ${tag(p.status)}</h3><p>${e(p.summary)} <span class="muted">${e(p.confidence)} confidence</span></p>
${p.kind === 'shape' && p.shared.length ? `<p class="muted">Shared: ${e(p.shared.join(', '))}</p>` : ''}
${p.differences.length ? `<ul>${p.differences.map((d) => `<li><b>Difference:</b> ${e(describeDifference(d))}</li>`).join('')}</ul>` : ''}
<details><summary>${p.members.length} examples</summary><ul>${p.members.slice(0, 50).map((m) => `<li>${code(m.name)} ${e(loc(m))}</li>`).join('')}</ul></details>
<div class="row">${p.status === 'candidate' ? form('pattern', { id: p.id, status: 'accepted' }, btn('Accept', true)) + form('pattern', { id: p.id, status: 'rejected' }, btn('Reject')) : form('pattern', { id: p.id, status: 'candidate' }, btn('Undo'))}</div></section>`).join('') || '<p>No repeated patterns found in this repository.</p>'}
${repo.lookalikes.length ? `<h2>Lookalikes left out</h2><ul>${repo.lookalikes.map((l) => `<li>${code(l.name)} in ${l.members.map((m) => e(loc(m))).join(' and ')}: ${e(l.reason)}</li>`).join('')}</ul>` : ''}`;
  } else if (view === 'tasks') {
    const open = repo.proposals.filter((p) => p.status === 'proposed');
    body = `<h1>Tasks</h1>${form('task', {}, `<input type="text" name="objective" aria-label="Task" maxlength="500" placeholder="Describe a change, for example: add retry handling to billing" required>${btn('Gather context', true)}`, 'row')}
${repo.sample && !open.length ? form('guided', {}, btn('Start the guided task')) : ''}
${open.length ? '<h2>Waiting for your approval</h2>' : ''}${open.map((p) => `<section class="card"><h3>${e(p.summary)} ${tag(p.status)}</h3><p class="muted">${e(p.id)} from ${e(p.author)} for “${e(ws.task(p.taskId).objective)}”</p>${changeList(p.changes)}
${Object.entries(p.files).map(([f, c]) => `<details><summary>Review new content of ${e(f)}</summary><pre>${e(c)}</pre></details>`).join('')}
${form('approve', { id: p.id, hash: p.hash }, `<input type="text" name="by" aria-label="Your name" value="${e(user)}" placeholder="Your name" required>${btn('Approve and apply', true)}`, 'row')}${form('reject', { id: p.id }, btn('Reject proposal'))}
<p class="muted">The change goes on a new branch. Your checked-out branch stays as it is.</p></section>`).join('')}
${repo.tasks.length ? '<h2>Context for each task</h2>' : '<p class="muted">No tasks yet.</p>'}
${[...repo.tasks].reverse().slice(0, 10).map((t) => `<section class="card"><h3>${e(t.objective)}</h3><p class="muted">${e(t.id)} · ${t.context.files.length} files · ${kb(t.context.bytes)} of ${kb(t.context.repoBytes)} source</p>
${t.context.files.length ? `<ul>${t.context.files.map((f) => `<li>${code(f.path)} <span class="muted">${e(f.reason)}</span></li>`).join('')}</ul>` : '<p>Nothing in the map matched. Try naming a file or function.</p>'}
${t.context.patterns.map((pid) => repo.patterns.find((p) => p.id === pid)).filter(Boolean).map((p) => `<p>Pattern: ${e(p.title)} ${tag(p.status)}</p>`).join('')}
<p><a href="/context?id=${e(t.id)}">Download context for your coding agent</a></p>
<details><summary>Propose a change</summary>${form('propose', { id: t.id }, `<p><input type="text" name="summary" aria-label="Summary" placeholder="Summary of the change" required></p><p><input type="text" name="path" aria-label="File path" value="${e(t.context.files[0]?.path || '')}" placeholder="path/in/repo.js" required></p><textarea name="content" rows="8" aria-label="New file content" placeholder="Full new content of the file" required></textarea><p>${btn('Submit for approval')}</p>`, '')}</details></section>`).join('')}`;
  } else if (view === 'receipts') {
    const list = ws.receipts();
    const one = id && list.find((r) => r.id === id);
    body = one ? `<p><a href="/?view=receipts">All receipts</a> · <a href="/receipt?id=${e(one.id)}&amp;format=html">Download HTML</a> · <a href="/receipt?id=${e(one.id)}&amp;format=json">Download JSON</a></p>${receiptBody(one)}`
      : `<h1>Receipts</h1>${list.length ? table(['Receipt', 'Change', 'Result', 'Decided by'], list.map((r) => [`<a href="/?view=receipts&amp;id=${e(r.id)}">${e(r.id)}</a>`, e(r.proposal.summary), tag(r.status), e(r.decision.by)])) : '<p class="muted">Receipts appear here after you approve or reject a proposal.</p>'}
${Number.isFinite(ws.limits.receipts) ? `<p class="muted">The ${e(ws.limits.label)} edition shows the latest ${ws.limits.receipts}. The full export includes all of them.</p>` : ''}
<h2>Activity</h2><ul>${[...repo.events].reverse().slice(0, 15).map((ev) => `<li><b>${e(ev.type === 'observed' ? 'changed outside the Gateway' : ev.type)}</b> ${e(ev.detail || '')} <span class="muted">${e(ev.at)}</span></li>`).join('')}</ul>`;
  } else {
    const c = repo.comparison;
    body = `<h1>Side-by-side check</h1><p>See how many of the files you would expect each method finds for a task, using the same number of files.</p>
${repo.sample ? form('compare', {}, btn(c ? 'Run again' : 'Run the check', true)) : `<p>List a few tasks and the files each one needs, then run ${code('node scripts/gateway.mjs compare --tasks tasks.json')}.</p>`}
${c ? `<h2>Results from ${e(c.source)}</h2>${table(['Task', ...Object.values(ARMS)], [...c.rows.map((r) => [e(r.objective), ...Object.keys(ARMS).map((k) => `${r.found[k]} of ${r.relevant}`)]), ['<b>Total</b>', ...Object.keys(ARMS).map((k) => `<b>${c.totals[k]} of ${c.relevant}</b>`)]])}<p class="muted">Up to ${e(c.budget)} files per task. ${e(c.scope)}</p>` : ''}`;
  }
  return page(`${VIEWS[view] || 'Gateway'} · FractiSI Gateway`, flash + stale + body, head);
}
