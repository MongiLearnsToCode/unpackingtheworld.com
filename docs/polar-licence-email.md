# Pro Direct licence email

This is a separate transactional email. Leave Polar's order confirmation enabled.
The link in the email opens the existing authenticated Polar customer portal.
The key is sent only to the Polar buyer; it is not placed in the link, logs, or
email delivery markers. Resend processes the email content, including the key.
Use a verified sender owned by the project and disable link and open tracking.

## Enable and test

1. Verify a project-controlled sending domain in Resend (prefer a dedicated
   subdomain so existing mail routing is unaffected). Use a domain-restricted,
   sending-only Resend key. Check the project's customer data disclosures as
   appropriate before enabling the new provider.
2. Create a fresh raw-format webhook in the Unpacking the World Polar organisation
   for `benefit_grant.created` and `benefit_grant.updated` at
   `https://unpackingtheworld.com/api/polar/fulfillment`. Leave it disabled
   until the Worker has its signing secret. This handler expects a current
   Standard Webhooks secret (`whsec_` followed by base64-encoded key bytes),
   not an older Polar-specific secret.
3. Set Worker secrets `POLAR_LICENCE_EMAIL_WEBHOOK_SECRET`,
   `POLAR_LICENCE_EMAIL_ACCESS_TOKEN` (separate Polar organisation token with
   only `orders:read` and `license_keys:read`), and
   `RESEND_PRO_LICENCE_API_KEY`. Set `PRO_LICENCE_EMAIL_FROM` to the verified
   sender address, and `PRO_LICENCE_EMAIL_START_AT` to the new rollout time
   (UTC ISO 8601). The route otherwise fails closed. Do not put secrets in Git.
4. Verify a paid checkout in staging using a separate sandbox product/benefit
   and approved test recipient. If a production smoke test is required, use
   `PRO_LICENCE_EMAIL_TEST_BUYER` with the approved buyer address temporarily
   during a coordinated test window and have the owner complete a new
   single-use 100% test checkout. This setting never reroutes a key;
   it suppresses other recipients and is not for ongoing production use.
   Confirm the inbox gets the receipt and exactly one additional email, its key
   activates Pro, and Access purchase opens the correct portal. Repeat a
   delivery in Polar to confirm no duplicate email.
5. Remove the test-buyer setting to go live. Keep an eye on failed Polar
   deliveries and Resend bounces. If needed, disable just this Polar webhook
   to roll back; the native receipt and activation are independent.

## Delivery behavior

A signed grant must point to a paid, matching Pro Direct order and an active key
for the same customer, organisation and benefit. A fully discounted paid order
qualifies. Old grants, manual grants, unrelated products and revoked keys do not.
A successful submission records a marker in the existing KV namespace and uses
a stable Resend idempotency key to cover concurrent retries. If a provider or
lookup fails, the endpoint returns 503 for Polar to retry. A replay beyond 23
hours won't send: investigate in Polar/Resend and direct the buyer to Access
purchase instead of assuming it is safe to resend. The marker records acceptance
by the provider, not delivery to the inbox.
