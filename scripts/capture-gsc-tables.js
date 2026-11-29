// Run on an already-open GSC Performance report with all four metrics selected.
// UI pagination captures exposed rows, not anonymized/withheld queries.
async page => {
 const result={capturedAt:new Date().toISOString(),url:page.url(),method:'Rendered report-table DOM rows including paginated rows; count asserted against UI total',segments:{}};
 for(const name of ['Queries','Pages','Countries','Devices','Days']){
  await page.getByRole('tab',{name,exact:true}).click({force:true});
  const panel=page.getByRole('tabpanel');
  const heading={Queries:'Top queries',Pages:'Top pages',Countries:'Country',Devices:'Device',Days:'Day'}[name];
  await panel.getByRole('columnheader').filter({hasText:heading}).first().waitFor();
  const rows=[]; let columns,total;
  while(true){
   const text=await panel.innerText(); const range=text.match(/\b(\d+)-(\d+) of (\d+)\b/);
   if(!range)throw new Error(name+': missing pagination');
   const table=await panel.getByRole('table').evaluate(table=>[...table.rows].map(row=>[...row.cells].map(cell=>cell.innerText.trim())));
   columns=table[0]; total=Number(range[3]);
   if(table.length-1===total){rows.push(...table.slice(1));break;}
   if(table.length-1!==Number(range[2])-Number(range[1])+1)throw new Error(name+': unexpected table virtualization');
   rows.push(...table.slice(1));
   if(Number(range[2])===total)break;
   const next=page.getByRole('button',{name:'Next page',exact:true});
   await next.scrollIntoViewIfNeeded(); await next.click({force:true});
   await page.waitForFunction(old=>[...document.querySelectorAll('[role="tabpanel"]')].filter(el=>el.getBoundingClientRect().width).some(el=>{const m=el.innerText.match(/\b(\d+)-(\d+) of (\d+)\b/);return m&&m[0]!==old;}),range[0],{timeout:15000});
  }
  if(rows.length!==total)throw new Error(name+': incomplete row count '+rows.length+'/'+total);
  result.segments[name]={total,columns,rows};
 }
 result.summary=await page.getByRole('main').innerText(); return result;
}
