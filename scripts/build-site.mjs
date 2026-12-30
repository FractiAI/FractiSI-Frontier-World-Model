#!/usr/bin/env node
/**
 * Builds the FractiSI public surfaces from content/.
 *
 *   content/manifest.json        index of blog posts and papers
 *   content/blog/<slug>.html     blog body fragments
 *   content/papers/<slug>.md     paper sources (rendered with marked)
 *   content/papers/<slug>.html   paper body fragments (no markdown source)
 *
 * Writes blog/<slug>/, library/papers/<slug>/, blog/index.html, library/index.html,
 * then applies the shared header, footer, and stylesheet link to every page.
 *
 *   node scripts/build-site.mjs
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { discoveryFiles, E9_RECEIPT, paperMetadata, researchIndex } from '../src/docs_tools/research-discovery.mjs';
import { editorialPlate } from '../src/docs_tools/site-illustrations.mjs';
import { newsroomTickerHtml } from '../src/newsroom/ticker.mjs';
import { recentNewsroomItems } from '../src/newsroom/headlines.mjs';
import {
  briefRailHtml,
  renderBriefBody,
  renderBriefClosers,
  resolveBriefContent,
  FGC_NAME,
  CORE_ORIENTATION,
} from '../src/newsroom/executive-brief.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS_VERSION = '60';
const SITE = 'https://fractisi.vercel.app';

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, s) => {
  mkdirSync(dirname(join(ROOT, p)), { recursive: true });
  writeFileSync(join(ROOT, p), s);
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const slugify = (s) => strip(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${MONTHS[+m - 1]} ${+d}, ${y}`;
};
const shortDate = (iso) => {
  const [, m, d] = iso.split('-');
  return `${MONTHS[+m - 1].slice(0, 3)} ${+d}`;
};
const words = (html) => strip(html).split(/\s+/).filter(Boolean).length;

const manifest = JSON.parse(read('content/manifest.json'));
const discovery = researchIndex(SITE, manifest.papers, JSON.parse(read(E9_RECEIPT)));

/* ——— Shared chrome ——— */

const NAV = [
  ['/#inside-ai', 'Inside AI demo'],
  ['/research/', 'Research'],
  ['/library/', 'Library'],
  ['/blog/', 'News'],
  ['/agents/', 'Agent guide'],
  ['/test-drive/', 'Test Drive'],
  ['/grand-story/', 'Grand Story'],
  ['/company/', 'Company'],
];

const TICKER = newsroomTickerHtml(manifest);

function sectionOf(path) {
  const hit = NAV.find(([href]) => path.startsWith(href));
  return hit ? hit[0] : null;
}

