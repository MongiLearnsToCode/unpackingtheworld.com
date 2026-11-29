// Playwright CLI run-code on the target production origin. Synthetic inputs only.
async page => {
 const base=new URL(page.url()).origin;
 const context=await page.context().browser().newContext();
 const audit=await context.newPage(),errors=[],requests=[];
 audit.on('pageerror',error=>errors.push(error.message));
 audit.on('request',request=>requests.push({url:request.url(),body:request.postData()}));
 try{
  for(const path of ['/company','/security','/privacy','/tools/jwt-decoder','/learn/jwt-decoding-vs-verification']){
   await audit.goto(base+path);
   await audit.getByText('Reviewed by',{exact:false}).waitFor();
   if(!(await audit.locator('body').innerText()).includes('Sandile Mongi Dlamini'))throw new Error(path+': attribution missing');
  }
  await audit.goto(base+'/app#format=jwt');await audit.locator('.split').waitFor();
  const enc=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const synthetic=enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:'SEO_SYNTHETIC_REVIEW',exp:1e100})+'.c2ln';
  await audit.getByRole('textbox').first().fill(synthetic);
  await audit.getByText('exp: outside the supported date range; timing not interpreted',{exact:true}).waitFor();
  if(requests.some(request=>request.url.includes(synthetic)||request.body?.includes(synthetic)))throw new Error('Synthetic input transmitted');
  await audit.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await audit.reload();await audit.locator('.split').waitFor();
  // Confirm the app and hashed assets have been cached before testing offline use.
  await audit.waitForFunction(async()=>{const keys=await caches.keys();for(const key of keys){const cache=await caches.open(key);const requests=await cache.keys();if(requests.some(r=>/\/assets\/App-.*\.js/.test(r.url)))return true;}return false;});
  await context.setOffline(true);await audit.reload();await audit.locator('.split').waitFor();
  await audit.getByRole('textbox').first().fill(synthetic);
  await audit.getByText('exp: outside the supported date range; timing not interpreted',{exact:true}).waitFor();
  if(errors.length)throw new Error(JSON.stringify(errors));
  return {checkedAt:new Date().toISOString(),base,reviewedPages:5,unsupportedTimestamp:'warning; raw payload available',offlineAfterCaching:'passed',syntheticInputTransmitted:false,pageErrors:errors};
 }finally{await context.setOffline(false);await context.close();}
}
