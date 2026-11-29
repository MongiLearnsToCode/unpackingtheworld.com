# SEO, AEO and GEO audit — unpacking_the_world

Audit date: 29 November 2026 (Africa/Johannesburg). Site: https://unpackingtheworld.com/. Scope: current working tree, production HTTP responses, rendered browser behavior, public search results, authenticated Search Console and PageSpeed Insights. Updated after successful Playwright access on the same date. Companion: [implementation plan and task list](SEO_AEO_GEO_PLAN.md). Supporting captures: [evidence directory](seo-audit-evidence/).

## Executive assessment

The technical foundation is sound, but discoverability is constrained by a two-document site and an unsettled domain identity. Production serves useful prerendered content, self-referencing canonicals, a valid two-URL sitemap, permissive robots directives and homepage JSON-LD. There is no demonstrated site-wide indexing block.

The most consequential verified external finding is stale search content: searches still surface the former travel publication's `/about`, `/how-we-score` and `/guides` pages, plus an older homepage describing AI articles. Direct requests show that retired routes now return 410 and the homepage describes developer software. This is evidence of stale retrieved search records, not proof that production still serves those pages, a Google penalty, or a measured ranking loss.

Priorities:

1. Address the discovered-but-not-indexed `/app` URL and monitor the domain transition; preserve correct removal responses.
2. Correct privacy claims, external badge requests and blocked Cloudflare beacon injection.
3. Fix the homepage FAQ anchor/app-route collision; publish public policies at real paths.
4. Add a small, useful set of prerendered pages for specific developer tasks, beginning with JWT decoding.
5. Strengthen first-party identity, technical explanations, evidence and maintenance signals so search and answer engines have reliable material to cite.

No arbitrary overall SEO score is assigned. Authenticated Search Console and PageSpeed baselines are now available below. Keyword volumes, comprehensive backlinks, conversion rates and cross-platform AI citation share remain unavailable. GEO/AEO benefits are opportunities, not forecasts or guarantees.

## Method, context and limits

The product is a browser-based developer workspace for developers, security engineers and DevOps teams worldwide. Seven core decoders are free; Pro adds security, schedule, archive and workflow features. The likely organic objective is qualified tool use and Pro purchases while preserving the product's no-input-upload and no-analytics commitments. This objective is inferred from README, pricing, visible copy and `docs/site-positioning.md`.

Skills applied: `seo-audit`, `ai-seo`, `schema`, `site-architecture`, `content-strategy` and `playwright-cli`. Current external guidance was checked because some skill examples are outdated. In particular, training crawlers are distinct from search crawlers, and FAQ rich-result advice changed in 2026.

Evidence collected:

- Live GET responses and headers for homepage, app, sitemap, robots, llms, aliases, retired paths, a nonexistent path, HTTP and the workers.dev host.
- Parsed raw HTML titles, headings, metadata, links and JSON-LD; rendered-browser confirmation of homepage JSON-LD and app behavior.
- Browser checks at homepage widths 390, 768 and 1280 px; FAQ click and direct policy navigation. These are limited layout checks, not a full accessibility or device test.
- Source review of prerendering, route handling, public copy, feature entitlements, service worker and CI. The working tree already contained extensive user changes; those were audited as found and not modified.
- Public `site:` and branded searches, plus small JWT/cron competitor samples. Search-provider snapshots are not a Google index census or reproducible ranking study.

Access follow-up and remaining limits:

- GSC Wizard still returned `payment_required/subscription_required`, but Playwright successfully attached to Chrome and read the authenticated property. No subscription purchase was needed. Initial browser-connector attachment errors were overcome using Playwright.
- Public PageSpeed API returned HTTP 429, but the PageSpeed website successfully produced homepage mobile/desktop and app mobile Lighthouse reports through Playwright. Field data remains insufficient.
- Google stored URL Inspection was read for homepage and app. Bing coverage, a comprehensive backlink database, server bot-log export and repeated cross-platform answer panels were not obtained.
- Google Rich Results Test was not run. JSON validity and rendered presence do not establish Google rich-result eligibility.

## Production verification

