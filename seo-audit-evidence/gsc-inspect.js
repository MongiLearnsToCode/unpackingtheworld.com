async page => {
 const out={};
 for(const url of ['https://unpackingtheworld.com/','https://unpackingtheworld.com/app']){
  const box=page.getByRole('combobox',{name:'Inspect any URL in unpackingtheworld.com'});
  await box.fill(url); await box.press('Enter');
  await page.waitForFunction(()=>/URL is (on|not on) Google/.test(document.body.innerText),null,{timeout:25000});
  out[url]=await page.evaluate(()=>({url:location.href,text:document.body.innerText}));
 }
 return out;
}
