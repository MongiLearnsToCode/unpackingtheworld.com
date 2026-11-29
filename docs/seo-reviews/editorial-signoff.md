# Company, security and JWT content review

Prepared 29 November 2026 by Codex. The user explicitly approved the facts and public reviewer attribution on 29 November 2026. No independent security certification is claimed.

## Review scope

- [Company](https://unpackingtheworld.com/company): maintainer identity, Johannesburg location, current product and retired publication history, support contact.
- [Security](https://unpackingtheworld.com/security) and [Privacy](https://unpackingtheworld.com/privacy): browser-local decoding, hosting/licensing/payment exceptions, opt-in history, fragment share links, resource limits and verification limits.
- [JWT explanation](https://unpackingtheworld.com/learn/jwt-decoding-vs-verification) and [JWT guide](https://unpackingtheworld.com/tools/jwt-decoder): decoding versus verification, claim interpretation and synthetic examples.

Source content is in `src/lib/public-content.ts` and `src/lib/legal.ts`. The follow-up release also corrects unsupported timestamp handling and clarifies the terms' description of JWT output.

## Technical checks completed

| Claim | Evidence / result |
|---|---|
| JWT inspection does not authenticate the issuer | `src/lib/unpackers/jwt.ts` parses Base64url JSON and does not invoke signature verification. The decoded header algorithm is untrusted. |
| Expiry is a timing hint, not authorization | [RFC 7519 §4.1.4](https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4) defines expiry at or after its NumericDate; corrected exact-boundary comparison and added a regression test. Missing exp does not imply unlimited access. |
| NumericDate uses seconds; unsupported values must not crash | [RFC 7519 §2](https://www.rfc-editor.org/rfc/rfc7519#section-2) and §§4.1.4–4.1.6 checked. Non-numeric and out-of-range values now warn while the raw payload remains visible. |
| Trusted keys, permitted algorithms and application claims are separate requirements | [RFC 7515 §5.2](https://www.rfc-editor.org/rfc/rfc7515#section-5.2), [RFC 8725 §3.1](https://www.rfc-editor.org/rfc/rfc8725#section-3.1) and §§3.8–3.10 support the explanation. No claim is made that this decoder performs these checks. |
| Synthetic payload example does not grant access | The explanation uses demo-reader/example-api and a fixed historical exp. Changing readable payload bytes does not create a trusted signature. No real credentials used. |
| Input locality | Unpacker/archive code runs in the browser. Activation/status calls send licensing fields, not decoder input. Previous production clean-context tests recorded synthetic local decoding without transmission. |
| History / sharing | `src/lib/history.ts` defaults disabled; input persistence requires opt-in. `src/lib/share.ts` encodes input in a readable fragment. Recipients can read it; encoding is not encryption. |
| Offline qualification | `public/sw.js` caches successfully fetched same-origin resources and excludes `/api/`; offline use requires prior loading/caching. Pro status is checked online separately, with seven-day grace behavior in entitlements. |
| Archive limits | `src/lib/archive/limits.ts` and `session.ts`: 200 MiB compressed, 64 MiB per entry, 512 MiB total, 10,000 entries, 64 KiB preview. Public copy uses the app's MB/kB labels. Limits do not establish archive safety. |
| Certificate trust | X.509 parser describes dates and fields; no cryptographic signature, hostname, revocation or chain verification. Matching subject/issuer is not proof of self-signature. |
| Ownership/contact | Consistent with existing first-party site identity, but personal identity/location and support-mailbox ownership require maintainer confirmation. Mailbox delivery and identity documents were not independently verified. |

## Human sign-off received

Reviewer: **Sandile Mongi Dlamini, maintainer**.

On 29 November 2026 the user selected **“Approve facts and reviewer attribution”** after receiving the exact review scope and proposed public attribution. Company/security/privacy facts and the JWT explanation are approved for factual/editorial accuracy. The approved attribution is now included on the five reviewed public pages. This is first-party maintainer review, not independent certification.

Status: **technical implementation/specification review and human factual/editorial sign-off complete**.
