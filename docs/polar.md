# Polar direct Pro purchase

## Offer

- Pro Direct: $59 USD, one-time, plus applicable tax.
- One person, across their own browsers and devices, without decode quotas.
- Includes all current Pro tools and improvements to those tools. Future standalone
  products and hosted services can be sold separately.
- AppSumo Pro Lifetime remains its own purchase and activation channel.
- Direct refund requests: support@unpackingtheworld.com within 30 days. AppSumo
  refunds stay with AppSumo. Statutory consumer rights remain unaffected.

## Production resources

Configured in the `unpacking_the_world` organization (`unpackingtheworld`):

- Organization: `9dc09367-f11e-4532-9e15-eccdb721d1f7`
- Product: `36b9884f-4d8d-40ae-882b-b2ff318e7828`
- Fixed $59 USD price: `e01b5553-f5d2-4770-b79c-8eac9313a3cc`
- Visible license-key benefit: `a3ac6fcc-0a1f-4ced-be09-0d8b838d2875`
- Checkout link: `8ad98ae0-9dba-4726-9151-4798e751e288`
- Checkout: https://buy.polar.sh/polar_cl_SELi2o9o6mP3Qyy3kn8K0LVMcOCuoR7B1ZrsY0iYsqH
- Customer portal: https://polar.sh/unpackingtheworld/portal

The product and benefit are attached and verified through Polar's API. Non-secret
runtime bindings are in `wrangler.jsonc` and installed on the live Cloudflare
Worker through MCP. Existing AppSumo secrets, signing keys, assets and KV bindings
were preserved.

Using the signed-in Polar dashboard through Chrome DevTools, created a production
organization token named `unpackingtheworld-production-license-validation` with
only `license_keys:write` and no expiration. Installed it as `POLAR_ACCESS_TOKEN`
through Cloudflare MCP, without placing it in source or chat output. An
intentionally invalid key returns 404 from Polar's authenticated validation API,
confirming the token can call that endpoint. No real purchase was made.

Verified product-domain ownership by installing Polar's TXT record at
`_polar-challenge.unpackingtheworld.com` through Cloudflare MCP (record ID
`59656d50e020bf922eb8e78a5156ad00`). Polar confirms the domain is verified. Keep
this DNS record: Polar checks it again during reviews.

Owner confirmed South Africa as the payout country, supplied the Stripe login
email, and selected a personal payout account. The Stripe account exists, but
completion of its onboarding is not yet confirmed. The owner identity step was
already marked complete in Polar.

Cloudflare Email Routing is enabled with MX/SPF/DKIM records installed. The
receiving address is verified. The enabled `support@unpackingtheworld.com`
forwarding rule (ID `7d66bdffcd32491bb60e1b7ce453414c`) forwards to the owner-chosen
mailbox. Delivery is confirmed end to end: the owner received the authorized
“Support forwarding test” in the destination Inbox, not Spam. The owner has now
also confirmed Polar support-email verification is complete.

The latest Polar API check reports organization status `active`, with a payout
account present: Polar has approved the account and enabled payments.

Deployed the app and Worker to `https://unpackingtheworld.com` using the project's
pinned Wrangler, preserving server variables and secrets. Production version:
`832fffc9-8b9d-461d-976f-e3bc6ddca5b6` (100% traffic).

Final verification:

- `npm run check`: zero errors and warnings; all 149 tests pass; build succeeds.
- Live landing page and structured offers show Free, $59 Pro Direct, and $49
  AppSumo, with the separate activation flow.
- Checkout redirects to the configured Polar link; the hosted checkout returns 200.
- Recovery redirects to this organization's Polar customer portal.
- A deliberately invalid key returns 403 from the live activation endpoint,
  confirming the deployed server can validate through Polar.
- Health, app document and its script asset return 200.
- Cloudflare confirms the Polar secret is preserved and the new version serves
  100% of traffic.

No real charge was made. A real purchase/key recovery/refund lifecycle has not
been exercised end to end; automated coverage uses mocked Polar responses.

See https://polar.sh/docs/quickstart/go-live and
https://polar.sh/docs/merchant-of-record/account-reviews.

## Polar configuration