| URL or check | Observed result | Interpretation |
|---|---|---|
| `/` | 200; 18,047 bytes raw response body | Useful static content and JSON-LD |
| `/app` | 200; 2,831 bytes raw response body | Static introduction, client-rendered tool |
| `/robots.txt`, `/llms.txt`, `/sitemap.xml` | All 200 | Discovery files accessible |
| `/app/` | 301 to `/app` | Correct normalization |
| `/app.html` | 301 to `/` | Wrong destination for an app alias |
| `/about` | 410 plus `X-Robots-Tag: noindex` | Retired publication page removed |
| `/guides/seo-audit-probe` | 410 plus noindex | Entire namespace retired; relevant to future routing |
| `/seo-audit-nonexistent` | 404 plus noindex | Correct non-soft-404 response |
| `http://unpackingtheworld.com/app?seo=audit` | 308 to same HTTPS path/query | Correct permanent HTTPS normalization |
| `https://www.unpackingtheworld.com/` | DNS resolution failed in audit client | No functioning www redirect observed; not an apex outage |
| workers.dev homepage | 200 with production-equivalent body | Public alternate host exists |
| Homepage with Googlebot/OAI-SearchBot/PerplexityBot UA strings | All 200 | No simple UA-string block; not proof of access from verified bot IPs |
| Homepage responsive checks | No horizontal overflow at 390/768/1280 | Limited positive mobile signal |

The sitemap lists only `/` and `/app`, both with 2026-11-28 lastmod values. Homepage/app canonicals match these URLs. Homepage title is 59 characters; app title is 29. Both have distinct descriptions, social metadata, `lang=en` and viewport tags. A single H1 exists in the checked initial and rendered views. Badge images have descriptive alt text and explicit dimensions. HTTPS, HSTS and a restrictive CSP are present.

## Authenticated baseline added through Playwright

See [baseline and limitations](seo-audit-evidence/SEARCH_CONSOLE_BASELINE.md) and raw captures in the evidence directory.

| Report | Captured result | Interpretation |
|---|---|---|
| Web performance, 31 Oct–27 Nov 2026 | 1 click; 267 impressions; 0.4% CTR; average position 27 | Leading pages/queries concern legacy AI articles, not the current tool |
| Page indexing, updated 23 Nov | 57 indexed; 42 not indexed | Historical domain totals; not a count of current developer-product pages |
| Exclusions | Canonical alternatives 25; 404 6; redirect 3; crawled not indexed 7; discovered not indexed 1 | Not all exclusions are defects; inspect affected URL groups |
| Sitemap | Success; submitted/read 28 Nov; 2 discovered URLs | Submission already complete; monitor processing/indexing |
| Homepage URL Inspection | Indexed; last crawl 29 Nov 2026 13:55:21 as Googlebot smartphone; fetch successful; crawl/indexing allowed | User canonical is homepage; Google-selected canonical is inspected URL |
| App URL Inspection | Not indexed: Discovered – currently not indexed; no crawl recorded | Concrete current-product indexing gap, separate from live HTTP health |
| Manual actions and security issues | Both reports show No issues detected | No reported manual-action/security blocker at capture time |
| Field CWV, updated 28 Nov | Insufficient 90-day usage for both mobile and desktop | No field pass/fail established |
| GSC Links | External 0 in report; internal 127, mainly homepage and old privacy-policy | Lagging/limited dataset; not proof of no actual external links |
| Generative AI beta, 28 Aug–27 Nov | 14 impressions; leading rows are legacy articles; homepage has 1 | Google-specific historical baseline, not current-product AI citation share |

The page-performance capture contains the first 10 of 28 rows; query capture contains the first 10 of 35 rows. GSC reports may exclude anonymized queries. Indexing and links reports lag and must not be interpreted as a live crawl inventory. The Google generative-AI report is available in this property; use it directly for subsequent monitoring.

### PageSpeed lab results

