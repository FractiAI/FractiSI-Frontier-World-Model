import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, workspace } from '../fixtures/gateway-fixture.mjs';
import { git } from '../../src/gateway/repo-map.mjs';
import { gatewayHome, limitsFor, safePath, verifyReceipt } from '../../src/gateway/workspace.mjs';


test('guided flow persists, applies on a branch and seals a receipt', (t) => {
  const { ws, open } = workspace(t);
  assert.throws(() => ws.repo(), /No repository connected/);
  const repo = ws.sample();
  const head = repo.map.head;
  ws.decidePattern(repo.patterns[0].id, 'accepted');
  const p = ws.guided();
  assert.equal(ws.guided().id, p.id);
  assert.match(ws.contextText(p.taskId), /src\/clients\/billing.mjs/);
  assert.throws(() => ws.approve(p.id, {}), /name of the person/);
  assert.throws(() => ws.approve(p.id, { by: 'A', hash: 'other' }), /changed after/);
  const r = ws.approve(p.id, { by: 'A', hash: p.hash });
  assert.equal(r.status, 'verified');
  assert.ok(verifyReceipt(r) && !verifyReceipt({ ...r, status: 'x' }));
  assert.equal(git(repo.root, ['rev-parse', 'HEAD']).out, head);
  assert.equal(git(repo.root, ['rev-parse', r.execution.branch]).out, r.execution.commit);
  assert.throws(() => ws.approve(p.id, { by: 'A' }), /already verified/);
  const again = open();
  assert.equal(again.refresh().patterns[0].status, 'accepted');
  assert.equal(again.receipt(r.id).id, r.id);
  assert.equal(again.compare().rows.length, 6);
  assert.ok(again.exportAll().repos.sample);
});

test('connecting is read-only and the free limit applies', (t) => {
  const { ws, dir, open } = workspace(t);
  const a = makeRepo(path.join(dir, 'a')); const b = makeRepo(path.join(dir, 'b'), { 'x.js': '1' });
  const before = fs.readdirSync(a);
  ws.connect(a);
  assert.deepEqual(fs.readdirSync(a), before);
  assert.throws(() => ws.connect(b), /Free edition/);
  assert.throws(() => ws.guided(), /only available/);
  assert.throws(() => ws.compare(), /--tasks/);
  ws.sample();
  assert.equal(ws.list().length, 2);
  ws.disconnect();
  assert.equal(ws.repo().root, a);
  const paid = open({ env: { FRACTISI_EDITION: 'developer_pro' } });
  assert.equal(paid.connect(b).name, 'b');
  assert.equal(limitsFor({}).repos, 1);
  assert.equal(gatewayHome({ FRACTISI_GATEWAY_HOME: dir }), dir);
});

test('unsafe, stale, tampered and failing changes are stopped', (t) => {
  let result = { status: 'failed', isolation: 'fake' };
  const { ws, dir } = workspace(t, { testRunner: (tree, o) => { assert.equal(o.trustedSample, null); return result; } });
  const root = makeRepo(path.join(dir, 'a'));
  for (const bad of ['../x', '/etc/passwd', '.git/config', 'a/.env', 'src', '']) assert.throws(() => safePath(root, bad), Error, bad);
  fs.symlinkSync(dir, path.join(root, 'link'));
  assert.throws(() => safePath(root, 'link/x.js'), /Symbolic/);
  fs.unlinkSync(path.join(root, 'link'));
  ws.connect(root);
  const task = ws.createTask('billing');
  const make = () => ws.propose(task.id, { summary: 's', files: { 'src/new.js': 'export const a = 1;\n' } });
  assert.throws(() => ws.propose(task.id, { summary: '', files: {} }), /summary/);

  const failed = ws.approve(make().id, { by: 'A' });
  assert.equal(failed.status, 'failed');
  assert.equal(git(root, ['branch', '--list', 'fractisi/*']).out, '');

  result = { status: 'not_run', isolation: 'none' };
  assert.equal(ws.approve(make().id, { by: 'A' }).status, 'applied, tests not run');
  assert.equal(ws.reject(make().id, 'A').status, 'rejected');

  const tampered = make();
  tampered.files['src/new.js'] = 'evil';
  assert.throws(() => ws.approve(tampered.id, { by: 'A' }), /changed after/);

  const stale = make();
  commitAll(root, 'outside work');
  assert.ok(ws.isStale());
  assert.throws(() => ws.approve(stale.id, { by: 'A' }), /new commits/);
  assert.ok(ws.repo().events.some((ev) => ev.origin === 'native' && ev.detail.includes('outside work')));
});
