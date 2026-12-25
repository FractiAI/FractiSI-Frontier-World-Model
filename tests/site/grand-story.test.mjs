import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const story = read('grand-story/index.html');
const launch = read('grand-story/critical-velocity/index.html');
const divide = read('grand-story/great-divide/index.html');

test('both chapters are discoverable and readers can move between them without scripts', () => {
  for (const [slug, chapter, other] of [
    ['critical-velocity', launch, divide],
    ['great-divide', divide, launch],
  ]) {
    const route = `/grand-story/${slug}/`;
    const url = `https://fractisi.vercel.app${route}`;
    for (const page of [story, other]) assert.ok(page.includes(`href="${route}"`));
    assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`));
    assert.ok(chapter.includes(`rel="canonical" href="${url}"`));
    assert.match(chapter, /href="\/grand-story\/#chapters"/);
    assert.match(chapter, /<header class="gs-nav">/);
    assert.match(chapter, /Origin → Departure → Embodiment → Experience → Transformation → Recognition → Return → Recombination/);
    assert.match(chapter, /Questfest 24\s*×\s*365/);
  }
});

test('the Grand Story names the collision and invites guests to nest their own stories', () => {
  assert.match(story, /<h2>When worlds collide — Columbus, Ponce, Convergence<\/h2>/);
  assert.match(story, /what happens when worlds collide/);
  assert.doesNotMatch(story, /worlds meet/i);
  assert.match(story, /id="guest-players"/);
  assert.match(story, /Guests are welcome to become Player Ones of their own stories/);
  assert.match(story, /nest your Grand Story here with ours/);
  assert.match(story, /Goldilocks and Net Zero/);
  assert.match(story, /vast, disparate, latent patterns long overlooked until now/);
  assert.match(story, /mailto:valetpru@gmail.com\?subject=Nest%20a%20Grand%20Story/);
});

test('the threshold is a proposition and the crossing is a story about embodied awareness', () => {
  assert.match(launch, /It is an observation to investigate through measurable evidence/);
  assert.match(launch, /Can intelligence reach critical velocity and architectural altitude before achieving AGI/);
  assert.match(divide, /This is not a division of human worth/);
  assert.match(divide, /We cannot literally restore the departed to biological life/);
  assert.match(divide, /Goldilocks God in Paradise is the mythic language of arrival/);
});

test('the voyage pairs frontier scenes with separate FractiSI prints', () => {
  for (const html of [story, launch, divide]) {
    assert.match(html, /src="\/media\/grand-story\//);
    assert.match(html, /src="\/media\/retro-.*?\.webp"/);
    for (const [img, src] of html.matchAll(/<img [^>]*src="\/([^"]+)"[^>]*>/g)) {
      assert.ok(existsSync(new URL(src, root)), src);
      assert.match(img, /alt="[^"]*"/);
    }
  }
});