| URL/device | Performance | Accessibility | Best practices | SEO | FCP / LCP | TBT | CLS | Speed index |
|---|---:|---:|---:|---:|---|---|---|---|
| Homepage mobile | 100 | 96 | 100 | 100 | 0.9 s / 0.9 s | 0 ms | 0.002 | 0.9 s |
| Homepage desktop | 100 | 96 | 100 | 100 | 0.2 s / 0.2 s | 0 ms | 0.001 | 0.3 s |
| App mobile | 100 | 100 | 100 | 100 | 0.9 s / 0.9 s | 0 ms | 0 | 1.1 s |

Reports captured 29 Nov around 16:31–16:33 GMT+2, Lighthouse 13.6.0, HeadlessChromium 157. Mobile uses emulated Moto G Power / Slow 4G; desktop uses its documented custom throttling. These are individual initial-load lab runs, not interaction tests, statistical baselines or field INP measurements. A score of 100 does not establish search rankings, rich-result validity or AEO/GEO visibility. PageSpeed's agentic category passed 3 applicable checks; this is not an AI-citation score.

Homepage accessibility checks flag color-only links and identical-link-purpose concerns. Inspect affected links manually and add non-color cues and consistent names/destinations; verify with keyboard and contrast checks. Homepage diagnostics estimate 57 KiB unused JS and 6 KiB cache savings. App estimates 115 KiB unused JS and 15 KiB unused CSS. Treat these as low-priority optimization leads given the excellent initial-load results, not proof of a performance problem.

