import { escapeHtml } from '../core/html.mjs';

export const E9_RECEIPT = 'experiments/world-model-expedition/results/summary_v2.json';

/** Only publish the batched comparison, never the enclosing receipt's local paths. */
function e9Metrics(receipt) {
  const batch = receipt.P_e9?.rhymeBatch;
  const fields = ['sessions', 'cacheBytes', 'rhymeBytes', 'exactTextHits', 'shapeHits', 'rhymeVersusCache'];
  if (!fields.every((key) => Number.isFinite(batch?.[key]))) {
    throw new Error(`Missing E9 comparison in ${E9_RECEIPT} at P_e9.rhymeBatch`);
  }
  return Object.fromEntries(fields.map((key) => [key, batch[key]]));
}

/** A slug identifies the public route; the document ID identifies the paper, not its shelf number. */
export function researchIndex(site, entries, receipt) {
  const papers = entries.map((entry) => {
    const { slug, docId, title, date, summary, evidenceKind, limits, authorOrganization, primaryEvidence } = entry;
    if (!docId || !evidenceKind || !limits) throw new Error(`Missing discovery metadata for ${slug}`);
    const record = {
      id: slug, slug, docId, title, date, url: `${site}/library/papers/${slug}/`,
      summary, evidenceKind, limits, authorOrganization, primaryEvidence,
    };
    if (slug === 'shared-world-collective-intelligence') {
      record.primaryEvidence = { ...primaryEvidence, metrics: e9Metrics(receipt) };
    }
    return record;
  });
  return {
    schemaVersion: 1,
    project: 'FractiSI Frontier World Model',
    description: 'Explore what happens inside AI models, then examine how teams of agents share state and authorize actions.',
    foundingCEO: { status: 'open', role: 'Player Three', stage: 'pre-revenue' },
    links: {
      demo: `${site}/#inside-ai`, traces: `${site}/research/inside-ai.json`,
      research: `${site}/research/`, library: `${site}/library/`,
      agents: `${site}/agents/`, recruit: `${site}/recruit/`,
      citations: `${site}/research/citations.bib`,
      reproduction: 'https://github.com/FractiAI/FractiSI-Frontier-World-Model/blob/main/REPRODUCE.md',
      permissions: `${site}/open/`,
      repository: 'https://github.com/FractiAI/FractiSI-Frontier-World-Model',
    },
    papers,
  };
}

/** Citation tags and structured data share the public record's identity and evidence. */
export function paperMetadata(paper) {
  const { url, title, docId, date, summary, limits, authorOrganization, primaryEvidence } = paper;
  const article = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    '@id': `${url}#article`,
    url, headline: title, identifier: docId, datePublished: date,
    description: `${summary} ${limits}`,
    isBasedOn: primaryEvidence?.url,
  };
  const citations = {
    title, technical_report_number: docId, fulltext_html_url: url,
    publication_date: date?.replaceAll('-', '/'),
  };
  // A software citation, project operator or lab affiliation is not an article byline.
  if (authorOrganization) {
    article.author = { '@type': 'Organization', name: authorOrganization };
    citations.author = authorOrganization;
  }
  return [
    ...Object.entries(citations).filter(([, value]) => value)
      .map(([key, value]) => `<meta name="citation_${key}" content="${escapeHtml(value)}">`),
    `<script type="application/ld+json">${JSON.stringify(article).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n  ');
}

// Use misc, not journal metadata: the library also publishes proposals and lab notes.
function bibEntry({ slug, title, date, authorOrganization, url }) {
  const literal = (value) => value.replace(/[&%$#_{}]/g, '\\$&');
  return [
    `@misc{fractisi-${slug},`,
    `  title = {{${literal(title)}}},`,
    authorOrganization && `  author = {{${literal(authorOrganization)}}},`,
    `  year = {${date.slice(0, 4)}},`,
    `  url = {${url}}`,
    '}',
  ].filter(Boolean).join('\n');
}

export function discoveryFiles(site, index, blog) {
  const { links, papers } = index;
  const indexUrl = `${site}/research/index.json`;
  // Use public routes, not a crawl of build artifacts, redirects and admin pages.
  const urls = [
    `${site}/`, links.research, links.library, links.agents, links.recruit, indexUrl,
    `${site}/open/`, `${site}/rhyming-vs-non-rhyming/`, `${site}/test-drive/`,
    `${site}/product/`, `${site}/product/pricing/`, `${site}/product/gateway/`, `${site}/company/`,
    `${site}/grand-story/`, `${site}/grand-story/player-two/`,
    `${site}/grand-story/critical-velocity/`, `${site}/grand-story/great-divide/`,
    ...papers.map((p) => p.url),
    `${site}/blog/`, `${site}/blog/frontier-world-model/`, ...blog.map((p) => `${site}/blog/${p.slug}/`),
  ];
  const sitemap = [...new Set(urls)].map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n');
  const receipts = papers.filter((p) => p.primaryEvidence).map((paper) => {
    const { label, url, metrics } = paper.primaryEvidence;
    const sample = metrics ? ` (${metrics.sessions} sessions)` : '';
    return `- [${label}](${paper.url})${sample} — [data](${url}). ${paper.limits}`;
  });
  return {
    'research/index.json': `${JSON.stringify(index, null, 2)}\n`,
    'research/citations.bib': `${papers.map(bibEntry).join('\n\n')}\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`,
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
    'llms.txt': `# FractiSI Frontier World Model

> FractiSI studies how AI models produce predictions and how teams of agents share evidence. Lab results apply to the stated tasks and baselines.

## Start here

- [Inside AI demo](${links.demo}): [Qwen3-0.6B-Base traces](${links.traces}) from three prompts. Compare the unmodified next token with single-layer skips and logit-lens projections. Recorded measurements, not live inference or private reasoning.
- [GPT-2 rhyme study](${site}/library/papers/fractisi-xray-expedition/): Role matching found 12 of 12 paraphrase sources, against 6 for word overlap. The matched causal map scored 0.572, and the lexical decoy scored 0.655.
- [Agent guide](${links.agents})
- [Research index (JSON)](${indexUrl}): Paper IDs, canonical URLs, evidence kinds, limits and primary data where available.
- [Research overview](${links.research})
- [Paper library](${links.library})
- [Source repository](${links.repository})
- [Reproduction guide](${links.reproduction})
- [Paper citations (BibTeX)](${links.citations})
- [Access and reuse terms](${links.permissions})
- [Founding CEO role](${links.recruit}): Player Three is open. Pru Mendez (Player One) leads product and research. Daniel Ari Friedman (Player Two) leads integration and verification.

## Primary data

${receipts.join('\n')}
`,
  };
}
