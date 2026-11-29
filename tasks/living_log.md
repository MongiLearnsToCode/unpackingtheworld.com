# Living Issue Log

Append-only. New entries go at the bottom; never delete or reorder entries.
Baseline verification records and issues both live here. Issue entries use the
format in `dev-prompt.md`.

---

## Baseline verification — prototype zip (task 1.1)
**Date:** 2026-11-20
**Task:** 1.1 Baseline, PEM and safety net
**Severity:** Low

**Problem:** None. Baseline state recorded as required before implementation starts.

**Root Cause:** N/A — information only.

**Resolution:** Verified the existing prototype builds cleanly before any changes:
- `npm test` — 11/11 tests pass (JWT, Base64, URL, empty input).
- `npm run check` — svelte-check reports 0 errors, 0 warnings.
- `npm run build` — succeeds; dist/index.html + assets. Main JS 262.09 kB (92.30 kB gzip); CSS 96.03 kB (13.77 kB gzip, mostly fonts).
- Node v24.19.0; npm dependencies installed; `@ui-sdk/svelte` pinned at exact `0.1.0-beta.13`.
- No design folder in repo root.
- Git not initialized; no `tasks/living_log.md` existed at baseline (both addressed in task 1.2).

**Files Affected:** `tasks/living_log.md` (created).

**Prevention Note:** Re-run test/check/build at the end of every subtask so regressions surface immediately.

---

## Issue #1 — Slot guard needs Vite's SSR module loader and open/expanded props
**Date:** 2026-11-20
**Task:** 1.9 slots.test.ts
**Severity:** Low

**Problem:** Importing `render` from `svelte/server` directly in the Node test produced
`TypeError: Cannot read properties of null (reading 'r')` while rendering UI SDK parts,
and several `data-slot` values (dialog/command/tree-group/tree-indicator) were absent.

**Root Cause:** Vite's SSR pipeline creates a separate Svelte module instance in
`node_modules/.vite/deps_ssr`, so components compiled by Vite and a renderer loaded by
plain Node cannot share component context. Dialog content and tree branches are also
conditional: they only render when the dialog is `open` and the tree node has children.

**Resolution:** Load `render` and `createRawSnippet` through `server.ssrLoadModule()` so
the renderer and components share one Svelte instance. Render `CommandPalette` with
`open: true` and `ResultTree` with nested JSON so every conditional slot appears.
Deliberately misspelling `tree` → `treee` in `app.css` made the test fail as intended;
it was reverted and all 34 tests pass.

**Files Affected:** `src/lib/slots.test.ts`, `src/app.css` (reverted), `package.json`.

**Prevention Note:** When adding a new wrapped UI SDK component, include props that make
all of its conditional `data-slot` parts render in the slot guard.

---

## Issue #2 — Initial git commit blocked by missing author identity
**Date:** 2026-11-20
**Task:** 1.2 Initialise git and commit the baseline
**Severity:** Low

**Problem:** `git commit` failed with `Author identity unknown` / unable to auto-detect
email address.

**Root Cause:** Fresh environment with no global or local `user.name` / `user.email`.

**Resolution:** Owner supplied name `Sandile Mongi Dlamini` and email
`sandiledlmn@gmail.com`. Identity is passed per-command via `GIT_AUTHOR_*` /
`GIT_COMMITTER_*` environment variables so global git config is not modified.
Owner also authorised pushing to `git@github.com:MongiLearnsToCode/unpackingtheworld.com.git`;
the remote was empty, the root commit was created as `016d007` and pushed to `master`.

**Files Affected:** `.git/` only.

**Prevention Note:** Supply commit identity explicitly per command rather than changing
global git config in a shared environment.

---

## Issue #3 — X.509 distinguished names are DER SETs, not SEQUENCEs
**Date:** 2026-11-20
**Task:** 2.3 X.509 certificate parser
**Severity:** Medium

**Problem:** Every generated-certificate test failed with `Expected a DER SEQUENCE`
inside `distinguishedName()`.

