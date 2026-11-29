async page => {
  await page.goto('https://unpackingtheworld.com/');
  const home = await page.evaluate(() => ({ title:document.title, schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)),resources:performance.getEntriesByType('resource').map(x=>x.name),inlineScripts:[...document.scripts].filter(x=>!x.src).map(x=>({type:x.type,text:x.textContent.slice(0,160)})) }));
  const layouts=[];
  for (const width of [390,768,1280]) {
    await page.setViewportSize({width,height:844});
    layouts.push(await page.evaluate(() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length})));
  }
  await page.locator('.landing-nav nav a[href="#faq"]').click();
  await page.locator('.legal').waitFor();
  const faq=await page.evaluate(()=>({url:location.href,title:document.title,landing:!!document.querySelector('.landing'),faqSection:!!document.querySelector('#faq'),h1:[...document.querySelectorAll('h1')].map(x=>x.textContent)}));
  await page.goto('https://unpackingtheworld.com/app#privacy');
  await page.locator('.legal').waitFor();
  const privacy=await page.evaluate(()=>({url:location.href,title:document.title,canonical:document.querySelector('link[rel="canonical"]').href,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),text:document.querySelector('.legal').textContent}));
  await page.goto('https://unpackingtheworld.com/app');
  await page.locator('.split').waitFor();
  const app=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.textContent),schema:document.querySelectorAll('script[type="application/ld+json"]').length,scrollWidth:document.documentElement.scrollWidth,width:innerWidth}));
  return {home,layouts,faq,privacy,app};
}