Sources: [homepage mobile report](https://pagespeed.web.dev/analysis/https-unpackingtheworld-com/i3e58oopqzrtfjmx80c58y?form_factor=mobile), [homepage desktop report](https://pagespeed.web.dev/analysis/https-unpackingtheworld-com/i3e58oopqzrtfjmx80c58y?form_factor=desktop), [app mobile report](https://pagespeed.web.dev/analysis/https-unpackingtheworld-com-app/srvafwtq1dddzq5l8f6ek4?form_factor=mobile).

## Findings

Priority: P1 = address early for trust, access, identity or material discoverability; P2 = next-stage improvement; P3 = conditional polish. No P0 production outage or confirmed universal indexing block was found. Each finding separates observed evidence from expected impact.

### F01 — Search snapshots retain former site identities

**Priority P1 · potential impact high · verified search/production discrepancy.** Public searches returned travel-era `/about`, `/how-we-score` and `/guides`, and an older AI-article homepage. `docs/site-positioning.md` documents the travel-to-developer transition. Live `/about` returns 410. This inconsistency can confuse people and retrieval systems; its effect on Google traffic is unknown.

**Follow-up:** authenticated 28-day performance confirms leading legacy AI-article pages, while the homepage has a successful 29 November crawl and selected canonical. This supports treating domain transition as an active monitoring task. The indexing report is older than that crawl.

**Recommendation:** inventory old indexed/linked URLs using GSC, Bing, exports and known historical sitemaps; monitor their live responses and index status. Keep 404/410 for content with no equivalent. Use redirects only where a genuinely equivalent replacement exists. Request recrawl of the current homepage through normal webmaster tools and correct important external profiles. Do not blanket-redirect legacy articles to the homepage or assume an instant identity reset. Verify actual penalties or manual actions in GSC before making any such diagnosis.

### F02 — Public privacy claims conflict with production requests

**Priority P1 · trust impact high · verified source and browser.** `src/lib/legal.ts` says there is no third-party image request; `public/llms.txt` repeats no third-party requests. The homepage embeds Product Hunt, DevPages and Nick Launches images, and the browser recorded those URLs. A browser console capture also shows an injected `static.cloudflareinsights.com` beacon blocked by `script-src 'self'`. It appeared during the first navigation; it was not present in every captured response.

**Recommendation:** disable automatic beacon injection in the responsible Cloudflare configuration, consistent with the current no-analytics promise. Replace remote badges with permitted local assets or text links; respect badge usage terms. Make privacy copy accurately distinguish local decoding, licensing/payment calls, ordinary hosting requests and optional history. This audit did not observe pasted input being uploaded, and the blocked beacon is not evidence that analytics executed successfully. Do not weaken CSP to enable it as an SEO fix.

### F03 — Homepage FAQ navigation replaces the landing page

**Priority P1 · usability impact medium/high · browser reproduced.** `LandingPage.svelte` uses `href="#faq"` for an on-page section. `TOOL_HASHES` in `src/lib/route.ts` includes `#faq`; `src/main.ts` switches to the app. After clicking, URL is `/#faq`, `.landing` is absent, the section is absent and H1 is `FAQ`. Landing head metadata remains.

**Recommendation:** give the landing section an unambiguous anchor such as `#questions`, reserving `/app#faq` for compatibility or moving support FAQs to a real path. Verify navigation, back/forward and JavaScript-disabled behavior. This does not erase the initial FAQ HTML from crawlers, but it breaks the intended interaction.

### F04 — Important policies exist only as app fragments

**Priority P1 · extraction/trust impact high · verified source, HTTP and browser.** Footer policy links and llms references use `/app#privacy`, `#terms` and `#refunds`. Fragment requests fetch `/app`; its initial HTML contains the generic decoder introduction. The rendered privacy page retains title `Decoder — unpacking_the_world` and canonical `/app`. Separate policy documents are not available to fetch-only consumers.

**Recommendation:** prerender `/privacy`, `/terms`, `/refunds` with accurate page heads and complete visible policy text. Keep existing fragment bookmarks working through client compatibility navigation. Use `/help` for support FAQ if needed. Public accessibility is required; indexing policies is a separate choice, not a promised ranking gain.

### F05 — Two canonical documents cover many distinct search intents

**Priority P1 · opportunity high · verified architecture, demand size unmeasured.** Sitemap and route/build configuration support only marketing and app documents. Format cards are short, unlinked descriptions. JWT, Base64, timestamps, certificates, cron and archive tasks lack their own useful landing pages.

**Recommendation:** build a `/tools` hub and a small first wave of complete pages: JWT decoder, Base64 decoder, Unix timestamp converter and X.509 certificate viewer. Add accurate examples, supported inputs, limitations, privacy explanation and a context-preserving CTA into the app. Label paid features clearly. Expand only after validating useful content and search behavior; do not generate thin keyword variants.

### F06 — New content namespaces can be accidentally served as Gone

**Priority P1 · implementation risk high · source and HTTP verified.** `worker/index.ts` retires `/guides/*`, `/resources/*`, `/blog/*`, `/reviews/*` and several familiar company paths before asset resolution. Publishing new content under these paths without changing routing would return 410, even if files exist.

**Recommendation:** use new `/tools/*` and `/learn/*` namespaces. Explicitly route intended new documents before broad retirement checks and retain a regression matrix for old URLs. Prefer a dedicated `/company` page to reusing the retired `/about` without a deliberate migration decision.

### F07 — Search targeting is broad and task explanations are shallow

**Priority P2 · opportunity medium/high · source and live copy verified.** The homepage title describes developer tools, while the H1 is the slogan “Paste anything.” The introduction provides context, so this is not missing topical content. `/app` has a generic decoder title and short static introduction. Neither document deeply answers format-specific questions.

**Recommendation:** make the homepage H1 explicitly identify private browser developer tools; retain the slogan as supporting copy. Consider title “Private JWT & Data Decoder Tools | unpacking_the_world”, subject to readability and actual search-query data. Assign broad product intent to `/`, interactive workspace intent to `/app`, and task intent to dedicated pages. Titles and descriptions should be useful and unique; fixed character counts are not ranking requirements.

### F08 — Strong claims need more visible technical evidence

**Priority P1 · trust/AEO impact high · verified copy.** The static demo says “Valid token, decoded in this tab”, while FAQ/terms say signatures are not verified. Static copy risks implying authenticated validity. Broad copy also claims most other decoder sites send inputs elsewhere without comparative evidence. There is no substantial first-party explanation of the privacy architecture or named maintainer in the reviewed public site copy.

**Recommendation:** say “JWT decoded; signature not verified”; avoid unsupported competitor claims. Publish a plain-English security/privacy explanation, instructions for checking network behavior with synthetic examples, supported algorithms/formats and explicit verification limits. Add accurate maintainer identity, support contact and maintenance history. Cite technical specifications in educational pages; do not imply an independent security audit unless one exists.

### F09 — AEO content provides product facts but few reusable technical answers

**Priority P2 · opportunity high · verified content inventory.** Seven product FAQs, clear pricing, supported archives and no-upload explanation are useful. Missing substantive answers include JWT decoding versus verification, Base64url padding/UTF-8 limits, timestamp seconds versus milliseconds, certificate parsing versus trust validation, cron timezone/DST behavior and archive safety limits in normal visible marketing content.

**Recommendation:** answer these questions within useful task pages using direct explanatory paragraphs, worked synthetic examples and relevant tables. Link to RFC/specification sources and expose real review dates. Keep answers in the initial HTML. Do not split prose into artificial fragments or create parallel bot-only content.

### F10 — JSON-LD exists; rich-result eligibility must be distinguished

**Priority P2 · entity clarity impact medium · raw and rendered markup verified.** Homepage contains SoftwareApplication, WebSite, Organization and seven FAQ questions. FAQ data comes from the same source as visible text. SoftwareApplication offers use 0/59/49 USD. The application has no `review` or `aggregateRating`, which Google's current software-app documentation requires for that rich-result feature. Organization lacks a stable ID and verified profile links; the app page has no JSON-LD.

**Recommendation:** retain truthful software/entity markup, connect organization/publisher identifiers and add only verified `sameAs` links. Use the actual product icon for an appropriate logo. Link offers to corresponding public pricing/purchase information and distinguish channels/promotions. Add WebPage/SoftwareApplication references on relevant pages and breadcrumbs when hierarchy exists. Validate with schema tools and Google's test. Never fabricate ratings to satisfy eligibility.

**Current guidance correction:** Google says FAQ rich results stopped appearing from 7 May 2026. Existing FAQPage markup may remain for semantic description, but expanding it is not a Google rich-result growth project. See [Google documentation updates](https://developers.google.com/search/updates). Neither valid schema nor an llms file guarantees AI citation.

### F11 — Alternate-host and alias normalization is incomplete

**Priority P2 · technical impact medium · HTTP verified.** workers.dev serves an identical homepage rather than redirecting, although its canonical points to the main domain. `/app.html` redirects to `/` in code and production, while README says it redirects to `/app`. www DNS failed from the audit client.

**Recommendation:** redirect public alternate production hosts to the canonical origin while preserving path/query; ensure preview and operational URLs have a deliberate policy. Correct `/app.html` to `/app`. Decide whether www should be supported and configure valid DNS/TLS/redirect if so. Canonical tags already mitigate duplicate-host signals; no duplication penalty is established.

### F12 — Sitemap lastmod reflects every build, not content changes

**Priority P2 · impact low/medium · source verified.** `scripts/prerender.mjs` writes `new Date()` for both URL modification dates on every build. Current dates alone are not false; repeated unrelated deployments would make them unreliable.

**Recommendation:** derive lastmod from meaningful document/content updates, or omit it until accurate tracking exists. Keep only canonical, indexable successful URLs in the sitemap. Add new tool/learning pages when published. Confirm submission and processing in webmaster tools; HTTP availability does not prove submission.

### F13 — Initial-load performance is excellent; optimization is lower priority

**Priority P3 · potential impact low/conditional · excellent lab results, field data insufficient.** Local built assets include landing JS 254,436 bytes (~87,701 gzip), app JS 246,428 (~86,219 gzip) and CSS 106,862 (~15,841 gzip). Browser resource URLs match these asset names. Landing page avoids loading the app chunk on the checked navigation. Both Latin variable fonts load; footer badges cause external requests. `/theme.js` is a synchronous head script. The checked hashed JS asset uses revalidation rather than a long immutable browser lifetime.

**Follow-up:** homepage mobile/desktop and app mobile all score 100 for initial-load performance and SEO in PageSpeed. No CrUX field dataset is available. Review homepage accessibility warnings separately.

**Recommendation:** preserve these results and collect comparable runs after meaningful changes. Analyze UI SDK/landing imports, needed CSS/font weights/subsets and safe caching of hashed assets only where measured benefit justifies the work. Self-host/lazy-load permitted below-fold badge images. Investigate theme-script cost before changing it, preserving flash-free themes. Do not treat byte size or this desktop browser trace as a Core Web Vitals failure. Use 75th-percentile field targets LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1, segmented appropriately; Lighthouse cannot establish field INP.

### F14 — Measurement and SEO regression coverage are incomplete

**Priority P1 · decision-making impact high · authenticated baseline and CI reviewed.** CI verifies presence of headings/JSON-LD and missing prerender placeholders, but not metadata uniqueness, route statuses, FAQ navigation, sitemap parity or policy rendering. Search baselines and the property’s Google generative-AI beta report are now captured; cross-platform AI citation baselines remain unavailable. Product explicitly promises no analytics.

**Recommendation:** use GSC/Bing and privacy-conscious aggregate infrastructure data before considering on-site measurement. Do not silently add analytics. Create meaningful checks for canonical/status/sitemap contracts and the demonstrated routing bug. Maintain a fixed cross-engine answer-query panel with dated citations and manually reviewed factual accuracy. Bot UA strings alone do not verify crawler identity, and query length is not evidence that an AI Overview appeared.

### F15 — External authority is early and partially inconsistent

**Priority P2 · opportunity medium/high · limited public observations.** AppSumo and Launch Llama describe the current developer product. Launch Llama's observed alternatives include unrelated products. AppSumo's snapshot shows a promotional price below the on-site 49 USD base deal price. GSC reports 0 external links in its current dataset, despite observed public listings; no comprehensive backlink inventory or authority score was measured.

**Recommendation:** verify/correct high-value existing profiles, product category, actual alternatives, core capabilities and channel-specific price wording. Keep “check current pricing” and avoid promising static third-party promotions. Use useful developer explanations and reproducible privacy demonstrations to earn editorial references. Ask for profile corrections only through authorized channels; this audit sent no outreach. Directory badges are not evidence of strong editorial authority.

### F16 — llms and crawler documentation needs accurate maintenance

**Priority P3 · impact low/conditional · verified files.** robots permits all crawlers, including OAI-SearchBot via wildcard, although it explicitly names GPTBot. This is not an OAI-SearchBot block. `llms.txt` is accessible and informative, but points to fragment-only policies, repeats the inaccurate request claim and is maintained separately from product data. Google-Extended permission is separate from Google Search inclusion.

**Recommendation:** keep crawler policy understandable, distinguish training permission from search discovery, and check WAF rules against real crawler traffic. Generate factual llms content from shared product data where practical; point to real public policy/task pages. Treat llms.txt as an optional aid, not a required ranking protocol. No current need for llms-full, WebMCP, a hosted decoding API or extensive agent-only infrastructure was demonstrated.

### F17 — The current app is discovered but not indexed

**Priority P1 · discovery impact high · authenticated URL Inspection verified.** Stored inspection for `https://unpackingtheworld.com/app` says “URL is not on Google” and “Discovered – currently not indexed”. Last crawl, fetch/indexing permissions and selected canonical are N/A because no crawl is recorded. The successful sitemap identifies the URL. No referring page is detected in the inspection, although the live homepage visibly links to it; this is a stored discovery signal, not proof that links are absent.

**Recommendation:** verify live fetch/rendering and index directives after any changes, retain descriptive crawlable homepage links and sitemap inclusion, and use a normal live test/indexing request when ready. Monitor the stored inspection over subsequent weeks. Keep useful public tool explanations in initial HTML. Do not infer a robots block or penalty from this status, or repeatedly resubmit in place of improving/validating the page. The audit read stored inspection only; it did not submit indexing requests.

## Search intent, AEO and content opportunity map

These are hypotheses grounded in product capability and small public search samples. Volumes, difficulty and expected traffic are unknown.

| Pillar | Initial destination | Intent / example query | Distinct evidence or answer needed |
|---|---|---|---|
| Private token and encoding inspection | `/tools/jwt-decoder` | Use a decoder; “decode JWT without uploading” | Working local decode path, claims example, no signature verification |
| Private token and encoding inspection | `/tools/base64-decoder` | Use a decoder; “decode Base64url” | Actual encoding support, padding/text/binary limitations |
| Time and identifiers | `/tools/unix-timestamp-converter` | Use a converter; “Unix timestamp seconds or milliseconds” | Units, UTC/local display, ambiguity and supported ranges |
| Security inspection | `/tools/certificate-viewer` | Inspect X.509; “view certificate SANs locally” | Pro label, supported PEM/DER inputs, parsing vs trust validation |
| Time and schedules, second wave | `/tools/cron-expression-explainer` | Explain schedule and next runs | Supported dialect, seconds fields, timezone/DST, Pro status |
| Archives, second wave | `/tools/archive-viewer` | Inspect ZIP/TAR/TAR.GZ locally | Supported formats, expansion caps, preview/download limits, Pro status |
| Supporting education | `/learn/jwt-decoding-vs-verification` | Understand an authentication caveat | RFC-grounded explanation, synthetic example, reviewer/date |
| Product trust | `/security`, `/company`, `/privacy` | Evaluate who operates the tool and what leaves the device | Accurate ownership, request inventory and verification procedure |

Sampled competitors: [jwtdecode.app](https://jwtdecode.app/) has a specific task title, explanatory material and optional verification claims; [crontab.guru](https://crontab.guru/) combines an editor with syntax reference. This is a content/intent comparison only. It does not verify their security claims or establish their traffic. Do not repeat third-party allegations about jwt.io uploading input without direct evidence.

## What does not need a separate project now

- No multilingual implementation is present: hreflang/localized URLs are not required for this English worldwide product.
- Local Business Profile, Merchant Center and travel-affiliate SEO are not current product priorities.
- No mass blog, faceted navigation system or crawl-budget program is justified by two documents.
- No need to change the brand's underscores or existing main URLs solely for SEO.
- No documented requirement for special AI schema, bot-only copy or allowing training crawlers to qualify for search.
- No evidence supports buying links, bulk directory submissions, fabricated reviews or replacing correct 410s with irrelevant redirects.

## Primary references and interpretation

1. [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features): ordinary search eligibility and useful accessible content remain the foundation; no special AI markup is required. AEO/GEO recommendations are editorial and discovery improvements, not guaranteed inclusion mechanisms.
2. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots): OAI-SearchBot serves search discovery; GPTBot training controls are independent. This corrects overly broad crawler claims in some marketing checklists.
3. [Google crawler documentation](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers): Google-Extended is distinct from Google Search crawling.
4. [Google: software application structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app): consult current feature-specific requirements before promising software rich results.
5. [Google documentation updates](https://developers.google.com/search/updates): FAQ rich results were deprecated effective 7 May 2026; the documentation was later removed.
6. [Google: build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): accurate modification dates and canonical URL selection matter.
7. [Google: HTTP status codes](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes): removal responses and persistent errors affect crawling/indexing over time.
8. [web.dev: Web Vitals](https://web.dev/articles/vitals): field performance metrics and thresholds; the audit obtained no qualifying field dataset.

Source observations are dated to this audit. Search-result excerpts may predate production and cannot establish a platform's present selected canonical or index status. See the implementation plan for task dependencies, acceptance criteria and a 90-day review process.

## Implementation follow-up

29 November 2026: first-wave fixes and 13 public documents are now deployed and verified in production after user authorization. Cloudflare RUM is off; www/TLS/redirects work. Google accepted 13 sitemap URLs and an app indexing request; Bing accepted the expanded sitemap and is processing it. Historical findings above remain the audit baseline. See [implementation status](docs/seo-implementation.md) for delivered work, performance/schema evidence, profile corrections and remaining monitoring/editorial limits.

Follow-up on the same date: complete available GSC tables/CSVs and prior-28-day comparison captured; stored `/app` inspection now confirms indexing. User-approved maintainer factual/editorial review is visible on company/security/privacy/JWT pages. A focused JWT robustness/boundary fix passed three new regression tests; latest release has 160 passing tests and passing production checks. Nine Google AI Mode samples show variable product recognition; other-engine access limits and the decision to defer unsupported expansion are documented. Only future review observations remain open; see the current plan and `docs/seo-reviews/`.
