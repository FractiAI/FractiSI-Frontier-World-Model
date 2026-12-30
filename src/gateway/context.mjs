/**
 * Choose the slice of a repository an agent should see for one task.
 * The baseline ranks files by keyword match. The Gateway keeps the strongest keyword
 * matches and spends the rest of the same file budget on linked files and pattern examples.
 */
import { terms } from './repo-map.mjs';

export const DEFAULT_BUDGET = 5;

export function keywordScores(map, objective) {
  const query = [...new Set(terms(objective))];
  const docs = map.files.map((f) => ({ f, head: new Set(terms(`${f.path} ${f.functions.map((x) => x.name).join(' ')}`)) }));
  const df = Object.fromEntries(query.map((q) => [q, docs.filter((d) => d.head.has(q) || d.f.terms[q]).length]));
  return docs.map(({ f, head }) => {
    let score = 0;
    for (const q of query) {
      const idf = Math.log(1 + docs.length / (1 + df[q]));
      const tf = f.terms[q] || 0;
      score += idf * ((head.has(q) ? 2 : 0) + (tf ? (tf * 2.2) / (tf + 1.2) : 0));
    }
    return { path: f.path, score };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
}

export function baselineContext(map, objective, budget = DEFAULT_BUDGET) {
  return keywordScores(map, objective).slice(0, budget).map((s) => ({ path: s.path, reason: 'keyword match' }));
}

function patternScore(p, objective, seeds) {
  const text = objective.toLowerCase();
  const named = p.keywords.some((k) => text.includes(k)) ? 3 : 0;
  const touches = p.members.some((m) => seeds.includes(m.path)) ? 1 : 0;
  if (!named && !touches) return 0;
  return named + touches + (p.status === 'accepted' ? 1 : 0) + (p.kind === 'practice' && named ? 1 : 0);
}

export function selectContext(map, patterns, objective, { budget = DEFAULT_BUDGET, usePatterns = true } = {}) {
  const ranked = keywordScores(map, objective);
  const byPath = new Map(map.files.map((f) => [f.path, f]));
  const picked = new Map();
  const take = (file, reason) => { if (file && byPath.has(file) && !picked.has(file) && picked.size < budget) picked.set(file, reason); };

  const code = ranked.filter((r) => !byPath.get(r.path).test);
  const seeds = (code.length ? code : ranked).slice(0, Math.max(1, Math.ceil(budget * 0.4))).map((r) => r.path);
  // A weak second seed gives way to linked files.
  const strong = seeds.filter((s, i) => i === 0 || code.find((r) => r.path === s)?.score >= code[0].score * 0.6);
  strong.forEach((s) => take(s, 'keyword match'));

  const matched = usePatterns
    ? patterns.filter((p) => p.status !== 'rejected').map((p) => ({ p, s: patternScore(p, objective, strong) }))
      .filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.p.id.localeCompare(b.p.id)).slice(0, 2).map((x) => x.p)
    : [];

  // Expand from the seed the task names most directly.
  const query = new Set(terms(objective));
  const named = (f) => terms(f.replace(/\.[^./]+$/, '')).filter((t) => query.has(t)).length;
  const first = byPath.get([...strong].sort((a, b) => named(b) - named(a))[0]);
  if (first) take(first.testedBy.find((t) => terms(first.path.split('/').pop()).some((w) => terms(t).includes(w))) || (first.testedBy.length === 1 ? first.testedBy[0] : null), `tests ${first.path}`);
  // Prefer an example the target file already depends on.
  const example = (p) => {
    const options = [p.exemplar, ...p.members].filter((m) => !picked.has(m.path));
    return options.find((m) => first?.imports.includes(m.path)) || options[0];
  };
  if (matched[0]) take(example(matched[0])?.path, `example of pattern: ${matched[0].title}`);
  if (first) {
    const dependents = map.files.filter((f) => !f.test && f.imports.includes(first.path)).map((f) => f.path);
    const score = (f) => ranked.find((r) => r.path === f)?.score || 0;
    const links = [...first.imports.map((f) => [f, `imported by ${first.path}`]), ...dependents.map((f) => [f, `imports ${first.path}`])]
      .sort((a, b) => score(b[0]) - score(a[0]) || a[0].localeCompare(b[0]));
    for (const [f, why] of links.slice(0, 2)) take(f, why);
  }
  for (const r of ranked) take(r.path, 'keyword match');

  const files = [...picked].map(([file, reason]) => ({ path: file, reason, bytes: byPath.get(file).bytes, sha256: byPath.get(file).sha256 }));
  return {
    objective, files, patterns: matched.map((p) => p.id), mapVersion: map.version, head: map.head,
    bytes: files.reduce((n, f) => n + f.bytes, 0),
    repoBytes: map.files.reduce((n, f) => n + f.bytes, 0),
  };
}

/** Compare which relevant files each ranking returns under the same file budget. */
export function compareRetrieval(map, patterns, checks, budget = DEFAULT_BUDGET) {
  if (!Array.isArray(checks) || !checks.length) throw new Error('The comparison needs at least one task.');
  const known = new Set(map.files.map((f) => f.path));
  const arms = {
    keyword: (o) => baselineContext(map, o, budget),
    gatewayWithoutPatterns: (o) => selectContext(map, patterns, o, { budget, usePatterns: false }).files,
    gateway: (o) => selectContext(map, patterns, o, { budget }).files,
  };
  const totals = Object.fromEntries(Object.keys(arms).map((k) => [k, 0]));
  let relevant = 0;
  const rows = checks.map((c) => {
    if (!c || typeof c.objective !== 'string' || !Array.isArray(c.relevant) || !c.relevant.length) throw new Error('Each task needs an "objective" and a "relevant" list of files.');
    const missing = c.relevant.flat().filter((f) => !known.has(f));
    if (missing.length) throw new Error(`Not in the repo map: ${missing.join(', ')}`);
    relevant += c.relevant.length;
    const found = {};
    for (const [arm, run] of Object.entries(arms)) {
      const got = new Set(run(c.objective).map((f) => f.path));
      found[arm] = c.relevant.filter((f) => [f].flat().some((x) => got.has(x))).length;
      totals[arm] += found[arm];
    }
    return { objective: c.objective, relevant: c.relevant.length, found };
  });
  return {
    tier: 'deterministic', budget, relevant, totals, rows,
    scope: 'Counts how many expected files each ranking returns within the same file budget. No coding agent or model was run, so this does not measure coding results.',
  };
}
