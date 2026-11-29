import { LEGAL } from "./legal.ts";
import { DIRECT_PRICE_USD } from "./pricing.ts";
import { PUBLIC_PATHS, type PublicPath } from "./public-routes.ts";
export interface ContentSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
  code?: string;
  table?: { headings: string[]; rows: string[][] };
  links?: { href: string; label: string }[];
}
export interface PublicPage {
  path: PublicPath;
  title: string;
  heading: string;
  description: string;
  intro: string;
  category: "Tools" | "Learn" | "Company" | "Legal";
  sections: ContentSection[];
  format?: string;
  pro?: boolean;
  related?: PublicPath[];
}
// Exact factual/editorial sign-off and public attribution approved by the maintainer.
// This is a first-party review, not an independent security certification.
export const PUBLIC_REVIEW = {
  name: "Sandile Mongi Dlamini",
  role: "maintainer",
  date: "2026-11-29",
  paths: new Set<string>(["/company", "/security", "/privacy", "/tools/jwt-decoder", "/learn/jwt-decoding-vs-verification"]),
};
const pages: PublicPage[] = [
  {
    path: "/tools", title: "Private developer tools: JWT, Base64 & more", heading: "Developer tools that keep input local",
    description: "Find browser-local JWT and Base64 decoders, a Unix timestamp converter and a Pro certificate viewer. Read supported inputs, examples and limitations.",
    intro: "Choose a task, see what the tool supports, and open the decoder. Text and files are processed on your device. No separate product account is needed for the free tools.", category: "Tools",
    sections: [{ title: "One workspace, clear limits", paragraphs: ["The workspace detects eleven text formats and also provides a Pro archive peeker. Detection is a best guess: you can select another format. Decoding is not cryptographic verification.", `JWT, Base64, URLs, HTML entities, timestamps, UUIDs and PEM basics are free. Pro Direct is $${DIRECT_PRICE_USD} USD once plus applicable tax; it includes certificate inspection, cron, User-Agent and header analysis, nested unpacking, archives and opt-in history.`], links: [{ href: "/#pricing", label: "Compare Free and Pro" }] }],
    related: ["/tools/jwt-decoder", "/tools/base64-decoder", "/tools/unix-timestamp-converter", "/tools/certificate-viewer"],
  },
  {
    path: "/tools/jwt-decoder", title: "Private JWT decoder — read claims locally", heading: "JWT decoder", format: "jwt", category: "Tools",
    description: "Decode a JWT header and payload locally in your browser. Inspect claims and expiry without uploading the token. Signatures are not verified.",
    intro: "A JWT decoder reads the JSON header and payload of a three-part token. unpacking_the_world does this locally in your browser and flags useful details. It does not verify the signature or decide whether a token should be trusted.",
    sections: [
      { title: "How to decode a JWT", paragraphs: [], bullets: ["Open the JWT decoder and paste a three-part token, or use the built-in JWT sample.", "Read the Header and Payload sections; inspect issuer, subject and audience when present.", "Check the expiry and not-before flags, then verify the token in the system that consumes it."] },
      { title: "Example: readable claims are not verified claims", paragraphs: ["This synthetic payload illustrates the fields you may see. The tool displays their contents; it cannot establish who issued them. No production credential is needed to try the built-in sample."], code: '{"iss":"https://auth.example.com","sub":"demo-user","aud":"example-api","exp":1735689600}', table: { headings: ["Claim", "What it describes"], rows: [["iss", "Issuer identified by the token"], ["sub", "Subject identified by the token"], ["aud", "Intended audience"], ["exp", "Expiration time as NumericDate seconds"]] } },
      { title: "What is supported?", paragraphs: ["The decoder accepts the compact three-part shape with Base64url JSON objects for header and payload. It displays standard and custom claims, identifies the declared algorithm, and interprets numeric exp, nbf and iat timestamps. Non-numeric timestamps or values outside the supported date range produce a warning; the raw claims remain visible.", "Encrypted five-part JWE tokens and signature verification are not supported. A changed payload can still decode, and a displayed algorithm is untrusted input. Expiry interpretation alone does not establish authorization."] },
      { title: "Does decoding upload my JWT?", paragraphs: ["No. The decoder runs in the tab. Pasted input is not included in server requests. History is opt-in; a share link contains its input in the URL fragment and anyone with that link can read it."], links: [{ href: "/security", label: "How to check local processing" }, { href: "https://www.rfc-editor.org/rfc/rfc7519", label: "JWT specification: RFC 7519" }] },
    ], related: ["/learn/jwt-decoding-vs-verification", "/tools/base64-decoder", "/security"],
  },
  {
    path: "/tools/base64-decoder", title: "Base64 & Base64url decoder — local and free", heading: "Base64 decoder", format: "base64", category: "Tools",
    description: "Decode standard Base64 and Base64url locally. Inspect UTF-8 text, JSON or a binary hex preview without uploading your encoded data.",
    intro: "Decode Base64 or Base64url into readable text, structured JSON or a short hexadecimal preview of binary bytes. Processing happens locally in your browser. Base64 is an encoding, not encryption.",
    sections: [
      { title: "Try a harmless example", paragraphs: ["Open the Base64 decoder, paste SGVsbG8sIHdvcmxkIQ== and read Hello, world! in the output. You can also choose the built-in Base64 sample to inspect a JSON object."], code: "Input:  SGVsbG8sIHdvcmxkIQ==\nOutput: Hello, world!" },
      { title: "Standard Base64 and Base64url", paragraphs: ["The decoder accepts the standard + and / alphabet and the URL-safe - and _ alphabet. Whitespace is removed and missing padding is added when possible. Invalid input returns no decoded result; selecting Base64 manually helps when a short string is ambiguous."], table: { headings: ["Input/output", "Behavior"], rows: [["Readable UTF-8", "Displayed as decoded text"], ["JSON object or array", "Displayed as structured JSON"], ["Binary or non-UTF-8", "First 64 bytes shown as hexadecimal, with byte count"], ["Impossible length or invalid alphabet", "No Base64 result"]] } },
      { title: "Why does decoded data look like binary?", paragraphs: ["Base64 represents bytes, and those bytes need not be text. Images, compressed data and encrypted payloads will not become readable prose after a single decode. The tool uses strict UTF-8 decoding and a printable-text check before showing text.", "It does not decrypt encrypted content or infer an arbitrary character encoding. A binary preview is not a full file viewer. Inputs over 2 MB pause decoding to keep the tab responsive."] },
      { title: "Keep encoded data private", paragraphs: ["Encoding does not remove secrets. Pasted input stays in the decoder tab; opt-in history and share links should still be treated as sensitive when they contain private information."], links: [{ href: "https://www.rfc-editor.org/rfc/rfc4648", label: "Base64 and Base64url specification: RFC 4648" }, { href: "/privacy", label: "Privacy and local storage" }] },
    ], related: ["/tools/jwt-decoder", "/security"],
  },
  {
    path: "/tools/unix-timestamp-converter", title: "Unix timestamp converter — seconds & milliseconds", heading: "Unix timestamp converter", format: "timestamp", category: "Tools",
    description: "Interpret Unix timestamps and ISO 8601 dates locally. Compare seconds, milliseconds and other unit guesses, with UTC and browser-local output.",
    intro: "Paste a Unix timestamp or supported ISO-style date to see UTC, your browser's local time and a relative time. The tool ranks possible numeric units, so an unfamiliar timestamp should be checked against the source system's units.",
    sections: [
      { title: "Seconds or milliseconds?", paragraphs: ["A timestamp's digits suggest a unit but do not prove it. The decoder tries seconds, milliseconds, microseconds and nanoseconds, ranks a digit-length guess first, and shows up to three interpretations. Alternative guesses are filtered to plausible years between 1970 and 2100."], table: { headings: ["Example input", "Intended interpretation", "UTC instant"], rows: [["1700000000", "Unix seconds", "2023-11-14T22:13:20.000Z"], ["1700000000000", "Unix milliseconds", "2023-11-14T22:13:20.000Z"], ["2023-11-14T22:13:20Z", "ISO date with explicit UTC", "2023-11-14T22:13:20.000Z"]] } },
      { title: "How to read the result", paragraphs: [], bullets: ["Open the converter and paste a timestamp, or use the current-time sample.", "Check interpreted as before relying on the date. Compare other interpretations if shown.", "Use the UTC field for an explicit instant and the local field for your browser's locale and timezone."] },
      { title: "Timezone and precision limits", paragraphs: ["A Unix value refers to an instant relative to the epoch; local formatting depends on your browser. ISO-style input with Z or a numeric offset makes the timezone explicit. Input without an offset follows JavaScript date parsing rules; a date-time without an offset may be interpreted in local time.", "The implementation uses JavaScript Number and Date, with millisecond date output. Large microsecond or nanosecond values can lose precision. Relative time uses the current device clock and changes over time; it is not a stable value to copy into a record."] },
    ], related: ["/tools/jwt-decoder", "/security"],
  },
  {
    path: "/tools/certificate-viewer", title: "Local X.509 certificate viewer — Pro", heading: "X.509 certificate viewer", format: "x509", pro: true, category: "Tools",
    description: "Inspect PEM X.509 certificate subjects, issuers, SANs and validity dates locally with Pro. Certificate signatures and trust chains are not verified.",
    intro: "Inspect a PEM-encoded X.509 certificate in your browser without uploading it. The Pro viewer parses subject, issuer, serial number, validity dates, public-key details and supported subject alternative names. Parsing a certificate does not establish trust.",
    sections: [
      { title: "Supported input", paragraphs: ["Paste a PEM CERTIFICATE block into the workspace and select Certificate. The parser reads the first matching block; it does not validate a complete certificate chain. Literal escaped newlines and common assignment wrappers are normalized.", "Raw binary DER files are not accepted by this text parser. Convert your own DER certificate to PEM locally before pasting. Relying-party validation, signature checking, revocation checks and hostname matching are not performed."], code: "-----BEGIN CERTIFICATE-----\nBase64-encoded DER certificate body\n-----END CERTIFICATE-----\n\nThis illustrates the wrapper only; it is not a valid certificate." },
      { title: "What the fields tell you", paragraphs: ["Compare the issuer and subject, inspect validity dates, and check the names listed in SAN. The parser can display RSA/EC and Ed25519/Ed448 public-key details and names for supported signature algorithms. Unrecognized algorithms are not cryptographically evaluated."], table: { headings: ["Field", "Interpretation"], rows: [["Subject / issuer", "Names encoded in the certificate"], ["Valid from / valid to", "Dates compared against the device clock"], ["SAN", "Supported DNS, email and IP entries"], ["Public key / signature", "Parsed metadata, not a trust decision"]] } },
      { title: "Pro access and limits", paragraphs: [`Certificate parsing is a Pro feature. Pro Direct costs $${DIRECT_PRICE_USD} USD once plus applicable tax for one person across their own browsers and devices. The viewer page is public; using the parser requires activation.`, "A matching subject and issuer is only a self-issued-name clue; this tool does not check whether a certificate signed itself. Expiry and weak-algorithm flags are diagnostic hints, not a certificate security audit."], links: [{ href: "/#pricing", label: "See Pro pricing and included tools" }, { href: "/app#redeem", label: "Activate an existing license" }] },
    ], related: ["/security", "/tools/jwt-decoder"],
  },
  {
    path: "/learn/jwt-decoding-vs-verification", title: "JWT decoding vs verification: what is trusted?", heading: "Decoding a JWT does not verify it", category: "Learn",
    description: "Understand JWT decoding, signature verification and claim validation with a synthetic example and links to the JWT and JWS specifications.",
    intro: "Decoding reveals the data a token contains. Signature verification checks its cryptographic integrity with the appropriate key and permitted algorithm. Claim validation checks whether that token is appropriate for a particular application. These are separate steps.",
    sections: [
      { title: "A readable token can still be forged", paragraphs: ["For a compact signed JWT, the header and payload are Base64url-encoded. A decoder can read both without a verification key. Someone can also replace the payload and re-encode it; a decoder will still show the replacement.", "Verification belongs in the application consuming the token. It must use a trusted key and an allowed algorithm, rather than trusting the token's algorithm declaration. Even a correctly verified signature does not alone establish that the token has the right issuer, audience or current validity."], links: [{ href: "https://www.rfc-editor.org/rfc/rfc7515", label: "RFC 7515: JSON Web Signature" }, { href: "https://www.rfc-editor.org/rfc/rfc8725", label: "RFC 8725: JWT security best practices" }] },
      { title: "A synthetic example", paragraphs: ["Suppose the payload below is displayed by a decoder. Changing demo-reader to demo-admin and re-encoding the JSON makes the changed payload readable too. That does not create a valid signature or grant access. Our decoder deliberately does not attempt that verification."], code: '{"sub":"demo-reader","aud":"example-api","exp":1735689600}', table: { headings: ["Step", "Question answered", "This tool"], rows: [["Decode", "What does the data say?", "Yes, for supported three-part tokens"], ["Verify signature", "Does the signature match trusted key material?", "No"], ["Validate claims", "Is this token appropriate for this relying application?", "Displays selected timing hints, not full validation"]] } },
      { title: "Expiry is one claim, not a trust verdict", paragraphs: ["RFC 7519 defines registered claims including exp, nbf, iss and aud. NumericDate expresses time in seconds relative to the Unix epoch. The tool interprets supported timestamps against your device clock, but it does not know your application's issuer, audience, clock-skew policy or authorization rules.", "An absent exp field means no expiry was declared in that claim, not a guarantee of indefinite access. The service consuming the token may impose other limits. Treat displayed values as untrusted until the consuming system has verified and validated them."], links: [{ href: "https://www.rfc-editor.org/rfc/rfc7519", label: "RFC 7519: claims and NumericDate" }] },
      { title: "Use the decoder for inspection", paragraphs: ["Use a synthetic sample when learning, or inspect data you are allowed to access. Never share a result URL containing a real secret: the fragment contains the input. The decoder keeps pasted data local, while licensing and checkout have separate network behavior described on the security page."], links: [{ href: "/tools/jwt-decoder", label: "Open the JWT decoder guide" }, { href: "/security", label: "Understand the privacy boundaries" }] },
    ], related: ["/tools/jwt-decoder", "/tools/unix-timestamp-converter", "/security"],
  },
  {
    path: "/security", title: "Security & privacy — how local decoding works", heading: "How local decoding works", category: "Company",
    description: "Understand local decoding, licensing requests, opt-in history, share links and verification limits. Check request behavior using a synthetic sample.",
    intro: "Pasted text and dropped files are decoded in your browser. They are not sent to a decoding server. Loading the site, verifying a Pro license and opening a payment provider are separate network activities.",
    sections: [
      { title: "What stays on your device?", paragraphs: ["The unpackers and archive readers run in the tab. Fonts and application code are served from this site. History is off by default; enabling it saves recent inputs in local browser storage. A service worker caches the application for offline use.", "Share links encode input in a URL fragment. Browsers do not send that fragment in the HTTP request, but anyone receiving the full link can read it. Do not share a link containing a secret."] },
      { title: "What makes network requests?", paragraphs: ["Ordinary page and asset requests reach the hosting provider. Pro activation and status checks send licensing information to our server, without decoding input. Checkout and purchase recovery use Polar or AppSumo and their own policies. The app does not use an analytics SDK.", "External product-directory references are text links; opening them visits another site. Hosting infrastructure may process request metadata for delivery and security. A promise that input stays local is not a promise that loading a website makes no network requests."] },
      { title: "Check the boundary yourself", paragraphs: ["Use a synthetic sample rather than a real token or private key for this check. A network observation is a practical check of the current page, not an independent security audit."], bullets: ["Open the decoder and your browser's DevTools Network panel. Clear the request list after the page loads.", "Paste a unique harmless string or use the built-in JWT sample. Watch for any request carrying the input.", "Try a second sample and inspect request payloads if a licensing check occurs. Licensing requests should not contain decoding input.", "Review local history settings and clear history before leaving a shared device. Do not send the sample to support if it contains private data."] },
      { title: "Inspection is not verification", paragraphs: ["JWT signatures and certificate trust chains are not verified. The tool parses data and shows selected warnings; it is not a substitute for validation in the system consuming the data.", "Archives are not executed. Limits are 200 MB compressed, 64 MB per entry, 512 MB total expanded bytes and 10,000 entries. Text preview is capped at 64 kB. Text decoding pauses above 2 MB. These limits protect responsiveness; they do not certify archive contents as safe."], links: [{ href: "/learn/jwt-decoding-vs-verification", label: "JWT decoding versus verification" }] },
      { title: "Questions or a suspected issue?", paragraphs: ["Contact support@unpackingtheworld.com with a description and a synthetic reproduction if possible. Do not email tokens, private keys, license keys or sensitive archives. No independent security certification is claimed."], links: [{ href: "mailto:support@unpackingtheworld.com", label: "Contact support" }, { href: "/privacy", label: "Read the privacy policy" }] },
    ], related: ["/company", "/privacy", "/tools"],
  },
  {
    path: "/company", title: "About the developer tool & its maintainer", heading: "About unpacking_the_world", category: "Company",
    description: "unpacking_the_world is maintained by Sandile Mongi Dlamini in Johannesburg. Browser-local developer tools, clear limits and direct support.",
    intro: "unpacking_the_world is a developer tool maintained by Sandile Mongi Dlamini in Johannesburg, South Africa. It serves software developers, security engineers and DevOps teams wherever they work.",
    sections: [
      { title: "Why this tool exists", paragraphs: ["Debugging often involves jumping between token decoders, timestamp converters and certificate viewers. This workspace brings those inspection tasks together while keeping pasted input on the device.", "Core decoders are free. Pro is a one-time purchase for additional inspection and workflow features. The product does not perform cryptographic signature or certificate-chain verification."] },
      { title: "Current product and domain history", paragraphs: ["This domain previously hosted publications about other topics, including travel gear and AI software. Those publications are retired. Current product documentation is under /tools, /learn and these company pages; old publication URLs without an equivalent return Gone or Not found."] },
      { title: "Maintenance and contact", paragraphs: ["Public explanations are maintained alongside the implementation. Content should be corrected when supported formats, privacy boundaries or licensing behavior change. Dates, where shown, refer to a content update, not an independent certification or security review.", "For product questions and corrections, contact support@unpackingtheworld.com. Polar and AppSumo handle their respective purchase flows; do not send private keys or pasted tokens to support."], links: [{ href: "mailto:support@unpackingtheworld.com", label: "Contact the maintainer" }, { href: "/refunds", label: "Purchase and refund support" }, { href: "https://www.producthunt.com/products/unpacking_the_world", label: "Product Hunt profile" }, { href: "https://appsumo.com/products/unpacking-the-world/", label: "AppSumo listing" }] },
    ], related: ["/security", "/tools"],
  },
  ...(["privacy", "terms", "refunds"] as const).map((kind): PublicPage => ({
    path: `/${kind}`, title: `${LEGAL[kind].title} — local developer tools`, heading: LEGAL[kind].title,
    description: kind === "privacy" ? "How unpacking_the_world handles local decoding, browser storage, hosting and Pro licensing information." : kind === "terms" ? "Terms for using unpacking_the_world and Pro: local inspection, verification limits, license scope and availability." : "Refund information for Polar direct purchases and AppSumo purchases, including the effect on Pro access.",
    intro: kind === "privacy" ? "Your decoding input stays in the browser. This policy explains local storage and the separate information used to deliver the site and manage Pro access." : kind === "terms" ? "These terms describe use of the tool and the scope of Pro access." : "Refund requests follow the purchase channel you used. Keep your order reference available, and do not send decoding input or private keys.",
    category: "Legal", sections: LEGAL[kind].sections, related: ["/security", "/company"],
  })),
];
export const PUBLIC_PAGES = pages;
export function getPublicPage(path: string): PublicPage | undefined { return pages.find(page => page.path === path); }
// Fail during development/build if content and the shared routing contract drift.
if (pages.length !== PUBLIC_PATHS.length || PUBLIC_PATHS.some(path => !getPublicPage(path))) throw new Error("Public route/content mismatch");
