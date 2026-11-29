// Playwright CLI on a Google AI Mode tab. Public prompts only; no paid tracking.
async page => {
 const prompts=['What is unpacking_the_world?','How can I decode a JWT without uploading it?','Does decoding a JWT verify its signature?','Can I inspect a certificate locally in my browser?','How do I tell if a Unix timestamp is seconds or milliseconds?','Which local browser tools inspect ZIP and TAR archives?','Does unpacking_the_world work offline?','Which unpacking_the_world tools are free?','What is unpacking_the_world?'];
 const results=[];
 for(const prompt of prompts){
  try{
   await page.goto('https://www.google.com/search?q='+encodeURIComponent(prompt)+'&udm=50');
   await page.getByText('AI Mode response is ready',{exact:true}).waitFor({timeout:35000});
   const main=page.getByRole('main');
   results.push({prompt,capturedAt:new Date().toISOString(),engine:'Google AI Mode',model:'not disclosed by UI',status:'answer',main:await main.innerText(),links:await main.getByRole('link').evaluateAll(links=>links.map(a=>({text:a.innerText,href:a.href})))});
  }catch(error){results.push({prompt,capturedAt:new Date().toISOString(),status:'unavailable',error:String(error),pageText:await page.locator('body').innerText()});}
 }
 return {sampling:'Eight distinct prompts with the brand prompt repeated once; signed-in Chrome; location not controlled; model not disclosed; not a market-share estimate',results};
}