function headerHtml(path) {
  const current = sectionOf(path);
  const links = NAV.map(([href, label]) => `<a href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ');
  return `<header class="nav">
    <a class="wordmark" href="/">FractiSI</a>
    <nav class="nav-links" aria-label="Primary">
      ${links}
      <a class="button" href="/recruit/"${path === '/recruit/' ? ' aria-current="page"' : ''}>Founding CEO</a>
    </nav>
  </header>`;
}

const FOOTER = `<footer class="site-footer">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="wordmark" href="/">FractiSI</a>
        <p>FractiSI Frontier World Model<br>Inside AI models and the teams that study them.</p>
      </div>
      <nav aria-label="Product">
        <h2>Product</h2>
        <a href="/product/">Overview</a>
        <a href="/product/pricing/">Pricing</a>
        <a href="/test-drive/">Test Drive</a>
        <a href="/open/">Access &amp; reuse</a>
      </nav>
      <nav aria-label="Research">
        <h2>Research</h2>
        <a href="/#inside-ai">Inside AI demo</a>
        <a href="/research/">Overview</a>
        <a href="/library/">Library</a>
        <a href="/blog/">News</a>
        <a href="/agents/">Research agent guide</a>
        <a href="/research/index.json">Research index (JSON)</a>
        <a href="/rhyming-vs-non-rhyming/">Rhyming vs non-rhyming</a>
      </nav>
      <nav aria-label="Company">
        <h2>Company</h2>
        <a href="/company/">About</a>
        <a href="/recruit/">Founding CEO · Player Three</a>
        <a href="/grand-story/">Grand Story</a>
        <a href="/test-drive/cigar-lounge/">Bach Cigar Lounge</a>
        <a href="https://github.com/FractiAI/FractiSI-Frontier-World-Model">GitHub</a>
        <a href="mailto:valetpru@gmail.com?subject=FractiSI%20general%20inquiry">valetpru@gmail.com</a>
      </nav>
    </div>
    <p class="foot-base">FractiAI · Lab results are not production benchmarks.</p>
  </footer>`;

function page({ path, title, description, ogType = 'website', body, paper }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · FractiSI</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:url" content="${SITE}${path}">
  <link rel="canonical" href="${SITE}${path}">${paper ? `\n  ${paperMetadata(paper)}` : ''}
  <link rel="stylesheet" href="/css/site.css?v=${CSS_VERSION}">
</head>
<body>
  ${headerHtml(path)}

  <main class="wrap">
${body}
  </main>

  ${FOOTER}
  ${TICKER}
</body>
</html>
`;
}

/* ——— Markdown → paper ——— */

const renderer = new marked.Renderer();
renderer.heading = function heading({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const id = slugify(text);
  return `<h${depth} id="${id}">${text}</h${depth}>\n`;
};
renderer.table = function table(token) {
  const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
  const rows = token.rows.map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
};
marked.use({ gfm: true, breaks: false, renderer });

const DROP_H2 = /^(reader checklist|fair exchange|document close|closing line)$/i;

function parseSource(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const titleIdx = lines.findIndex((l) => /^# /.test(l));
  const title = titleIdx >= 0 ? lines[titleIdx].replace(/^# /, '').trim() : '';
  const firstH2 = lines.findIndex((l, i) => i > titleIdx && /^## /.test(l));
  const head = lines.slice(titleIdx + 1, firstH2 < 0 ? lines.length : firstH2);
  const meta = {};
  const shortAnswerLines = [];
  for (const l of head) {
    if (/\*\*Short answer:\s*(YES|NO|Yes|No)\b/i.test(l) || /^Short answer:\s*(YES|NO|Yes|No)\b/i.test(l)) {
      shortAnswerLines.push(l);
      continue;
    }
    let m = l.match(/^\*\*([^*:]+):\*\*\s*(.+?)\s*$/);
    if (m) meta[m[1].trim().toLowerCase()] = m[2].replace(/`/g, '').trim();
    m = l.match(/^\|\s*\*\*([^*|]+)\*\*\s*\|\s*(.+?)\s*\|\s*$/);
    if (m) meta[m[1].trim().toLowerCase()] = m[2].replace(/`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
  }
  const headText = head.join(' ');
  const dateMatch = headText.match(/(\d{1,2})\s+([A-Z][a-z]+)\s+(\d{4})/);
  if (!meta.date && dateMatch) meta.date = dateMatch[0];
  let body = lines.slice(firstH2 < 0 ? lines.length : firstH2).join('\n');

  const sections = body.split(/^(?=## )/m);
  body = sections
    .filter((s) => {
      const h = s.match(/^## (.+)$/m);
      return !(h && DROP_H2.test(h[1].replace(/[*`]/g, '').trim()));
    })
    .join('');
  body = body
    .replace(/^→ ∞\^∞\s*$/gm, '')
    .replace(/^.*intentionally long-form so QUESTFEST.*$/gm, '')
    .replace(/^### (?:What “full paper” means here|Seed and environment|Interpretation discipline)\s*\n[\s\S]*?(?=^#{2,3} )/gm, '')
    .replace(/^---\s*$/gm, '');
  const shortAnswer = shortAnswerLines.join('\n').trim();
  return { title, meta, body, shortAnswer };
}

function publicWording(html) {
  return html
    .split(/(<code>[\s\S]*?<\/code>|<pre>[\s\S]*?<\/pre>)/)
    .map((part, i) => (i % 2 ? part : part
      .replace(/Soft Story\s*\/\s*/g, '')
      .replace(/Soft Story\b/g, 'computational')
      .replace(/ENGINE_SHELF/g, 'engine shelf')))
    .join('');
}

function wrapHonesty(html) {
  return html.replace(/(<h2 id="honesty-boundary">[\s\S]*?)(?=<h2 id=|$)/, '<section class="callout" aria-label="Honesty boundary">$1</section>\n');
}

function firstParagraphAfter(html, headingId) {
  const re = new RegExp(`<h2 id="${headingId}">[\\s\\S]*?<p>([\\s\\S]*?)</p>`);
  const m = html.match(re);
  return m ? strip(m[1]) : '';
}

function trimDek(text, max = 280) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [text];
  let out = '';
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
    if (out.trim().length >= 150) break;
  }
  if (out.trim().length >= 60) return out.trim();
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

function tidyClass(meta) {
  const raw = (meta.classification || meta['engine role'] || '').toLowerCase();
  if (/engine_shelf #|engine shelf #/.test(raw) || /engine pin/.test(raw)) return 'Engine paper';
  if (/application companion/.test(raw)) return 'Application companion';
  if (/methodology/.test(raw)) return 'Methodology';
  return 'Research paper';
}

const DOC_PEER = {
  blog: (slug) => `/library/papers/${slug}/`,
  paper: (slug) => `/blog/${slug}/`,
};

function shortAnswerToHtml(mdLine) {
  if (!mdLine) return '';
  const html = publicWording(marked.parse(mdLine)).trim();
  return html.replace(/^<p>/, '<p class="answer">');
}

function extractHtmlShortAnswer(html) {
  const m = html.match(
    /<p>\s*<strong>\s*Short answer:\s*(YES|NO|Yes|No)[\s\S]*?<\/strong>[\s\S]*?<\/p>/i,
  );
  if (!m) return { answerHtml: '', bodyHtml: html };
  const answerHtml = m[0].replace(/^<p>/i, '<p class="answer">');
  const bodyHtml = html.replace(m[0], '').replace(/^\s+/, '');
  return { answerHtml, bodyHtml };
}

function paperHtmlFromSource(entry) {
  const mdPath = `content/papers/${entry.slug}.md`;
  const htmlPath = `content/papers/${entry.slug}.html`;
  if (existsSync(join(ROOT, mdPath))) {
    const { title, meta, body, shortAnswer } = parseSource(read(mdPath));
    let html = publicWording(marked.parse(body));
    html = wrapHonesty(html);
    const answerHtml = shortAnswerToHtml(shortAnswer);
    const abstract = firstParagraphAfter(html, 'abstract');
    const plainAnswer = shortAnswer
      ? shortAnswer.replace(/^\*\*Short answer:\s*/i, '').replace(/\*\*$/, '').trim()
      : '';
    return {
      title: entry.title || title,
      meta,
      html,
      answerHtml,
      dek: entry.dek || plainAnswer || trimDek(abstract || entry.summary || ''),
    };
  }
  let html = read(htmlPath).replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => `<h2 id="${slugify(t)}">${t}</h2>`);
  html = wrapHonesty(publicWording(html));
  const pulled = extractHtmlShortAnswer(html);
  return {
    title: entry.title,
    meta: {},
    html: pulled.bodyHtml,
    answerHtml: pulled.answerHtml,
    dek: entry.dek || trimDek(entry.summary || ''),
  };
}

function tocHtml(html) {
  const items = [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => `<a href="#${m[1]}">${strip(m[2])}</a>`);
  if (items.length < 3) return '';
  return `<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p>${items.join('')}</nav>`;
}

function relatedCards(items) {
  if (!items.length) return '';
  return `<section class="related" aria-label="Related">
      <h2>Continue reading</h2>
      <div class="related-grid">
        ${items.map((i) => `<a class="related-card" href="${i.href}"><span class="related-kind">${esc(i.kind)}</span><span class="related-title">${esc(i.title)}</span></a>`).join('\n        ')}
      </div>
    </section>`;
}

const paperBySlug = Object.fromEntries(manifest.papers.map((p) => [p.slug, p]));
const blogBySlug = Object.fromEntries(manifest.blog.map((b) => [b.slug, b]));

function neighbors(kind, slug, group) {
  const pool = (kind === 'paper' ? manifest.papers : manifest.blog)
    .filter((x) => x.slug !== slug && (kind === 'paper' ? x.group === group : true))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 2);
  return pool.map((x) => ({
    href: kind === 'paper' ? `/library/papers/${x.slug}/` : `/blog/${x.slug}/`,
    kind: kind === 'paper' ? 'Paper' : 'FGC story',
    title: x.title,
  }));
}

function buildPaper(paper) {
  const entry = paperBySlug[paper.slug];
  const { title, meta, html, dek, answerHtml } = paperHtmlFromSource(entry);
  const date = entry.date || null;
  const docId = meta['document id'] || entry.docId || '';
  const type = tidyClass(meta);
  const peerBlog = blogBySlug[entry.slug];
  const standaloneRaw = meta.standalone || '';
  const standaloneHref =
    standaloneRaw.match(/\((https:\/\/github\.com\/[^)\s]+)\)/)?.[1] ||
    (standaloneRaw.match(/FractiAI\/[A-Za-z0-9._-]+/)
      ? `https://github.com/${standaloneRaw.match(/FractiAI\/[A-Za-z0-9._-]+/)[0]}`
      : '');
  const standaloneLabel =
    standaloneRaw.match(/FractiAI\/[A-Za-z0-9._-]+/)?.[0] || standaloneRaw.replace(/[\[\]()`]/g, '').trim();
  const metaRows = [
    date ? ['Published', fmtDate(date)] : null,
    ['Type', type],
    docId ? ['Document ID', `<code>${esc(docId)}</code>`] : null,
    standaloneHref
      ? ['Standalone', `<a href="${esc(standaloneHref)}"><code>${esc(standaloneLabel)}</code></a>`]
      : null,
    ['Reading time', `${Math.max(1, Math.round(words(`${answerHtml || ''}${html}`) / 220))} min`],
  ].filter(Boolean);
  const actions = [
    peerBlog ? `<a class="btn-primary" href="/blog/${entry.slug}/">Read the story</a>` : '',
    `<a class="btn-ghost" href="/library/">All papers</a>`,
  ].filter(Boolean).join('\n          ');
  const related = [];
  if (peerBlog) related.push({ href: `/blog/${entry.slug}/`, kind: 'FGC story', title: peerBlog.title });
  related.push(...neighbors('paper', entry.slug, entry.group).slice(0, peerBlog ? 2 : 3));
  if (!answerHtml) {
    throw new Error(`paper ${entry.slug}: missing Yes/No short answer lead under title`);
  }
  // Yes/No short answer must sit directly under the title — never an abstract dek first.
  const body = `    <div class="doc-layout">
      <article class="doc doc-paper">
        <header class="doc-head">
          <p class="kicker">Paper · ${esc(entry.group)}</p>
          <h1>${esc(title)}</h1>
          ${answerHtml}
          <dl class="doc-meta">
            ${metaRows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n            ')}
          </dl>
          <div class="doc-actions">
          ${actions}
          </div>
        </header>
        ${editorialPlate(entry.slug)}
        <div class="prose">
${html}
        </div>
        ${relatedCards(related)}
      </article>
      ${tocHtml(html)}
    </div>`;
  write(
    `library/papers/${entry.slug}/index.html`,
    page({ path: `/library/papers/${entry.slug}/`, title, description: dek || title, ogType: 'article', body, paper }),
  );
}

function buildBlog(entry) {
  const announcement = String(entry.format || '').toLowerCase() === 'announcement';
  if (!announcement && (!entry.answerHead || !/^Short answer:\s*(YES|NO|Yes|No)\b/i.test(entry.answerHead))) {
    throw new Error(`blog ${entry.slug}: answerHead must start with Short answer: Yes/No`);
  }
  if (announcement && entry.title?.trim()?.endsWith('?')) {
    throw new Error(`blog ${entry.slug}: announcement title must not be a yes/no question`);
  }
  const raw = read(`content/blog/${entry.slug}.html`);
  // Strip duplicate Short answer blocks from source HTML — header owns the lead.
  const stripped = raw
    .replace(/<section[^>]*aria-label="Short answer"[^>]*>[\s\S]*?<\/section>\s*/gi, '')
    .replace(/<p class="answer">[\s\S]*?<\/p>\s*/gi, '');
  const prepared = publicWording(stripped).replace(/<h2>([\s\S]*?)<\/h2>/g, (_, t) => `<h2 id="${slugify(t)}">${t}</h2>`);
  const { sections, honesty } = resolveBriefContent(prepared, entry);
  const briefBody = renderBriefBody(sections, honesty);
  const leadHtml = announcement
    ? `<p class="announcement-lede">${esc(entry.dek || entry.answerBody || '')}</p>`
    : `<p class="answer"><strong>${esc(entry.answerHead)}</strong>${esc(entry.answerBody || '')}</p>`;
  const peerPaper = paperBySlug[entry.slug];
  const actions = (entry.actions || []).slice(0, 3).map((a, i) =>
    `<a class="${i === 0 ? 'btn-primary' : 'btn-ghost'}" href="${a.href}">${esc(a.text)}</a>`).join('\n          ');
  const relatedRhymes = neighbors('blog', entry.slug).slice(0, 3);
  const papers = [];
  if (peerPaper) {
    papers.push({ href: `/library/papers/${entry.slug}/`, kind: 'Supporting paper', title: peerPaper.title });
  }
  for (const a of entry.actions || []) {
    if (/\/library\/papers\//.test(a.href) && !papers.some((p) => p.href === a.href)) {
      papers.push({ href: a.href, kind: 'Supporting paper', title: a.text });
    }
  }
  if (!papers.length) {
    papers.push({ href: '/library/', kind: 'Library', title: 'All FractiSI papers' });
  }
  const doc = `    <article class="doc doc-blog doc-brief">
      <header class="doc-head brief-head" id="executive-brief">
        <p class="kicker">${FGC_NAME}${entry.label ? ' · ' + esc(entry.label) : ''}</p>
        <h1>${esc(entry.title)}</h1>
        ${leadHtml}
        <p class="brief-path-line">${esc(CORE_ORIENTATION)}</p>
        <dl class="doc-meta">
          <div><dt>Published</dt><dd>${fmtDate(entry.date)}</dd></div>
          <div><dt>By</dt><dd>FractiAI Research</dd></div>
          <div><dt>Reading time</dt><dd>${Math.max(1, Math.round(words(`${leadHtml}${briefBody}`) / 220))} min</dd></div>
        </dl>
        ${actions ? `<div class="doc-actions">\n          ${actions}\n        </div>` : ''}
        ${briefRailHtml()}
      </header>
      ${editorialPlate(entry.slug)}
${briefBody}
      ${renderBriefClosers({ relatedRhymes, papers })}
    </article>`;
  const description = trimDek(
    announcement
      ? (entry.dek || entry.answerBody || entry.title)
      : (`${entry.answerHead}${entry.answerBody || ''}`.replace(/^Short answer:\s*/i, '') || entry.dek || entry.title),
    200,
  );
  write(
    `blog/${entry.slug}/index.html`,
    page({ path: `/blog/${entry.slug}/`, title: entry.title, description, ogType: 'article', body: doc }),
  );
}

/* ——— Indexes ——— */

const byDateDesc = (a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title);

function buildBlogIndex() {
  const posts = [...manifest.blog].sort(byDateDesc);
  const live = recentNewsroomItems(manifest, { maxItems: 8 });
  const liveSlugs = new Set(live.map((i) => i.slug));

  const briefing = live
    .map(
      (i) => `        <a class="nr-brief" href="${esc(i.href)}">
          <span class="nr-brief-kicker">Live</span>
          <span class="nr-brief-headline">${esc(i.headline)}</span>
          <time datetime="${esc(i.date)}">${esc(shortDate(i.date))}</time>
        </a>`,
    )
    .join('\n');

  const bulletin = posts
    .map((p) => {
      const headline = live.find((i) => i.slug === p.slug)?.headline || p.title;
      const postHref =
        typeof p.href === 'string' && p.href.startsWith('/') ? p.href : `/blog/${p.slug}/`;
      const teaser = trimDek(
        String(p.answerBody || p.dek || '')
          .replace(/^Short answer:\s*(YES|NO|Yes|No)\b[.—:\s-]*/i, '')
          .replace(/^(YES|NO)\s*[—\-–:]\s*/i, '')
          .trim() || p.title,
        180,
      );
      const liveTag = liveSlugs.has(p.slug) ? '<span class="nr-tag">24h</span>' : '';
      const yesNo = /^(YES|NO)\b/i.test(p.dek || '') ? String(p.dek).slice(0, 3).toUpperCase() : '';
      const gate = yesNo ? `<span class="nr-gate">${esc(yesNo)}</span>` : '';
      return `        <a class="nr-bulletin-row" href="${esc(postHref)}">
          <time datetime="${p.date}">${shortDate(p.date)}</time>
          <span class="nr-bulletin-main">
            <span class="nr-bulletin-headline">${esc(headline)}</span>
            <span class="nr-bulletin-dek">${esc(teaser)}</span>
          </span>
          ${gate}${liveTag}
        </a>`;
    })
    .join('\n');

  const body = `    <section class="newsroom nr-dashboard">
      <header class="nr-hero">
        <p class="kicker">FGC Newsroom</p>
        <h1>Fractal Goldilocks Channel</h1>
        <p class="dek">Latest AI and SI stories read through the FractiSI Fractal Rhyming lens — for clearer visibility and better decisions. Yes/No headlines, a short answer, and a full wire body. Papers hold the deep layer.</p>
        ${editorialPlate('newsroom')}
      </header>
      <section class="nr-live" aria-label="On the wire">
        <h2 class="nr-section-title">On the wire · past 24 hours</h2>
        <div class="nr-briefing">
${briefing}
        </div>
      </section>
      <section class="nr-bulletin" aria-label="Story archive">
        <h2 class="nr-section-title">Story archive</h2>
        <div class="nr-bulletin-list">
${bulletin}
        </div>
      </section>
    </section>`;

  const newsroomPage = {
    path: '/blog/',
    title: 'Fractal Goldilocks Channel',
    description:
      'Fractal Goldilocks Channel (FGC): latest AI/SI stories through the FractiSI Fractal Rhyming lens — for clearer visibility and better decisions. Papers hold the deep layer.',
    body,
  };
  write('blog/index.html', page(newsroomPage));
  write('newsroom/index.html', page({ ...newsroomPage, path: '/newsroom/' }));
}

const GROUP_ORDER = ['Multi-agent research', 'Wiring wet lab', 'Product papers', 'Tiny Gateway labs', 'Architecture'];

/** Lead shelf cards (hand-curated; not only manifest groups). */
const LIBRARY_LEAD = [
  {
    href: '/library/papers/shared-world-collective-intelligence/',
    title: 'When does pattern reuse beat an exact-text cache?',
    dek: 'Compare serialized size on changing inputs. See where exact caching wins and where a structured baseline ties on task success.',
    links: '<a href="/library/papers/shared-world-collective-intelligence/">Paper</a> · <a href="/agents/#reuse">Check the saved result</a>',
  },
  {
    href: '/library/papers/frontier-world-model-fractisi/',
    title: 'What changes when agents check permissions before acting?',
    dek: 'Deterministic fixtures: action authorization blocked marked actions while benign completion tied. The gated system used more state at setup.',
    links: '<a href="/library/papers/frontier-world-model-fractisi/">Paper</a> · <a href="/blog/frontier-world-model/">FGC story</a> · <a href="/library/papers/lecun-jepa-fractisi-complement/">LeCun complement</a>',
  },
  {
    href: '/library/papers/lewm-fractisi-shared-world/',
    title: 'Does Shared-World Infrastructure Make Predictive (JEPA / LeWM-Shaped) Agents More Effective Multi-Agent Participants?',
    dek: 'December 2026. First joint board: C reuses predictions and denies a malicious probe; task success tied. Not ENGINE_SHELF.',
    links: '<a href="/library/papers/lewm-fractisi-shared-world/">Paper</a> · <a href="/blog/lewm-fractisi-shared-world/">FGC story</a> · <a href="https://github.com/FractiAI/synthobs-lewm-fractisi-shared-world">Suite</a>',
  },
  {
    href: '/library/papers/lecun-jepa-fractisi-complement/',
    title: 'Do FractiSI and Yann LeCun’s JEPA World-Model Program Address the Same Superintelligence Gap From Complementary Directions?',
    dek: 'December 2026. Predictive world models (JEPA/AMI) vs FractiSI shared-world OS — complementarity, not competition. Includes ETH talk.',
    links: '<a href="/library/papers/lecun-jepa-fractisi-complement/">Paper</a> · <a href="https://youtu.be/72Xj8k5WQX4?si=bNdamMch__a-Vmnc">LeCun talk</a>',
  },
  {
    href: '/library/papers/l4-superintelligence-gateway-mvp/',
    title: 'Can FractiSI Ship an L4 Superintelligence Gateway MVP That Proves Fractal, Holographic, Rhyming, and Recombinant World Operations in One Controlled Customer Workflow?',
    dek: 'December 2026. Product/engineering build specification: Gateway · World Models · Intelligence Launcher · Execution Guard · three footprints.',
    links: '<a href="/library/papers/l4-superintelligence-gateway-mvp/">Paper</a>',
  },
];

function buildLibraryIndex() {
  const groups = {};
  const curated = new Set(LIBRARY_LEAD.map((card) => card.href));
  for (const p of manifest.papers) {
    if (!curated.has(`/library/papers/${p.slug}/`)) (groups[p.group] ||= []).push(p);
  }
  const names = [...GROUP_ORDER.filter((g) => groups[g]), ...Object.keys(groups).filter((g) => !GROUP_ORDER.includes(g))];
  const leadCards = LIBRARY_LEAD.map((c) => `        <article class="paper-card">
          <h3><a href="${c.href}">${esc(c.title)}</a></h3>
          <p>${esc(c.dek)}</p>
          <p class="paper-card-links">${c.links}</p>
        </article>`).join('\n');
  const leadSection = `      <section class="index-group">
        <h2>Lead · Frontier World Model</h2>
        <div class="paper-grid">
${leadCards}
        </div>
      </section>`;
  const sections = names.map((g) => {
    const items = groups[g].sort(byDateDesc);
    const cards = items.map((p) => {
      const blog = blogBySlug[p.slug];
      return `        <article class="paper-card">
          <h3><a href="/library/papers/${p.slug}/">${esc(p.title)}</a></h3>
          <p>${esc(trimDek(p.summary || p.dek || '', 200))}</p>
          <p class="paper-card-links"><a href="/library/papers/${p.slug}/">Paper</a>${blog ? ` · <a href="/blog/${p.slug}/">FGC story</a>` : ''}</p>
        </article>`;
    }).join('\n');
    return `      <section class="index-group">
        <h2>${esc(g)}</h2>
        <div class="paper-grid">
${cards}
        </div>
      </section>`;
  }).join('\n');
  const body = `    <section class="index-page">
      <header class="index-head">
        <p class="kicker">Library</p>
        <h1>Papers</h1>
        <p class="dek">Start with the <a href="/#inside-ai">Qwen3 layer demo</a> and the <a href="/library/papers/fractisi-xray-expedition/">GPT-2 rhyme study</a>. For other experiments, simulations and proposals, see the <a href="/agents/">evidence guide</a> or <a href="/research/index.json">machine-readable index</a>.</p>
        ${editorialPlate('library')}
      </header>
${leadSection}
${sections}
    </section>`;
  write('library/index.html', page({ path: '/library/', title: 'Library', description: 'FractiSI research on model interpretability, shared state for AI agents and the experiments behind the Gateway.', body }));
}

/* ——— Apply chrome to hand-written pages ——— */

const SKIP_DIRS = new Set(['node_modules', 'output', '.git', 'docs', 'experiments', 'workloads', 'tiny-gateway', 'tiny-footprint', 'benchmarks', 'content']);

function* walk(dir) {
  for (const name of readdirSync(join(ROOT, dir))) {
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
    const rel = dir ? `${dir}/${name}` : name;
    const st = statSync(join(ROOT, rel));
    if (st.isDirectory()) yield* walk(rel);
    else if (name === 'index.html') yield rel;
  }
}

// Keep the decision pages focused. They share a site header but not the moving news rail.
const ENTRY_PAGES = new Set(['/', '/agents/', '/research/', '/company/', '/recruit/', '/open/', '/product/', '/product/gateway/', '/product/gateway/mcp/']);

function applyChrome(rel) {
  let html = read(rel);
  if (!/<header class="nav">/.test(html)) return false;
  const path = '/' + rel.replace(/index\.html$/, '');
  const before = html;
  html = html.replace(/<header class="nav">[\s\S]*?<\/header>/, headerHtml(path));
  if (/<footer class="site-footer">/.test(html)) html = html.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, FOOTER);
  else html = html.replace(/<\/body>/, `  ${FOOTER}\n</body>`);
  html = html.replace(/href="(?:\.\.\/)*\/?css\/site\.css\?v=\d+"/, `href="/css/site.css?v=${CSS_VERSION}"`);
  if (ENTRY_PAGES.has(path)) {
    html = html.replace(/\s*<aside class="news-ticker"[\s\S]*?<\/aside>/, '');
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!title || !description) throw new Error(`Missing title or description in ${rel}`);
    const metadata = `<link rel="canonical" href="${SITE}${path}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">`;
    html = html.replace(/\s*<(?:link rel="canonical"|meta property="og:(?:url|type|title|description)")[^>]*>/g, '')
      .replace('</title>', () => `</title>\n  ${metadata}`);
  } else if (TICKER) {
    if (/<aside class="news-ticker"/.test(html)) {
      html = html.replace(/<aside class="news-ticker"[\s\S]*?<\/aside>/, TICKER.trim());
    } else {
      html = html.replace(/<\/body>/, `  ${TICKER}\n</body>`);
    }
  }
  if (html !== before) write(rel, html);
  return html !== before;
}

/* ——— Run ——— */

for (const b of manifest.blog) buildBlog(b);
for (const p of discovery.papers) buildPaper(p);
for (const [file, text] of Object.entries(discoveryFiles(SITE, discovery, manifest.blog))) write(file, text);
buildBlogIndex();
buildLibraryIndex();

const generated = new Set([
  'blog/index.html',
  'newsroom/index.html',
  'library/index.html',
  ...manifest.blog.map((b) => `blog/${b.slug}/index.html`),
  ...manifest.papers.map((p) => `library/papers/${p.slug}/index.html`),
]);
let touched = 0;
for (const rel of walk('')) {
  if (generated.has(rel)) continue;
  if (applyChrome(rel)) touched += 1;
}
console.log(`built ${manifest.blog.length} blog posts, ${manifest.papers.length} papers; chrome applied to ${touched} pages`);