**Root Cause:** In ASN.1, `RelativeDistinguishedName ::= SET OF AttributeTypeAndValue`
(tag `0x31`). The parser reused the SEQUENCE-only helper for RDNs.

**Resolution:** Added a `setOf()` reader in `x509.ts` and used it for RDN decoding.
The shared `der.ts` reader is otherwise unchanged. All certificate tests pass,
including subject/issuer, SAN, validity, self-signed, SHA-1, weak RSA and CA-issued cases.

**Files Affected:** `src/lib/unpackers/x509.ts`, `src/lib/unpackers/der.ts`, `src/lib/unpackers/pem.ts`.

**Prevention Note:** When writing DER readers, check the ASN.1 tag of every constructed
type; SET and SEQUENCE are encoded differently despite both holding TLVs.

---

## Issue #4 — Base64 scored plain English as a weak match
**Date:** 2026-11-20
**Task:** 2.8 Detection table
**Severity:** Low

**Problem:** `hello world` was detected as Base64 (score 0.2) because `b64ToBytes()`
strips whitespace and the remaining letters happen to be valid base64 characters.

**Root Cause:** The binary-output branch of `base64.score()` returned a fixed 0.2
regardless of whether the input carried any base64 markers.

**Resolution:** Binary decodes now score 0.45 only when the input contains `+/=_` or a
digit; otherwise they score 0. Real binary base64 such as `AAECA/7+/g==` still detects,
while plain words no longer do. 32-case detection table passes.

**Files Affected:** `src/lib/unpackers/base64.ts`, `src/lib/unpackers/detection.test.ts`.

**Prevention Note:** Weak heuristic scores still surface as detections; keep markers as a
prerequisite in every `score()` branch.

---

## Decision — certificates generated with OpenSSL at test time
**Date:** 2026-11-20
**Task:** 2.4 X.509 tests
**Severity:** Low

**Problem:** No exactly-pinned X.509 generator dependency was present, and committing
fixture certificates would violate the "never commit real keys or certs" rule.

**Root Cause:** Choice between adding a dev dependency and using the available system tool.

**Resolution:** Tests generate RSA 1024/2048, EC P-256, Ed25519, SHA-1 and CA-issued
certificates with the system `openssl` CLI into a temp directory, deleting it afterwards.
No certificate material is committed. OpenSSL 3.0.13 is required on the test machine.

**Files Affected:** `src/lib/unpackers/x509.test.ts`.

**Prevention Note:** If CI lacks OpenSSL, add an exactly-pinned JS certificate generator
instead of committing fixtures.

---

## Issue #5 — Embedded public key is a development placeholder
**Date:** 2026-11-20
**Task:** 3.3 Offline token verification
**Severity:** Medium

**Problem:** Token verification needs a public key in the browser, but the Worker's
Ed25519 private key (task 4.8) does not exist yet and must never be committed.

**Root Cause:** Key generation belongs to the Worker secret; the client public key is a
build-time constant.

**Resolution:** Generated a throwaway Ed25519 pair locally and embedded only its public
half as `DEFAULT_PUBLIC_KEY_HEX` in `entitlements.ts`. The private half is not stored.
Tests generate their own keypairs and inject the public key via `configureEntitlements()`.
README documents replacing the constant with the public half of `TOKEN_PRIVATE_KEY`
before launch; tracked as a launch blocker for task 4.8.

**Files Affected:** `src/lib/entitlements.ts`, `README.md`.

**Prevention Note:** Never derive the embedded public key from a committed private key;
generate it alongside the Wrangler secret and update the constant at deploy time.

---

## Decision — Cloudflare Workers Static Assets configuration (task 4.1)
**Date:** 2026-11-20
**Task:** 4.1 Documentation research
**Severity:** Low

**Problem:** PRD §7 specified `assets.directory` but did not mention SPA fallback or
selective Worker routing.

**Root Cause:** Workers Static Assets needs explicit SPA and routing settings; Pages
used to infer these.

