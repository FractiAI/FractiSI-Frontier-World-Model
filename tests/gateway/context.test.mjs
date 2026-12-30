import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, tempDir, workspace } from '../fixtures/gateway-fixture.mjs';
import { buildRepoMap } from '../../src/gateway/repo-map.mjs';
import { discoverPatterns } from '../../src/gateway/patterns.mjs';
import { baselineContext, compareRetrieval, selectContext } from '../../src/gateway/context.mjs';
import { SAMPLE_CHECKS, SAMPLE_TASK } from '../../src/gateway/sample.mjs';

test('context stays in budget, explains itself and respects decisions', (t) => {
  const { map, sources } = buildRepoMap(makeRepo(tempDir(t)));
  const { patterns } = discoverPatterns(map, sources);
  const retry = patterns.find((p) => p.practice === 'retry');
  const c = selectContext(map, patterns, SAMPLE_TASK.objective);
  assert.equal(c.files[0].path, 'src/clients/billing.mjs');
  assert.ok(c.files.length <= 5 && c.bytes < c.repoBytes);
  assert.ok(c.files.some((f) => f.path === 'test/billing.test.mjs'));
  assert.equal(c.patterns[0], retry.id);
  assert.deepEqual(selectContext(map, [{ ...retry, status: 'rejected' }], SAMPLE_TASK.objective).patterns, []);
  assert.deepEqual(selectContext(map, patterns, 'zzzz').files, []);
  assert.equal(baselineContext(map, 'checkout', 1).length, 1);
});

test('comparison counts hits per method and validates tasks', (t) => {
  const { map, sources } = buildRepoMap(makeRepo(tempDir(t)));
  const r = compareRetrieval(map, discoverPatterns(map, sources).patterns, SAMPLE_CHECKS);
  assert.equal(r.relevant, 13);
  assert.equal(r.totals.gateway, r.rows.reduce((n, x) => n + x.found.gateway, 0));
  assert.throws(() => compareRetrieval(map, [], []), /at least one/);
  assert.throws(() => compareRetrieval(map, [], [{ objective: 'x' }]), /relevant/);
  assert.throws(() => compareRetrieval(map, [], [{ objective: 'x', relevant: ['nope.js'] }]), /Not in the repo map/);
});
