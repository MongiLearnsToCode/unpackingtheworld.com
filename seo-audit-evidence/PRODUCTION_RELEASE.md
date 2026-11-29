# Production SEO release — 29 November 2026

User explicitly authorized production deployment and continued plan execution. Final deployed Worker version: `f7fed3b2-d7ff-4734-877e-73be2a5c2c22`. Initial release was `d498b11a-33ed-4c3d-a3f7-9d485689cb38`; schema correction was `72365a0d-98b8-4086-8e2c-eadef8cdc229`; the final version also separates the marketing catalog from decoder implementations.

## Live verification

- 13 canonical documents respond successfully, have useful initial HTML and preserve content after client loading.
- 39 responsive checks passed at 390/768/1280 px, with one H1 and no horizontal overflow. FAQ navigation, legacy privacy navigation, tool entry and synthetic local Base64 decoding passed. No external requests or browser page errors were observed in the clean verification context.
- Representative task/policy/learning documents remain readable with JavaScript disabled.
- www and workers.dev aliases return 308 to canonical HTTPS apex while retaining path/query; TLS certificate validation succeeds. `/app.html` returns 301 to `/app`; retired guides return 410 and unknown URLs return 404.
- RUM remains off; CSP is retained and images are self/data only. Cloudflare bot configuration has no AI-search/training/user block enabled; verified crawler-IP traffic logs were not measured.
- Keyboard skip links work on homepage, JWT guide and privacy page. Automated accessibility is 100 on the checked homepage and app; this is not a full manual accessibility certification.

## Search engines

Google accepted the expanded sitemap on 29 November and reports Success with 13 discovered URLs. A live `/app` test reports URL available to Google and Page can be indexed. One Request indexing action was accepted; confirmation says the URL was added to a priority crawl queue. This is not proof of indexing. No repeated request was made after success.

Bing's existing property was accessible through ordinary Google sign-in. Its old sitemap record contained 2 discovered URLs; the expanded sitemap was submitted once successfully through the URL form and is Processing. Its old count remains historical until processing completes. The row-menu attempts did not yield confirmation; the successful URL-form submission is the recorded outcome.

Bing search baseline: 0 clicks and 15 impressions in the displayed 14 October–27 November period; query examples concern legacy AI articles. Bing AI Performance: 0 citations and average cited pages 0 in the displayed 15 October–27 November period. These are historical baselines, not post-release outcomes. Both Google and Bing AI reporting should now be monitored directly, alongside cross-platform answer samples when available.

## Schema and performance

Schema.org validator reports zero errors and zero warnings on homepage, privacy and JWT tool pages. A real warning identified browserRequirements on SoftwareApplication; the entity was corrected to WebApplication, its applicable subtype. Page identities, organization links and truthful offers are retained. No reviews or ratings were invented to gain software rich-result eligibility.

Final local Lighthouse 13.6.0 mobile runs against production:

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---|---|---|
| Homepage | 100 | 100 | 100 | 100 | 1.0 s | 40 ms | 0 |
| App | 93 | 100 | 100 | 100 | 0.9 s | 330 ms | 0 |

These are individual local lab runs using Lighthouse's mobile simulation. They are not directly comparable to earlier PSI remote runs, do not establish field INP/CWV, and do not predict rankings. The PageSpeed website returned resolution errors during this release; saved error captures document that failed method. Successful local reports have no runtime error.

Homepage initial JS is now about 74.49 KB (Vite gzip 28.47 KB), down from about 255.40 KB (Vite gzip 89.23 KB). The lightweight catalog supplies marketing names/tier descriptions; the static demo avoids downloading every unpacker. Decoder implementations are still loaded for the interactive app. The app's overall capability and Pro gates remain intact; Pro pricing also now lists nested unpacking, archives and history from shared feature data.

See `production-release-summary.json`, `implementation-production.json`, schema captures and Lighthouse JSON reports for evidence. Initial post-release reports are preserved under `*-initial.json` to distinguish measurements before the catalog change.

## Follow-up release and plan completion

Latest version: `52ec457a-852d-475b-af82-af20322b83f3` (29 November 2026). This supersedes the first-wave version listed above and adds user-approved maintainer review attribution on five pages, robust unsupported JWT timing warnings and exact expiry-boundary handling, plus precise terms/history wording. The above Lighthouse measurements belong to the preceding first-wave release; they were not rerun for the small follow-up. Latest build sizes: homepage JS approximately 74.53 KB (gzip 28.48 KB), app 426.74 KB.

Verification: zero type/component diagnostics, 160 tests passed, build/SEO output checks passed, 39 production responsive checks, five reviewer-attribution checks, malformed-JWT and cached offline decoding checks, and 19/19 live HTTP/content checks. `review-followup-production.json`, `implementation-production-followup.json` and `live-check-2026-11-29.json` hold outcomes.

GSC stored inspection now reports `/app` **URL is on Google / Page is indexed**. No repeat request was sent. Complete available baseline tables and CSVs, with row-count assertions and 28-day comparison, are under `gsc-baseline-complete/` and `gsc-complete-*.json`. Nine Google AI Mode answers are captured; variability, factual errors and other-engine access limits are documented in `docs/seo-reviews/answer-engine-baseline.md`.

All presently actionable plan work and the initial expansion decision are complete. Future T25 review dates remain open; their runbook, local calendar and read-only monitoring command are ready. Extra pages remain conditional on evidence.

Final webmaster follow-up: Bing now reports sitemap **Success, 13 discovered URLs, zero errors/warnings** (`bing-sitemap-followup.json`). App stored inspection confirms a successful permitted smartphone crawl, Google-selected self-canonical and the new JWT learning page as referring page. The inspection discovery subsection still displays a temporary sitemap-processing message; no redundant submission was sent.

## Requested current-build publication

Latest production version: `d7713e8f-962a-46de-9bd8-dda778b8f670`. Fresh types, 160 tests and production build passed. All 19 live route checks and 19 served document/JS/CSS build-hash comparisons passed. See `production-deployment-2026-11-29.json` and `deployed-build-parity.json`.