**Resolution:** Current docs require, for a Vite SPA plus `/api/*` Worker:
`assets.directory = "./dist"`, `assets.not_found_handling = "single-page-application"`,
`assets.binding = "ASSETS"` and `assets.run_worker_first = ["/api/*"]`. Use
`compatibility_date` set to the creation date and add `$schema` pointing at
`node_modules/wrangler/config-schema.json`. Secrets via `wrangler secret put`; KV via
`[[kv_namespaces]]`. Owners chose Workers KV and 301 redirects for old blog URLs.

**Files Affected:** `wrangler.jsonc` (to be created).

**Prevention Note:** Re-check the Static Assets routing docs before changing the
Worker's routing or adding new API paths.

---

## Decision — AppSumo Licensing API v2 details (task 4.1)
**Date:** 2026-11-20
**Task:** 4.1 Documentation research
**Severity:** Low

**Problem:** PRD §4.4 summarised the integration; exact wire formats were needed.

**Root Cause:** AppSumo's code samples are rendered client-side and were not available
as plain text from the docs site.

**Resolution:** Confirmed from docs and corroborating implementations:
- Webhook security: HMAC-SHA256 of `X-Appsumo-Timestamp` concatenated with the **raw**
  request body, keyed by the AppSumo API key, hex digest in `X-Appsumo-Signature`.
  The signed concatenation separator is not stated explicitly in the prose; the
  implementation will accept `timestamp + body` and `timestamp + "." + body` and log
  the ambiguity. Verification is marked "optional" by AppSumo but required by our PRD.
- Success response: `200` with `{ "event": "<event>", "success": true }`. Test events
  (`test: true`) must also get this response but must not change state.
- Events: `purchase`, `activate`, `upgrade`, `downgrade`, `deactivate`, plus
  `migrate` for add-ons (not in the PRD list; will be logged but not change tier).
- OAuth validation: AppSumo sends a bare `GET` with no payload; return `200`.
- Live OAuth arrives as `?code=...` (single use). Exchange with
  `POST https://appsumo.com/openid/token/` (`client_id`, `client_secret`, `code`,
  `redirect_uri`, `grant_type=authorization_code`), then
  `GET https://appsumo.com/openid/license_key/?access_token=...`.
- Unknown license keys must be handled without granting Pro.

**Files Affected:** `worker/appsumo.ts`, `worker/index.ts` (to be created).

**Prevention Note:** Verify the signature separator and webhook success response during
the live AppSumo validation in task 4.12.

---

## Issue #6 — Static assets bypassed the Worker, dropping CSP and redirects
**Date:** 2026-11-20
**Task:** 4.3/4.4 Deploy and verify headers
**Severity:** High

**Problem:** On the first deploy, `/` had no CSP or security headers and old blog URLs
returned 200 instead of 301, while `/api/health` was correct.

**Root Cause:** `run_worker_first: ["/api/*"]` only invoked the Worker for API paths;
Cloudflare served static assets and the SPA fallback directly, bypassing all Worker
header and redirect logic.

**Resolution:** Changed to `run_worker_first: ["/*", "!/assets/*"]` (the documented SPA
shell pattern) so the Worker runs for every non-asset path, adds headers and handles
blog redirects, then fetches the page via the `ASSETS` binding. Redeployed and verified:
CSP + all security headers on `/`, 301 on old blog paths, assets still served directly.
An initial 200 on the old URL was only CDN cache; a cache-busted request returned 301.

**Files Affected:** `wrangler.jsonc`.

**Prevention Note:** After every deploy, verify headers and redirects on both `/api/*`
and a static page, using a cache-busting query where Cloudflare may cache a 301.

---

## Decision — Pro parser bundle cost (task 5.6)
**Date:** 2026-11-20
**Task:** 5.0 Developer-ops unpackers
**Severity:** Low

**Problem:** Adding `cronstrue`, `cron-parser` and `ua-parser-js` raised the production
main JS from 289.7 kB (102.5 kB gzip) to 447.6 kB (154.6 kB gzip).

