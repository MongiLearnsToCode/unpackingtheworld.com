# SEO, AEO and GEO implementation plan

Prepared 29 November 2026. Based on [audit findings F01–F17](SEO_AEO_GEO_AUDIT.md). First-wave implementation is deployed and verified in production, including the www domain. Google and Bing submissions are complete; indexing and later monitoring remain. See [implementation status](docs/seo-implementation.md). Estimates below describe original effort assumptions, not remaining work or traffic forecasts.

## Delivery strategy and priorities

First restore consistent public facts, navigation and measurement. Next introduce real public document routes and a reusable prerender model. Then publish four useful task pages and one substantive technical explanation. Expand only once those pages work, remain accessible and produce interpretable search data.

Use the existing lightweight Svelte/Vite/Worker architecture unless routing needs materially change. A framework migration is not a prerequisite. Preserve browser-local decoding, clear Free/Pro boundaries, security headers, offline behavior and existing private fragment links. Keep pasted inputs out of URL paths, queries, logs, analytics, tests and shared audit material.

P1 means an early trust/access/identity issue or material discovery opportunity; P2 is subsequent improvement; P3 is optional polish. No P0 was found. Owner roles below are suggestions for assignment, not people already committed to work.

## Phases and release gates

| Phase | Suggested window | Deliverable and gate | Rough effort |
|---|---|---|---|
| A: baseline and urgent corrections | Days 1–3 | Access/export baseline; FAQ works; request claims match production; app alias corrected | 2–4 days |
| B: public document foundation | Week 1–2 | Reusable prerender/head/routing model; real policies/security/company pages; canonical host policy | 4–7 days |
| C: first content release | Weeks 2–4 | Tools hub, four distinct task pages, one reviewed learning page, navigation/schema/sitemap updates | 6–10 days |
| D: verification and iteration | Weeks 4–6 | Production response/render checks, performance baseline, corrected profiles, index monitoring | 2–4 days |
| E: measured expansion | Days 45–90 | Reprioritize second-wave tools using actual queries, indexing and answer observations | 2–5 days initially |

Total initial program: approximately 16–30 person-days plus ongoing editorial and measurement work; phase estimates overlap. Shipping can be incremental. Search engines control discovery and recrawl timing, so elapsed weeks are review windows rather than promised indexing dates.

## Detailed task list

Checked tasks indicate first-wave implementation and relevant verification completed. Unchecked tasks retain explicit measurement, human editorial or time-dependent work. Detailed outcomes and limitations are in [release status](docs/seo-implementation.md).

### A. Baseline and urgent corrections

- [x] **T01 · P1 · F01/F14 — Complete webmaster baselines (done; maintenance continues under T25).** Owner: founder/SEO; 0.5–1 day. Initial direct GSC baseline is saved: 28-day performance, indexing, sitemap, stored homepage/app inspection, CWV, links and Google generative-AI report. Continue with direct GSC and Bing access or exports; GSC Wizard subscription is optional. Record verified property, submitted sitemaps, indexing exclusions, selected canonicals for `/` and `/app`, manual actions/security notices and last crawl dates. Export up to 90 days of page/query/device/country data, with a 28-day comparison when sufficient history exists. Separate legacy URLs from developer-product URLs. **Accept:** dated baseline file with data sources, periods, filters and explicit missing fields. **Dependency:** GSC access is now available through Playwright; Bing access and search/AI baselines are now captured. Complete captures now include all exposed three-month and 28-day query/page/country/device/day rows, all four metrics and a preceding-28-day comparison from daily data. See [complete baseline](seo-audit-evidence/gsc-baseline-complete/README.md). Native download timed out; validated DOM capture and CSV conversion completed instead. Independent coding tasks can proceed.

