# Site content

The source for the blog and paper pages. `scripts/build-site.mjs` turns it into `blog/`, `library/` and the shared header and footer.

## Contents

| Path | What it is |
|---|---|
| [`manifest.json`](manifest.json) | Index of every blog post and paper: title, date, group, summary. |
| [`blog/`](blog) | Blog post bodies, one HTML fragment per post. |
| [`papers/`](papers) | Paper sources, Markdown where one exists and an HTML fragment otherwise. |

## Rebuild

```bash
npm run build:site
```

The same build publishes `/research/index.json`, `/research/citations.bib`, `/llms.txt`, `/robots.txt` and `/sitemap.xml`. Give each paper a unique `docId`, `date`, `summary`, `evidenceKind` and `limits`. Use `authorOrganization` only for an explicit byline. For primary evidence, pin a public revision and name the JSON pointers that support the claim. Keep the unit and the losing comparison visible. Check `node --test tests/docs_tools/research-discovery.test.mjs tests/site/player-three.test.mjs` after rebuilding.

## Measuring the CEO search

The public pages distinguish direct approaches, referrals, replications and partner inquiries by email subject. A draft is not a submission. Count distinct candidates who reach a founder conversation and can describe a technical sale, a plausible pilot buyer and acceptance of the pre-revenue terms. Separately count introductions, pilot proposals, replication reports and candidates who advance to a pilot plan. Ask how the candidate found the role; record unknown rather than guessing. Keep correspondence and candidate details out of the public repository.

To check discovery after each release, ask a fresh search assistant first by name and then by problem alone. Record whether it finds the project separately from whether it correctly cites the comparison, units, limits, reproduction link and open third seat once given the URL. Do not count a crawl as a citation.
