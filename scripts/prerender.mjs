/** Build all public documents from one route/content manifest. */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createServer } from "vite";
const root = fileURLToPath(new URL("..", import.meta.url));
const server = await createServer({ root, logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function replaceOnce(source, pattern, replacement, label) {
  const matches = [...source.matchAll(typeof pattern === "string" ? new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g") : pattern)];
  if (matches.length !== 1) throw new Error(`prerender: expected one ${label}, found ${matches.length}`);
  return source.replace(pattern, () => replacement);
}
export function buildDocument(template, { title, description, canonical, body, schema, noindex = false }) {
  let html = replaceOnce(template, "<!--app-html-->", body, "body placeholder");
  html = replaceOnce(html, "<!--seo-jsonld-->", schema ? `<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>` : "", "schema placeholder");
  html = replaceOnce(html, /<title>[^<]*<\/title>/g, `<title>${escape(title)}</title>`, "title");
  for (const selector of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = replaceOnce(html, new RegExp(`<meta ${selector} content="[^"]*"\\s*/?>`, "g"), `<meta ${selector} content="${escape(description)}" />`, selector);
  }
  for (const selector of ['property="og:title"', 'name="twitter:title"']) {
    html = replaceOnce(html, new RegExp(`<meta ${selector} content="[^"]*"\\s*/?>`, "g"), `<meta ${selector} content="${escape(title)}" />`, selector);
  }
  html = replaceOnce(html, /<meta name="robots" content="[^"]*"\s*\/?>/g, `<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}" />`, "robots");
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/?>/g, canonical ? `<link rel="canonical" href="${escape(canonical)}" />` : "", "canonical");
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/?>/g, canonical ? `<meta property="og:url" content="${escape(canonical)}" />` : "", "og url");
  return html;
}
try {
  const { renderLanding, renderPublic, PUBLIC_PAGES, SITE, publicAsset, HOME_TITLE, HOME_DESCRIPTION, APP_TITLE, APP_DESCRIPTION, pageSchema, llmsText } = await server.ssrLoadModule("/src/entry-server.ts");
  const template = await readFile(`${root}dist/index.html`, "utf8");
  const documents = [
    { path: "/", file: "/index.html", title: HOME_TITLE, description: HOME_DESCRIPTION, body: renderLanding() },
    { path: "/app", file: "/app.html", title: APP_TITLE, description: APP_DESCRIPTION, body: `<article class="public-content"><h1>Developer decoder workspace</h1><p>Decode JWTs, Base64, URLs, HTML entities, timestamps, UUIDs and PEM keys locally. Pro adds certificate inspection, cron, User-Agent and header analysis, nested unpacking, archives and optional local history.</p><p>The interactive workspace requires JavaScript. JWT signatures and certificate trust chains are not verified. No decoding input is uploaded; loading the app and managing licenses use separate network requests.</p><nav aria-label="Tool guides"><a href="/tools/jwt-decoder">JWT decoder</a> · <a href="/tools/base64-decoder">Base64 decoder</a> · <a href="/tools/unix-timestamp-converter">Timestamp converter</a> · <a href="/tools/certificate-viewer">Certificate viewer (Pro)</a></nav><p><a href="/security">How local decoding works</a> · <a href="/privacy">Privacy</a> · <a href="/">Product and pricing</a></p></article>` },
    ...PUBLIC_PAGES.map(page => ({ path: page.path, file: publicAsset(page.path), title: `${page.title} | unpacking_the_world`, description: page.description, body: renderPublic(page.path), page })),
  ];
  for (const doc of documents) {
    const file = `${root}dist${doc.file}`;
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, buildDocument(template, { ...doc, canonical: `${SITE}${doc.path}`, schema: pageSchema(doc.path, doc.title, doc.description, doc.page) }));
  }
  await writeFile(`${root}dist/404.html`, buildDocument(template, { title: "Page not found | unpacking_the_world", description: "This page is not available. Open the decoder or browse the current developer tools.", canonical: null, noindex: true, body: '<article class="public-content"><h1>That page isn’t here</h1><p>The URL may belong to a retired publication or be mistyped.</p><p><a href="/tools">Browse developer tools</a> · <a href="/app">Open the decoder</a> · <a href="/">Homepage</a></p></article>' }));
  // Omit lastmod until meaningful per-document modification dates are maintained.
  await writeFile(`${root}dist/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${documents.map(doc => `  <url><loc>${SITE}${doc.path}</loc></url>`).join("\n")}\n</urlset>\n`);
  await writeFile(`${root}dist/llms.txt`, llmsText());
  await writeFile(`${root}public/llms.txt`, llmsText());
  console.log(`prerender: ${documents.length} canonical documents, error page, sitemap and llms.txt written`);
} finally { await server.close(); }