**Root Cause:** All three Pro-only parsers are statically imported by the detection
registry, so every visitor downloads them even on the free tier.

**Resolution:** Accepted for now; bundle size recorded in README. The `Unpacker`
interface is synchronous, so lazy-loading needs a registry change (async `unpack()` or
idle preloading). Deferred to the performance pass in task 6.10.

**Files Affected:** `README.md`, `src/lib/unpackers/index.ts`, `package.json`.

**Prevention Note:** Re-check bundle size after adding any new unpacker library.

---

## Verification — 50,000-entry archive listing (task 6.4)
**Date:** 2026-11-20
**Task:** 6.4 ArchiveTree virtualisation
**Severity:** Low

**Problem:** The prototype never verified the virtualised tree with a large listing.

**Root Cause:** N/A — verification only.

**Resolution:** Generated a ZIP with 50,000 empty entries at test time and listed it
through `readArchive()`. The central directory was parsed in about 100 ms and produced
a 5.2 MB archive. `ArchiveTree` renders only the visible rows via `visibleTreeRows`,
so the DOM stays small. No entries are executed or rendered as HTML; path-traversal
names are kept as text. Result recorded in `archive.test.ts` output and task status.

**Files Affected:** `src/lib/archive/archive.test.ts`, `src/lib/components/ArchiveTree.svelte`.

**Prevention Note:** Re-run the large-listing test after changing the tree wrapper.

---

## Issue #7 — Strict style-src blocked UI SDK split-pane sizing
**Date:** 2026-11-20
**Task:** 4.4 / landing review
**Severity:** Medium

**Problem:** Live browser console reported `Applying inline style violates ... style-src 'self'`
for four elements. The UI SDK's Resizable, ResizablePanel and ResizableHandle set inline
`style` attributes (flex sizes and CSS variables), so the split layout could not size
itself under a strict style CSP.

**Root Cause:** `style-src 'self'` forbids inline style attributes, including ones set by
JavaScript. The UI SDK has no nonce/hash support for these dynamic values.

**Resolution:** Relaxed only `style-src` to `'self' 'unsafe-inline'`. `script-src 'self'`,
`connect-src 'self'` and all other directives remain strict; no user input is ever
rendered as HTML, so the relaxation is limited to presentation. Logged here rather than
silently changing the security posture. Cloudflare also injects its own Insights beacon
on the custom domain; our CSP blocks it, which is intentional for the no-analytics promise.

**Files Affected:** `worker/index.ts`.

**Prevention Note:** Keep `script-src` strict and re-check console diagnostics after any
UI SDK upgrade; prefer hashed styles if the SDK ever supports them.

---

## Issue #8 — Landing `.split` class collapsed the tool's split panes
**Date:** 2026-11-20
**Task:** Landing page / UI regression
**Severity:** High

**Problem:** After adding the landing page, the tool's input/result panes occupied only
the top ~280 px with a large empty gap below, instead of filling the viewport as in the
original prototype.

**Root Cause:** The landing stylesheet defined `.split { display: grid; grid-template-columns:
1fr 1fr; gap: 56px; align-items: start; }`, and the Resizable wrapper also passes
`class="split"`. Those rules applied to the tool container; `align-items: start` stopped
the panels stretching vertically and `gap: 56px` widened the split.

**Resolution:** Renamed the landing class to `.landing-split` in both the component and
`app.css` (including the responsive rule), leaving the tool's `[data-slot="resizable"].split`
rules intact. Verified in a real browser: panes now fill the viewport again. Also reduced
input-pane chrome to the original three sample chips and one compact locked-feature line;
the other samples and Pro actions remain in the command palette, so no feature was removed.

**Files Affected:** `src/lib/components/LandingPage.svelte`, `src/App.svelte`, `src/app.css`.

**Prevention Note:** Scope landing styles under `.landing` or use prefixed class names so
they cannot collide with tool classes.

---

## Issue #9 — Bottom rows overlapped the pane border and footer
**Date:** 2026-11-20
**Task:** Tool bottom layout
**Severity:** Medium

