// Open a valid private review link in an isolated browser session, then run:
// playwright-cli -s=pro-welcome run-code --filename=scripts/check-pro-access.js
// No access credential is stored here. The last check simulates an inactive
// server response in this browser only; it does not change a real license.
async page => {
  await page.getByRole("heading", { name: /Welcome to (your Pro plan|Pro review)/ }).waitFor();
  await page.locator(".pro-status-badge").waitFor();
  await page.getByRole("link", { name: "Start using Pro", exact: true }).click();
  await page.getByRole("textbox", { name: "Paste a token, encoded string or URL" }).fill("0 9 * * 1-5");
  await page.getByText("At 09:00 AM, Monday through Friday", { exact: true }).first().waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  if (!fits) throw new Error("Pro badge causes mobile horizontal overflow");
  await page.locator(".pro-status-badge").click();
  await page.getByRole("heading", { name: "License & activation", exact: true }).waitFor();
  await page.reload();
  await page.getByRole("heading", { name: "License & activation", exact: true }).waitFor();
  await page.locator(".pro-status-badge").waitFor();
  await page.goto("https://unpackingtheworld.com/");
  await page.locator(".pro-status-badge").waitFor();
  const homepageFits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  if (!homepageFits) throw new Error("Homepage Pro badge causes mobile overflow");
  await page.route("**/api/license/status", route => route.fulfill({ json: { active: false } }));
  await Promise.all([
    page.waitForResponse(response => response.url().endsWith("/api/license/status")),
    page.reload(),
  ]);
  await page.locator(".pro-status-badge").waitFor({ state: "hidden" });
  await page.unroute("**/api/license/status");
  return { welcome: true, proCron: true, badgeAfterReload: true, homepageBadge: true, mobileFits: true, inactiveRemovesBadge: true };
}