- [x] **T02 · P1 · F02 — Remove request/claim inconsistencies.** Owner: engineer + founder; 0.5–1 day. Inspect Cloudflare automatic analytics/beacon settings and disable the source of the observed injection. In `src/lib/components/LandingPage.svelte`, replace external badge images with allowed local assets or text links. Update `src/lib/legal.ts`, `public/llms.txt`, app fallback copy in `scripts/prerender.mjs` and any affected README claims to match actual behavior. **Accept:** clean-profile homepage and app navigations show no unintended badge or analytics requests, no blocked beacon console entry, and accurate distinction between local decoding and licensing/checkout requests. Retain restrictive CSP; do not claim zero networking.

- [x] **T03 · P1 · F03 — Fix FAQ route collision.** Owner: engineer; 0.25–0.5 day. Rename landing anchor and link consistently, e.g. `#questions`, in `LandingPage.svelte`; review `src/lib/route.ts` and `src/main.ts`. Retain `/app#faq` compatibility until migrated. **Accept:** landing nav reaches the visible FAQ section without replacing the landing page; direct link, reload and browser back/forward work; the FAQ remains in initial HTML.

- [x] **T04 · P1 · F08 — Correct token and competitor claims.** Owner: engineer/editor; 0.25–0.5 day. Replace the static demo's “Valid token” with decoding-only language and ensure the hydrated demo is equally precise. Review language about competing sites and remove unsupported generalizations. **Accept:** homepage, app, FAQ and terms consistently distinguish decoding, expiry interpretation, cryptographic verification and certificate trust. Use synthetic examples only.

- [x] **T05 · P2 · F11 — Correct app alias and documentation.** Owner: engineer; 0.25 day. In `worker/index.ts`, handle `/app.html` separately and redirect to `/app`; keep `/index.html` normalization deliberate. Resolve README mismatch. **Accept:** production GET/HEAD return one permanent redirect to the intended document; routing tests assert destination and applicable query policy.

### B. Public document foundation

- [x] **T06 · P1 · F04/F05/F06 — Design reusable public page generation.** Owner: engineer; 1–2 days. Extend `src/entry-server.ts` and `scripts/prerender.mjs` with a route/content manifest defining title, description, canonical, robots, body, schema and meaningful modification date. Create reusable Svelte public-page components rather than copying the landing template. **Accept:** emitted pages have useful no-JS body content, escaped metadata, unique heads and no leftover placeholders; hydration/client navigation preserves document identity.

- [x] **T07 · P1 · F06 — Integrate new paths with Worker and client routing.** Owner: engineer; 0.5–1 day. Explicitly serve new public routes before legacy retirement checks; do not allow `src/main.ts` to turn every non-root URL into the decoder. Keep old `/guides/*`, `/blog/*`, `/resources/*` and retired pages Gone unless a specific equivalent migration is justified. **Accept:** route matrix distinguishes current 200, intended aliases, legacy 410 and unknown 404; `/tools/*` and `/learn/*` load correct initial and hydrated pages. **Depends:** T06.

- [x] **T08 · P1 · F04 — Publish real policy documents.** Owner: engineer + founder; 0.5–1 day. Prerender `/privacy`, `/terms`, `/refunds`; update footer and llms links. Preserve `/app#privacy`, `#terms`, `#refunds` via compatibility navigation without treating fragments as server redirects. **Accept:** each new route returns its own complete policy without JS, title and self-canonical; old links still reach appropriate content; visible text agrees with T02. **Depends:** T02, T06–T07.

- [x] **T09 · P1 · F01/F08/F15 — Publish first-party identity and security evidence.** Owner: founder/editor + engineer; 1–2 days. Add `/company` with accurate maintainer identity and support, and `/security` documenting input locality, license/payment exceptions, opt-in history, share-link disclosure, parsing/verification limits and a reproducible synthetic-data network-check procedure. Show real review dates. **Accept:** reviewer signs off factual accuracy against code and production behavior; no fabricated audit credentials, contact addresses or certifications. **Completed:** maintainer expressly approved company/security/privacy facts and attribution; see [sign-off](docs/seo-reviews/editorial-signoff.md). **Depends:** T02, T06–T07.

