/** Validate output independently from its generator. Accept a copied dist for mutation checks. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PUBLIC_PATHS, SITE, publicAsset } from "../src/lib/public-routes.ts";
const dist = resolve(process.argv[2] || "dist");
const paths = ["/", "/app", ...PUBLIC_PATHS];
const titles = new Set(), descriptions = new Set();
const xml = await readFile(`${dist}/sitemap.xml`, "utf8");
const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(locations.sort(), paths.map(path => `${SITE}${path}`).sort(), "Sitemap/public route mismatch");
assert.doesNotMatch(xml, /<lastmod>/, "Do not publish build timestamps as content modification dates");
const incoming = new Set();
for (const path of paths) {
  const file = path === "/" ? "/index.html" : path === "/app" ? "/app.html" : publicAsset(path);
  const html = await readFile(`${dist}${file}`, "utf8");
  assert.doesNotMatch(html, /<!--app-html-->|<!--seo-jsonld-->/, path);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, `${path}: exactly one initial H1`);
  assert.match(html, /<html[^>]+lang="en"/, path);
  assert.match(html, /<meta name="robots" content="index, follow"/, path);
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length, 1, `${path}: single canonical`);
  assert.equal(canonical[0][1], `${SITE}${path}`, path);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), `${path}: nonempty unique title`); titles.add(title);
  assert.ok(description && !descriptions.has(description), `${path}: nonempty unique description`); descriptions.add(description);
  assert.match(html, /<main\b|<article\b/, `${path}: useful initial content`);
  const text = html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
  assert.ok(text.length > 300, `${path}: substantive initial body`);
  assert.doesNotMatch(html, /<img[^>]+src="https?:/, `${path}: no external image requests`);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(schemas.length, 1, `${path}: structured data present`);
  const graph = JSON.parse(schemas[0][1])["@graph"];
  assert.ok(graph.some(node => node["@id"] === `${SITE}${path}#page`), `${path}: page schema identity`);
  for (const match of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    if (paths.includes(match[1])) incoming.add(match[1]);
    else assert.ok(match[1].startsWith("/api/") || /\.[a-z0-9]+$/i.test(match[1]), `${path}: broken public link ${match[1]}`);
  }
}
for (const path of PUBLIC_PATHS) assert.ok(incoming.has(path), `${path}: no inbound public link`);
const home = await readFile(`${dist}/index.html`, "utf8");
assert.match(home, /id="questions"/);
assert.doesNotMatch(home, /href="#faq"|Valid token|Most of those sites/);
const error = await readFile(`${dist}/404.html`, "utf8");
assert.match(error, /name="robots" content="noindex, follow"/);
assert.doesNotMatch(error, /rel="canonical"/);
const llms = await readFile(`${dist}/llms.txt`, "utf8");
for (const path of PUBLIC_PATHS) assert.ok(llms.includes(`${SITE}${path}`), `${path}: llms link`);
console.log(`SEO output: ${paths.length} canonical documents, metadata, schema, links, sitemap and error-page checks passed`);
