async page => {
 const out={date:new Date().toISOString(),totals:await page.getByRole('main').innerText()};
 for(const name of ['Queries','Pages','Countries','Devices']){
  await page.getByRole('tab',{name,exact:true}).click({force:true});
  const size=page.getByRole('listbox',{name:'Number of rows per page',exact:true});
  if(await size.count()){
   if(await size.evaluate(el=>el.tagName)==='SELECT')await size.selectOption('500');
   else{await size.click({force:true});await page.getByRole('option',{name:'500',exact:true}).dispatchEvent('click');}
  }
  out[name]={url:page.url(),table:await page.getByRole('table').innerText()};
 }
 return out;
}
