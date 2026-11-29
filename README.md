# unpacking_the_world

A paste-first decoder. Drop in a JWT, PEM key, certificate, cron expression, header block,
timestamp, UUID, URL, Base64 or archive and get a flagged, structured result. Decoding runs
in the tab: no decoding input is uploaded and there is no analytics. Checkout and
licence verification are separate from decoding.

Live: <https://unpackingtheworld.com> · Tool: <https://unpackingtheworld.com/app>

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # svelte-check + TypeScript (must stay at 0 errors, 0 warnings)
npm test           # unpacker, archive and worker tests (Node 22+)
npm run build      # vite build + icon set + prerender → dist/
npm run deploy     # build, then deploy the Worker to Cloudflare
```

`npm run build` runs three steps in order: `vite build`, `node scripts/icons.mjs` (PNG icon
set derived from `public/icon.svg`) and `node scripts/prerender.mjs`.

## Architecture

```
index.html                 document template with the prerender placeholders
src/main.ts                entry: hydrates the landing markup, lazily loads the tool
src/LandingApp.svelte      landing-only root (keeps the tool chunk off the marketing page)
src/App.svelte             tool shell: routing, theme, palette, share links, archive state
src/lib/components/        panes and widgets (InputPane, ResultPane, ArchiveView, …)
src/lib/unpackers/         pure TS: detect() + unpack(), one file per format, with tests
src/lib/archive/           limits, capped inflate, zip and tar readers
src/lib/route.ts           which hashes render the landing page vs the tool
src/entry-server.ts        build-time renderer for the landing page + FAQ data
scripts/prerender.mjs      writes public documents, sitemap.xml and generated llms.txt
worker/index.ts            routing, security headers, retired-URL responses, real 404s
worker/appsumo.ts          webhook, OAuth and licence signing
```

### Prerendering

Public product, tool, learning and policy pages are rendered at build time. `/` is written to `dist/index.html` (landing markup plus
`SoftwareApplication` / `WebSite` / `Organization` / `FAQPage` JSON-LD), so crawlers and AI
fetchers see real content without running JS. The client hydrates that markup, and falls back
to a clean mount if the markup ever drifts. `/app` and `/404.html` are generated separately
with their own head metadata.

The template contract is two placeholders: `<!--app-html-->` in `<body>` and
`<!--seo-jsonld-->` in `<head>`. `scripts/prerender.mjs` refuses to run if either is missing or
appears twice.

### Worker routing

`wrangler.jsonc` sets `html_handling: "none"` and `not_found_handling: "none"` so the Worker
runs before assets and owns every HTML path. Production HTTP requests receive a
308 redirect to HTTPS with their path, query and method preserved; local HTTP
development remains available:

| Request | Response |
| --- | --- |
| `/` | `dist/index.html`, 200 |
| `/app` | `dist/app.html`, 200 (`/app/` and `/app.html` 301 to `/app`) |
| known `/tools/*`, `/learn/*`, `/security`, `/company` and policy documents | dedicated prerendered HTML, 200; aliases redirect to canonical paths |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/assets/*` | static asset |
| `/api/*` | API handlers; `/api/polar/checkout` returns a 302 to Polar with `noindex` |
| retired publication pages, `/posts/*`, `/guides/*`, blog/taxonomy paths, old feeds and sitemaps | 410 Gone, noindex; no equivalent developer-tool content |
| anything else | `dist/404.html`, status 404, `noindex` |

### Bundle

The landing page and the tool are separate chunks: a marketing visitor never downloads the
unpackers, archive readers or the licensing client.

```bash
vite build output (current):
dist/assets/index-*.js   74.53 kB │ gzip 28.48 kB   (landing shell + UI SDK)
dist/assets/App-*.js     426.74 kB   (tool: unpackers, archive, licensing)
dist/assets/index-*.css  109.13 kB   (mostly self-hosted Geist)
```

## Adding an unpacker

Implement `Unpacker` from `src/lib/unpackers/types.ts` (`score()` says how likely the input is
this format, `unpack()` returns flags, fields and JSON sections), then register it in `src/lib/unpackers/index.ts` and add its ID to the lightweight
`FORMAT_IDS` catalog in `src/lib/format-catalog.ts`. Detection, the format switcher and the palette pick it up
automatically. Add a matching entry to `FEATURES` in `src/lib/entitlements.ts` to set its tier.

## Safety limits

Archives are bounded during decompression, not by declared sizes:

| Limit | Value |
| --- | --- |
| Compressed archive | 200 MB |
| Single unpacked entry | 64 MB |
| Total unpacked bytes | 512 MB |
| Entry count | 10,000 |
| Auto-detection input | 2 MB (above this, detection pauses) |
| Archive text preview | 64 kB |

Constants live in `src/lib/archive/limits.ts`; the streaming caps in
`src/lib/archive/inflate.ts`.

The archive peeker can download a selected entry, or save every entry as real files and
folders via the browser's directory picker (Chrome/Edge). Browsers without that API get
the files downloaded one by one instead. Everything runs locally in the tab, and entry
names are stripped of traversal and drive prefixes before they touch the disk. See
`src/lib/archive/download.ts`.

## Entitlements

- One `pro` tier, purchased directly through Polar or through the AppSumo lifetime deal. The free/Pro feature list is the `FEATURES` table in
  `src/lib/entitlements.ts`.
- Pro is an Ed25519-signed token verified in the browser. `DEFAULT_PUBLIC_KEY_HEX` in
  `src/lib/entitlements.ts` must match the `TOKEN_PUBLIC_KEY` Worker secret.
- Local Pro simulation (development builds only): `VITE_DEV_PRO=1 npm run dev`.
- The daily re-check calls only `/api/license/status` and never sends pasted input. Offline
  failures keep Pro for a 7-day grace period (`GRACE_DAYS`).
- Pro is enforced client-side: see [docs/pro-honour-system.md](docs/pro-honour-system.md) for
  what that means and why.

## Deployment

- `npm run deploy` builds `dist/` and deploys the Worker. Config is in `wrangler.jsonc`.
- Live `workers.dev` URL: `https://unpackingtheworld.sandiledlmn.workers.dev`.
- Custom domain: `https://unpackingtheworld.com`.
- AppSumo Partner Portal URLs:
  - Webhook: `https://unpackingtheworld.com/api/appsumo/webhook`
  - OAuth redirect: `https://unpackingtheworld.com/api/appsumo/oauth`

### Secrets

Set with `wrangler secret put <NAME>` (never commit them):

- `TOKEN_PRIVATE_KEY` — PKCS#8 PEM Ed25519 private key used to sign entitlement tokens.
- `TOKEN_PUBLIC_KEY` — 64 hex chars, the public half of that key; must equal
  `DEFAULT_PUBLIC_KEY_HEX` in `src/lib/entitlements.ts`.
- `APPSUMO_API_KEY` — shared key for webhook HMAC verification.
- `APPSUMO_CLIENT_ID`, `APPSUMO_CLIENT_SECRET` — OAuth credentials.
- `APPSUMO_REDIRECT_URI` — must exactly match the URL registered with AppSumo.

Webhook requests are rejected when their timestamp is more than 300 seconds from now
(`WEBHOOK_TOLERANCE_SECONDS`), and an OAuth callback is only accepted when it carries a
`state` issued to that browser within the last 10 minutes.

Key rotation: generate a new Ed25519 pair, update `TOKEN_PRIVATE_KEY`, `TOKEN_PUBLIC_KEY` and
`DEFAULT_PUBLIC_KEY_HEX` together, then redeploy. Existing offline tokens stop verifying until
users redeem again.

### Pre-deploy checklist

- `npm run check`, `npm test`, `npm run build` all pass (CI enforces this).
- Secret scan:
  `git grep -nE -- 'BEGIN (RSA |EC |OPENSSH |)?PRIVATE KEY|APPSUMO_CLIENT_SECRET|APPSUMO_API_KEY' -- . ':(exclude)README.md' ':(exclude)tasks/*' ':(exclude)**/*.test.ts'`
  returns nothing (test fixtures use fake PEM markers).
