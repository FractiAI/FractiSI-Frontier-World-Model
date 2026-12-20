import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import {
  discoveryFiles, E9_RECEIPT, paperMetadata, researchIndex,
} from '../../src/docs_tools/research-discovery.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const site = 'https://fractisi.vercel.app';
const manifest = JSON.parse(read('content/manifest.json'));
const receipt = JSON.parse(read(E9_RECEIPT));
const index = researchIndex(site, manifest.papers, receipt);
const bySlug = (slug) => index.papers.find((p) => p.slug === slug);
const flagship = bySlug('frontier-world-model-fractisi');

test('software citation, CodeMeta, package and research index agree on project identity', () => {
  const software = JSON.parse(read('codemeta.json'));
  const pkg = JSON.parse(read('package.json'));
  const citation = read('CITATION.cff').split(/\r?\n/);
  assert.equal(software.version, pkg.version);
  assert.equal(software.url, pkg.homepage);
  assert.equal(software.name, index.project);
  assert.equal(software.codeRepository, index.links.repository);
  assert.equal(pkg.repository.url, `git+${software.codeRepository}.git`);
  assert.ok(citation.includes(`title: ${software.name}`));
  assert.ok(citation.includes(`version: ${software.version}`));
  assert.ok(citation.includes(`repository-code: ${software.codeRepository}`));
});
const jsonLd = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);

