import assert from "node:assert/strict";
import { generateKeyPairSync, createPublicKey } from "node:crypto";
import { test } from "node:test";
import worker from "./index.ts";
import { verifyToken } from "../src/lib/entitlements.ts";
import { handleStatus } from "./appsumo.ts";
import { handlePolarActivate, handlePolarCheckout, handlePolarPortal } from "./polar.ts";
import type { Env } from "./types.ts";

const keys = generateKeyPairSync("ed25519", {
  privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" },
});
const publicHex = createPublicKey(keys.publicKey).export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
function environment(): Env {
  const map = new Map<string, string>();
  return {
    LICENSES: { get: async (key: string) => map.get(key) ?? null, put: async (key: string, value: string) => void map.set(key, value) } as Env["LICENSES"],
    TOKEN_PRIVATE_KEY: keys.privateKey, TOKEN_PUBLIC_KEY: publicHex,
    POLAR_ACCESS_TOKEN: "test-only-token", POLAR_ORGANIZATION_ID: "our-org", POLAR_BENEFIT_ID: "pro-benefit",
    POLAR_CHECKOUT_URL: "https://buy.polar.sh/polar_cl_test",
  } as Env;
}
function post(path: string, body: unknown) {
  return new Request(`https://example.com${path}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://example.com" }, body: JSON.stringify(body) });
}
const valid = { organization_id: "our-org", benefit_id: "pro-benefit", status: "granted" };

test("Polar key unlocks signed Pro and can restore access in another browser", async (t) => {
  const e = environment();
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    calls++;
    assert.equal(url, "https://api.polar.sh/v1/license-keys/validate");
    assert.equal((init.headers as Record<string, string>).Authorization, "Bearer test-only-token");
    assert.deepEqual(JSON.parse(init.body as string), { key: "UTW-TEST-KEY", organization_id: "our-org", benefit_id: "pro-benefit" });
    return Response.json(valid);
  });
  for (let browser = 0; browser < 2; browser++) {
    const response = await worker.fetch(post("/api/polar/activate", { key: "  UTW-TEST-KEY  " }), e);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    const { token } = await response.json() as { token: string };
    const payload = await verifyToken(token, publicHex);
    assert.equal(payload?.source, "polar");
    assert.equal(payload?.tier, "pro");
    const status = await handleStatus(post("/api/license/status", { token }), e);
    assert.deepEqual(await status.json(), { active: true });
  }
  assert.equal(calls, 4);
});

test("rejects invalid keys and keys for another product or organization", async (t) => {
  const e = environment();
  for (const fixture of [null, { ...valid, benefit_id: "other-benefit" }, { ...valid, organization_id: "other-org" }, { ...valid, status: "revoked" }]) {
    const mock = t.mock.method(globalThis, "fetch", async () => fixture ? Response.json(fixture) : new Response(null, { status: 404 }));
    const response = await handlePolarActivate(post("/api/polar/activate", { key: "UTW-TEST-KEY" }), e);
    assert.equal(response.status, 403);
    assert.equal((await response.json() as { token?: string }).token, undefined);
    mock.mock.restore();
  }
});

test("revoked keys lose access, provider outages preserve the offline grace path", async (t) => {
  const e = environment();
  let providerStatus = 200;
  t.mock.method(globalThis, "fetch", async () => providerStatus === 200 ? Response.json(valid) : new Response(null, { status: providerStatus }));
  const activated = await handlePolarActivate(post("/api/polar/activate", { key: "UTW-TEST-KEY" }), e);
  const { token } = await activated.json() as { token: string };
  for (const code of [401, 403, 429, 500, 503]) {
    providerStatus = code;
    const status = await handleStatus(post("/api/license/status", { token }), e);
    assert.equal(status.status, 503);
    assert.equal((await status.json() as { active?: boolean }).active, undefined);
  }
  providerStatus = 404;
  const revoked = await handleStatus(post("/api/license/status", { token }), e);
  assert.deepEqual(await revoked.json(), { active: false });
  const activation = await handlePolarActivate(post("/api/polar/activate", { key: "UTW-TEST-KEY" }), e);
  assert.equal(activation.status, 403);
});

test("malformed or cross-origin activations never reach Polar", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not call"); });
  const e = environment();
  for (const body of [null, {}, { key: 42 }, { key: " " }, { key: "x".repeat(201) }, { key: "two keys" }]) {
    assert.equal((await handlePolarActivate(post("/api/polar/activate", body), e)).status, 400);
  }
  assert.equal((await handlePolarActivate(new Request("https://example.com/api/polar/activate"), e)).status, 405);
  const crossOrigin = post("/api/polar/activate", { key: "UTW-TEST-KEY" });
  crossOrigin.headers.set("Origin", "https://other.example");
  assert.equal((await handlePolarActivate(crossOrigin, e)).status, 403);
  assert.equal(mock.mock.callCount(), 0);
});

test("checkout uses the configured Polar link and fails closed before setup", () => {
  const e = environment();
  const request = new Request("https://example.com/api/polar/checkout");
  const response = handlePolarCheckout(request, e);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("Location"), e.POLAR_CHECKOUT_URL);
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
  for (const url of [undefined, "https://evil.example/checkout", "http://buy.polar.sh/test"]) {
    assert.equal(handlePolarCheckout(request, { ...e, POLAR_CHECKOUT_URL: url }).status, 503);
  }
  assert.equal(handlePolarCheckout(request, { ...e, POLAR_ACCESS_TOKEN: undefined }).status, 503);
  assert.equal(handlePolarCheckout(post("/api/polar/checkout", {}), e).status, 405);
});


test("recovery uses the organization's email sign-in portal", () => {
  const e = { ...environment(), POLAR_PORTAL_URL: "https://polar.sh/unpacking-the-world/portal" };
  const request = new Request("https://example.com/api/polar/portal");
  const response = handlePolarPortal(request, e);
  assert.equal(response.status, 302);
  assert.equal(response.headers.get("Location"), e.POLAR_PORTAL_URL);
  for (const url of [undefined, "https://evil.example/portal", "https://polar.sh/purchases"]) {
    assert.equal(handlePolarPortal(request, { ...e, POLAR_PORTAL_URL: url }).status, 503);
  }
});
