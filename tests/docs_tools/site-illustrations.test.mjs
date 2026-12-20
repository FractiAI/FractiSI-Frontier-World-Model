import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { editorialPlate } from '../../src/docs_tools/site-illustrations.mjs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const manifest = JSON.parse(read('content/manifest.json'));

test('each generated publication has one local editorial illustration outside the evidence', () => {
  for (const [folder, entries] of [['library/papers', manifest.papers], ['blog', manifest.blog]]) {
    for (const { slug } of entries) {
      const page = read(`${folder}/${slug}/index.html`);
      const plate = editorialPlate(slug);
      assert.equal(page.split(plate).length, 2, slug);
      assert.ok(page.indexOf(plate) > page.indexOf('</h1>'), slug);
      assert.match(plate, /alt="[^"]+"/);
      const [, path] = plate.match(/src="\/([^"]+)"/);
      assert.ok(existsSync(new URL(path, root)), path);
      if (slug === 'cigar-lounge-program') assert.match(path, /^media\/grand-story\//);
      else assert.match(path, /^media\/retro-[a-z]+\.webp$/);
    }
  }
});

test('FractiSI topics select distinct space-age motifs with a shared-world fallback', () => {
  assert.match(editorialPlate('principal-rhyme-theorem'), /retro-geometry/);
  assert.match(editorialPlate('tiny-footprint-multi-agent'), /retro-memory/);
  assert.match(editorialPlate('new-subject'), /retro-world/);
  for (const path of ['', 'agents/', 'product/', 'research/', 'library/', 'blog/', 'test-drive/']) {
    assert.match(read(`${path}index.html`), /<img [^>]*src="\/media\/retro-/, path);
  }
});
