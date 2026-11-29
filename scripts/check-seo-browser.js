// playwright-cli -s=<session> run-code --filename=scripts/check-seo-browser.js
// Start the session on the target origin; only synthetic input is used.
async page => {
  const base = new URL(page.url()).origin;
  const context = await page.context().browser().newContext({serviceWorkers:'block'});
  const audit = await context.newPage();
  const errors=[];
  audit.on('pageerror', error=>errors.push(error.message));
  const requests=[];
  audit.on('request', request=>requests.push({url:request.url(),body:request.postData()}));
  const paths=['/','/app','/tools','/tools/jwt-decoder','/tools/base64-decoder','/tools/unix-timestamp-converter','/tools/certificate-viewer','/learn/jwt-decoding-vs-verification','/security','/company','/privacy','/terms','/refunds'];
  const checks=[];
  for(const path of paths){
    const response=await audit.goto(base+path);
    if(response.status()!==200)throw new Error(`${path}: ${response.status()}`);
    if(path==='/app')await audit.locator('.split').waitFor();
    else if(path==='/')await audit.locator('.landing').waitFor();
    else await audit.locator('.public-intro').waitFor();
    const raw=await response.text();
    const expected='https://unpackingtheworld.com'+path;
    if(!raw.includes(`rel="canonical" href="${expected}"`))throw new Error(`${path}: canonical`);
    for(const width of [390,768,1280]){
      await audit.setViewportSize({width,height:844});
      const dom=await audit.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1:document.querySelectorAll('h1').length,title:document.title}));
      if(dom.scrollWidth>width+1||dom.h1!==1)throw new Error(`${path}: ${JSON.stringify(dom)}`);
      checks.push({path,...dom});
    }
  }
  await audit.goto(base+'/');
  await audit.locator('.landing-nav nav a[href="#questions"]').click();
  if(!await audit.locator('.landing #questions').count())throw new Error('FAQ replaced landing');
  await audit.goto(base+'/app#privacy');
  await audit.waitForURL(base+'/privacy');
  await audit.locator('.public-intro').waitFor();
  await audit.goto(base+'/tools/jwt-decoder');
  await audit.locator('a[href="/app#format=jwt"]').click();
  await audit.locator('.split').waitFor();
  const formatEntry=await audit.locator('body').innerText();
  if(!formatEntry.includes('JWT'))throw new Error('JWT entry missing');
  await audit.goto(base+'/app#format=base64');
  await audit.locator('.split').waitFor();
  const input=audit.getByRole('textbox').first();
  await input.fill('U0VPX0xPQ0FMX09OTFlfVEVTVA==');
  await audit.getByText('SEO_LOCAL_ONLY_TEST',{exact:true}).waitFor();
  if(requests.some(request=>request.url.includes('SEO_LOCAL_ONLY_TEST')||request.body?.includes('U0VPX0xPQ0FMX09OTFlfVEVTVA==')))throw new Error('Synthetic decoding input was transmitted');
  const external=requests.filter(request=>new URL(request.url).origin!==base);
  if(external.length)throw new Error('Unexpected external requests: '+JSON.stringify(external));
  for(const [path,status,location] of [['/app.html?source=test',301,'/app?source=test'],['/tools/jwt-decoder/',301,'/tools/jwt-decoder'],['/guides/old-publication',410,null],['/not-a-real-page',404,null]]){
    const response=await context.request.get(base+path,{maxRedirects:0});
    if(response.status()!==status)throw new Error(`${path}: ${response.status()}`);
    if(location&&response.headers().location!==location)throw new Error(`${path}: redirect`);
  }
  const nojs=await page.context().browser().newContext({javaScriptEnabled:false,serviceWorkers:'block'});
  const nojsPage=await nojs.newPage();
  for(const path of ['/privacy','/tools/jwt-decoder','/learn/jwt-decoding-vs-verification']){
    await nojsPage.goto(base+path);
    if((await nojsPage.locator('h1').count())!==1)throw new Error('Missing no-JS content: '+path);
  }
  await nojs.close();
  if(errors.length)throw new Error('Browser errors: '+JSON.stringify(errors));
  await audit.goto(base+'/tools/jwt-decoder');
  await audit.setViewportSize({width:1280,height:900});
  await audit.screenshot({path:'seo-audit-evidence/implementation-desktop.png',fullPage:true});
  await audit.setViewportSize({width:390,height:844});
  await audit.screenshot({path:'seo-audit-evidence/implementation-mobile.png',fullPage:true});
  await context.close();
  return {base,pageCount:paths.length,layoutChecks:checks.length,faq:'passed',legacyPrivacy:'passed',syntheticDecode:'passed',requestsStayLocal:true,errors,checks};
}
