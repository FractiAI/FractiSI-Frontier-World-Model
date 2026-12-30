/**
 * Read-only map of a Git repository: source files, functions, imports, tests and history.
 * Parsing is heuristic and line based. It covers JavaScript, TypeScript and Python.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { sha256 } from '../core/canonical-json.mjs';
import { checkGit } from '../platform/prereqs.mjs';

const LANGUAGES = { '.js': 'js', '.mjs': 'js', '.cjs': 'js', '.jsx': 'js', '.ts': 'js', '.tsx': 'js', '.mts': 'js', '.py': 'python' };
const SKIP = /(^|\/)(node_modules|vendor|dist|build|coverage|__pycache__|\.venv|\.git|\.fractisi)\/|\.min\.js$|\.d\.ts$/;
const MAX_FILE_BYTES = 200_000;
const MAX_FILES = 1500;
const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'with', 'else', 'do', 'try', 'constructor', 'super', 'await', 'new', 'typeof']);

export function git(cwd, args, opts = {}) {
  const run = spawnSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false', '-c', 'commit.gpgsign=false', ...args], {
    cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts,
  });
  return { ok: run.status === 0, out: (run.stdout || '').trim(), raw: run.stdout || '', err: (run.stderr || String(run.error || '')).trim() };
}

export function gitOrThrow(cwd, args) {
  const run = git(cwd, args);
  if (!run.ok) throw new Error(`git ${args[0]} failed: ${run.err}`);
  return run.out;
}

export function repoRoot(dir) {
  const abs = path.resolve(dir);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) throw new Error(`No such folder: ${abs}`);
  const probe = checkGit(abs);
  if (!probe.ok) throw new Error('Git is not installed.');
  if (!probe.inRepo) throw new Error(`${abs} is not a Git repository.`);
  return fs.realpathSync(probe.root);
}

export function headCommit(root) {
  const run = git(root, ['rev-parse', '--verify', 'HEAD']);
  if (!run.ok) throw new Error('This repository has no commits yet. Make one commit, then connect.');
  return run.out;
}

export function languageOf(file) {
  return LANGUAGES[path.posix.extname(file)] || null;
}

export function isTestFile(file) {
  return /(^|\/)(tests?|__tests__|spec)\//.test(file) || /[._-](test|spec)\.[a-z]+$/.test(file) || /(^|\/)test_[^/]+\.py$/.test(file);
}

/** Read a tracked regular file inside root, or null. Symlinks are never followed. */
export function readRepoFile(root, file) {
  const abs = path.join(root, file);
  let stat;
  try { stat = fs.lstatSync(abs); } catch { return null; }
  if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return null;
  const real = fs.realpathSync(abs);
  if (!real.startsWith(root + path.sep)) return null;
  return fs.readFileSync(abs, 'utf8');
}

/** Blank out comments and string contents while keeping offsets and newlines. */
export function stripCode(text, language) {
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  if (language === 'python') {
    return text.replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*)/g, blank);
  }
  return text.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)/g, (s) => (s[0] === '/' ? blank(s) : s[0] + blank(s.slice(1, -1)) + s[0]));
}

function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) if (text[i] === '\n') starts.push(i + 1);
  return (offset) => {
    let lo = 0; let hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= offset) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
}

function closeOf(code, open, a, b) {
  let depth = 0;
  for (let i = open; i < code.length; i += 1) {
    if (code[i] === a) depth += 1;
    else if (code[i] === b) { depth -= 1; if (depth === 0) return i; }
  }
  return -1;
}

