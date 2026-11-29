# SEO implementation and release status

29 November 2026. First-wave implementation is deployed to production following explicit user authorization. Latest Worker version: `d7713e8f-962a-46de-9bd8-dda778b8f670` (requested publication of the current verified build). Previous follow-up version: `52ec457a-852d-475b-af82-af20322b83f3`. Preceding first-wave version: `f7fed3b2-d7ff-4734-877e-73be2a5c2c22`. Existing work was preserved during implementation. The completed application, audit and release records are included in the subsequent Git handoff.

## Delivered

13 canonical documents now cover the homepage, interactive app, tools hub, four task pages, JWT decoding/verification explanation, company, security and three policies. Shared route/content contracts generate useful initial HTML, unique metadata, self-canonicals, linked entity schema, sitemap and llms summary. Public pages work without JavaScript. Legacy policy fragments remain compatible; FAQ navigation and app aliases are corrected. www and workers.dev redirect securely to the apex while preserving path/query. Retired URLs remain 410 and unknown URLs 404.

Decoding, expiry and certificate trust claims are precise. Remote badges were replaced with text links, CSP images are self/data only, and Cloudflare RUM was disabled and read back off. Clean-context production checks observed no unintended external requests. Synthetic decoding did not transmit the input.

Marketing no longer imports every decoder. Homepage initial JS fell from approximately 255.40 KB to 74.53 KB (Vite gzip approximately 89.23 KB to 28.48 KB). Decoders load with the interactive app; combined app capability remains intact.

## Verification

- `npm run check`: zero errors/warnings; `npm test`: 160 passed; `npm run build`: passed, including independent SEO output checks. OpenSSL certificate fixtures required subprocess permissions for the test run.
- Final production: 39 responsive checks across 13 documents at 390/768/1280 px passed, with one H1, no overflow or page errors. FAQ, legacy navigation, app entry, no-JS information and synthetic Base64 decoding passed. Keyboard skip-link checks passed on homepage, JWT guide and privacy.
- Independent checks reject wrong canonicals, missing body/H1 and sitemap drift. HTTP/TLS checks confirm intended status/redirect contracts.
- Schema.org validator: zero errors and warnings on homepage, privacy and JWT tool. Corrected `browserRequirements` by using WebApplication. No fabricated ratings. Google's Rich Results Test returned “Something went wrong / Log in and try again”; no successful Google rich-result validation is claimed.
- Preceding first-wave local Lighthouse 13.6.0 mobile runs against production: homepage 100 performance; app 93. Both scored 100 accessibility, best practices and SEO. Homepage LCP 1.0 s/TBT 40 ms/CLS 0; app LCP 0.9 s/TBT 330 ms/CLS 0. These are single simulated lab runs, not field CWV or INP. PSI's website returned resolution errors; those failed attempts are preserved separately.

## Webmaster and profile outcomes

Google accepted the expanded sitemap, reporting Success and 13 discovered URLs. Live `/app` inspection says available to Google and indexable; one indexing request was accepted into its priority crawl queue. Follow-up stored inspection on 29 November now confirms **URL is on Google / Page is indexed**; no repeated indexing request was sent.

Bing's existing property is accessible. Its expanded sitemap now reports Success with 13 discovered URLs and zero errors/warnings; the previous two-URL count is historical. Baseline search: 0 clicks/15 impressions, displayed 14 October–27 November. AI baseline: 0 citations, displayed 15 October–27 November.

Google baseline: 1 click/267 impressions over 31 October–27 November; 2 clicks/544 impressions over 28 August–27 November. Complete available captures now include 86 queries, 45 pages, 48 countries, 3 devices and 92 days, with all four metrics, plus complete 28-day tables and CSVs. The preceding 28 days had 0 clicks/49 impressions; current 28 days had 1/267. Query withholding and different aggregation prevent row sums from reconciling to every property total. See [baseline](../seo-audit-evidence/gsc-baseline-complete/README.md). Google AI beta has 14 impressions over three months, mainly legacy publication content. Segment legacy and current product pages going forward.

Launch Llama's exact alternatives and pricing edits were user-approved, applied and read back. AppSumo and Product Hunt describe the current product. The user confirmed Explee was corrected. No actionable stale DevPages/Nick Launches profile was verified. See [profile record](seo-profile-updates/status.md); no outreach was sent.

## Remaining tasks

| Tasks | Status / next action |
|---|---|
| T01 | Complete available baseline tables/CSVs and 28-day comparison captured; native download failure and withheld queries documented. |
| T02–T08, T10–T17, T19–T24, T28 | First-wave implementation and relevant release verification complete; retain ongoing content/profile checks. |
| T09 / T18 | Explicit maintainer factual/editorial sign-off received; named attribution live on five reviewed pages. Specification/code checks and three JWT regression tests completed. No independent certification claimed. |
| T27 | Stored inspection now confirms app indexed. Continue routine observation under T25. |
| T25 | Deployment and initial nine-answer Google AI Mode baseline complete; future 30/60/90-day reviews remain open. |
| T26 | Initial evidence review complete: retain 13 documents and defer extra pages; decision and candidate gates recorded. |

Suggested reviews: 29 December 2026, 28 January 2027 and 27 February 2027. Record results in [monitoring CSV](seo-monitoring.csv). A local importable calendar and read-only `npm run check:seo:live` command are ready; no external calendar jobs were created. Repeated answer-engine samples should record date, engine/model, prompt, cited URL and sample count; nine Google AI Mode samples are captured with identity variability and factual errors recorded. Perplexity/Copilot and paid tracking access were unavailable; no representative cross-engine citation panel is claimed. Verified crawler-IP traffic logs were not measured.

## Release evidence and rollback

See [production release record](../seo-audit-evidence/PRODUCTION_RELEASE.md) and [plan](../SEO_AEO_GEO_PLAN.md). Final production browser results, schema captures, Lighthouse JSON and webmaster submission confirmations are in `seo-audit-evidence/`.

Previous production version before this implementation: `d368a33d-1af9-4222-a1e3-af5bcf38d2b1`, deployment `f730f932-6867-49d6-abba-47f21484fdea` (28 November 2026 22:59:45 UTC). Use normal Wrangler rollback if necessary and check custom-domain configuration separately; Worker rollback alone may not remove a provisioned domain. RUM should remain off.

## Follow-up completion

Malformed/non-numeric JWT timing claims now produce warnings while preserving raw payloads; expiry is reached at the exact NumericDate boundary. Terms correctly describe decoded headers/payloads, and optional local history no longer conflicts with recovery wording. Final production follow-up passed 39 responsive checks, five reviewer-attribution checks, synthetic malformed-input handling, cached offline decoding and 19/19 live HTTP/content checks with no page errors or input transmission. Type/build checks passed; 160 tests passed.

See [editorial sign-off](seo-reviews/editorial-signoff.md), [answer baseline](seo-reviews/answer-engine-baseline.md), [expansion decision](seo-reviews/expansion-decision.md) and [monitoring runbook](seo-reviews/monitoring-runbook.md). Only time-dependent T25 reviews remain open in the plan; later expansion is conditional on evidence.

Stored app inspection also reports successful Googlebot smartphone fetch, crawl/index permission, a self-selected canonical and the new JWT learning page as a referring page. Its discovery subsection still shows a temporary sitemap processing message; this does not negate the indexed status or the separate successful 13-URL sitemap submission. Retain it for the next report refresh rather than resubmitting. Bing's follow-up now reports Success with 13 discovered URLs and zero errors/warnings.
