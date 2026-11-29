# AppSumo purchase and activation flow

Verified 2026-11-23 against official docs and AppSumo MCP submission 236530.
The submission uses licensing (OAuth), not codes. Deal 269537 is in Testing and
submission status is needs_revision. A recorded live_since date does not establish
that checkout is open; do not enable a public purchase CTA based on that date.

## Sources

- https://help.appsumo.com/article/93-how-do-i-set-up-my-redemption-flow
  distinguishes code entry from licensing with OAuth and webhook events.
- https://help.appsumo.com/article/107-how-do-i-activate-my-license
  directs existing buyers to Products, then Activate or Redemption information.
- https://docs.licensing.appsumo.com/faq/faq__webhooks.html
  describes purchase → activate → OAuth → partner access. License lifecycle events
  must come from AppSumo; do not add manual activation as an alternative.
- https://docs.licensing.appsumo.com/faq/faq__oauth.html
  explains that authorization codes are one-use; retries must start fresh.
- https://docs.licensing.appsumo.com/quick-start/quick-start__skill.html
  describes the official AI licensing setup guide and its scope.
- https://partners.appsumo.com/docs/agent-setup.md and
  https://partners.appsumo.com/docs/listing-brief.md describe the MCP workflow,
  redemption checks and listing fields. Existing submission was read before edits.

## Implemented navigation

- Unlock Pro and Explore Pro lead to `/app#pro`. The page explains Pro purchase
  availability before showing instructions for people who already purchased.
- `/app#redeem` leads with existing-purchase activation and license status.
- AppSumo Products is labeled Open my AppSumo purchases. Instructions identify
  the product, activation action, authorization, confirmation and Pro status.
  Empty accounts get account/receipt guidance and support contacts.
- No customer code-entry claim. No separate product account is required by this
  app's browser entitlement design; AppSumo's generic account examples are not
  presented as accounts this app actually provides.
- Purchase CTA is only shown when `VITE_APPSUMO_LISTING_URL` is configured after
  checkout availability is verified. Before launch, purchases are explicitly
  unavailable and $49 is labeled as planned. An account page is never a shop.
- Pro holders see status and tools, and no longer see the inline upsell notice.
- Updated submission redemption instructions to include status verification, a
  Pro cron example and missing-purchase support. Review submission remains pending;
  no review request or email was sent as part of these edits.

The original task 3.8 / PRD wording “Redeem AppSumo code” was misleading for the
selected OAuth licensing integration. These instructions supersede that wording.

## Simplification and reviewer access — 2026-11-23

Removed the public under-review/purchases-unavailable messaging at the owner's
request. Pro CTAs point to the AppSumo product listing, never account Products.
AppSumo controls whether that external listing accepts checkout; a direct check
currently redirects to the AppSumo home page. No local review-status gate remains.

Added private reviewer access separate from customer licenses. An unguessable
fragment link exchanges for a seven-day signed Pro review token. The server checks
an expiring, revocable review grant; no AppSumo license record is manufactured.
Review grants last 90 days and can be revoked by deleting their review_access KV
entry. The dashboard labels review access separately from an AppSumo lifetime
plan. No private link is stored in this repository.

Saving the private link into AppSumo's test-account fields requires explicit owner
approval after an automatic approval review rejection. It has not been saved.

## Document layout invariant — 2026-11-23

Purchase, activation, review and legal routes use a document-page shell with
intrinsic content height and a viewport minimum. The footer must follow content,
not sit at the bottom of a fixed-height shell while content extends through it.
The decoder retains its viewport-height split panes. Header and footer do not
shrink. Do not apply decoder height constraints to document routes.

Run `playwright-cli -s=layout-fix run-code --filename=scripts/check-page-layout.js`
after opening that browser session to check the deployed document routes at
1920x1080, 1280x600, 640x360 and 390x844, and the decoder at 1280x800.

## Completed review-access handoff and layout checks — 2026-11-23

The owner explicitly approved sending the private link to AppSumo submission
236530's test-account login URL and demo URL fields. Both values were saved and
verified in the submission draft. No review request or email was sent.

Layout fix deployed as Worker version 62aa5d55-43e8-4e3d-8fcc-234d06573010.
Type checks and build passed. All 12 live document geometry checks passed,
including footer-below-content and no horizontal overflow, and the decoder
retained its bounded split panes. The regression check is kept in
scripts/check-page-layout.js.

## Pro welcome and persistent badge — 2026-11-23

Deployed version 0cc654c3-d48b-47b4-8e90-e8c0d0b996e8. Successful paid
activation shows Welcome to your Pro plan only after the exchanged signed token
passes browser verification and activates entitlements. Private reviewer entry
shows Welcome to Pro review, with its access explicitly labeled as review access.
Start using Pro opens the decoder; subsequent dashboard visits show license
status rather than repeating the welcome screen.

A verified Pro badge links to the dashboard from the tool, document pages and
homepage. Access restores from the signed browser token on reload. The badge
is removed when an online license check reports inactive. Review access has a
distinct badge so it cannot be mistaken for a paid AppSumo plan.

All 142 tests, type checks and build passed. Live browser checks using private
reviewer access passed welcome → Pro cron output, reload persistence, homepage
badge, mobile width and simulated inactive-status removal. The latter response
was intercepted only in the isolated browser; no customer license was modified.
The AppSumo OAuth redirect/token/deactivation path remains covered by integration
tests and the earlier live OAuth diagnostics. A real paid AppSumo checkout has
not been performed, so these checks do not claim payment-to-activation proof.
Reusable UI checks: scripts/check-pro-access.js (no secret embedded).

## Copy accuracy audit — 2026-11-23

Checked purchase/activation copy against the configured feature table, archive
support, actual activation and storage behavior, AppSumo activation help, and
submission pricing/support fields. Corrected the welcome/dashboard button names,
the Pro badge reference, and the ambiguous reference to AppSumo's Products page.
The $49 one-time price matches the submission; AppSumo is identified as the source
for current pricing and purchase details. No review-status gate was added.

Storage persistence is now conditional on browser storage and clearing data or
private browsing is explained. Review access is identified as expiring access,
separate from an AppSumo purchase. Inactive-license errors no longer imply the
license has merely not been activated yet. Authorization is checked before the
page claims activation succeeded. Privacy wording specifically covers decoded
text and files, rather than implying licensing never uses the network.

Check access now reports active, inactive or unable-to-check accurately. The last
successful access check is updated only for an explicit active=true response.
A failed or malformed response cannot silently report fresh verification.
All 143 tests and type checks passed; production build passed.

Live copy checks confirmed public purchase/activation text, expiring review-access
text, and successful, failed-network and inactive access-check feedback. Failed
checks leave the successful-check timestamp unchanged. All 12 document-layout
checks still passed. The audit also found and fixed reuse of the review component
when revisiting a private fragment link from an already-open dashboard; each
review-link navigation now starts its access check again.
