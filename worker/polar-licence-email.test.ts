import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { test } from "node:test";
import { handlePolarLicenceEmail } from "./polar-licence-email.ts";

const ids = [1, 2, 3, 4, 5, 6].map(n => `6240584e-325c-4ec2-a6ca-27d8dacc86b${n}`);
const [order, customer, organisation, benefit, product, keyId] = ids;
const buyer = { id: customer, email: "buyer@example.com", organization_id: organisation, deleted_at: null };
const secret = Buffer.alloc(32, 42);
function fixture() {
  const created = new Date().toISOString();
  const event = { type: "benefit_grant.created", data: {
    id: order, order_id: order, created_at: created, benefit_id: benefit, benefit: { type: "license_keys" },
    customer_id: customer, customer: buyer, is_granted: true, is_revoked: false, properties: { license_key_id: keyId },
  }};
  const markers = new Map();
  const env = {
    POLAR_LICENCE_EMAIL_WEBHOOK_SECRET: "whsec_" + secret.toString("base64"),
    POLAR_LICENCE_EMAIL_ACCESS_TOKEN: "fake-polar", RESEND_PRO_LICENCE_API_KEY: "fake-resend",
    PRO_LICENCE_EMAIL_START_AT: new Date(Date.now() - 1000).toISOString(),
    PRO_LICENCE_EMAIL_FROM: "licences@example.com", POLAR_ORGANIZATION_ID: organisation,
    POLAR_BENEFIT_ID: benefit, POLAR_PRO_DIRECT_PRODUCT_ID: product,
    LICENSES: { get: async key => markers.get(key), put: async (key, value) => { markers.set(key, value); } },
  };
  const makeRequest = (sign = true, age = 0) => {
    const body = JSON.stringify(event);
    const timestamp = Math.round(Date.now() / 1000) - age;
    const signature = createHmac("sha256", secret).update(`test-event.${timestamp}.${body}`).digest("base64");
    return new Request("https://unpackingtheworld.com/api/polar/fulfillment", { method: "POST", body,
      headers: { "webhook-id": "test-event", "webhook-signature": "v1," + (sign ? signature : "bogus"), "webhook-timestamp": String(timestamp) } });
  };
  const polarOrder = { id: order, status: "paid", paid: true, total_amount: 0, product_id: product, customer_id: customer, customer: buyer, created_at: created };
  const licence = { id: keyId, status: "granted", customer_id: customer, benefit_id: benefit, organization_id: organisation, key: "UTW-test-only-1234" };
  return { env, event, makeRequest, markers, polarOrder, licence };
}

test("zero-total paid purchase gets one email, with the real key and an authenticated Access purchase link", async t => {
  const { env, makeRequest, markers, polarOrder, licence, event } = fixture();
  let sends = 0;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.endsWith(order)) return Response.json(polarOrder);
    if (url.endsWith(keyId)) return Response.json(licence);
    assert.equal(url, "https://api.resend.com/emails");
    sends++;
    const message = JSON.parse(init.body);
    assert.deepEqual(message.to, [buyer.email]);
    assert.ok(message.text.includes(licence.key));
    assert.ok(message.html.includes('<a href="https://polar.sh/unpackingtheworld/portal">Access purchase</a>'));
    assert.equal(init.headers["Idempotency-Key"], "pro-direct-licence-email:" + keyId);
    return Response.json({ id: "test-mail" });
  });
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  event.type = "benefit_grant.updated";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  assert.equal(sends, 1);
  assert.deepEqual([...markers.values()], ["sent"]);
});
test("no network lookups for forged, stale, unrelated, historical or revoked grants", async t => {
  const { env, event, makeRequest } = fixture();
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw Error("must not fetch"); });
  assert.equal((await handlePolarLicenceEmail(makeRequest(false), env)).status, 401);
  assert.equal((await handlePolarLicenceEmail(makeRequest(true, 301), env)).status, 401);
  event.type = "order.paid";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  event.type = "benefit_grant.created";
  event.data.benefit_id = "unrelated";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  event.data.benefit_id = benefit;
  event.data.is_revoked = true;
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  event.data.is_revoked = false;
  event.data.created_at = new Date(Date.now() - 5000).toISOString();
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  assert.equal(fetchMock.mock.callCount(), 0);
});
test("no email for wrong customer, wrong product, refunded purchase, or a revoked key", async t => {
  const { env, makeRequest, polarOrder, licence, markers } = fixture();
  const fetchMock = t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith(order)) return Response.json(polarOrder);
    if (url.endsWith(keyId)) return Response.json(licence);
    throw Error("must not send");
  });
  licence.customer_id = "wrong-customer";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  licence.customer_id = customer;
  licence.status = "revoked";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  licence.status = "granted";
  polarOrder.product_id = "wrong-product";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  polarOrder.product_id = product;
  polarOrder.status = "refunded";
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  assert.ok(fetchMock.mock.calls.every(call => call.arguments[0].startsWith("https://api.polar.sh")));
  assert.equal(markers.size, 0);
});
test("transient mail failure is retried with no sent marker and the same idempotency key", async t => {
  const { env, makeRequest, polarOrder, licence, markers } = fixture();
  const keys = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.endsWith(order)) return Response.json(polarOrder);
    if (url.endsWith(keyId)) return Response.json(licence);
    keys.push(init.headers["Idempotency-Key"]);
    return keys.length === 1 ? new Response(null, { status: 429 }) : Response.json({ id: "accepted" });
  });
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 503);
  assert.equal(markers.size, 0);
  assert.equal((await handlePolarLicenceEmail(makeRequest(), env)).status, 204);
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1]);
});
