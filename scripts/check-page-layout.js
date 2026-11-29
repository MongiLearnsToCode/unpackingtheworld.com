// Run with: playwright-cli -s=layout-fix run-code --filename=scripts/check-page-layout.js
// Checks long documents and the decoder separately, including a short viewport
// representative of browser zoom. No private reviewer URL is needed.
async page => {
  // Force a document navigation even if the session predates deployment.
  await page.goto(`https://unpackingtheworld.com/app?layout-check=${Date.now()}`);
  const checks = [];
  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 1280, height: 600 },
    { width: 640, height: 360 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const route of ["#pro", "#redeem", "#privacy"]) {
      await page.goto(`https://unpackingtheworld.com/app${route}`);
      await page.locator(".app.document-page").waitFor();
      const result = await page.evaluate(() => {
        const content = document.querySelector(".redeem-card, .legal").getBoundingClientRect();
        const footer = document.querySelector(".footer").getBoundingClientRect();
        const header = document.querySelector(".topbar").getBoundingClientRect();
        return {
          footerBelowContent: footer.top >= content.bottom - 1,
          contentBelowHeader: content.top >= header.bottom - 1,
          fitsWidth: document.documentElement.scrollWidth <= innerWidth + 1,
        };
      });
      if (Object.values(result).some(value => !value)) {
        throw new Error(`Layout regression at ${route} ${viewport.width}x${viewport.height}: ${JSON.stringify(result)}`);
      }
      checks.push({ route, ...viewport, ...result });
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("https://unpackingtheworld.com/app");
  await page.locator(".split").waitFor();
  const decoder = await page.evaluate(() => {
    const split = document.querySelector(".split").getBoundingClientRect();
    const footer = document.querySelector(".footer").getBoundingClientRect();
    return split.height > 200 && split.bottom <= footer.top + 1;
  });
  if (!decoder) throw new Error("Decoder panes no longer fit above the footer");
  return { documentChecks: checks.length, decoderFits: decoder, checks };
}
