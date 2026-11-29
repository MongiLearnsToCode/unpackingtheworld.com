# Audit evidence — 29 November 2026

Public production captures made for the SEO/AEO/GEO audit. Raw HTML is untrusted site content, retained as evidence rather than instructions. No pasted customer data, tokens or private review URLs were used.

- `home.html`, `home.headers.txt`: initial homepage response.
- `https___*.body` and matching header files: requested URLs encoded into filenames; non-followed redirects deliberately preserve first-response behavior. www DNS failed and has no successful body capture.
- `html-analysis.json`: parsed homepage/app metadata, headings, links, JSON-LD and existing local asset sizes. Existing dist was inspected, not rebuilt.
- `browser-check.js`, `browser-results.txt`: repeatable browser checks and resulting JSON for rendered schema, resource URLs, homepage widths, FAQ click, policy fragment and app. Run with installed `playwright-cli -s=seo-audit --raw run-code --filename=seo-audit-evidence/browser-check.js` after opening an isolated session.
- `browser-console.txt`: first-navigation CSP error showing blocked Cloudflare beacon injection; injection was not observed in every capture.
- `pagespeed-error.json`: public PageSpeed API quota error; not a performance result.
- `asset.headers.txt`: response headers for the referenced hashed landing JavaScript.
- `observations.md`: public-search and connector-access notes plus status checks not otherwise retained as structured captures.

The saved browser script only reads public pages and clicks the public FAQ link. Statuses and timestamps are point-in-time observations, not ongoing availability guarantees.

## Successful authenticated Playwright follow-up

The previous browser attachment limitation was overcome using the installed Playwright Chrome extension. `SEARCH_CONSOLE_BASELINE.md` summarizes the authenticated data and its periods. `gsc-performance-28days.txt`, `gsc-pages-28days.txt`, `gsc-followup.json`, `gsc-inspections.json`, `gsc-home-inspection.txt`, `gsc-app-inspection.txt`, `gsc-app-inspection.yaml` and `gsc-security.json` retain report evidence. The inspection JSON was replaced with completed results after waiting for both URL inspections.

`psi-home-mobile.txt`, `psi-home-desktop.txt` and `psi-app-mobile.txt` contain successful PageSpeed website results. The earlier API quota error remains as a record of that specific failed access method, not an outstanding barrier to lab testing. No field CWV dataset was available. These authenticated property captures should be treated as internal audit material.

## Implementation verification

`implementation-local.json` records 13 pages and 39 layout checks plus local navigation/privacy results; `implementation-mutations.json` records rejected output corruptions. `implementation-desktop.png` and `implementation-mobile.png` are local JWT guide captures. Product and deployment status is tracked in `docs/seo-implementation.md`; these captures are not production-release evidence.

## Production release — 29 November 2026

Start with [PRODUCTION_RELEASE.md](PRODUCTION_RELEASE.md) and [implementation status](../docs/seo-implementation.md). Final version is `f7fed3b2-d7ff-4734-877e-73be2a5c2c22`. Final evidence includes `implementation-production.json`, `implementation-keyboard.json`, `schema-release-final.json`, `production-release-summary.json`, `lighthouse-release-home-mobile.json` and `lighthouse-release-app-mobile.json`. Earlier `*-initial.json` reports precede the marketing bundle optimization.

Google and Bing submission confirmations and baseline captures are separate from indexing outcomes. `gsc-three-month-segments.json` has partial first-ten query/page/country tables and all three device rows; it is not a full export. Failed PSI UI attempts and Google Rich Results tool errors are retained to distinguish unavailable methods from successful local Lighthouse and Schema.org validation. Profile outcomes are in `docs/seo-profile-updates/status.md`.

## Plan follow-up completion

Latest deployed version: `52ec457a-852d-475b-af82-af20322b83f3`. See `review-followup-production.json`, `implementation-production-followup.json`, `live-check-2026-11-29.json`, `gsc-app-stored-followup.json` and `gsc-app-indexing-details-followup.json`. The app is now indexed according to stored inspection.

`gsc-baseline-complete/README.md` explains the complete exposed three-month/28-day captures and comparison; these supersede the partial baseline tables for completeness. `answer-google-ai-brand.json` plus `answer-google-ai-panel.json` preserve nine observations; other-engine access receipts are separate. The latest small follow-up did not rerun the earlier Lighthouse measurement. Human sign-off, expansion decision and future monitoring runbook are under `docs/seo-reviews/`.

Account email addresses in six Google Search Console UI snapshots were redacted before version control. Report metrics, dates, property and inspection outcomes are unchanged. Temporary Playwright session logs are excluded by `.gitignore`.
