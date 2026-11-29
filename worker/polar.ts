import { licenseHash, signEntitlementToken } from "./token.ts";
import type { Env } from "./types.ts";

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/** License keys are credentials. Never log requests or forward pasted tool input. */
export async function validatePolarKey(key: string, env: Env): Promise<boolean> {
  if (!env.POLAR_ACCESS_TOKEN || !env.POLAR_ORGANIZATION_ID || !env.POLAR_BENEFIT_ID) {
    throw new Error("Polar is not configured");
  }
  const response = await fetch("https://api.polar.sh/v1/license-keys/validate", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ key, organization_id: env.POLAR_ORGANIZATION_ID, benefit_id: env.POLAR_BENEFIT_ID }),
    signal: AbortSignal.timeout(10000),
  });
  // Authentication errors, rate limits and outages must not revoke paid access.
  if (response.status === 404) return false;
  if (!response.ok) throw new Error("Polar validation unavailable");
  const license = await response.json() as { organization_id?: string; benefit_id?: string; status?: string };
  return license.organization_id === env.POLAR_ORGANIZATION_ID
    && license.benefit_id === env.POLAR_BENEFIT_ID && license.status === "granted";
}

export async function handlePolarActivate(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
  // Only our UI should invoke activation; API clients without an Origin can too.
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "invalid origin" }, 403);
  const body = await request.json().catch(() => null) as { key?: unknown } | null;
  const key = typeof body?.key === "string" ? body.key.trim() : "";
  if (!key || key.length > 200 || /\s/.test(key)) return json({ error: "Enter your Polar license key." }, 400);
  try {
    if (!(await validatePolarKey(key, env))) return json({ error: "This key is invalid or no longer active. Copy the Pro key from your Polar purchases." }, 403);
    // Namespace both the token subject and its lookup independently of AppSumo.
    const subject = `polar:${key}`;
    const lid = await licenseHash(subject);
    await env.LICENSES.put(`polar_key:${lid}`, key);
    const token = await signEntitlementToken(subject, env.TOKEN_PRIVATE_KEY, undefined, undefined, "polar");
    return json({ token });
  } catch {
    return json({ error: "License activation is temporarily unavailable. Keep your key and try again shortly." }, 503);
  }
}

export async function polarStatus(lid: string, env: Env): Promise<Response> {
  try {
    const key = await env.LICENSES.get(`polar_key:${lid}`);
    return json({ active: key ? await validatePolarKey(key, env) : false });
  } catch {
    return json({ error: "License verification is temporarily unavailable." }, 503);
  }
}

export function handlePolarCheckout(request: Request, env: Env): Response {
  if (request.method !== "GET") return json({ error: "method not allowed" }, 405);
  try {
    const url = new URL(env.POLAR_CHECKOUT_URL ?? "");
    if (url.protocol !== "https:" || !["buy.polar.sh", "polar.sh"].includes(url.hostname)
      || !env.POLAR_ACCESS_TOKEN || !env.POLAR_ORGANIZATION_ID || !env.POLAR_BENEFIT_ID) throw new Error();
    return new Response(null, { status: 302, headers: { Location: url.toString(), "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch {
    return new Response("Direct checkout is not available yet. Please return to the tool or contact support@unpackingtheworld.com.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
}

export function handlePolarPortal(request: Request, env: Env): Response {
  if (request.method !== "GET") return json({ error: "method not allowed" }, 405);
  try {
    const url = new URL(env.POLAR_PORTAL_URL ?? "");
    if (url.protocol !== "https:" || url.hostname !== "polar.sh" || !/^\/[^/]+\/portal\/?$/.test(url.pathname)) throw new Error();
    return new Response(null, { status: 302, headers: { Location: url.toString(), "Cache-Control": "no-store" } });
  } catch {
    return new Response("Please use the customer portal link in your Polar purchase email, or contact support@unpackingtheworld.com to recover your key.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
}