- [x] **T10 · P2 · F11 — Normalize alternate hosts.** Owner: infrastructure engineer; 0.5–1 day. Decide the public www and workers.dev policies, then configure DNS/TLS and redirects where appropriate. Handle canonical hostname early in Worker routing, preserving paths and query strings. Keep local and intentional previews functional. **Accept:** public alternates resolve securely and redirect once to the chosen origin; no loop; apex APIs and static files continue to work. Document any intentionally retained preview URL.

- [x] **T11 · P2 · F12 — Generate an accurate sitemap.** Owner: engineer; 0.25–0.5 day. Generate from the public route manifest. Use meaningful content update dates or omit lastmod. Include indexable canonical pages; exclude fragments, private activation URLs, checkout/API routes and errors. **Accept:** every `<loc>` returns 200 and matches its canonical; all intended discovery pages appear; unrelated deployments do not falsely advance dates. **Depends:** T06–T08; repeat as content is released.

### C. Content and answer readiness

- [x] **T12 · P2 · F05/F07 — Approve keyword-to-page map and homepage copy.** Owner: editor/SEO; 0.5–1 day. Use the opportunity map below, refining with T01 data and current search samples. Assign one primary intent per URL. Write descriptive homepage H1/title and distinct app title without duplicating each tool page's target. **Accept:** approved map, titles/descriptions and user purpose for every first-wave URL; no invented search volumes or cannibalization claims.

- [x] **T13 · P1 · F05/F09 — Build the task-page template and `/tools` hub.** Owner: engineer/editor; 1–2 days. Template includes task-specific H1, direct explanation, supported input/output, functional app entry or embedded tool, synthetic example, caveats, Free/Pro label, privacy summary and related links. Hub lists capabilities accurately. Never put input data in a query to preserve preselected formats. **Accept:** page works without JS as documentation and with JS as a useful route to the requested tool; one substantial page is reviewed before duplicating the template. **Depends:** T06–T07, T12.

- [x] **T14 · P1 · F05/F09 — Publish JWT decoder page.** Owner: editor + engineer; 1–1.5 days. `/tools/jwt-decoder`: explain header/payload/signature, claims, expiry and unverified content; show a harmless example with stable explanations. Link to the learning page and app. **Accept:** accurate results and visible warning; useful complete initial HTML; JWT format selection works; no implication of verification or token safety. **Depends:** T13.

- [x] **T15 · P1 · F05/F09 — Publish Base64 decoder page.** Owner: editor + engineer; 0.5–1 day. `/tools/base64-decoder`: Base64/Base64url support, padding, text/binary boundaries and decoding errors as implemented. **Accept:** distinct examples and useful content rather than cloned JWT copy; tested synthetic input reaches the right tool. **Depends:** T13.

- [x] **T16 · P1 · F05/F09 — Publish timestamp page.** Owner: editor + engineer; 0.5–1 day. `/tools/unix-timestamp-converter`: supported seconds/milliseconds and date formats, UTC/local behavior and ambiguity warnings grounded in `timestamp.ts`. **Accept:** sample outputs match actual implementation and timezone assumptions are explicit. **Depends:** T13.

- [x] **T17 · P1 · F05/F09 — Publish certificate viewer page.** Owner: editor + engineer; 0.5–1 day. `/tools/certificate-viewer`: supported certificate input encodings, subject/SAN/expiry interpretation and trust-validation limits, verified against parser behavior. **Accept:** Pro status is visible before the CTA; screenshots/examples contain synthetic or public non-sensitive material; no promise of free cryptographic verification. **Depends:** T13.

