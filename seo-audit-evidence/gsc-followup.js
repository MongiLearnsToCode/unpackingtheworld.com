async page => {
  const routes=[
    ['indexing','https://search.google.com/search-console/index?resource_id=sc-domain%3Aunpackingtheworld.com','Why pages'],
    ['sitemaps','https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Aunpackingtheworld.com','Submitted sitemaps'],
    ['coreWebVitals','https://search.google.com/search-console/core-web-vitals?resource_id=sc-domain%3Aunpackingtheworld.com','Mobile'],
    ['links','https://search.google.com/search-console/links?resource_id=sc-domain%3Aunpackingtheworld.com','External links'],
    ['generativeAI','https://search.google.com/search-console/performance/search-analytics/ai?resource_id=sc-domain%3Aunpackingtheworld.com','Performance']
  ];
  const out={captured:new Date().toISOString()};
  for(const [name,url,expected] of routes){
    await page.goto(url);
    try{await page.waitForFunction(text=>document.body.innerText.includes(text),expected,{timeout:15000});}catch{}
    out[name]=await page.evaluate(()=>({url:location.href,text:document.body.innerText}));
  }
  return out;
}
