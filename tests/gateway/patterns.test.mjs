import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, tempDir, workspace } from '../fixtures/gateway-fixture.mjs';
import { buildRepoMap } from '../../src/gateway/repo-map.mjs';
import { describeDifference, discoverPatterns, shapeSimilarity } from '../../src/gateway/patterns.mjs';

const scan = (dir) => { const { map, sources } = buildRepoMap(dir); return discoverPatterns(map, sources); };

test('finds shared practices, their gaps and shared structure', (t) => {
  const { patterns, lookalikes } = scan(makeRepo(tempDir(t)));
  const retry = patterns.find((p) => p.practice === 'retry');
  assert.equal(retry.members.length, 4);
  assert.deepEqual(retry.differences.map((d) => [d.trait, d.missing[0].name]), [['timeout', 'trackParcel']]);
  assert.match(describeDifference(retry.differences[0]), /3 have a timeout; missing in trackParcel/);
  assert.equal(patterns.find((p) => p.practice === 'caching').differences[0].missing[0].name, 'profileOf');
  assert.equal(patterns.find((p) => p.kind === 'shape').members.length, 3);
  assert.deepEqual(lookalikes.map((l) => l.name), ['normalize']);
});

test('reads Python and ignores a single occurrence', (t) => {
  const body = 'import requests\n\ndef get(u):\n    try:\n        return requests.get(u, timeout=3)\n    except Exception:\n        raise\n';
  const dir = makeRepo(tempDir(t), { 'a.py': body, 'c.py': 'def w(p):\n    p.write_text("x")\n' });
  assert.equal(scan(dir).patterns.length, 0);
  fs.writeFileSync(path.join(dir, 'b.py'), body);
  commitAll(dir);
  assert.equal(scan(dir).patterns[0].practice, 'http-call');
  assert.equal(shapeSimilarity([], []), 0);
});
