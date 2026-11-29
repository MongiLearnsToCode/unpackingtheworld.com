/** Shared by the build, client and Worker. No browser-only dependencies. */
export const SITE = "https://unpackingtheworld.com";
export const PUBLIC_PATHS = [
  "/tools", "/tools/jwt-decoder", "/tools/base64-decoder",
  "/tools/unix-timestamp-converter", "/tools/certificate-viewer",
  "/learn/jwt-decoding-vs-verification", "/security", "/company",
  "/privacy", "/terms", "/refunds",
] as const;
export type PublicPath = typeof PUBLIC_PATHS[number];
export function isPublicPath(path: string): path is PublicPath {
  return (PUBLIC_PATHS as readonly string[]).includes(path);
}
export function publicAsset(path: PublicPath): string { return `${path}.html`; }
export const FORMAT_PAGES: Record<string, string> = {
  jwt: "/tools/jwt-decoder", base64: "/tools/base64-decoder",
  timestamp: "/tools/unix-timestamp-converter", x509: "/tools/certificate-viewer",
};
const ENTRY_FORMATS = ["jwt", "base64", "timestamp", "x509"] as const;
export function entryFormat(hash: string): string | null {
  if (!hash.startsWith("#format=")) return null;
  const value = hash.slice(8);
  return (ENTRY_FORMATS as readonly string[]).includes(value) ? value : null;
}
export function legacyDocument(hash: string): string | null {
  if (["#privacy", "#terms", "#refunds"].includes(hash)) return `/${hash.slice(1)}`;
  if (hash === "#faq") return "/#questions";
  return null;
}