- [x] **T18 · P2 · F08/F09 — Publish one reviewed technical explanation.** Owner: technically qualified editor; 1–1.5 days. `/learn/jwt-decoding-vs-verification`: concise direct answer, worked example, signatures/trust distinction, RFC 7519 and relevant JOSE references. Include named reviewer, genuine review date and related tool links. **Completed:** user-approved attribution “Sandile Mongi Dlamini, maintainer”, dated 29 November 2026; first-party factual/editorial review, not independent certification. **Accept:** explanations checked against specifications and tool behavior; source links support specific assertions; no generic filler or unsupported security advice. **Depends:** T09, T14.

- [x] **T19 · P2 · F05/F09 — Connect navigation and contextual links.** Owner: engineer/editor; 0.5 day. Link homepage format cards to published pages, hub to spokes, spokes to related explanation/tool and trust pages, and explanation back to tool. **Accept:** each published task page has at least one descriptive inbound link and is reachable within roughly two clicks from homepage; no link points to an unpublished or retired route. **Depends:** T13–T18.

- [x] **T20 · P2 · F10 — Refine and validate entity/schema output.** Owner: engineer; 0.5–1 day. Add stable organization ID, connect real publisher/application relationships, appropriate logo and verified profile links. Reference the application from tool pages; add BreadcrumbList where breadcrumbs are visible. Keep offers consistent with displayed channel pricing. **Accept:** JSON parses, entities resolve coherently, markup matches visible content, and current validators report understood errors/warnings. Document software rich-result eligibility limitations; no invented ratings. FAQ schema expansion is not a Google rich-result goal. **Depends:** T06, T09, T13–T19.

### D. Deployment validation and ongoing discovery

- [x] **T27 · P1 · F17 — Resolve and monitor app discovery/indexing.** Owner: engineer/SEO; 0.25–0.5 day plus monitoring. Initial stored GSC inspection showed `/app` discovered but not indexed, without a recorded crawl. Verify live fetch, useful initial HTML, canonical/index directives and descriptive homepage links; preserve sitemap membership. When verified, run a live inspection and submit one normal indexing request. **Accept:** dated test and request outcome, then stored inspection monitored until crawl/index status is explained. Indexing itself is controlled by Google and cannot be guaranteed. Release outcome: live test passed and one indexing request was accepted on 29 November. Follow-up stored inspection on 29 November reports **URL is on Google / Page is indexed**. No second indexing request was sent. Routine observation continues under T25. **Depends:** existing page verification; coordinate T05/T06 if changing the app document.

- [x] **T28 · P2 · F13 — Review homepage accessibility warnings.** Owner: engineer; 0.25–0.5 day. PSI homepage accessibility is 96, flagging color-only links and identical-link-purpose concerns. Identify affected anchors in the report, add visible non-color link cues and make repeated names/destinations consistent. **Accept:** keyboard/manual checks and a repeat automated check; do not infer a complete accessibility pass from a score. Coordinate with T03/T19.


- [x] **T21 · P1 · F03/F04/F06/F14 — Add meaningful SEO regression checks.** Owner: engineer; 0.5–1 day. Extend build/CI checks to verify route manifest/output/sitemap parity, unique heads, self-canonicals, initial visible content, absent placeholders and 404/410/redirect contracts. Add a focused browser check for FAQ collision and a representative public-page hydration route. **Accept:** deliberate wrong canonical, missing body and incorrect retirement precedence fail checks. Keep scope focused on real failure modes. **Depends:** T03, T06–T08, T11.

- [x] **T22 · P3 · F13 — Preserve excellent performance; optimize only measured bottlenecks (initial baseline done).** Owner: engineer; 0.5–2 days initially. Completed PSI UI checks: homepage mobile/desktop and app mobile each score 100 performance and SEO; field CWV has insufficient data. Obtain comparable repeat runs after significant changes and optionally add desktop app testing and representative interactions. Record environment, runs and field/lab distinction. Profile landing imports, CSS/fonts, synchronous theme handling and hashed asset caching. **Accept:** dated before/after comparisons for changes actually made; useful content, layout and theming preserved; field data marked unavailable when absent. Performance budgets follow measurements rather than an arbitrary SEO score. **Depends:** T02; repeat after task-page release.

