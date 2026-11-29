import { DIRECT_PRICE_USD } from "./pricing.ts";

export interface LegalSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export const LEGAL: Record<string, { title: string; sections: LegalSection[] }> = {
  privacy: {
    title: "Privacy",
    sections: [
      {
        title: "Nothing you paste leaves your browser",
        paragraphs: [
          "Decoding happens entirely in this tab. Pasted text and dropped files are never sent to a server, logged, analysed or stored by us. There is no analytics SDK or advertising in the app. Fonts and application code are served from this site. Loading pages and assets still sends ordinary request metadata to the hosting provider for delivery and security. Opening external links visits the linked provider.",
        ],
      },
      {
        title: "What is stored on your device",
        paragraphs: [
          "Your theme choice is saved locally. Recent inputs are saved only if you turn on the opt-in history setting; you can clear them at any time. Share links put the input in the URL #fragment, which browsers never send to a server — anyone you send the link to can read the input.",
        ],
      },
      {
        title: "Licensing data",
        paragraphs: [
          "For AppSumo licence holders the server stores the licence key, status, tier, timestamps and licence events. For Polar purchases, our server stores your licence key and a hashed identifier to verify Pro access. Your browser stores a signed access token. Licence requests contain no decoding input. Polar processes checkout, payment and purchase-email information under its own privacy policy; payment details are not stored by this app. AppSumo does not send us customer email addresses.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms",
    sections: [
      {
        title: "Use of the tool",
        paragraphs: [
          "The tool is provided as-is for decoding data you are allowed to inspect. No cryptographic verification is performed: JWT headers and payloads are decoded without checking signatures, and certificate data is parsed for information only.",
        ],
      },
      {
        title: "Availability",
        paragraphs: [
          "We aim to keep the service available, but the free tier is offered without a guarantee of uptime. Paid licence holders receive Pro access for as long as the licence is active and the service operates.",
        ],
      },
      {
        title: "Pro Direct licence",
        paragraphs: ["Pro Direct is a one-time purchase for one person, usable across their own browsers and devices. It includes the current Pro tools and future improvements to those tools, with unlimited local use within safety limits. Future standalone products or hosted services may be sold separately. Keep your Polar licence key private; it is used to activate and restore access. No recurring payment is required."],
      },
      {
        title: "Your data",
        paragraphs: [
          "You remain responsible for anything you paste or drop. We cannot recover decoding input for you. Optional local history is under your control and may be cleared by you or your browser.",
        ],
      },
    ],
  },
  refunds: {
    title: "Refunds",
    sections: [
      {
        title: "Direct purchases through Polar",
        paragraphs: ["Contact support@unpackingtheworld.com with your Polar order reference to request a refund within 30 days of purchase. Approved refunds are processed through Polar to your original payment method. Your statutory consumer rights are unaffected. A refunded purchase no longer grants Pro access."],
      },
      {
        title: "AppSumo purchases",
        paragraphs: [
          "Purchases, refunds and licence changes are handled by AppSumo under its own refund policy and within its refund window. Please contact AppSumo support for a refund request.",
        ],
      },
      {
        title: "What happens after a refund",
        paragraphs: [
          "AppSumo deactivations and revoked Polar licences remove Pro access on the next successful online status check. Offline access has a seven-day grace period after the last successful check. Reactivation is supported if the licence becomes active again.",
        ],
      },
    ],
  },
  faq: {
    title: "FAQ",
    sections: [
      {
        title: "What is unpacking_the_world?",
        paragraphs: ["unpacking_the_world is a browser-based developer tool for software developers, security engineers and DevOps teams worldwide. It decodes tokens and encodings, inspects keys and certificates, explains cron schedules, analyses HTTP headers and peeks inside archives. Pasted text and dropped files are processed locally on your device."],
      },
      {
        title: "Is my token or private key uploaded?",
        paragraphs: ["No. All decoding runs in your browser. There is no upload endpoint for input data."],
      },
      {
        title: "Why does it say the signature is not verified?",
        paragraphs: ["v1 decodes and displays; it never performs cryptographic verification. Treat the contents as untrusted."],
      },
      {
        title: "What is Pro?",
        paragraphs: ["Pro adds certificates, nested unpacking, cron, User-Agent parsing, header/cookie audits, the archive peeker and local history. Free features stay free."],
      },
      {
        title: "How do I buy or activate Pro?",
        paragraphs: [`Buy Pro Direct for $${DIRECT_PRICE_USD} USD once, plus applicable tax, through Polar. Copy the Pro licence key from Polar purchases and paste it into License & activation. If you clear browser data or change browsers, recover the same key by signing in to Polar with your purchase email and activate again. No separate unpacking_the_world account is required. AppSumo buyers continue to activate from their AppSumo Products page; AppSumo purchases do not use the Polar key field.`],
      },
      {
        title: "Does it work offline?",
        paragraphs: ["The page is cached for offline use. Pro access is verified locally and re-checked online about once a day, with a seven-day offline grace period."],
      },
      {
        title: "Which archives are supported?",
        paragraphs: ["Zip (central-directory listing), tar and tar.gz. RAR, 7z, xz and zstd are not supported in v1."],
      },
    ],
  },
};
