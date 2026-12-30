import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, workspace } from '../fixtures/gateway-fixture.mjs';
import http from 'node:http';
import { createDashboard } from '../../src/gateway/server.mjs';

test('dashboard serves the flow and guards writes', async (t) => {
  const { ws } = workspace(t);
  const server = createDashboard(ws, { token: 'tok', user: 'me' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { server.closeAllConnections?.(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (a, f = {}, headers = {}) => fetch(base + a, { method: 'POST', redirect: 'manual', headers, body: new URLSearchParams({ token: 'tok', ...f }) });
  const get = async (u) => (await fetch(base + u)).text();

  assert.equal((await post('/sample', { token: 'bad' })).status, 403);
  assert.equal((await post('/sample', {}, { origin: 'http://evil.test' })).status, 403);
  const status = await new Promise((r) => http.get(base, { headers: { host: 'evil.test' } }, (res) => { res.resume(); r(res.statusCode); }));
  assert.equal(status, 403);
  assert.equal((await post('/nope')).status, 404);

  assert.match((await post('/connect', { path: '/does/not/exist' })).headers.get('location'), /error=/);
  assert.equal((await post('/sample')).status, 303);
  assert.match(await get('/'), /acme-shop/);
  await post('/guided');
  const p = ws.repo().proposals[0];
  assert.match(await get(`/context?id=${p.taskId}`), /billing/);
  const done = await post('/approve', { id: p.id, hash: p.hash, by: 'me' });
  const id = new URL(done.headers.get('location'), base).searchParams.get('id');
  assert.equal(JSON.parse(await get(`/receipt?id=${id}&format=json`)).status, 'verified');
  assert.match(await get('/report.md'), /Pattern report/);
  assert.ok(JSON.parse(await get('/export')).repos.sample);
  assert.equal((await fetch(base + '/missing')).status, 404);
});
