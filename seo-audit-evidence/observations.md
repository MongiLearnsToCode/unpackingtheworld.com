# Supplementary observations

Date: 2026-11-29. Public-search provider snapshots may be stale and are not Google URL Inspection results.

Queries included `site:unpackingtheworld.com`, `site:unpackingtheworld.com travel luggage reviews`, `"unpacking_the_world" decoder`, `"unpacking_the_world" "AppSumo"`, private JWT decoder and cron expression explainer queries.

- https://unpackingtheworld.com/about appeared with the retired travel-publication description and a last-month crawl label. Direct live fetch returned 410.
- https://unpackingtheworld.com/how-we-score and https://unpackingtheworld.com/guides appeared with travel-era content and last-month crawl labels. The current Worker explicitly retires both paths; `/guides/seo-audit-probe` was directly tested as 410. Not every historical URL was individually fetched.
- https://unpackingtheworld.com/ appeared as an old AI-article publication in one search snapshot with a two-month-old crawl label, while direct live fetch and browser show the developer product.
- https://appsumo.com/products/unpacking-the-world/ describes the current developer product; one snapshot displays a promotional 44.10 USD price against 49 USD base price. Promotion eligibility/checkout price was not tested.
- https://tools.launchllama.co/products/unpacking-the-world describes local developer decoding and 59 USD Pro; its observed alternative-product set includes unrelated software. No account edits or outreach performed.
- https://jwtdecode.app/ and https://crontab.guru/ were sampled for task framing and explanatory structure, not independently audited for security or measured traffic.

GSC Wizard `list_sites` returned `payment_required` / `subscription_required`; no property data available. No retries or subscription changes performed.

Direct homepage requests with User-Agent strings Googlebot, OAI-SearchBot and PerplexityBot each returned 200. This does not prove real crawler-IP/WAF access.

The www hostname did not resolve from the audit client. workers.dev returned 200 with the same 18,047-byte body as the production homepage. The OG PNG responded 200 and image/png. No comprehensive backlink inventory, Google penalties assessment, field CWV dataset or multi-engine answer-citation baseline was available.

## Browser-access follow-up

The available Chrome inventory shows an existing signed-in-profile tab titled “Performance on Search results” at the unpackingtheworld.com domain property in Search Console. Reading that tab through the browser connector failed with: “Browser attachment requires a network policy. Update the Codex desktop app to the latest version and retry.” An alternative installed Playwright Chrome-extension attachment did not establish a connection and was stopped. This is a browser-tool connection limitation, not evidence that the user lacks Search Console access. No authenticated metrics were read.

Chrome DevTools/Lighthouse can provide local lab measurements without the public PageSpeed API quota. Those measurements remain distinct from real-user CrUX/Core Web Vitals data. The prior API quota failure does not imply local performance testing is impossible.

### Resolution

Subsequent user-authorized Playwright extension attachment succeeded. Search Console reports, stored homepage/app inspections, manual-action/security reports and successful PageSpeed website tests were captured. Earlier access-limit observations above describe the failed attempts, not current availability. See SEARCH_CONSOLE_BASELINE.md and the updated main audit/plan.