- [x] **T23 · P1 · F01/F15 — Reconcile search identity and existing profiles.** Owner: founder/SEO; 0.5–1 day plus recrawl wait. Build a legacy URL list, confirm 410/404 behavior and inspect current homepage/app in webmaster tools. Submit the correct sitemap and use normal recrawl requests. The current sitemap is already submitted successfully; avoid redundant submissions. Verify AppSumo, Product Hunt, Launch Llama, DevPages, Nick Launches and Explee where accessible; correct stale categories/descriptions and inappropriate alternatives through authorized edits. **Accept:** dated before/after log with profile URLs, changes, index observations and unresolved items. No mass redirects, fabricated reviews or unsolicited bulk outreach. **Depends:** T01, T09, T11; profile correction need not wait for all task pages.

- [x] **T24 · P2 · F14/F16 — Maintain accurate machine-readable summaries and crawler policy.** Owner: engineer/editor; 0.25–0.5 day. Refresh `public/llms.txt` from public facts; use real policy/task links and clear prices/limits. Document OAI-SearchBot versus GPTBot and Googlebot versus Google-Extended separately. Review WAF/bot logs if available; verify crawler identity using vendor guidance. **Accept:** no broken public references, contradictory capabilities or assumed requirement to allow training bots; no changes to protected private APIs. **Depends:** T02, T08, T13–T20.

- [ ] **T25 · P1/P2 · F01/F14 — Continue 30/60/90-day reviews (release and initial answer panel complete).** Owner: engineer/SEO; 0.5 day per release then 1–2 hours weekly. Execute the release matrix below, record newly discovered/indexed pages and examine query relevance. Repeat the fixed answer-query panel monthly, and monitor the property’s available Google generative-AI beta report separately using consistent periods. **Accept:** dated observations distinguish index delay, errors, lack of demand and weak answer content; next-wave decisions cite evidence. **Depends:** relevant released tasks; T01 improves measurement but its absence must not block routine HTTP/browser verification.

- [x] **T26 · P2 · F05/F09/F15 — Evaluate and gate expansion (initial decision complete).** Owner: founder/editor + engineer; size after review. Consider cron, archive, UUID, URL, HTML entity and header-analysis pages based on actual query demand, feature use feedback and support questions. Earn references through useful technical demonstrations and relevant participation. **Accept:** each new page has a distinct task, qualified technical review and original utility; record why it was chosen. Avoid paid link schemes and bulk low-value pages. **Decision:** the complete exposed query baseline and AI samples provide no independent demand/support signal for additional task pages. Retain the 13-document set and revisit under T25; see [decision record](docs/seo-reviews/expansion-decision.md). No traffic threshold is imposed if genuine support evidence arrives.

## Proposed information architecture and intent ownership

The first-wave URLs below are live. Second-wave routes remain proposals until evidence supports publication.

```text
/                         broad product identity and value
├── /app                  existing interactive workspace
├── /tools                capability hub
│   ├── /tools/jwt-decoder
│   ├── /tools/base64-decoder
│   ├── /tools/unix-timestamp-converter
│   ├── /tools/certificate-viewer
│   ├── /tools/cron-expression-explainer  [second wave]
│   └── /tools/archive-viewer            [second wave]
├── /learn/jwt-decoding-vs-verification
├── /security
├── /company
├── /privacy
├── /terms
└── /refunds
```

| Page | Primary intent / buyer stage | Nav placement | Priority |
|---|---|---|---|
| `/` | Understand private developer workspace; awareness | Brand/home | Existing |
| `/app` | Perform decoding; use | Main CTA | Existing |
| `/tools` | Find supported task; consideration/use | Header Tools | First wave |
| JWT/Base64/timestamp pages | Perform specific free task; use | Hub + format cards | First wave |
| Certificate page | Evaluate and use Pro inspection; decision/use | Hub + format card | First wave |
| Learning page | Understand decoding vs verification; education | Contextual links from JWT/security | First wave |
| `/security` | Evaluate trust; consideration | Header Privacy/Security + footer | First wave |
| `/company` | Verify maintainer; consideration | Footer | First wave |
| Policies | Understand public commitments | Footer | Foundation |

