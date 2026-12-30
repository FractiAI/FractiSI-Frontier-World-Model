import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { repoPath } from '../../src/core/paths.mjs';
import { HELP } from '../../src/gateway/cli.mjs';

const read = (f) => fs.readFileSync(repoPath(f), 'utf8');

test('the Gateway page is linked and points to the MCP placeholder', () => {
  const page = read('product/gateway/index.html');
  assert.match(read('index.html'), /href="\/product\/gateway\/"/);
  assert.match(read('product/index.html'), /href="\/product\/gateway\/"/);
  assert.match(page, /href="\/product\/gateway\/mcp\/" data-mcp-link/);
  assert.match(read('product/gateway/mcp/index.html'), /coming soon/i);
});

test('every command on the Gateway pages exists', () => {
  const html = read('product/gateway/index.html') + read('product/gateway/mcp/index.html');
  const used = [...html.matchAll(/node scripts\/gateway\.mjs (\w+)/g)].map((m) => m[1]);
  assert.ok(used.length >= 3);
  for (const c of used) assert.match(HELP, new RegExp(`(^|[ |] )${c}\\b`, 'm'));
});
