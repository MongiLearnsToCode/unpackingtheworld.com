# Answer-engine baseline and factual review

29 November 2026. Google AI Mode was sampled through the existing signed-in Chrome session, with eight distinct prompts and one repeated brand prompt: nine answers in total. The UI did not disclose a model version; locale/location were not controlled. Each prompt started a fresh search conversation. This is a small convenience sample, not representative citation share or evidence of ranking change.

Raw evidence: `seo-audit-evidence/answer-google-ai-brand.json` and `answer-google-ai-panel.json`. Captures retain full answer text and returned links, including source cards. The summary below distinguishes in-answer/site references from a guaranteed exhaustive citation list.

| Prompt | Observed outcome | Review implication |
|---|---|---|
| What is unpacking_the_world? — initial | Identifies the developer tool and maintainer; links homepage and AppSumo | Correct core identity, but adds an unverified November 2026 founding date and loosely labels decoding as validation. Do not repeat those claims as facts. |
| How can I decode a JWT without uploading it? | Describes local approaches and other decoders; no own-site reference in captured links | Existing JWT content fits the task; its same-day release has no measured index/citation history yet. |
| Does decoding a JWT verify its signature? | Correctly separates decoding from verification; references other sources | Keep explicit limits and specification references. No own-site reference observed. |
| Can I inspect a certificate locally in my browser? | Interprets the task as viewing the visited website's TLS certificate | Query is broader/different from pasting a PEM certificate. Retain the fixed prompt for comparability; add a separate PEM-specific diagnostic prompt in future without replacing the baseline. |
| How do I tell if a Unix timestamp is seconds or milliseconds? | Uses digit-count heuristics and other sources | Public tool page already explains that inferred units require source-system confirmation; do not turn the heuristic into an unconditional guarantee. |
| Which local browser tools inspect ZIP and TAR archives? | Recommends other client-side archive tools | Confirms competing answer content exists, not user demand for a new page. No own-site reference observed. |
| Does unpacking_the_world work offline? | Cannot identify the product and discusses the unrelated Unpacking game | Identity confusion remains observable. Existing FAQ/security/llms qualify offline use by prior caching; production offline check passed. Recheck after recrawl before reacting to one answer. |
| Which unpacking_the_world tools are free? | Cites homepage; correctly lists seven free decoders and principal Pro tools | Adds offline installation to Pro incorrectly; the code does not gate service-worker caching on Pro. The authoritative feature catalog does not list offline use as a paid-only feature. |
| What is unpacking_the_world? — repeat | Fails to identify one product and links unrelated game material | Same prompt varies within one run. Initial success is not stable visibility. |

Five unbranded prompts had no own-site reference in captured links. Four branded observations included two own-site references and two identity failures. These counts describe only this run and must not be labeled market share or generalized performance. The app is now indexed, but no causal effect on these answers is established.

## Other engines and tracking access

- Perplexity accepted the brand prompt but returned **Sign up and repeat your request**, with no substantive answer. Capture: `answer-perplexity-brand-initial.json`. This is unavailable access, not a zero-citation answer. No new account was created.
- Microsoft Copilot presented a sign-in landing page without an accessible prompt box in the isolated session. Capture: `answer-copilot-access.json`. No Microsoft account was created or credentials requested.
- Ahrefs Brand Radar report discovery returned **Insufficient plan**. Advanced Web Ranking project discovery returned a repeated authentication-required receipt; no project data was retrieved, project created or paid tracking configured. The existing user onboarding tabs were left untouched.

The completed current baseline therefore covers one accessible answer engine and documented access limits on other methods. It is not a completed independent cross-engine study. Repeat using the monitoring runbook when existing account access becomes available; do not infer data for unavailable engines.
