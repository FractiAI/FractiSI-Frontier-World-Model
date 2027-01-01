import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, tempDir, workspace } from '../fixtures/gateway-fixture.mjs';
import { buildRepoMap } from '../../src/gateway/repo-map.mjs';
import { SAMPLE_CHECKS, SAMPLE_FILES, SAMPLE_TASK, createSampleRepo } from '../../src/gateway/sample.mjs';

test('the sample repository holds every file its tasks refer to', (t) => {
  const { map } = buildRepoMap(createSampleRepo(path.join(tempDir(t), 's')));
  assert.equal(map.commits.length, 2);
  const known = new Set(map.files.map((f) => f.path));
  for (const f of [...SAMPLE_CHECKS.flatMap((c) => c.relevant.flat()), ...Object.keys(SAMPLE_TASK.files)]) assert.ok(known.has(f) && SAMPLE_FILES[f], f);
});
