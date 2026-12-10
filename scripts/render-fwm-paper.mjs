#!/usr/bin/env node
/**
 * Render Frontier World Model empirical paper into FractiSI library.
 * Sources SING13 docs; never embeds API keys.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, '..');
const sing13 = 'C:/Users/info/OneDrive/Desktop/psw.vibelandia.sing13';
const require = createRequire(path.join(sing13, 'package.json'));
const { marked } = require('marked');

marked.setOptions({ gfm: true, breaks: false });

const src = path.join(sing13, 'docs/SYNTHOBS_FRONTIER_WORLD_MODEL_FRACTISI_EGS_2026-12.md');
const slug = 'frontier-world-model-fractisi';
const outDir = path.join(siteRoot, 'library/papers', slug);

const md = fs.readFileSync(src, 'utf8');
const titleMatch = md.match(/^#\s+(.+)$/m);
const title = (titleMatch ? titleMatch[1] : slug).replace(/[*_`]/g, '');
const body = marked.parse(md);

const nav = `<header class="nav">
  <a class="wordmark" href="/">FractiSI</a>
  <nav class="nav-links" aria-label="Primary">
    <a href="/product/">Product</a>
    <a href="/product/pricing/">Pricing</a>
    <a href="/test-drive/">Test Drive</a>
    <a href="/blog/">Blog</a>
    <a href="/research/">Research</a>
    <a href="/library/">Library</a>
    <a href="/open/">Open</a>
    <a href="/company/">Company</a>
    <a class="button" href="/test-drive/">Start Test Drive</a>
  </nav>
</header>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title.replace(/</g, '')} · FractiSI Library</title>
  <meta name="description" content="A/B/C shared-world empirical board: FractiSI gates contained 100% of fixture attacks; Groq live lane tied when the model refused dangerous tools. ENGINE_SHELF #56.">
  <link rel="stylesheet" href="/css/site.css?v=36">
</head>
<body>
${nav}
<main class="wrap">
  <article class="paper">
    <p class="back"><a href="/library/">Library</a> · <a href="/blog/frontier-world-model/">Blog note</a> · <a href="https://github.com/FractiAI/synthobs-frontier-world-model-fractisi">Standalone repo</a></p>
    ${body}
  </article>
</main>
<footer class="site-footer">
  <span>FractiSI · Library</span>
  <span><a href="mailto:valetpru@gmail.com">valetpru@gmail.com</a></span>
</footer>
</body>
</html>
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log('wrote', path.join(outDir, 'index.html'), html.length);
