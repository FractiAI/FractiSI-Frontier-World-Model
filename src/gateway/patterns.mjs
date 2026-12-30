/**
 * Candidate patterns (rhymes) across files. Two detectors:
 *  - practice: functions that do the same job, such as retrying, and the safeguards each one has;
 *  - shape: functions built from the same sequence of steps under different names.
 * Every finding is a candidate for a person to accept or reject.
 */
import { sha256 } from '../core/canonical-json.mjs';
import { extractFunctions, languageOf } from './repo-map.mjs';

const LOOP = /\b(for|while)\b/;
const ERR = /\b(catch|except)\b|\.catch\s*\(/;

/** Safeguards and traits checked inside one function. */
export const TRAITS = Object.freeze({
  timeout: { label: 'a timeout', re: /timeout|AbortSignal|AbortController|deadline/i },
  backoff: { label: 'backoff between attempts', re: /backoff|\b(sleep|pause|delay|wait)\w*\s*\(|setTimeout|\*\*\s*\w*attempt|Math\.pow/i },
  'error handling': { label: 'error handling', re: ERR },
  'error propagation': { label: 'rethrowing the error', re: /\bthrow\b|\braise\b/ },
  expiry: { label: 'an expiry', re: /\bttl|expir|maxAge|max_age|stale/i },
  'size limit': { label: 'a size limit', re: /maxSize|max_size|maxsize|evict|\blru\b|\.size\s*>|limit/i },
  logging: { label: 'logging', re: /console\.(log|warn|error|info)|\blogger?\b|\blogging\b|\blog\s*\(/ },
  authorization: { label: 'an authorization check', re: /authori[sz]|permission|forbidden|\b403\b|requireAuth|isAdmin|is_admin|checkAccess/i },
  validation: { label: 'input validation', re: /validat|\.parse\s*\(|assert|isinstance|typeof\s+\w+\s*[!=]==?|is required|invalid/i },
  rollback: { label: 'rollback', re: /rollback|ROLLBACK/i },
  cleanup: { label: 'cleanup in a finally block', re: /\bfinally\b/ },
});

export const PRACTICES = Object.freeze([
  { id: 'retry', label: 'Retrying a failed call', keywords: ['retry', 'retries', 'attempt', 'backoff', 'resilien'],
    test: (c, b) => LOOP.test(c) && (ERR.test(c) || /\bthrow\b|\braise\b|\.ok\b/.test(c)) && /retr(y|ies)|attempt|maxTries|max_tries/i.test(`${b.split('\n')[0]}\n${c}`),
    traits: ['timeout', 'backoff', 'error handling', 'error propagation'] },
  { id: 'caching', label: 'Caching a result', keywords: ['cache', 'caching', 'memo'],
    test: (c) => /(cache|memo)\w*\s*(\.(get|has)\s*\(|\[)|in\s+\w*cache\w*/i.test(c) && /(cache|memo)\w*\s*(\.(set|put)\s*\(|\[[^\]]+\]\s*=)/i.test(c),
    traits: ['expiry', 'size limit', 'error handling'] },
  { id: 'http-call', label: 'Calling an HTTP service', keywords: ['http', 'request', 'fetch', 'api', 'client'],
    test: (c) => /\b(fetch|axios(\.\w+)?|requests\.(get|post|put|delete|request)|httpx\.\w+|urlopen)\s*\(/.test(c),
    traits: ['timeout', 'error handling', 'error propagation'] },
  { id: 'handler', label: 'Handling an incoming request', keywords: ['handler', 'route', 'endpoint'],
    test: (c) => /\b(req|request)\.(body|query|params|headers|json|args|form)\b/.test(c),
    traits: ['authorization', 'validation', 'error handling', 'logging'] },
  { id: 'transaction', label: 'Running a database transaction', keywords: ['transaction', 'database'],
    test: (c, b) => /\b(beginTransaction|BEGIN|transaction|begin_nested)\b/.test(b) && /\b(commit|transaction)\b/i.test(b) && /\b(db|conn|client|session|sql|pool|tx|cursor|knex|prisma)\w*\b/i.test(c),
    traits: ['rollback', 'cleanup', 'error handling'] },
  { id: 'pagination', label: 'Paging through results', keywords: ['paginat', 'page', 'paging', 'cursor'],
    test: (c) => LOOP.test(c) && /\b(nextPage|next_page|nextCursor|next_cursor|nextToken|pageToken|hasMore|has_more|offset\s*\+=|page\s*(\+\+|\+=))/.test(c),
    traits: ['size limit', 'error handling', 'timeout'] },
  { id: 'file-write', label: 'Writing a file', keywords: ['write', 'save', 'persist', 'file'],
    test: (c, b) => /\b(writeFileSync|writeFile|write_text|write_bytes)\s*\(/.test(c) || /\bopen\s*\([^)]*['"][wa]b?['"]/.test(b),
    traits: ['error handling', 'atomic replace'] },
  { id: 'subprocess', label: 'Running an external command', keywords: ['command', 'process', 'shell', 'subprocess'],
    test: (c) => /\b(spawnSync|execSync|execFileSync|execFile|spawn|subprocess\.(run|Popen|check_output|call|check_call))\s*\(/.test(c),
    traits: ['timeout', 'error handling', 'error propagation'] },
]);
const EXTRA = { 'atomic replace': { label: 'an atomic replace', re: /rename|os\.replace|\.replace\s*\(\s*\w+\s*\)/ } };
const trait = (id) => TRAITS[id] || EXTRA[id];

const STEP = /\b(for|while|if|else|elif|try|catch|except|finally|throw|raise|await|return|switch|yield|break|continue|new|with)\b|\.(map|filter|reduce|forEach|sort|push|append|get|set|has|join|split|then|slice|keys|entries|values)\s*\(|\b(Math\.\w+|JSON\.\w+|Object\.\w+|len|range|sorted|sum|enumerate|zip)\s*\(/g;

export function shapeOf(code) {
  const norm = { elif: 'if', except: 'catch', raise: 'throw', append: 'push' };
  return [...code.matchAll(STEP)].map((m) => { const s = m[1] || m[2] || m[3]; return norm[s] || s; });
}

function grams(shape) {
  const out = new Map();
  for (let i = 0; i + 1 < shape.length; i += 1) { const g = `${shape[i]}>${shape[i + 1]}`; out.set(g, (out.get(g) || 0) + 1); }
  return out;
}

/** Weighted overlap of step pairs, 0..1. */
export function shapeSimilarity(a, b) {
  const ga = grams(a); const gb = grams(b);
  let shared = 0; let total = 0;
  for (const k of new Set([...ga.keys(), ...gb.keys()])) {
    const x = ga.get(k) || 0; const y = gb.get(k) || 0;
    shared += Math.min(x, y); total += Math.max(x, y);
  }
  return total ? shared / total : 0;
}

const ref = (f) => ({ path: f.path, name: f.name, line: f.line, endLine: f.endLine });
const where = (f) => `${f.name} (${f.path}:${f.line})`;
const idFor = (kind, key) => `p-${sha256(`${kind}:${key}`).slice(0, 8)}`;
const fileCount = (list) => new Set(list.map((f) => f.path)).size;

function differences(members, traitIds) {
  const out = [];
  for (const id of traitIds) {
    const has = members.filter((f) => trait(id).re.test(f.body));
    const lacks = members.filter((f) => !has.includes(f));
    if (has.length >= 2 && lacks.length && has.length > lacks.length) {
      out.push({ trait: id, label: trait(id).label, presentIn: has.length, missing: lacks.map(ref) });
    }
  }
  return out;
}

function collect(map, sources) {
  const fns = [];
  for (const file of map.files) {
    if (file.test) continue;
    const list = extractFunctions(sources.get(file.path), languageOf(file.path));
    // Keep the innermost functions so one behavior is counted once.
    for (const f of list) {
      if (list.some((g) => g !== f && g.line > f.line && g.endLine <= f.endLine && g.endLine - g.line > 3)) continue;
      fns.push({ ...f, path: file.path, shape: shapeOf(f.code) });
    }
  }
  return fns;
}

function practicePatterns(fns) {
  const out = [];
  for (const p of PRACTICES) {
    const members = fns.filter((f) => p.test(f.code, `${f.name}\n${f.body}`));
    if (fileCount(members) < 2) continue;
    const diffs = differences(members, p.traits);
    const shared = p.traits.filter((id) => members.every((f) => trait(id).re.test(f.body))).map((id) => trait(id).label);
    const exemplar = [...members].sort((a, b) => p.traits.filter((t) => trait(t).re.test(b.body)).length - p.traits.filter((t) => trait(t).re.test(a.body)).length || a.name.localeCompare(b.name) || a.path.localeCompare(b.path))[0];
    out.push({
      id: idFor('practice', p.id), kind: 'practice', practice: p.id, title: p.label, keywords: p.keywords,
      summary: `${members.length} functions in ${fileCount(members)} files do this${shared.length ? `, all with ${shared.join(', ')}` : ''}.`,
      shared, exemplar: ref(exemplar), members: members.map(ref), differences: diffs,
      confidence: members.length >= 3 ? 'medium' : 'low',
    });
  }
  return out;
}

const GENERIC = new Set('for while switch catch function return await map filter reduce forEach push pop slice split join trim replace includes keys values entries get set has add len str int list dict range print String Number Boolean Array Error max min abs floor round log'.split(' '));

function shapePatterns(fns, taken) {
  const pool = fns.filter((f) => f.shape.length >= 8 && f.shape.length <= 80 && new Set(f.shape).size >= 4 && !taken.has(where(f))).slice(0, 600);
  const used = new Set(); const out = [];
  for (let i = 0; i < pool.length; i += 1) {
    if (used.has(i)) continue;
    const group = [pool[i]]; let low = 1;
    for (let j = i + 1; j < pool.length; j += 1) {
      if (used.has(j) || group.some((g) => g.path === pool[j].path)) continue;
      const s = shapeSimilarity(pool[i].shape, pool[j].shape);
      if (s >= 0.8) { group.push(pool[j]); used.add(j); low = Math.min(low, s); }
    }
    if (group.length < 2) continue;
    const names = [...new Set(group.map((g) => g.name))];
    const calls = (g) => new Set([...g.code.matchAll(/\b([A-Za-z_]\w{2,})\s*\(/g)].map((m) => m[1]).filter((c) => !GENERIC.has(c)));
    const sets = group.map(calls);
    const common = [...sets[0]].filter((c) => sets.every((s) => s.has(c)));
    // A shared outline alone is weak evidence, so require one shared call or trait too.
    const traits = Object.keys(TRAITS).filter((t) => group.every((g) => TRAITS[t].re.test(g.body)));
    if (!common.length && !traits.length) continue;
    const unique = group.map((g, k) => ({ ...ref(g), only: [...sets[k]].filter((c) => sets.every((s, n) => n === k || !s.has(c))).slice(0, 4) })).filter((u) => u.only.length);
    out.push({
      id: idFor('shape', group.map((g) => `${g.path}#${g.name}`).sort().join(',')), kind: 'shape', practice: null,
      title: `Same structure: ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' and others' : ''}`, keywords: [],
      summary: `${group.length} functions in different files follow the same sequence of steps (${low === 1 ? 'identical steps' : `at least ${Math.round(low * 100)}% overlap`}).`,
      shared: [...common.slice(0, 5).map((c) => `calls ${c}()`), ...traits.map((t) => TRAITS[t].label)],
      exemplar: ref(group[0]), members: group.map(ref), differences: differences(group, Object.keys(TRAITS)), unique,
      confidence: group.length >= 3 && low >= 0.85 ? 'medium' : 'low',
    });
  }
  return out.sort((a, b) => b.members.length - a.members.length || a.id.localeCompare(b.id)).slice(0, 15);
}

/** Same-named functions that are built differently. Reported so a lookalike is visibly refused. */
function lookalikes(fns) {
  const byName = new Map();
  for (const f of fns) if (f.shape.length >= 3 && !/^(main|init|__init__|run|setup|handler|default|render)$/.test(f.name)) byName.set(f.name, [...(byName.get(f.name) || []), f]);
  const out = [];
  for (const [name, list] of byName) {
    if (list.length < 2 || list.length > 6) continue;
    const other = list.find((f) => f.path !== list[0].path && shapeSimilarity(list[0].shape, f.shape) < 0.2);
    if (other) out.push({ name, members: [ref(list[0]), ref(other)], reason: 'Same name, different structure.' });
  }
  return out.slice(0, 10);
}

export function discoverPatterns(map, sources) {
  const fns = collect(map, sources);
  const practice = practicePatterns(fns).sort((a, b) => b.differences.length - a.differences.length || b.members.length - a.members.length);
  const taken = new Set(practice.flatMap((p) => p.members.map(where)));
  return { patterns: [...practice, ...shapePatterns(fns, taken)], lookalikes: lookalikes(fns), functionsScanned: fns.length };
}

export function describeDifference(d) {
  const list = d.missing.slice(0, 4).map(where).join(', ');
  return `${d.presentIn} have ${d.label}; missing in ${list}${d.missing.length > 4 ? ` and ${d.missing.length - 4} more` : ''}.`;
}