function jsFunctions(text) {
  const code = stripCode(text, 'js');
  const lineAt = lineIndex(text);
  const found = [];
  const seen = new Set();
  const add = (name, start, paren) => {
    if (KEYWORDS.has(name) || seen.has(paren)) return;
    const end = closeOf(code, paren, '(', ')');
    if (end < 0) return;
    const rest = /^[ \t]*(?::[^{;\n=]*)?\s*(?:=>\s*)?\{/.exec(code.slice(end + 1, end + 200));
    if (!rest) return;
    const open = end + rest[0].length;
    const close = closeOf(code, open, '{', '}');
    if (close < 0) return;
    seen.add(paren);
    found.push({ name, line: lineAt(start), endLine: lineAt(close), body: text.slice(open, close + 1), code: code.slice(open, close + 1) });
  };
  for (const m of code.matchAll(/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*(?:<[^>(]*>)?\s*\(/g)) add(m[1], m.index, m.index + m[0].length - 1);
  for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*(?:async\s*)?\(/g)) add(m[1], m.index, m.index + m[0].length - 1);
  for (const m of code.matchAll(/^[ \t]+(?:(?:public|private|protected|static|async|override)\s+)*([A-Za-z_$][\w$]*)\s*\(/gm)) add(m[1], m.index + m[0].indexOf(m[1]), m.index + m[0].length - 1);
  return found.sort((a, b) => a.line - b.line);
}

function pyFunctions(text) {
  const lines = text.split('\n');
  const code = stripCode(text, 'python').split('\n');
  const found = [];
  code.forEach((line, i) => {
    const m = /^(\s*)(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/.exec(line);
    if (!m) return;
    let end = i;
    for (let j = i + 1; j < code.length; j += 1) {
      if (!lines[j].trim()) continue;
      if (lines[j].search(/\S/) <= m[1].length && !/^\s*\)/.test(lines[j])) break;
      end = j;
    }
    found.push({ name: m[2], line: i + 1, endLine: end + 1, body: lines.slice(i, end + 1).join('\n'), code: code.slice(i, end + 1).join('\n') });
  });
  return found;
}

export function extractFunctions(text, language) {
  return language === 'python' ? pyFunctions(text) : jsFunctions(text);
}

function resolveImport(candidates, known) {
  return candidates.map((c) => path.posix.normalize(c)).find((c) => known.has(c)) || null;
}

export function extractImports(file, text, language, known) {
  const dir = path.posix.dirname(file);
  const internal = new Set(); const external = new Set();
  if (language === 'js') {
    for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"\n]+)['"]/g)) {
      const spec = m[1];
      if (spec.startsWith('.')) {
        const base = path.posix.join(dir, spec);
        const hit = resolveImport([base, base.replace(/\.js$/, '.ts'), ...['.js', '.mjs', '.ts', '.tsx', '.jsx', '/index.js', '/index.mjs', '/index.ts'].map((s) => base + s)], known);
        if (hit && hit !== file) internal.add(hit);
      } else if (/^[@\w][\w@./:-]*$/.test(spec)) external.add(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
    }
  } else {
    const lookup = (mod, base) => {
      const p = path.posix.join(base, mod.replace(/\./g, '/'));
      return resolveImport([`${p}.py`, `${p}/__init__.py`, `src/${p}.py`, `src/${p}/__init__.py`], known);
    };
    for (const m of text.matchAll(/^\s*from\s+(\.*)([\w.]*)\s+import\s+\(?([\w ,]+)/gm)) {
      const base = m[1] ? path.posix.join(dir, '../'.repeat(m[1].length - 1)) : '.';
      let hit = m[2] ? lookup(m[2], base) : null;
      if (!hit) for (const name of m[3].split(',')) { hit = lookup([m[2], name.trim().split(' ')[0]].filter(Boolean).join('.'), base); if (hit) internal.add(hit); }
      else internal.add(hit);
      if (!hit && !m[1] && m[2]) external.add(m[2].split('.')[0]);
    }
    for (const m of text.matchAll(/^\s*import\s+([\w.]+)/gm)) {
      const hit = lookup(m[1], '.');
      if (hit) internal.add(hit); else external.add(m[1].split('.')[0]);
    }
  }
  return { imports: [...internal].sort(), packages: [...external].sort() };
}

/** Lowercase word stems from identifiers and prose. */
export function terms(text) {
  const stop = new Set(['the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'add', 'use', 'make', 'const', 'let', 'var', 'return', 'function', 'async', 'await', 'export', 'import', 'def', 'self', 'true', 'false', 'null', 'new', 'src', 'mjs', 'index', 'lib', 'our', 'are', 'how', 'should', 'when', 'all']);
  return text.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !stop.has(w) && !/^\d+$/.test(w))
    .map((w) => (w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|s)$/, '') : w));
}

function history(root) {
  const run = git(root, ['log', '-n', '200', '--no-merges', '--format=@@%H|%cs|%s', '--name-only']);
  const commits = []; const churn = {};
  for (const line of run.raw.split('\n')) {
    if (line.startsWith('@@')) {
      const [sha, date, ...subject] = line.slice(2).split('|');
      commits.push({ sha, date, subject: subject.join('|'), files: [] });
    } else if (line && commits.length) {
      commits[commits.length - 1].files.push(line);
      churn[line] = (churn[line] || 0) + 1;
    }
  }
  return { commits, churn };
}

/** Build the map. Returns { map, sources } where sources holds file text for analysis only. */
export function buildRepoMap(root) {
  const head = headCommit(root);
  const tracked = git(root, ['ls-files', '-z']).raw.split('\0').filter(Boolean);
  const candidates = tracked.filter((f) => languageOf(f) && !SKIP.test(f)).sort();
  const sources = new Map();
  for (const file of candidates.slice(0, MAX_FILES)) {
    const text = readRepoFile(root, file);
    if (text !== null) sources.set(file, text);
  }
  const known = new Set(sources.keys());
  const { commits, churn } = history(root);
  const files = [...sources].map(([file, text]) => {
    const language = languageOf(file);
    const counts = {};
    for (const t of terms(text)) counts[t] = (counts[t] || 0) + 1;
    return {
      path: file,
      module: path.posix.dirname(file),
      language,
      test: isTestFile(file),
      bytes: Buffer.byteLength(text),
      lines: text.split('\n').length,
      sha256: sha256(text),
      changes: churn[file] || 0,
      ...extractImports(file, text, language, known),
      functions: extractFunctions(text, language).map(({ name, line, endLine }) => ({ name, line, endLine })),
      testedBy: [],
      terms: Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 200)),
    };
  });
  const byPath = new Map(files.map((f) => [f.path, f]));
  const stem = (f) => path.posix.basename(f).replace(/^test_/, '').replace(/[._-](test|spec)(?=\.)/, '').replace(/\.\w+$/, '');
  for (const t of files.filter((f) => f.test)) {
    const targets = new Set(t.imports);
    for (const f of files) if (!f.test && stem(f.path) === stem(t.path)) targets.add(f.path);
    for (const target of targets) if (!byPath.get(target).test) byPath.get(target).testedBy.push(t.path);
  }
  const modules = {};
  for (const f of files) (modules[f.module] ||= []).push(f.path);
  return {
    sources,
    map: {
      head,
      branch: git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).out,
      dirty: git(root, ['status', '--porcelain', '--untracked-files=no']).out !== '',
      version: sha256(files.map((f) => `${f.path}:${f.sha256}`).join('\n')).slice(0, 12),
      trackedFiles: tracked.length,
      skippedFiles: candidates.length - files.length,
      modules: Object.entries(modules).map(([name, list]) => ({ name, files: list })),
      files,
      commits: commits.slice(0, 20).map((c) => ({ ...c, files: c.files.slice(0, 20) })),
    },
  };
}
