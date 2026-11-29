# Complete available Search Console baseline

Captured 29 November 2026 from `sc-domain:unpackingtheworld.com`, Web search, all four metrics selected, using Playwright on the authenticated report. All five table row counts were checked against the report's pagination total. Rendered DOM rows include paginated rows; this is not a claim that every row was simultaneously on screen. Native CSV download timed out, so no successful native ZIP export is claimed.

| Window | Queries | Pages | Countries | Devices | Daily rows |
|---|---:|---:|---:|---:|---:|
| 28 Aug–27 Nov 2026 | 86 | 45 | 48 | 3 | 92 |
| 31 Oct–27 Nov 2026 | 35 | 28 | 38 | 3 | 28 |

CSV files retain displayed metrics. Page URLs were extracted from the first URL in each cell to remove hover-action labels; raw DOM captures are the adjacent `gsc-complete-three-month.json` and `gsc-complete-28-day.json`. Earlier first-ten-row captures remain historical and are superseded for completeness by these files.

Property totals: 2 clicks / 544 impressions over three months; 1 / 267 over the current 28 days. Visible query rows sum to 0 clicks / 262 impressions and 0 / 118 respectively. Withheld/anonymized queries and report aggregation mean exposed rows do not reconcile to all totals; zero visible-query clicks does not imply zero site clicks. Page impressions sum to 568 and 268 respectively because page-level aggregation differs from property totals. Do not add dimensions together.

The current-product homepage appears with 0 clicks / 8 impressions over three months and 0 / 2 over 28 days. No `/app` or newly released task page appears in those historical page tables. The new release occurred after the window, so these are not measures of release performance. No exposed query contains JWT, Base64, timestamp, cron, archive, UUID, certificate or unpacking. This small, incomplete query sample cannot establish absence of demand.

`28-day-comparison.json` derives the preceding period from the 92 daily rows: 3–30 October had 0 clicks / 49 impressions; 31 October–27 November had 1 / 267. Approximate impression-weighted positions are 68.98 and 26.97, computed from rounded daily values, not a separately exported precise comparison metric. These shifts concern mostly retired publication content and cannot be credited to the developer-tool release.

Bing's separate baseline and AI captures are in the parent evidence directory. No equivalent cross-platform date alignment is claimed.
