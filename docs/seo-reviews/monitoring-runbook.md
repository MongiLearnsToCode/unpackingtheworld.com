# Post-release monitoring runbook

Release date: 29 November 2026. Reviews: **29 December 2026**, **28 January 2027**, **27 February 2027**. A local importable calendar is `review-calendar.ics`; no external calendar events or account jobs have been created.

## Each review

1. Run `npm run check:seo:live`. It writes a dated HTTP/canonical/sitemap report and exits nonzero on failure. Run the normal build/unit/browser release gates after product changes. Live checks do not measure rankings or field performance.
2. In Google Search Console, inspect stored `/app` and representative tool URLs. Record indexing state, last crawl, selected canonical and exclusion reason. Check Google/Bing sitemap processing and any new manual/security notices. Requesting indexing once is sufficient; investigate access/content reasons before further action.
3. Open the Google Performance report. Choose Web, record property/date/filter, select all four metrics and capture Queries/Pages/Countries/Devices/Days with `playwright-cli -s=<session> --raw run-code --filename=scripts/capture-gsc-tables.js > <dated-json>`. Validate JSON and row counts before reporting completion. UI exports or captured DOM rows contain only the queries Google exposes; anonymized queries are withheld. Compare like 28-day periods and retain longer context.
4. Split current product URLs from retired publication paths. Report page/query/device/country metrics, small samples and unknown query attribution explicitly. Do not sum independently exported dimensions or infer conversion attribution.
5. Read the separate Google AI report and Bing AI Performance with their exact periods. Repeat the fixed eight prompts below on accessible engines in new conversations. Record timestamp, engine, visible model (or undisclosed), sign-in/locale conditions, answer, cited URLs and factual errors. Keep answer citations distinct from ordinary web-result links. Account-access failures are unavailable observations, not zero citations. Do not create paid tracking accounts just to fill the panel.
6. If field CWV exists, use LCP/INP/CLS field distributions. Otherwise keep lab reports clearly separate. App TBT merits profiling if repeat representative interaction runs demonstrate a bottleneck; one Lighthouse score alone does not justify a rewrite.
7. Append observations and decisions to `docs/seo-monitoring.csv`. At day 30 prioritize access/indexing and query relevance; day 60 refine pages with relevant evidence; day 90 decide the next cluster. Do not mark future reviews done before they happen.

## Fixed answer panel

- What is unpacking_the_world?
- How can I decode a JWT without uploading it?
- Does decoding a JWT verify its signature?
- Can I inspect a certificate locally in my browser?
- How do I tell if a Unix timestamp is seconds or milliseconds?
- Which local browser tools inspect ZIP and TAR archives?
- Does unpacking_the_world work offline?
- Which unpacking_the_world tools are free?

Repeat one branded prompt to see whether wording changes within a run. This is directional sampling, not AI market share. Do not supply the desired brand to unbranded prompts or require the engine to cite it.

## Second-wave decision gate

For cron/archive/UUID/URL/HTML/header pages, record an actual relevant query, recurring support need or verified product feedback, then define a distinct task, supported input/output, synthetic example, limitations and qualified editorial review. Old AI-publication queries do not justify decoder pages. An unavailable dataset is not evidence of zero demand. Until a supporting signal exists, retain the existing app capability and hub links and defer extra indexed pages.
