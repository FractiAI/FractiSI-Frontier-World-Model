import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const page = (path) => read(`${path}index.html`);

test('the CEO invitation and evidence guide are available without running scripts', () => {
  for (const path of ['', 'company/', 'research/', 'agents/', 'recruit/', 'library/', 'product/']) {
    const html = page(path);
    const header = html.match(/<header class="nav">[\s\S]*?<\/header>/)[0];
    assert.match(header, /href="\/recruit\/"[^>]*>Founding CEO</);
    assert.match(header, /href="\/agents\/"/);
    assert.match(header, /href="\/blog\/">News</);
    assert.match(header, /href="\/#inside-ai">Inside AI demo/);
    assert.ok(header.indexOf('/#inside-ai') < header.indexOf('/test-drive/'));
    for (const href of ['/test-drive/', '/research/']) assert.ok(header.includes(`href="${href}"`));
    assert.equal(html.match(/rel="canonical"/g).length, 1);
    assert.ok(html.includes(`rel="canonical" href="https://fractisi.vercel.app/${path}"`));
  }
  const hero = page('').match(/<section class="stage">[\s\S]*?<\/section>/)[0];
  assert.match(hero, /class="btn-primary" href="#inside-ai"/);
  assert.match(hero, /href="\/recruit\/">Founding CEO · Player Three/);
  assert.match(hero, /id="inside-ai"/);
  assert.match(page('recruit/'), /<main[\s\S]*href="\/#inside-ai"/);
  assert.match(read('README.md').split('## Check the evidence')[0], /Founding CEO.*https:\/\/fractisi.vercel.app\/recruit\//);
});

test('both stories link directly to the open third seat, not a replacement for Daniel', () => {
  for (const story of ['grand-story/', 'grand-story/player-two/']) {
    assert.match(page(story), /href="\/recruit\/">Player Three · Founding CEO/);
  }
  assert.match(page('agents/'), /Daniel Ari Friedman \(Player Two\)/);
  const brief = page('recruit/');
  assert.match(brief, /id="introduce"/);
  assert.match(brief, /Pre-revenue/);
  for (const slug of ['tiny-footprint-multi-agent', 'frontier-world-model-fractisi']) {
    assert.ok(brief.includes(`href="/library/papers/${slug}/"`));
  }
  const links = [...brief.matchAll(/href="(mailto:[^"]+)"/g)].map(([, url]) => new URL(url));
  const subjects = links.map((url) => url.searchParams.get('subject'));
  assert.ok(subjects.includes('FractiSI Founding CEO'));
  assert.ok(subjects.includes('FractiSI Founding CEO candidate introduction'));
});

test('public storage claims stay bound to the saved batch, not live memory', () => {
  const { sessions, cacheBytes, rhymeBytes } = JSON.parse(read('experiments/world-model-expedition/results/summary_v2.json')).P_e9.rhymeBatch;
  for (const path of ['', 'agents/', 'research/']) {
    const html = page(path);
    assert.ok(html.includes(`${sessions} sessions`) || html.includes(`${sessions}-session`));
    assert.ok(html.includes(`${((1 - rhymeBytes / cacheBytes) * 100).toFixed(1)}%`));
    assert.match(html, /serialized bytes/i);
  }
  assert.match(page('agents/'), /id="reuse"/);
  assert.match(page('research/'), /id="open-evaluation"/);
});
