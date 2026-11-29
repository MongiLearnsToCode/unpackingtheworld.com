# Second-wave content decision

Decision date: 29 November 2026. **Retain the first-wave 13-document set; defer additional indexed task pages until supporting evidence appears.** This completes the initial evidence review, not every future expansion decision.

## Evidence considered

Complete exposed GSC tables cover 86 queries / 45 pages over three months and 35 queries / 28 pages over 28 days. None of the exposed queries names JWT, Base64, timestamp, cron, archives, UUID, certificate or the product. Current homepage metrics are only 0 clicks / 8 impressions over three months. Newly released task pages have no historical performance in these windows. Query anonymization and small samples limit inference; this does not prove zero demand.

Google AI Mode's five unbranded task samples cite competitors, and the certificate prompt favors built-in browser TLS inspection. These are research observations, not independent search-volume or support-demand measurements. No recurring support requests or verified feature-use feedback for the proposed additions were supplied. Product use is intentionally not instrumented with an analytics SDK.

## Candidate gate

| Candidate | Distinct possible utility | Evidence needed before publication |
|---|---|---|
| Cron explainer | Supported dialect, timezone/DST caveats, example next runs, clear Pro entry | Relevant exposed query or recurring cron-support need; verify against current parser |
| Archive viewer | ZIP/TAR/TAR.GZ listing, safe synthetic fixture, caps and Pro entry | Relevant search/support/usage evidence; test real listing utility and format limits |
| UUID explanation | Version/variant and supported timestamp interpretation | Repeated query/support question beyond existing app capability |
| URL / HTML entities | Encoding boundaries and concrete synthetic examples | Distinct intent evidence that supports a substantial page rather than duplicate decoder copy |
| HTTP header analysis | Supported header/cookie diagnostics, no certification claim | Recurrent configuration question with implementation-backed explanation |

At the next review, choose the first candidate with a recorded signal, define its intent and acceptance criteria, and follow existing route/content/schema/build contracts. Keep existing free/Pro boundaries and browser-local processing. Do not publish six pages merely because the app already contains six formats, or revive retired publications to chase legacy queries.

Current decision requires no product release or outreach. Revisit at the 30/60/90-day reviews, or sooner if concrete support evidence arrives.