**Problem:** The "Try:" row and the locked-feature line at the bottom of the input pane
were clipped against the pane border and collided with the page footer.

**Root Cause:** Two compounding layout faults: the bottom strips were shrinkable flex
children, so they compressed under tight height; and the resizable container used
`height: 100%` of `main` on top of the Pro notice above it, overflowing `main` by the
notice's height.

**Resolution:** Gave `.samples`, `.dropzone` and `.history-strip` `flex: none` with
consistent 8px/14px padding and line-height, set `textarea` to `flex: 1 1 0; min-height: 0`
so it absorbs the shrink, changed `.main` to a flex column and the split to
`flex: 1; min-height: 0`. Verified in a real browser: bottom text now sits inside the
pane with clear space from the border, and the panes end above the footer.

**Files Affected:** `src/app.css`.

**Prevention Note:** When stacking fixed strips inside a full-height flex pane, mark the
strips non-shrinking and let only the content area flex.

---

## Decision — Offline install deferred (2026-11-21)
**Date:** 2026-11-21
**Task:** Product scope
**Severity:** Low

**Problem:** "Offline install" was being marketed and gated as a Pro feature, with an
in-app install button.

**Root Cause:** Owner asked to hold it back for now.

**Resolution:** Removed the `pwa` feature from `FEATURES` and `Access`, removed the
`beforeinstallprompt` listener and Install button from the tool, and removed every
"offline install" mention from the landing pricing block, FAQ and entitlement comments.
The service worker and web manifest remain for caching and offline resilience, but no
install prompt or Pro feature is offered.

**Files Affected:** `src/App.svelte`, `src/lib/access.ts`, `src/lib/entitlements.ts`,
`src/lib/components/LandingPage.svelte`, `src/lib/legal.ts`.

**Prevention Note:** Keep installability and feature marketing separate so a product
decision does not require removing the offline cache.

## Correction — AppSumo purchase vs activation navigation (2026-11-23)

Official docs and MCP confirm this is OAuth licensing, not code redemption.
Historical task 3.8 and PRD Req 34 used “Redeem AppSumo code”; the implementation
now uses Get Pro for purchase availability and License & activation for existing
buyers. The deal remains in Testing, so public purchase CTAs are withheld until
checkout availability is verified. See docs/appsumo-navigation.md for sources,
implementation and launch configuration. Submission instructions were updated.

### 2026-11-27 — Direct Pro purchase through Polar

Owner approved a separate $59 USD one-time Pro purchase and chose Polar. Added
independent checkout and customer-portal redirects, product-scoped license-key
validation, signed `source: polar` entitlements, online revocation checks, and a
key-entry/recovery flow for cleared browser storage and additional personal
browsers. Decoding input never enters these requests. Existing AppSumo and review
activation remain separate. Updated pricing, FAQ, privacy, refund terms and
structured offers. A dedicated Polar organization is being created by the owner;
product/benefit/link configuration and a server token are required before live
checkout. No real payment or deployment was performed. Validation: 149 tests pass,
Svelte/TypeScript report 0 errors and 0 warnings, production build succeeds, and
prerendered offers show $0/$59/$49. Setup and refund revocation are in docs/polar.md.

### 2026-11-27 — Dedicated Polar catalog configured

Owner created the `unpackingtheworld` Polar organization. Created Pro Direct as a
$59 USD one-time product, attached its visible UTW-prefixed license-key benefit
(no expiry, activation cap or usage quota), and created its dedicated checkout
link returning to the key activation screen. Verified price, benefit and redirect
URLs through Polar. Added the non-secret organization/benefit/checkout/portal
bindings to wrangler.jsonc and resource references to docs/polar.md. The Worker
still requires the organization access token; no payment was made and no code
was deployed in this step.

### 2026-11-27 — Cloudflare MCP production bindings

