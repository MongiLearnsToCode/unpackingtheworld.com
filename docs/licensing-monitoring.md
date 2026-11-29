# Licensing monitoring

The licensing Worker is small and mostly silent: a broken webhook is not visible from the UI until
a customer says so. These are the signals to watch, all available with `wrangler tail` on the
deployed Worker (observability is enabled in `wrangler.jsonc`).

## Structured log lines

| Metric / message | Emitted when | Action |
| --- | --- | --- |
| `appsumo_invalid_signature` | a webhook with a licence key arrived without a valid signature | check the signing secret or reject the sender |
| `invalid signature` (401) | HMAC mismatch | check that `APPSUMO_API_KEY` matches the Partner Portal |
| `stale timestamp` (401) | `ts` more than 300 s from now | check the sender's clock; a burst means replay attempts |
| `missing fields` (400) | payload lacks `license_key` or `event` | payload shape changed upstream |
| Browser confirmation page | an OAuth callback arrived without a matching sign-in cookie | expected for buyers starting activation on AppSumo; the code is exchanged only after they confirm |
| `exchange failed` (502) | AppSumo token exchange rejected | check `APPSUMO_CLIENT_ID` / `_SECRET` / `_REDIRECT_URI` |

Watch for a run of `invalid signature` after a secret rotation: that is almost always a stale
deployment rather than an attack.

## KV inspection

```bash
npx wrangler kv key list --binding LICENSES --remote            # keys only
npx wrangler kv key get  license:<key> --binding LICENSES --remote
npm run support:lookup -- <key>                                  # same, validated
```

- `license:<key>` → `{ tier, status, email?, updated }`. Absence means never activated or
  refunded/deactivated.
- `test:license:<key>` → isolated records for signed AppSumo conformance events. Inspect these
  after the lifecycle test; `deactivated` is this app's name for AppSumo's inactive state.
  Test events never change customer licence records or unlock Pro.
- `test:event:<key>:<event>:<created_at>` → idempotency markers for those test events.
- `oauth_state:<uuid>` → `"1"`, `expirationTtl` 600 s. A large number of live state keys means
  abandoned sign-in attempts, not a leak.

## What to alert on

1. **Zero successful webhooks for 24 h** while the listing is live — check the Partner Portal URL
   and the `APPSUMO_API_KEY` secret.
2. **A burst of 5xx from `/api/license/*`** — the Worker or KV binding is unhealthy.
3. **`exchange failed` on first purchase** — usually a redirect-URI mismatch.

No user input, pasted content or token material is logged. Keep it that way.

AppSumo signs webhook timestamps in Unix milliseconds. The Worker accepts seconds or milliseconds
and normalizes them before applying the same 300-second freshness check.

## Activation verification

The tool header links to `/app#redeem`, the license dashboard. After activation it
shows **Pro active**, the last successful online verification time, a refresh
button and a direct link to the Pro tools. Reviewers can paste `0 9 * * 1-5` into
the decoder to exercise the Pro cron feature.

Browser confirmation uses an HMAC-signed, ten-minute HttpOnly cookie. It does not
require an immediately readable KV write: Workers KV propagation can otherwise
send a confirmed browser back to the confirmation page. OAuth completion redirects
to `/app?code=…#redeem`; the one-use exchange code is removed from the address bar.

### Production verification — 2026-11-23 (Africa/Johannesburg)

- Deployed Worker version `6a717d08-99c6-4d4e-88bd-9c0bc6f319e2`.
- Type checks, all 141 tests and the production build passed.
- AppSumo conformance passed redirect reachability, current signing key,
  activation/repeat activation, bad-signature rejection, stale-request rejection,
  upgrades, downgrades, deactivation and response time checks.
- Verified the three isolated lifecycle records ended deactivated, as expected.
- AppSumo OAuth diagnostics passed code exchange and license lookup using current
  credentials. Browser confirmation completed without looping.
- Temporarily provisioned AppSumo's synthetic license (no existing customer record)
  to exercise the complete browser path. Dashboard showed Pro active, persisted
  across reload with a fresh online check, and Open Pro tools worked. Cron input
  `0 9 * * 1-5` produced its weekday 09:00 explanation and next runs.
- Removed the temporary synthetic license after verification. Webhook conformance
  records remain isolated under `test:`. No customer license was changed.