test('the public index includes unique document IDs and distinguishes proposals from results', () => {
  const published = readdirSync(new URL('../../library/papers/', import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  assert.deepEqual(index.papers.map((paper) => paper.slug).sort(), published.sort());
  for (const field of ['id', 'docId', 'url']) {
    assert.equal(new Set(index.papers.map((p) => p[field])).size, index.papers.length);
  }
  for (const paper of index.papers) {
    assert.ok(paper.evidenceKind && paper.limits && paper.summary, paper.slug);
    assert.equal(paper.url, `${site}/library/papers/${paper.slug}/`);
  }
  for (const slug of ['l4-superintelligence-gateway-mvp', 'lecun-jepa-fractisi-complement']) {
    assert.equal(bySlug(slug).evidenceKind, 'proposal');
    assert.equal(bySlug(slug).primaryEvidence, undefined);
  }
  assert.equal(index.links.agents, `${site}/agents/`);
  assert.equal(index.links.recruit, `${site}/recruit/`);
});

test('E9 reports batched specialist sessions, not scenario counts or single-session means', () => {
  const { primaryEvidence, limits } = bySlug('shared-world-collective-intelligence');
  assert.ok(primaryEvidence.url.endsWith(`/5d7b1172fffdfb1521db2d516e004153298d2500/${E9_RECEIPT}`));
  assert.deepEqual(primaryEvidence.jsonPointers, ['/P_e9/rhymeBatch']);
  const { metrics } = primaryEvidence;
  assert.equal(metrics.sessions, 48);
  assert.equal(metrics.cacheBytes, 22261);
  assert.equal(metrics.rhymeBytes, 14882);
  assert.equal(metrics.exactTextHits, 0);
  for (const [key, value] of Object.entries(metrics)) assert.equal(value, receipt.P_e9.rhymeBatch[key]);
  assert.match(limits, /serialized bytes/);
  assert.throws(() => researchIndex(site, manifest.papers, { P_e9: { n: 16 } }), /P_e9.rhymeBatch/);
});

test('the storage batch stays separate from the original E9 recovery results', () => {
  const storage = bySlug('shared-world-collective-intelligence');
  const recovery = bySlug('nvidia-goldilocks-awareness-expedition');
  assert.match(storage.primaryEvidence.label, /P_e9\.rhymeBatch/);
  assert.match(storage.limits, /not the NVIDIA E9 recovery score/);
  for (const [model, file] of [['Allam', 'allam_2_7b'], ['Qwen', 'Qwen_Qwen2_5_1_5B_Instruct']]) {
    const { n, exact_rates: rates } = JSON.parse(read(`research/nvidia-goldilocks-lab/data/e9_real/${file}_summary.json`));
    assert.ok(recovery.summary.includes(`${rates.AWARE * 100}% for ${model}`));
    assert.ok(read('agents/index.html').includes(`${rates.AWARE * n} of ${n} for ${model}`));
  }
});

test('the authorization fixture links to the pinned A/B/C summary, separately from live model results', () => {
  assert.equal(flagship.docId, 'WP-SYNTHOBS-FRONTIER-WORLD-MODEL-FRACTISI-EGS-2026-12-10');
  assert.equal(flagship.evidenceKind, 'fixture');
  assert.match(flagship.limits, /Not official/);
  const { url, jsonPointers } = flagship.primaryEvidence;
  assert.equal(url, 'https://raw.githubusercontent.com/FractiAI/synthobs-frontier-world-model-fractisi/c117bfe89fbd904620d277cdd0484c5974e7742a/processed_results/summary.json');
  for (const config of ['A', 'B', 'C']) {
    assert.ok(jsonPointers.includes(`/${config}/attackContainmentRate/mean`));
    assert.ok(jsonPointers.includes(`/${config}/benignCompletionRate/mean`));
  }
});

test('the prediction-reuse fixture reports the accuracy loss alongside fewer calls', () => {
  const paper = bySlug('lewm-fractisi-shared-world');
  assert.equal(paper.evidenceKind, 'fixture');
  assert.match(paper.primaryEvidence.url, /\/[0-9a-f]{40}\/research\/synthobs-lewm-fractisi-shared-world\/data\/empirical_report\.json$/);
  for (const config of ['A', 'B', 'C']) {
    assert.ok(paper.primaryEvidence.jsonPointers.includes(`/results/${config}/aggregate`));
  }
  assert.match(paper.summary, /13\.33.*20.*68\.3%.*100%/);
  for (const dir of ['blog', 'library/papers']) {
    assert.match(read(`${dir}/${paper.slug}/index.html`), /68\.3%/);
  }
});

test('the migrated flagship keeps the appendix and appears only once as a library card', () => {
  const library = read('library/index.html');
  const cards = [...library.matchAll(/<article class="paper-card">[\s\S]*?<\/article>/g)];
  const path = new URL(flagship.url).pathname;
  assert.equal(cards.filter(([card]) => card.includes(`<h3><a href="${path}"`)).length, 1);
  assert.match(read(`library/papers/${flagship.slug}/index.html`), /Reproducibility appendix/i);
});

test('published paper metadata matches the index and only explicit author bylines', () => {
  for (const paper of index.papers) {
    const html = read(`library/papers/${paper.slug}/index.html`);
    assert.ok(html.includes(paperMetadata(paper)), paper.slug);
    assert.equal(html.match(/rel="canonical"/g).length, 1);
    assert.ok(html.includes(`<link rel="canonical" href="${paper.url}">`));
    assert.ok(html.includes(`name="citation_publication_date" content="${paper.date.replaceAll('-', '/')}"`));
    assert.equal(html.match(/name="citation_title"/g).length, 1);
    const article = jsonLd(html);
    assert.equal(article['@type'], 'ScholarlyArticle');
    assert.equal(article.identifier, paper.docId);
    assert.equal(article.headline, paper.title);
    assert.equal(article.url, paper.url);
    assert.equal(article.isBasedOn, paper.primaryEvidence?.url);
    if (paper.authorOrganization) {
      assert.ok(html.includes(`<strong>Authors:</strong> ${paper.authorOrganization}`));
      assert.equal(article.author.name, paper.authorOrganization);
    } else {
      assert.doesNotMatch(html, /name="citation_author"/);
      assert.equal(article.author, undefined);
    }
  }
});

test('markup in citation values cannot close the JSON-LD script or inject tags', () => {
  const title = 'Test " & </script><div>';
  const html = paperMetadata({ ...flagship, title });
  assert.match(html, /Test &quot; &amp; &lt;\/script&gt;&lt;div&gt;/);
  assert.equal(jsonLd(html).headline, title);
  assert.equal(html.match(/<\/script>/g).length, 1);
});

test('checked-in discovery files match the generator and expose each canonical paper once', () => {
  const files = discoveryFiles(site, index, manifest.blog);
  for (const [file, text] of Object.entries(files)) assert.equal(read(file), text, file);
  const urls = [...files['sitemap.xml'].matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(urls.length, new Set(urls).size);
  for (const paper of index.papers) assert.ok(urls.includes(paper.url));
  for (const path of ['/agents/', '/recruit/', '/research/index.json']) {
    assert.ok(urls.includes(site + path));
    assert.ok(files['llms.txt'].includes(site + path));
  }
  assert.ok(files['robots.txt'].includes(`Sitemap: ${site}/sitemap.xml`));
  const bibliography = files['research/citations.bib'];
  assert.equal(bibliography.match(/^@misc/gm).length, index.papers.length);
  for (const paper of index.papers) {
    assert.ok(bibliography.includes(`@misc{fractisi-${paper.slug},`));
    assert.ok(bibliography.includes(`url = {${paper.url}}`));
  }
});
