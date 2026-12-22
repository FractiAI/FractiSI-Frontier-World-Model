import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { percent, readLayer, tokenLabel } from '../../src/docs_tools/inside-ai.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const { traces } = JSON.parse(read('research/inside-ai.json'));
const italy = traces.find((trace) => trace.prompt === 'The capital of Italy is');

test('the initial intervention and the no-script example follow the same token', () => {
  const view = readLayer(italy, 'withoutLayer', 22);
  assert.equal(view.original, 'Rome');
  assert.equal(view.changed, 'Milan');
  assert.equal(view.probability, 'Chance of “Rome”: 36.0% → 7.9%');
  const home = read('index.html');
  assert.match(home, /id="trace-example".*layer 22.*Rome to Milan.*36\.0% to 7\.9%/);
  assert.match(home, /max="28" value="22" id="layer"/);
  assert.match(home, /src="\/src\/docs_tools\/inside-ai.mjs"/);
});

test('both views map each layer to its measured readout for all country choices', () => {
  const options = [...read('index.html').matchAll(/<option>(.*?)<\/option>/g)].map((m) => m[1]);
  assert.deepEqual(options.map((country) => `The capital of ${country} is`).sort(), traces.map((t) => t.prompt).sort());
  for (const trace of traces) {
    for (const mode of ['withoutLayer', 'lens']) {
      for (const row of trace.layers) {
        const view = readLayer(trace, mode, row.layer);
        assert.equal(view.values[row.layer - 1], row[mode].targetProbability);
        assert.equal(view.changed, tokenLabel(row[mode].topToken));
        assert.ok(view.probability.endsWith(percent(row[mode].targetProbability)));
      }
    }
    assert.equal(readLayer(trace, 'lens', 28).changed, trace.final.topToken.trim());
  }
  assert.equal(tokenLabel(' '), '[space]');
  assert.equal(tokenLabel('____'), '4 underscores');
  assert.equal(percent(1e-7), '<0.05%');
});

test('research agents can find the demo and distinguish it from the Qwen3-4B screen', () => {
  const { links, papers } = JSON.parse(read('research/index.json'));
  assert.equal(links.demo, 'https://fractisi.vercel.app/#inside-ai');
  assert.equal(links.traces, 'https://fractisi.vercel.app/research/inside-ai.json');
  const guide = read('llms.txt');
  assert.ok(guide.includes(links.demo) && guide.includes(links.traces));
  const xray = papers.find((p) => p.slug === 'fractisi-xray-expedition');
  assert.match(xray.primaryEvidence.url, /\/[0-9a-f]{40}\/research\/synthobs-fractisi-xray-expedition\//);
  assert.match(xray.summary, /linear probe already recovered the weekday/);
  assert.match(xray.limits, /Qwen3-4B weekday and few-shot residuals/);
  assert.ok(guide.includes(xray.primaryEvidence.url));
});
