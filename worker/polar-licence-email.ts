import type { Env } from "./types.ts";

type Json = Record<string, unknown>;
const object = (value: unknown): Json => value && typeof value === "object" ? value as Json : {};
const str = (value: unknown) => typeof value === "string" ? value : "";
const uuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
const email = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 254 && /^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/.test(value);
const encoder = new TextEncoder();
const b64bytes = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
const accessUrl = "https://polar.sh/unpackingtheworld/portal";
const redeemUrl = "https://unpackingtheworld.com/app#redeem";

async function verify(request: Request, body: string, secret: string): Promise<boolean> {
  const id = request.headers.get("webhook-id") ?? "";
  const time = request.headers.get("webhook-timestamp") ?? "";
  const signatures = request.headers.get("webhook-signature") ?? "";
  if (!id || !/^\d{1,12}$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > 300) return false;
  // Use the current Standard Webhooks format. Configure a newly created Polar endpoint.
  if (!secret.startsWith("whsec_")) return false;
  try {
    const bytes = b64bytes(secret.slice("whsec_".length));
    if (bytes.length !== 32) return false;
    const key = await crypto.subtle.importKey("raw", bytes, { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const message = encoder.encode(`${id}.${time}.${body}`);
    for (const signature of signatures.split(/\s+/).slice(0, 8)) {
      if (signature.startsWith("v1,") && await crypto.subtle.verify("HMAC", key, b64bytes(signature.slice(3)), message)) return true;
    }
  } catch { /* Fail closed. */ }
  return false;
}

async function polarRead(resource: string, id: string, token: string): Promise<Json> {
  const response = await fetch(`https://api.polar.sh/v1/${resource}/${id}`, {
    headers: { Authorization: `Bearer ${token}` }, redirect: "error", signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Polar lookup failed");
  return object(await response.json());
}

export async function handlePolarLicenceEmail(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return reply(405);
  const secret = env.POLAR_LICENCE_EMAIL_WEBHOOK_SECRET;
  const polarToken = env.POLAR_LICENCE_EMAIL_ACCESS_TOKEN;
  const resendKey = env.RESEND_PRO_LICENCE_API_KEY;
  const from = env.PRO_LICENCE_EMAIL_FROM;
  const start = Date.parse(env.PRO_LICENCE_EMAIL_START_AT ?? "");
  if (!secret || !polarToken || !resendKey || !email(from) || !Number.isFinite(start) ||
      !env.POLAR_ORGANIZATION_ID || !env.POLAR_BENEFIT_ID || !env.POLAR_PRO_DIRECT_PRODUCT_ID) return reply(503);
  let body: string;
  try {
    // Polar includes complete customer and benefit objects. Do not log or persist them.
    const reader = request.body?.getReader();
    if (!reader) return reply(400);
    const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
    let length = 0;
    body = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 262144) {
        await reader.cancel();
        return reply(413);
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } catch { return reply(400); }
  if (!(await verify(request, body, secret))) return reply(401);
  let event: Json;
  try { event = object(JSON.parse(body)); } catch { return reply(400); }
  if (event.type !== "benefit_grant.created" && event.type !== "benefit_grant.updated") return reply(204);
  const grant = object(event.data);
  if (grant.benefit_id !== env.POLAR_BENEFIT_ID || object(grant.benefit).type !== "license_keys" ||
      grant.is_granted !== true || grant.is_revoked !== false || !uuid(grant.order_id)) return reply(204);
  const created = Date.parse(str(grant.created_at));
  if (!Number.isFinite(created)) return reply(400);
  // Ignore historic orders and late redeliveries after the provider's 24h dedupe window.
  if (created < start || Date.now() - created > 23 * 3600 * 1000) return reply(204);
  const keyId = object(grant.properties).license_key_id;
  if (!uuid(grant.customer_id) || !uuid(grant.id)) return reply(400);
  if (!uuid(keyId)) return reply(503);
  const dedupe = `pro-direct-licence-email:${keyId}`;
  try {
    if (await env.LICENSES.get(dedupe)) return reply(204);
    const order = await polarRead("orders", grant.order_id, polarToken);
    const orderCreated = Date.parse(str(order.created_at));
    if (!Number.isFinite(orderCreated)) return reply(503);
    if (order.id !== grant.order_id || order.product_id !== env.POLAR_PRO_DIRECT_PRODUCT_ID ||
        order.customer_id !== grant.customer_id || orderCreated < start) return reply(204);
    if (order.status === "pending") return reply(503);
    if (order.status !== "paid" || order.paid !== true) return reply(204);
    const buyer = object(order.customer);
    const to = buyer.email;
    if (buyer.id !== grant.customer_id || buyer.organization_id !== env.POLAR_ORGANIZATION_ID ||
        buyer.deleted_at || !email(to) || object(grant.customer).email !== to) return reply(204);
    const licence = await polarRead("license-keys", keyId, polarToken);
    if (licence.id !== keyId || licence.status !== "granted" || licence.customer_id !== grant.customer_id ||
        licence.organization_id !== env.POLAR_ORGANIZATION_ID || licence.benefit_id !== env.POLAR_BENEFIT_ID ||
        (licence.member_id != null && licence.member_id !== grant.member_id) ||
        (object(licence.member).email != null && object(licence.member).email !== to)) return reply(204);
    const key = str(licence.key);
    if (!/^[A-Za-z0-9_-]{8,200}$/.test(key)) return reply(503);
    // Preview mode does not reroute anyone's credentials. It only allows a purchase by this address.
    if (env.PRO_LICENCE_EMAIL_TEST_BUYER && to.toLowerCase() !== env.PRO_LICENCE_EMAIL_TEST_BUYER.toLowerCase()) return reply(204);

    const message = {
      from: `unpacking_the_world <${from}>`, to: [to], reply_to: "support@unpackingtheworld.com",
      subject: "Your Pro Direct licence",
      text: `Thanks for purchasing unpacking_the_world Pro Direct. Your licence key is: ${key}\n\nTo activate Pro, open unpacking_the_world and paste the key in the Pro section: ${redeemUrl}\nKeep your key private.\n\nAccess purchase: ${accessUrl}`,
      html: `<p>Thanks for purchasing unpacking_the_world Pro Direct. Your licence key is <strong>${key}</strong>.</p><p>To activate Pro, <a href="${redeemUrl}">open unpacking_the_world</a> and paste the key in the Pro section. Keep your key private.</p><p><a href="${accessUrl}">Access purchase</a></p>`,
    };
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: {
        Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json", "Idempotency-Key": dedupe,
      }, redirect: "error", signal: AbortSignal.timeout(5000), body: JSON.stringify(message),
    });
    if (!response.ok || !str(object(await response.json()).id)) return reply(503);
    await env.LICENSES.put(dedupe, "sent");
    return reply(204);
  } catch {
    // Retry through Polar; keep licence keys, email addresses and provider responses out of logs.
    return reply(503);
  }
}
