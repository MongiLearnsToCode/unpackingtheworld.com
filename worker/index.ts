import { handleReviewAccess, handleExchange, handleOAuth, handleOAuthStart, handleStatus, handleWebhook } from "./appsumo.ts";
import { handlePolarLicenceEmail } from "./polar-licence-email.ts";
import type { Env } from "./types.ts";
import { SITE, isPublicPath, publicAsset } from "../src/lib/public-routes.ts";
import { handlePolarActivate, handlePolarCheckout, handlePolarPortal } from "./polar.ts";

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

/** Path shapes that belonged to the retired travel-gear blog. */
const RETIRED_BLOG_EXACT = new Set([
  "/about", "/how-we-score", "/editorial-policy", "/affiliate-disclosure",
  "/privacy-policy", "/contact", "/latest", "/posts", "/guides", "/reviews", "/resources",
  "/blog", "/category", "/tag", "/author", "/feed", "/rss", "/rss.xml", "/feed.xml",
  "/atom.xml", "/sitemap_index.xml", "/post-sitemap.xml", "/page-sitemap.xml",
  "/index.php", "/wp-login.php",
]);
const RETIRED_BLOG_PREFIXES = [
  "/posts/", "/guides/", "/reviews/", "/resources/",
  "/blog/", "/category/", "/tag/", "/author/", "/wp-", "/feed/",
];
const RETIRED_BLOG_PATTERNS = [/^\/\d{4}\//, /^\/\d{4}$/];

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}

function isRetiredBlogPath(path: string): boolean {
  // Match trailing-slash and percent-encoded variants of retired URLs too.
  try { path = decodeURIComponent(path); } catch { /* Keep malformed paths for the normal 404. */ }
  path = path.replace(/\/+$/, "");
  if (RETIRED_BLOG_EXACT.has(path)) return true;
  if (RETIRED_BLOG_PREFIXES.some((prefix) => path.startsWith(prefix))) return true;
  return RETIRED_BLOG_PATTERNS.some((pattern) => pattern.test(path));
}

function wantsHtml(request: Request): boolean {
  const accept = request.headers.get("Accept");
  if (!accept) return true;
  return accept.includes("text/html") || accept.includes("application/xhtml") || accept.includes("*/*");
}

function redirect(location: string): Response {
  return new Response(null, { status: 301, headers: { Location: location } });
}

async function asset(env: Env, request: Request, path: string): Promise<Response> {
  return env.ASSETS.fetch(new Request(new URL(path, request.url).toString(), request));
}

/** Retired content is gone; unknown URLs are not found. Both use the static error page. */
async function notFound(env: Env, request: Request, status: 404 | 410 = 404): Promise<Response> {
  const page = await asset(env, request, "/404.html");
  const body = page.ok ? await page.text() : "<h1>Not found</h1>";
  return new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Keep local HTTP development working; production has one HTTPS origin.
    // 308 preserves the method and body for API requests as well as page URLs.
    if ((url.protocol === "http:" && url.hostname === "unpackingtheworld.com") || ["www.unpackingtheworld.com", "unpackingtheworld.sandiledlmn.workers.dev"].includes(url.hostname)) {
      url.protocol = "https:";
      url.host = new URL(SITE).host;
      return withSecurityHeaders(new Response(null, { status: 308, headers: { Location: url.toString() } }));
    }

    if (url.pathname === "/api/health") return withSecurityHeaders(json({ ok: true }));
    if (url.pathname === "/api/polar/fulfillment") return withSecurityHeaders(await handlePolarLicenceEmail(request, env));
    if (url.pathname === "/api/polar/checkout") return withSecurityHeaders(handlePolarCheckout(request, env));
    if (url.pathname === "/api/polar/portal") return withSecurityHeaders(handlePolarPortal(request, env));
    if (url.pathname === "/api/polar/activate") return withSecurityHeaders(await handlePolarActivate(request, env));
    if (url.pathname === "/api/appsumo/webhook") return withSecurityHeaders(await handleWebhook(request, env));
    if (url.pathname === "/api/appsumo/oauth") return withSecurityHeaders(await handleOAuth(request, env));
    if (url.pathname === "/api/appsumo/start") return withSecurityHeaders(await handleOAuthStart(request, env));
    if (url.pathname === "/api/review/access") return withSecurityHeaders(await handleReviewAccess(request, env));
    if (url.pathname === "/api/license/exchange") return withSecurityHeaders(await handleExchange(request, env));
    if (url.pathname === "/api/license/status") return withSecurityHeaders(await handleStatus(request, env));
    if (url.pathname.startsWith("/api/")) return withSecurityHeaders(json({ error: "not found" }, 404));

    // Resolve only known public documents. Retired namespaces still win over stale assets.
    const normalized = url.pathname.replace(/\/+$/, "") || "/";
    const rawDocument = normalized.endsWith(".html") ? normalized.slice(0, -5) : normalized;
    const canonicalPath = rawDocument === "/index" || rawDocument === "/404" ? "/" : rawDocument;
    if ((canonicalPath === "/app" || canonicalPath === "/" || isPublicPath(canonicalPath)) && canonicalPath !== url.pathname) {
      return withSecurityHeaders(redirect(`${canonicalPath}${url.search}`));
    }
    if (url.pathname === "/") return withSecurityHeaders(await asset(env, request, "/index.html"));
    if (url.pathname === "/app") return withSecurityHeaders(await asset(env, request, "/app.html"));
    if (isPublicPath(url.pathname)) return withSecurityHeaders(await asset(env, request, publicAsset(url.pathname)));

    if (isRetiredBlogPath(url.pathname)) {
      // These articles have no equivalent in the developer tool.
      return withSecurityHeaders(await notFound(env, request, 410));
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status === 404 && wantsHtml(request) && !/\.[a-zA-Z0-9]+$/.test(url.pathname)) {
      return withSecurityHeaders(await notFound(env, request));
    }
    return withSecurityHeaders(response);
  },
} satisfies ExportedHandler<Env>;