- No fetch, beacon or analytics call carries pasted input (`src/lib/share.ts` keeps share
  payloads in the URL fragment, which browsers never send).

## Operations

- [Support lookup](docs/support-lookup.md) — read one licence record from KV.
- [Licensing monitoring](docs/licensing-monitoring.md) — logs, metrics and what to alert on.
- [Pro honour system](docs/pro-honour-system.md) — the client-side enforcement model.

## Licence

Proprietary, all rights reserved. See [LICENSE](LICENSE).

## Notes

- UI SDK is pre-1.0. Upgrade deliberately
  (`npm install --save-exact @ui-sdk/svelte@<ver> @ui-sdk/core@<ver>`) and read the docs shipped
  in `node_modules/@ui-sdk/svelte/docs/`.
- Product name is written `unpacking_the_world` everywhere, including prose, so the wordmark and
  the domain match.

### Purchase, activation and review access

`/app#pro` shows Pro features and links to the AppSumo product listing.
`/app#redeem` shows activation instructions and current license status. Purchase
availability on AppSumo is controlled by AppSumo, with no local review-status gate.
`VITE_APPSUMO_LISTING_URL` optionally overrides the public product listing URL.
The account Products page is used only for existing-purchase activation.

Private reviewer links use `/app#review=<secret>`. Only a hash of that secret and
its expiry are stored under `review_access:` in KV. Review tokens expire within
seven days, can be renewed through the link while its grant is valid, and are
checked against that grant online. This does not create or modify customer
licenses. Keep links private and put them only in approved review-access fields.

