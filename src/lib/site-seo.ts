import { PUBLIC_PAGES, type PublicPage } from "./public-content.ts";
import { LEGAL } from "./legal.ts";
import { DIRECT_PRICE_USD, APPSUMO_PRICE_USD, APPSUMO_LISTING_URL } from "./pricing.ts";
import { SITE } from "./public-routes.ts";
export const HOME_TITLE = "Private JWT & Data Decoder Tools | unpacking_the_world";
export const HOME_DESCRIPTION = "Decode JWTs, Base64 and timestamps, inspect keys and certificates, and peek inside archives. Browser-based developer tools that keep pasted input local.";
export const APP_TITLE = "Developer Decoder Workspace | unpacking_the_world";
export const APP_DESCRIPTION = "Decode and inspect technical data in one browser-local workspace. Seven core decoders are free; Pro adds certificates, archives and more. No input uploads.";
const organization = {
  "@type": "Organization", "@id": `${SITE}/#organization`, name: "unpacking_the_world", url: `${SITE}/`, logo: `${SITE}/icon-512.png`,
  sameAs: ["https://www.producthunt.com/products/unpacking_the_world", "https://appsumo.com/products/unpacking-the-world/"],
  contactPoint: { "@type": "ContactPoint", email: "support@unpackingtheworld.com", contactType: "customer support" },
};
const software = {
  "@type": "WebApplication", "@id": `${SITE}/#software`, name: "unpacking_the_world", alternateName: "Unpacking the World",
  applicationCategory: "DeveloperApplication", operatingSystem: "Any", browserRequirements: "Modern browser with JavaScript enabled", url: `${SITE}/app`,
  description: HOME_DESCRIPTION, publisher: { "@id": `${SITE}/#organization` },
  offers: [
    { "@type": "Offer", name: "Free core tools", price: "0", priceCurrency: "USD", url: `${SITE}/tools` },
    { "@type": "Offer", name: "Pro Direct — one-time", price: String(DIRECT_PRICE_USD), priceCurrency: "USD", url: `${SITE}/#pricing`, description: "For one person across their own browsers and devices. Applicable tax may be added." },
    { "@type": "Offer", name: "AppSumo Pro Lifetime — base price", price: String(APPSUMO_PRICE_USD), priceCurrency: "USD", url: APPSUMO_LISTING_URL, description: "Separate purchase channel. Check AppSumo for current promotions and availability." },
  ],
};
export function pageSchema(path: string, title: string, description: string, page?: PublicPage) {
  const graph: object[] = [organization, software,
    { "@type": "WebSite", "@id": `${SITE}/#website`, name: "unpacking_the_world", alternateName: "Unpacking the World", url: `${SITE}/`, publisher: { "@id": `${SITE}/#organization` } },
    { "@type": page?.path === "/company" ? "AboutPage" : "WebPage", "@id": `${SITE}${path}#page`, url: `${SITE}${path}`, name: title, description, isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#software` } },
  ];
  if (path === "/") graph.push({ "@type": "FAQPage", "@id": `${SITE}/#questions`, mainEntity: LEGAL.faq.sections.map(section => ({ "@type": "Question", name: section.title, acceptedAnswer: { "@type": "Answer", text: section.paragraphs.join(" ") } })) });
  if (page) {
    const crumbs = [{ name: "Home", item: `${SITE}/` }];
    if (path.startsWith("/tools/")) crumbs.push({ name: "Tools", item: `${SITE}/tools` });
    crumbs.push({ name: page.heading, item: `${SITE}${path}` });
    graph.push({ "@type": "BreadcrumbList", itemListElement: crumbs.map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })) });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
export function llmsText() {
  return `# unpacking_the_world\n\n> Browser-local developer tools maintained by Sandile Mongi Dlamini. Pasted text and dropped files are processed in the tab, not uploaded for decoding.\n\n## Public pages\n\n- [Product](${SITE}/): overview, pricing and product FAQ.\n- [Decoder workspace](${SITE}/app): interactive tools; JavaScript required.\n${PUBLIC_PAGES.map(page => `- [${page.heading}](${SITE}${page.path}): ${page.description}`).join("\n")}\n\n## Features and prices\n\nFree: JWT decoding (no signature verification), Base64/Base64url, URL, HTML entities, timestamps, UUIDs and PEM basics.\nPro: X.509 parsing (no signature or chain verification), nested decoding, cron, User-Agent, header/cookie inspection, archives and opt-in local history.\nPro Direct: $${DIRECT_PRICE_USD} USD once plus applicable tax, one person across their own browsers and devices. Activate with a Polar license key at ${SITE}/app#redeem. AppSumo is a separate purchase channel with a $${APPSUMO_PRICE_USD} USD base price; check its listing for current promotions and availability.\n\n## Privacy and limits\n\nPage/asset hosting and license checks make network requests. Payment providers handle checkout. No decoding input is sent for licensing. The app uses no analytics SDK. History is off by default. Share links contain input in their fragment; anyone with the link can read it.\nArchive support: ZIP, TAR and TAR.GZ; no RAR, 7z, xz or zstd. Limits: 200 MB compressed, 64 MB per entry, 512 MB expanded total, 10,000 entries and 64 kB text preview. Text decoding pauses above 2 MB.\nOffline use requires the app to have been loaded and cached first. Pro has a seven-day offline grace period after its last successful check.\nThere is no hosted decoding API. Crawling/search permissions are distinct from model-training permissions; see robots.txt.\n`;
}
