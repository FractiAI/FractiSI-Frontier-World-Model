import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, tempDir, workspace } from '../fixtures/gateway-fixture.mjs';
import { buildRepoMap, extractFunctions, extractImports, isTestFile, readRepoFile, repoRoot, terms } from '../../src/gateway/repo-map.mjs';

test('maps imports, tests and history', (t) => {
  const { map } = buildRepoMap(makeRepo(tempDir(t)));
  const billing = map.files.find((f) => f.path === 'src/clients/billing.mjs');
  assert.deepEqual(billing.imports, ['src/lib/money.mjs', 'src/lib/transport.mjs']);
  assert.deepEqual(billing.testedBy, ['test/billing.test.mjs']);
  assert.equal(map.commits[0].subject, 'init');
  assert.equal(map.branch, 'main');
});

test('finds functions in JavaScript and Python', () => {
  const js = extractFunctions('// function no() {}\nexport function a(x) {\n  if (x) { return "}"; }\n}\nconst b = async (y) => { await y; };\nclass C {\n  run() { return 1; }\n}\n', 'js');
  assert.deepEqual(js.map((f) => f.name), ['a', 'b', 'run']);
  assert.equal(js[0].endLine, 4);
  const py = extractFunctions('def a(x):\n    return x\n\nclass K:\n    def b(self):\n        pass\n', 'python');
  assert.deepEqual(py.map((f) => [f.name, f.endLine]), [['a', 2], ['b', 6]]);
});

test('resolves Python imports', () => {
  const known = new Set(['pkg/a.py', 'pkg/b.py', 'pkg/c.py']);
  const r = extractImports('pkg/a.py', 'from .b import x\nfrom . import c\nimport os\n', 'python', known);
  assert.deepEqual(r, { imports: ['pkg/b.py', 'pkg/c.py'], packages: ['os'] });
});

test('refuses non-repositories and symlinks', (t) => {
  const dir = tempDir(t);
  assert.throws(() => repoRoot(path.join(dir, 'nope')), /No such folder/);
  fs.writeFileSync(path.join(dir, 'a.js'), 'x');
  fs.symlinkSync(path.join(dir, 'a.js'), path.join(dir, 'b.js'));
  assert.equal(readRepoFile(dir, 'b.js'), null);
  assert.ok(isTestFile('tests/test_a.py') && !isTestFile('src/latest.js'));
  assert.deepEqual(terms('loadInvoices'), ['load', 'invoice']);
});