Used the Cloudflare MCP to install the four non-secret Polar runtime bindings on
the live unpackingtheworld Worker. Read back settings and verified the existing
six AppSumo/signing secrets, ASSETS and LICENSES bindings were preserved. Polar MCP
confirms organization status remains created with no payout account; its exposed
API has neither token provisioning nor onboarding submission operations. No app
code or assets were deployed, no payment was made, and POLAR_ACCESS_TOKEN remains
required. The catalog/benefit/checkout resources are already configured.

### 2026-11-27 — Chrome DevTools Polar onboarding

Used the signed-in Polar dashboard to create a production organization token
limited to license_keys:write with no expiration, then installed it as the
POLAR_ACCESS_TOKEN Worker secret using Cloudflare MCP. The token stayed out of
source and chat output. A deliberately invalid key returned 404 from Polar's
authenticated validation endpoint. Added Polar's domain-verification TXT record
through Cloudflare MCP; the dashboard confirms unpackingtheworld.com is verified.
Owner confirmed South Africa; created the payout account and reached Stripe's
email step. Awaiting payout email/account type and the support-email verification
code before remaining onboarding/review. No app deployment or real payment.

Polar support-email verification uncovered a missing prerequisite: the domain
has no MX records, Cloudflare Email Routing is disabled, and no destination
addresses exist. Awaiting the owner-chosen receiving mailbox before enabling
support forwarding and requesting a fresh Polar code. Stripe onboarding also
awaits payout email and personal/business classification. The support code
prompt expired; no verification code was entered.

### 2026-11-27 — Support mail DNS prepared

Owner supplied the payout email, confirmed a personal account, and chose the same
mailbox for support forwarding. Created its Cloudflare destination address and
sent verification. Enabled Email Routing and installed the service's MX/SPF/DKIM
records; settings report enabled=true/status=ready. Creating the support rule is
blocked by Cloudflare error 2054 (destination address is not verified). No rule
was created. Chrome DevTools was removed mid-navigation; CUA exposes no browsers,
and the newly available T3 browser is signed out of Polar. Stripe email/account
type are not yet entered. No app deployment or payment was performed.

### 2026-11-27 — Support forwarding enabled

Confirmed the owner-chosen Cloudflare destination is verified. Created support
forwarding rule 7d66bdffcd32491bb60e1b7ce453414c, then read it back and confirmed
it is enabled with an exact support@unpackingtheworld.com match and the requested
destination. DNS and routing configuration are complete; no message delivery test
was performed. Polar support-email verification and Stripe onboarding remain
pending a signed-in browser connection. No code or assets were deployed.

### 2026-11-27 — Missing Polar email investigation

Owner clarified the missing message is Polar's support-email verification. Public
MX records resolve correctly through both 1.1.1.1 and 8.8.8.8; routing is ready,
the exact support forwarding rule is enabled, and its destination is verified.
Cloudflare routing analytics showed no incoming events during this check. With
explicit owner authorization, sent one email from the connected Gmail account to
support@unpackingtheworld.com, subject Support forwarding test. No bounce was
found; forwarded delivery is not yet confirmed. Awaiting the receiving inbox
result. The first Polar verification request predated working mail routing, so a
fresh request is needed. Browser fallback remains signed out of Polar.

Owner confirmed the authorized Support forwarding test arrived in the receiving
Gmail Inbox, not Spam. Incoming support forwarding is now verified end to end.
The earlier Polar verification request predates the working route and needs to
be requested again. No further mail DNS or forwarding changes are needed.

Owner confirmed Polar support-email verification is complete. A fresh Polar API
check reports the organization is still created and a payout account exists.
Mail setup is complete; remaining launch prerequisites are Stripe payout
onboarding and Polar review. No app deployment or payment was performed.

### 2026-11-27 — Polar approved and direct Pro deployed

Owner reported account review submission. Polar API now reports active with a
payout account present, enabling payments. Final checks: zero Svelte/TypeScript
errors or warnings, all 149 tests pass, build succeeds, and no Polar token markers
exist in app/Worker/public/build files. Deployed via pinned Wrangler --keep-vars;
version 832fffc9-8b9d-461d-976f-e3bc6ddca5b6 serves 100% of traffic. Cloudflare MCP
confirms POLAR_ACCESS_TOKEN is preserved. Live checks verify $59 direct pricing
plus AppSumo, structured offers, checkout 302 and hosted page 200, portal redirect,
invalid-key rejection 403, health, app and script asset. No real charge or
purchase/recovery/refund lifecycle was performed.