Use a dedicated production organization. Create a one-time product named
`unpacking_the_world Pro Direct` with one fixed USD price of `5900` cents.
Attach a visible **License Keys** benefit with prefix `UTW`, no expiry, no
activation limit, and no usage quota. No activation API call is needed when
activation limits are disabled. The app validates the key and issues its own
signed browser token. Do not hide the benefit: buyers need to see and copy it.

Create a checkout link for only this product:

- Success URL: `https://unpackingtheworld.com/app?purchase=polar#redeem`
- Return URL: `https://unpackingtheworld.com/app#pro`
- No recurring interval, subscription, or usage-based price.

The success URL never grants access. Only a valid product-scoped key does.
The portal is `https://polar.sh/<organization-slug>/portal`, where customers sign
in using their purchase email. Polar emails also link to the customer portal.

Configure these Worker bindings (IDs and URLs are not secrets):

| Binding | Value |
| --- | --- |
| `POLAR_ORGANIZATION_ID` | Dedicated organization UUID |
| `POLAR_BENEFIT_ID` | The Pro Direct License Keys benefit UUID |
| `POLAR_CHECKOUT_URL` | The checkout link returned by Polar |
| `POLAR_PORTAL_URL` | `https://polar.sh/<organization-slug>/portal` |
| `POLAR_ACCESS_TOKEN` | Worker secret: organization token with `license_keys:write` |

Keep `POLAR_ACCESS_TOKEN` out of git, browser code, build-time Vite variables and
logs. Set it with `wrangler secret put POLAR_ACCESS_TOKEN` using a private prompt.
Existing `TOKEN_PRIVATE_KEY`, `TOKEN_PUBLIC_KEY`, and `LICENSES` are reused.
Missing configuration fails closed; it never grants access or sends buyers to
an invented checkout URL. Checkout, portal redirects, and activation responses
use `Cache-Control: no-store`.

The runtime makes server-side calls to
`POST https://api.polar.sh/v1/license-keys/validate`, scoped to both organization
and benefit. No new browser-to-Polar fetch permission, dependency, payment form,
webhook, or checkout embedding is required. The local app retains its CSP.

## Recovery and access checks

A buyer pastes their key into the dedicated activation form. The server validates
it with Polar, then signs an Ed25519 Pro token with `source: "polar"`. The key is
stored in `LICENSES` under `polar_key:<hashed-subject>` so later checks can validate
it again without putting the raw key in the browser token. No email, payment
information, or decoding input is stored in this record. Treat keys as credentials.

The browser stores the signed token. Online checks run through the existing
`/api/license/status` endpoint. Invalid or revoked keys return `active: false`.
Provider authentication failures, rate limits, network failures, and server errors
return 503, preserving the existing seven-day offline grace period. They must
never be interpreted as a confirmed revocation.

Clearing browser data, losing a laptop, or switching browsers does not cancel a
purchase. The buyer opens the Polar customer portal, signs in using their purchase
email, copies their key, and activates again. A rotated key requires reactivation;
the old key fails at the next successful online validation.

## Refunds

When refunding a one-time order in Polar, **revoke its benefits**. Via API, use
`revoke_benefits: true` (the API default is false). This revokes the license key,
which this app detects on the next successful online status check. A partial
goodwill refund can retain access deliberately. Confirm that full-refund support
procedures always revoke access. No local AppSumo record should be modified.

## Verification before enabling live checkout

- Run `npm run check`, `npm test`, and `npm run build`.
- Confirm the dedicated product has the $59 one-time price and the correct visible
  license benefit before linking checkout from production.
- Verify a paid/sandbox purchase issues a key visible in the customer portal.
- Activate a key; check the Polar badge/status text and use a Pro decoder.
- Clear browser storage; recover the key through the portal and activate again.
- Validate keys for the wrong organization/benefit and revoked keys fail.
- Refund a test purchase with benefits revoked and confirm Pro disappears on check.
- Verify a Polar outage preserves offline grace rather than revoking access.
- Confirm AppSumo activation still works and private review access stays separate.
- Never use a real charge merely to test without explicit owner authorization.

Automated tests mock Polar; they do not create an order or validate real credentials.
A real checkout/recovery/refund exercise remains necessary before declaring the
production payment lifecycle verified.

## References

- https://polar.sh/docs/features/benefits/license-keys
- https://polar.sh/docs/api-reference/2026-10/license_keys/validate-license-key
- https://polar.sh/docs/features/customer-portal/introduction
- https://polar.sh/docs/api-reference/refunds/create