### Direct Pro purchases through Polar

Pro Direct is $59 USD one-time plus applicable tax, for one person across their
own browsers and devices. Polar issues a non-expiring license key. The buyer
copies it from the organization customer portal and activates it at `/app#redeem`.
Clearing browser data removes the local token, not the purchase: the same key can
be recovered using the purchase email and activated again. AppSumo activation
continues independently.

See [Polar setup and support](docs/polar.md) for product configuration, Worker
bindings, refund revocation, recovery, and the production verification checklist.


## Public search and answer pages

`src/lib/public-routes.ts` is the shared route contract used by the Worker,
client and build. `src/lib/public-content.ts` supplies public page copy;
`src/lib/site-seo.ts` supplies metadata, linked entity data and the generated
AI-readable summary. Public task/policy pages are prerendered into `dist/`
and hydrated through a separate public-page chunk. They do not load the decoder
chunk until a visitor follows a tool link.

The public pages are `/tools`, four initial `/tools/*` guides,
`/learn/jwt-decoding-vs-verification`, `/security`, `/company`, `/privacy`,
`/terms` and `/refunds`. `/app#format=jwt` (also `base64`, `timestamp`, `x509`)
selects the corresponding decoder without carrying input in the path or query.
Old policy fragments navigate to real public documents. `/#questions` is the
homepage FAQ anchor; `/app#faq` remains a compatibility link.

`npm run build` also runs `scripts/check-seo.mjs`, which checks canonical URLs,
unique metadata, substantive initial HTML, schema identities, internal links,
sitemap parity and error-page directives. `npm run check:seo` checks an existing
build. `public/llms.txt` and `dist/llms.txt` are generated from shared product
facts at build time; edit the source data rather than these generated files.
Sitemap modification dates are omitted until meaningful per-page dates are tracked.
When updating public copy, update its visible content date only after reviewing it.

Run local Worker checks with `npm run dev:worker` so Wrangler preserves the
localhost origin rather than applying production-origin redirects locally.
Production redirects www and the workers.dev alias to the canonical apex.
The www custom domain is declared in Wrangler. Cloudflare RUM auto-injection
was disabled for this zone on 29 November 2026; keep it off while the product
promises no analytics. Fonts, code and images are restricted to the site by CSP.

Browser release checks (start an isolated session on the target origin first):

```bash
playwright-cli -s=seo-release open http://localhost:8787/
playwright-cli -s=seo-release run-code --filename=scripts/check-seo-browser.js
```

See `docs/seo-implementation.md` for release status, monitoring and remaining
account-specific work. Retired publication URLs keep their 410 responses;
do not reuse `/guides`, `/blog` or `/resources` without deliberately changing
and testing the retirement policy.

### SEO monitoring

Run `npm run check:seo:live` for a read-only production HTTP/canonical/sitemap check and dated report. See [review runbook](docs/seo-reviews/monitoring-runbook.md) for webmaster/AI sampling and the local review calendar. This command does not measure indexing or field performance.
