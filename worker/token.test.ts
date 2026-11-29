import assert from "node:assert/strict";
import { createHmac, createPublicKey, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { verifyToken } from "../src/lib/entitlements.ts";
import { handleReviewAccess, handleExchange, handleOAuth, handleOAuthStart, handleStatus, handleWebhook } from "./appsumo.ts";
import { licenseHash, signEntitlementToken, verifyEntitlementToken } from "./token.ts";
import type { Env } from "./types.ts";

const { privateKey, publicKey } = generateKeyPairSync("ed25519", {
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

const publicRaw = createPublicKey(publicKey).export({ format: "der", type: "spki" }).subarray(-32);
const publicHex = Buffer.from(publicRaw).toString("hex");
const key = "33333333-3333-3333-3333-333333333333";

function memoryKv() {
  const map = new Map<string, string>();
  return {
    get: async (name: string) => map.get(name) ?? null,
    put: async (name: string, value: string) => void map.set(name, value),
    delete: async (name: string) => void map.delete(name),
  };
}

function env(): Env {
  return {
    LICENSES: memoryKv() as unknown as Env["LICENSES"],
    APPSUMO_API_KEY: "api-key",
    APPSUMO_CLIENT_ID: "id",
    APPSUMO_CLIENT_SECRET: "secret",
    APPSUMO_REDIRECT_URI: "https://example.com/api/appsumo/oauth",
    TOKEN_PRIVATE_KEY: privateKey,
    TOKEN_PUBLIC_KEY: publicHex,
    ASSETS: {} as Env["ASSETS"],
  };
}

test("signs a token the browser can verify offline", async () => {
  const now = Math.floor(Date.now() / 1000);
  const token = await signEntitlementToken(key, privateKey, now);
  assert.equal(token.split(".").length, 2);
  const workerPayload = await verifyEntitlementToken(token, publicHex, now + 60);
  assert.equal(workerPayload?.tier, "pro");
  assert.equal(workerPayload?.lid, await licenseHash(key));
  const browserPayload = await verifyToken(token, publicHex, (now + 60) * 1000);
  assert.equal(browserPayload?.tier, "pro");
  assert.equal(browserPayload?.lid, workerPayload?.lid);
});

test("rejects tampered and expired tokens", async () => {
  const now = Math.floor(Date.now() / 1000);
  const token = await signEntitlementToken(key, privateKey, now);
  const [body, signature] = token.split(".");
  const altered = `${Buffer.from(JSON.stringify({ v: 1, tier: "pro", lid: "b".repeat(32), iat: now, exp: now + 100 })).toString("base64url")}.${signature}`;
  assert.equal(await verifyEntitlementToken(altered, publicHex, now), null);
  assert.equal(await verifyToken(altered, publicHex, now * 1000), null);
  assert.equal(body.length > 0, true);
  assert.equal(await verifyEntitlementToken(token, publicHex, now + 20 * 365 * 86400), null);
  assert.equal(await verifyToken(token, publicHex, (now + 20 * 365 * 86400) * 1000), null);
});

test("status endpoint reflects current license state", async () => {
  const e = env();
  const now = Math.floor(Date.now() / 1000);
  const token = await signEntitlementToken(key, privateKey, now);
  const lid = await licenseHash(key);
  await e.LICENSES.put(`lid:${lid}`, key);
  await e.LICENSES.put(`license:${key}`, JSON.stringify({ license_key: key, status: "active", tier: 1, updated_at: now, events: [] }));

  const request = () => new Request("https://example.com/api/license/status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  assert.deepEqual(await (await handleStatus(request(), e)).json(), { active: true });

  await e.LICENSES.put(`license:${key}`, JSON.stringify({ license_key: key, status: "deactivated", tier: 1, updated_at: now, events: [] }));
  assert.deepEqual(await (await handleStatus(request(), e)).json(), { active: false });
});

test("confirmed AppSumo activation issues a browser-verifiable token and respects deactivation", async (t) => {
  const e = env();
  await e.LICENSES.put(`license:${key}`, JSON.stringify({ license_key: key, status: "active", tier: 1, events: [] }));
  const provider = t.mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url === "https://appsumo.com/openid/token/") {
      const body = new URLSearchParams(String(init?.body));
      assert.equal(body.get("client_id"), e.APPSUMO_CLIENT_ID);
      assert.equal(body.get("client_secret"), e.APPSUMO_CLIENT_SECRET);
      assert.equal(body.get("redirect_uri"), e.APPSUMO_REDIRECT_URI);
      assert.equal(body.get("code"), "provider-code");
      return Response.json({ access_token: "test-access-token" });
    }
    assert.equal(url, "https://appsumo.com/openid/license_key/?access_token=test-access-token");
    return Response.json({ license_key: key, status: "active" });
  });
  const callback = "https://example.com/api/appsumo/oauth?code=provider-code";
  const unconfirmed = await handleOAuth(new Request(callback), e);
  assert.equal(unconfirmed.status, 302);
  assert.equal(unconfirmed.headers.get("Location"), "https://example.com/app?activate_code=provider-code#redeem");
  assert.equal(provider.mock.callCount(), 0);

  const start = await handleOAuthStart(new Request("https://example.com/api/appsumo/start", { method: "POST" }), e);
  const cookie = start.headers.get("Set-Cookie")!.split(";")[0];
  // A fabricated or modified browser confirmation cannot authorize an exchange.
  const forged = await handleOAuth(new Request(callback, { headers: { Cookie: cookie + "bad" } }), e);
  assert.match(forged.headers.get("Location")!, /activate_code=/);
  assert.equal(provider.mock.callCount(), 0);
  const completed = await handleOAuth(new Request(callback, { headers: { Cookie: cookie } }), e);
  assert.equal(completed.status, 302);
  assert.equal(new URL(completed.headers.get("Location")!).pathname, "/app");
  const exchangeCode = new URL(completed.headers.get("Location")!).searchParams.get("code");
  assert.ok(exchangeCode);
  assert.equal(provider.mock.callCount(), 2);
  const exchangeRequest = () => new Request("https://example.com/api/license/exchange", {
    method: "POST", body: JSON.stringify({ code: exchangeCode }),
  });
  const exchanged = await handleExchange(exchangeRequest(), e);
  const { token } = await exchanged.json() as { token: string };
  assert.equal((await verifyToken(token, publicHex))?.tier, "pro");
  assert.equal((await handleExchange(exchangeRequest(), e)).status, 400);
  const statusRequest = () => new Request("https://example.com/api/license/status", {
    method: "POST", body: JSON.stringify({ token }),
  });
  assert.deepEqual(await (await handleStatus(statusRequest(), e)).json(), { active: true });

  const timestamp = String(Date.now());
  const payload = JSON.stringify({ license_key: key, event: "deactivate", created_at: Date.now() });
  const signature = createHmac("sha256", e.APPSUMO_API_KEY).update(timestamp + payload).digest("hex");
  const deactivated = await handleWebhook(new Request("https://example.com/api/appsumo/webhook", {
    method: "POST", body: payload,
    headers: { "X-Appsumo-Timestamp": timestamp, "X-Appsumo-Signature": signature },
  }), e);
  assert.equal(deactivated.status, 200);
  assert.deepEqual(await (await handleStatus(statusRequest(), e)).json(), { active: false });
});

test("private review access is scoped, expiring, revocable and separate from licenses", async () => {
  const e = env();
  const accessKey = "a".repeat(64);
  const now = Math.floor(Date.now() / 1000);
  const lid = await licenseHash(accessKey);
  const req = (key: string) => new Request("https://example.com/api/review/access", { method: "POST", body: JSON.stringify({ key }) });
  assert.equal((await handleReviewAccess(req(accessKey), e)).status, 403);
  await e.LICENSES.put(`review_access:${lid}`, String(now + 30 * 86400));
  assert.equal((await handleReviewAccess(req("b".repeat(64)), e)).status, 403);
  const response = await handleReviewAccess(req(accessKey), e);
  assert.equal(response.status, 200);
  const { token } = await response.json() as { token: string };
  const payload = await verifyToken(token, publicHex);
  assert.equal(payload?.source, "review");
  assert.ok(payload!.exp <= now + 7 * 86400 + 1);
  const statusReq = () => new Request("https://example.com/api/license/status", { method: "POST", body: JSON.stringify({ token }) });
  assert.deepEqual(await (await handleStatus(statusReq(), e)).json(), { active: true });
  assert.equal(await e.LICENSES.get(`license:${accessKey}`), null);
  await e.LICENSES.put(`review_access:${lid}`, String(now - 1));
  assert.equal((await handleReviewAccess(req(accessKey), e)).status, 403);
  assert.deepEqual(await (await handleStatus(statusReq(), e)).json(), { active: false });
});
