import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./index.ts";
import type { Env } from "./types.ts";
import { PUBLIC_PATHS, publicAsset } from "../src/lib/public-routes.ts";

const FILES: Record<string, { type: string; body: string }> = {
  "/index.html": { type: "text/html", body: "<title>unpacking_the_world — Private browser-based developer tools</title>" },
  "/app.html": { type: "text/html", body: "<title>Decoder — unpacking_the_world</title>" },
  "/404.html": { type: "text/html", body: "<title>Page not found — unpacking_the_world</title>" },
  ...Object.fromEntries(PUBLIC_PATHS.map(path => [publicAsset(path), { type: "text/html", body: `<h1>${path}</h1>` }])),
  "/assets/app.js": { type: "text/javascript", body: "console.log(1)" },
};

function env(): Env {
  return {
    ASSETS: {
      fetch: async (request: Request) => {
        const { pathname } = new URL(request.url);
        const file = FILES[pathname === "/" ? "/index.html" : pathname];
        if (!file) return new Response("not found", { status: 404, headers: { "Content-Type": "text/plain" } });
        return new Response(file.body, { status: 200, headers: { "Content-Type": file.type } });
      },
    } as unknown as Env["ASSETS"],
  } as Env;
}

async function get(path: string, accept = "text/html") {
  return worker.fetch(new Request(`https://unpackingtheworld.com${path}`, { headers: { Accept: accept } }), env());
}

test("/ serves the prerendered landing document", async () => {
  const response = await get("/");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /browser-based developer tools/);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
  assert.match(response.headers.get("Content-Security-Policy") ?? "", /frame-ancestors 'none'/);
});

test("/app serves the tool document, not the landing page", async () => {
  const response = await get("/app");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Decoder — unpacking_the_world/);
});

test("/app/ redirects to the canonical /app", async () => {
  const response = await get("/app/");
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("Location"), "/app");
});

test("generated documents are not browsable at their raw paths", async () => {
  for (const path of ["/404.html", "/index.html"]) {
    const response = await get(path);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get("Location"), "/", path);
  }
});

test("retired blog URLs are gone rather than redirected to unrelated software", async () => {
  for (const path of [
    "/about", "/about/", "/%61bout", "/how-we-score", "/guides", "/guides/",
    "/guides/osprey-daylite", "/posts", "/posts/mastering-ai-chatbots-for-software-discovery-your-new-buying-guide",
    "/posts/old-article?utm_source=search", "/editorial-policy", "/affiliate-disclosure",
    "/privacy-policy", "/rss.xml", "/feed.xml", "/sitemap_index.xml", "/post-sitemap.xml",
    "/blog", "/blog/tar-vs-zip", "/2019/03/one-bag", "/category/packing", "/wp-login.php",
  ]) {
    const response = await get(path);
    assert.equal(response.status, 410, path);
    assert.equal(response.headers.get("Location"), null, path);
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex", path);
    assert.match(await response.text(), /Page not found/, path);
  }
});

test("unknown paths return the 404 document with a 404 status", async () => {
  const response = await get("/nope");
  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page not found/);
});

test("missing assets keep their plain 404", async () => {
  const response = await get("/assets/missing.js", "text/javascript");
  assert.equal(response.status, 404);
  assert.equal(await response.text(), "not found");
});

test("health stays JSON and unknown API routes stay JSON", async () => {
  assert.equal((await get("/api/health", "application/json")).status, 200);
  const missing = await get("/api/nope", "application/json");
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), JSON.stringify({ error: "not found" }));
});

// Retired namespaces must win even if an old file is accidentally reintroduced.
test("retired content cannot be served from stale static assets", async () => {
  const retiredEnv = env();
  const fetchAsset = retiredEnv.ASSETS.fetch;
  retiredEnv.ASSETS.fetch = (async (request: Request) => {
    if (new URL(request.url).pathname === "/posts/old-article") {
      return new Response("<h1>Old travel publication</h1>", { headers: { "Content-Type": "text/html" } });
    }
    return fetchAsset(request);
  }) as Env["ASSETS"]["fetch"];
  const response = await worker.fetch(new Request("https://unpackingtheworld.com/posts/old-article"), retiredEnv);
  assert.equal(response.status, 410);
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
  assert.doesNotMatch(await response.text(), /Old travel publication/);
});


test("production HTTP requests redirect permanently to HTTPS with path and query intact", async () => {
  for (const path of ["/", "/app?format=jwt", "/assets/app.js", "/sitemap.xml", "/robots.txt", "/about"]) {
    const response = await worker.fetch(new Request(`http://unpackingtheworld.com${path}`), env());
    assert.equal(response.status, 308, path);
    assert.equal(response.headers.get("Location"), `https://unpackingtheworld.com${path}`, path);
  }
  // No licence handler or asset fetch is invoked before an HTTP redirect.
  const response = await worker.fetch(new Request("http://unpackingtheworld.com/api/polar/activate?source=test", {
    method: "POST", body: "test-body",
  }), {} as Env);
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("Location"), "https://unpackingtheworld.com/api/polar/activate?source=test");
});

test("local HTTP development remains available", async () => {
  const response = await worker.fetch(new Request("http://localhost:8787/api/health"), env());
  assert.equal(response.status, 200);
});


test("app aliases preserve the target document and query for GET and HEAD", async () => {
  for (const method of ["GET", "HEAD"]) for (const path of ["/app.html", "/app/"]) {
    const response = await worker.fetch(new Request(`https://unpackingtheworld.com${path}?source=test`, { method }), env());
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("Location"), "/app?source=test");
  }
});

test("every public page is served and its aliases normalize to its canonical path", async () => {
  for (const path of PUBLIC_PATHS) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), new RegExp(path));
    for (const alias of [`${path}/`, `${path}.html`]) {
      const response = await get(`${alias}?source=test`);
      assert.equal(response.status, 301, alias);
      assert.equal(response.headers.get("Location"), `${path}?source=test`, alias);
    }
  }
  assert.equal((await get("/tools/not-a-tool")).status, 404);
  assert.equal((await get("/learn/not-an-article")).status, 404);
});

test("alternate production hosts redirect to the canonical origin without touching local previews", async () => {
  for (const host of ["www.unpackingtheworld.com", "unpackingtheworld.sandiledlmn.workers.dev"]) {
    const response = await worker.fetch(new Request(`https://${host}/tools/jwt-decoder?source=test`), env());
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("Location"), "https://unpackingtheworld.com/tools/jwt-decoder?source=test");
  }
});