Suggested header order: Tools, Privacy & security, Pricing (homepage section), FAQ (unambiguous homepage section), Open the tool. Keep the existing pricing section until a standalone page serves a real need. Footer groups product links, company/support and legal links; breadcrumbs on tool pages show Home → Tools → Current tool. No sidebar is necessary for this initial size.

```mermaid
graph TD
    H[Homepage] --> U[Tools hub]
    H --> A[Decoder app]
    H --> S[Security and privacy]
    U --> J[JWT decoder]
    U --> B[Base64 decoder]
    U --> T[Timestamp converter]
    U --> C[Certificate viewer]
    J --> L[Decoding vs verification]
    L --> J
    J --> A
    B --> A
    T --> A
    C --> A
    S --> P[Public privacy policy]
```

## Content brief and publication standard

Every tool page must answer its named task and support a real action. Start with a direct definition and benefit; explain actual supported formats and costs. Provide a meaningful synthetic example, output interpretation, errors/limitations and privacy context. Use headings and tables when useful to readers. Do not impose arbitrary word counts, keyword density or paragraph lengths.

Editor verifies claims against the relevant unpacker, archive or entitlement implementation. A changed tool should trigger review of its page, related FAQs, schema and llms summary. Cite specifications for technical claims and use review dates only after real review. Avoid mechanically updating dates on every deployment. No separate “AI version” of the text is needed.

## Release verification matrix

For a product-code release, run the repository-required `npm run check`, `npm test`, `npm run build` and focused checks appropriate to changed routes. Documentation-only audit delivery does not require changing or rebuilding product assets.

1. **HTTP:** test GET and HEAD, canonical/alternate hosts, HTTPS, intended aliases, current documents, retired pages, unknown pages and static resources. Confirm no redirect loops and correct final status.
2. **Initial HTML:** inspect unique title/description, canonical, index directives, substantive content, schema and crawlable anchors. Verify sitemap membership and modification dates.
3. **Rendering:** confirm hydration keeps intended content; test homepage FAQ, task CTA and public policies at 390/768/1280 widths, reload and back/forward. Test JavaScript-disabled public information.
4. **Data boundaries:** with synthetic input only, inspect network requests; confirm no pasted input transmission, no unintended badge/beacon requests and working licensing/checkout boundaries. Do not capture real customer inputs or private review links.
5. **Schema/social:** run current validators and preview shared images/metadata; document unavailable tests. Structured data must describe the visible page and genuine offers.
6. **Webmaster tools:** submit sitemap/recrawl requests after verification and record results. A successful submission is not proof of indexing.
7. **Rollback:** retain prior deploy artifact and route manifest. If current pages unexpectedly become 410/noindex or hydration fails, restore the last verified release and investigate before resubmitting URLs.

## Measurement and decision rules