### 2026-11-28 — Correct stale travel-site identity signals

Owner reported Explee still describes the former travel-gear publication. Live
raw HTML already showed the decoder; Explee's stored source/cache was not
accessible or independently verified. Clarified developer-software identity in
homepage copy, search/social metadata, manifest, app fallback HTML, linked
WebSite/SoftwareApplication data and llms.txt. Added visible domain-history copy
and FAQ (also used in schema). Known retired blog routes now return 410 Gone
with noindex rather than 301 to unrelated software; unknown routes remain 404.
Fixed llms.txt legal links and documented the replacement Explee description in
docs/site-positioning.md. Preserved existing workspace changes.

Validation: check reports zero errors/warnings, all 149 tests pass, build and
Wrangler dry run succeed, built HTML/schema assertions pass. Deployed with
--keep-vars as version 0134f263-7303-428f-bd89-9795f3b06292. Live checks verify
homepage/app/crawler files/sitemap/health 200, retired routes 410 with noindex
and no redirect, unknown route 404, and current developer identity in HTML/schema.
Explee's stored profile was not edited and its reclassification is unverified;
a refresh/re-analysis or profile correction remains necessary on that service.

### 2026-11-28 — Remove remaining retired-publication URL surfaces

Owner requested removal of unused pages left by the former site. No old content
files exist in this application/public build. Expanded 410 Gone/noindex coverage
to old /about, /how-we-score, policy/contact pages, /posts, /guides, /reviews,
/resources, legacy feeds and sitemap URLs, retaining existing blog/taxonomy/date
retirement rules. Trailing-slash and percent-encoded variants are covered. Removed
the recently added travel-history copy/FAQ from public product pages and llms.txt;
current product descriptions remain. Added regression coverage that even an
accidentally restored legacy asset cannot be served as a live article. Preserved
current product/legal/licensing routes and unrelated workspace changes.

Validation: zero typecheck errors/warnings; 150 tests pass; build, generated-page
copy/sitemap checks and Wrangler dry run pass. Deployed with --keep-vars as
68b75f8e-e0ce-4ee8-8de2-694776997406. Live checks confirm retired pages, article
paths, policies and feeds return 410 with noindex and no redirect. Current
homepage/app/llms/sitemap/health return 200; unknown URLs remain 404. Search-engine
and Explee copies can persist until their indexes/profiles refresh.

### 2026-11-28 — Deploy audit fixes for HTTPS and checkout indexing

Owner authorized all recommended CSV-audit fixes and deployment. Added production
HTTP-to-HTTPS 308 redirects preserving paths, queries and request methods; local
HTTP remains usable. Worker now runs before all assets so asset URLs also redirect.
Added X-Robots-Tag: noindex to Polar checkout redirect/unavailable responses.
Updated routing docs and regression tests. Existing workspace changes preserved.

Validation: zero check errors/warnings, 152 tests pass, production build and
Wrangler dry run succeed. Deployed with --keep-vars as version
62c7ddb2-d0d2-4689-b3c2-87cdbaa73819. Live HTTP checks confirm 308 for homepage,
app/query, assets, theme, sitemap, robots, retired page and checkout; checkout
HTTPS remains 302 to Polar with noindex. HTTPS homepage/app/assets/sitemap/health
remain 200, retired about is 410, unknown URL is 404. T3 browser with JavaScript
renders the interactive decoder and successfully decodes the Base64 sample;
landing title/canonical/rendering checked too. Closed the temporary browser tab.
The original audit export was not regenerated: its source service/settings were
not available in this request. Rerun that audit with JavaScript rendering enabled.

## 2026-11-29 — SEO/AEO/GEO first implementation

