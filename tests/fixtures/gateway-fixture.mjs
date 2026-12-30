import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gitOrThrow } from '../../src/gateway/repo-map.mjs';
import { SAMPLE_FILES, SAMPLE_IDENTITY } from '../../src/gateway/sample.mjs';
import { openWorkspace } from '../../src/gateway/workspace.mjs';

export function tempDir(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'gw-test-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

export function makeRepo(dir, files = SAMPLE_FILES) {
  fs.mkdirSync(dir, { recursive: true });
  gitOrThrow(dir, ['init', '-q', '-b', 'main']);
  for (const [f, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), text);
  }
  commitAll(dir);
  return dir;
}

export function commitAll(dir, message = 'init') {
  gitOrThrow(dir, ['add', '-A']);
  gitOrThrow(dir, [...SAMPLE_IDENTITY, 'commit', '-q', '--allow-empty', '-m', message]);
}

export function workspace(t, opts = {}) {
  const dir = tempDir(t);
  const open = (more = {}) => openWorkspace({ home: path.join(dir, 'home'), env: {}, ...opts, ...more });
  return { dir, ws: open(), open };
}