| Measure | Baseline now | Review cadence | Decision/use |
|---|---|---|---|
| HTTP/canonical/sitemap correctness | Main paths checked in audit evidence | Every release | Intended public documents 200; errors remain honest 404/410 |
| Current vs legacy index status | Homepage indexed; app now indexed on 29 Nov; aggregate report still has historical 57 indexed / 42 excluded (23 Nov) | Weekly initially | Follow actual GSC/Bing inspection and exclusion reasons |
| Organic clicks/impressions/CTR by page/query | 31 Oct–27 Nov: 1 click / 267 impressions / 0.4% CTR / position 27; leading rows are legacy content | Weekly; compare 28-day windows when valid | Separate developer tasks, brand and legacy queries; adjust for small samples |
| Tool-page discovery/indexation | 13 canonical documents live on 29 November; indexing pending observation | Weekly after launch | Fix access/render issues before assuming content is the cause |
| Core Web Vitals | Field data insufficient; homepage mobile/desktop and app mobile performance 100 in PSI lab checks | Baseline then monthly | Use field 75th-percentile LCP/INP/CLS if available; lab diagnostics separately |
| AI answer mentions/citations and factual accuracy | Google AI beta: 14 impressions over 28 Aug–27 Nov, mainly legacy pages; nine Google AI Mode samples captured, with other-engine access limits documented | Monthly | Record engine/model/date/prompt, links and errors; compare like conditions |
| Qualified use and purchase outcomes | No analytics dataset retrieved | Monthly if privacy-compatible evidence exists | Use aggregate transaction totals and voluntary feedback; avoid false channel attribution |
| Sitemap processing | Google Success with 13 discovered URLs on 29 Nov; Bing Success with 13 discovered URLs | After relevant changes | Monitor processing; avoid repeated unchanged submissions |
| Existing profile consistency | Launch Llama edits applied; AppSumo/Product Hunt current; Explee corrected per user; other checks documented | Monthly during transition | Check category, identity, pricing basis, capabilities and linked URLs |

Initial answer-query panel: “What is unpacking_the_world?”, “How can I decode a JWT without uploading it?”, “Does decoding a JWT verify its signature?”, “Can I inspect a certificate locally in my browser?”, “How do I tell if a Unix timestamp is seconds or milliseconds?”, “Which local browser tools inspect ZIP and TAR archives?”, “Does unpacking_the_world work offline?” and “Which unpacking_the_world tools are free?”. Run across available answer engines under documented conditions; distinguish brand-named from unbranded queries. Record exact cited URLs and factual errors. Repeated samples are directional, not a statistically representative AI market-share measure.

At day 30, evaluate access, indexation and query relevance. At day 60, improve pages that show relevant impressions but weak intent satisfaction; distinguish insufficient data from poor performance. At day 90, choose the next cluster using observed queries, support needs and editorial capacity. Do not promise ranking, click or revenue uplifts before a baseline exists.

## Implementation handoff — 29 November 2026

The first-wave release and follow-up are live: 13 canonical documents, 160 passing tests, zero type/component diagnostics, passing build and 39 production responsive checks. Google reports 13 sitemap URLs; `/app` live inspection passed, one indexing request was accepted, and stored follow-up inspection now confirms indexing. Bing now reports sitemap Success with 13 discovered URLs and zero errors/warnings. Launch Llama edits were approved, applied and verified; Explee was corrected per the user.

Homepage initial JavaScript is approximately 74.53 KB, reduced from 255.40 KB. The preceding release's local mobile Lighthouse performance was 100 homepage / 93 app, with 100 accessibility, best practices and SEO on both. These single lab runs are distinct from field CWV and previous remote PSI results. Schema.org checks passed; Google Rich Results Test returned a tool error and no success is claimed.

All presently actionable plan tasks are complete or have a recorded evidence-based decision. T01 now has complete available tables/CSVs and a 28-day comparison; T09/T18 have explicit maintainer factual/editorial approval and visible attribution; T27 is indexed; T26's initial decision is to defer expansion until supporting demand/feedback exists. The follow-up also fixes malformed JWT timing claims and exact expiry-boundary handling.

**T25 remains open because its future review dates have not occurred:** 29 December 2026, 28 January 2027 and 27 February 2027. Use [monitoring runbook](docs/seo-reviews/monitoring-runbook.md), the local importable calendar and `npm run check:seo:live` (19/19 live checks passed). No external scheduled jobs were created. Nine Google AI Mode answers (eight distinct prompts plus repeat) establish a dated, variable baseline; Perplexity/Copilot and paid tracking access limits are documented, not filled with invented observations. See [answer baseline](docs/seo-reviews/answer-engine-baseline.md), [implementation status](docs/seo-implementation.md) and [monitoring CSV](docs/seo-monitoring.csv).