Added shared public-route/content/metadata generation, 11 new prerendered pages
(13 canonical documents total), real policies with compatible old fragments,
format-specific app entry links, updated navigation/privacy/verification wording,
linked entity and breadcrumb schema, generated sitemap/llms and SEO output checks.
Removed remote badge images and tightened CSP image sources. Corrected app aliases
and declared www canonical redirection. Cloudflare RUM was disabled and verified off.

Validation: zero type/component diagnostics; 157 tests passed; build and Worker dry
run passed; 39 local browser layout checks plus navigation/no-JS/synthetic privacy
checks passed; three corrupted output cases were rejected by SEO checks.
Production deployment was rejected by automatic approval review pending specific
release authorization. No Worker/DNS publication occurred. See
`docs/seo-implementation.md` and `docs/seo-monitoring.csv` for the remaining work.

## 2026-11-29 — SEO production release and discovery follow-through

Explicit user deployment authorization received. Final Worker version `f7fed3b2-d7ff-4734-877e-73be2a5c2c22` is live with 13 canonical documents, verified www/apex/workers.dev routing and RUM off. Google accepted 13 sitemap URLs, live app inspection and one indexing request; Bing accepted the expanded sitemap (Processing). Actual indexing is still monitored.

Corrected schema type to WebApplication after validator feedback; representative Schema.org checks now have zero errors/warnings. Separated lightweight marketing format catalog from decoders, reducing initial homepage JS from approximately 255.40 KB to 74.49 KB. Final verification: zero type diagnostics, 157 tests, passing build and 39 production responsive browser checks. Local mobile Lighthouse performance: homepage 100, app 93; both 100 accessibility/best practices/SEO. PSI UI resolution errors and Google Rich Results tool login error are recorded, not represented as successful tests.

Applied and read back user-approved exact Launch Llama alternatives/pricing edits. AppSumo/Product Hunt current; user confirmed Explee correction. No outreach sent. Updated audit, plan, release notes and monitoring CSV. Retained dirty preexisting work, created no commit. Later index observations, complete comparison exports, named human editorial review and evidence-led expansion remain documented.

## 2026-11-29 — Remaining SEO plan tasks completed where actionable

Complete exposed GSC three-month and 28-day query/page/country/device/day tables captured with all four metrics and UI-total assertions; CSVs and prior-28-day comparison saved. Native download timeout worked around using rendered DOM tables. Query withholding and page/property aggregation differences documented. Stored `/app` inspection now reports indexed/on Google; no duplicate indexing request.

User explicitly approved company/security/privacy/JWT facts and named maintainer attribution. First-party review is visible on five pages. Technical review found oversized JWT NumericDate crashes, invalid timing-value omissions and an exact-expiry-boundary error; fixed with three regression cases. Clarified terms' decoded-output and local-history statements. Types/build passed; 160 tests passed. Deployed version `52ec457a-852d-475b-af82-af20322b83f3`. Production follow-up: 39 responsive checks, five reviewer attributions, malformed-input warning, cached offline decoding and 19 live HTTP/content checks passed.

Google AI Mode baseline: eight distinct prompts plus repeat, nine answers; product recognition varies and factual errors are recorded. Other engine/account access limitations are explicit. Initial second-wave decision complete: defer new task pages without independent demand/support evidence. Added repeatable read-only monitoring/capture commands, review runbook and local importable 30/60/90-day calendar. Only future T25 observations remain open; no future outcomes, ranking gains or cross-engine shares invented. Existing dirty work preserved; no commit made.

## 2026-11-29 — Requested current-build deployment

Published current application and Worker configuration as version `d7713e8f-962a-46de-9bd8-dda778b8f670` at the user's request. Fresh checks: zero type/component diagnostics, 160 passing tests, successful build/SEO checks, 19/19 live route checks and 19/19 served HTML/JS/CSS SHA-256 matches against the built files. Existing dirty work preserved; no commit created. Deployment receipt: `seo-audit-evidence/production-deployment-2026-11-29.json`.
