import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { commitAll, makeRepo, workspace } from '../fixtures/gateway-fixture.mjs';
import { VIEWS, dashboardHtml, patternReport, receiptHtml } from '../../src/gateway/render.mjs';

test('views render and escape repository content', (t) => {
  const { ws } = workspace(t);
  const view = (o) => dashboardHtml(ws, { token: 'tok', ...o });
  assert.match(view({}), /Start with a repository/);
  ws.sample();
  assert.match(view({ view: 'receipts' }), /Receipts appear here/);
  const task = ws.createTask('<script>alert(1)</script> billing');
  const p = ws.propose(task.id, { summary: '<img src=x>', files: { 'a.js': '</pre><script>' } });
  ws.compare();
  for (const v of Object.keys(VIEWS)) assert.doesNotMatch(view({ view: v }), /<script|<img/);
  const r = ws.reject(p.id, '<b>');
  assert.doesNotMatch(receiptHtml(r), /<img|<b>/);
  assert.match(view({ view: 'receipts', id: r.id }), /Download JSON/);
  assert.match(patternReport(ws.repo()), /Lookalikes left out/);
});
