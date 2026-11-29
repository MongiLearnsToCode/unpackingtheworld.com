// Read-only production release/monitoring check. No cookies, credentials or input data.
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { SITE, PUBLIC_PATHS } from '../src/lib/public-routes.ts';
const paths=['/','/app',...PUBLIC_PATHS];
const request=async path=>fetch(new URL(path,SITE),{redirect:'manual',signal:AbortSignal.timeout(20000)});
const report={checkedAt:new Date().toISOString(),site:SITE,checks:[],failures:[],limitations:['HTTP/content checks do not measure indexing, rankings, field CWV or answer-engine citation share.'],reviews:['2026-12-29','2027-01-28','2027-02-27']};
const record=(name,pass,detail)=>{report.checks.push({name,pass,detail});if(!pass)report.failures.push(name);};
await Promise.all(paths.map(async path=>{
 try{
  const response=await request(path),body=await response.text();
  record(path,response.status===200&&body.includes(`rel="canonical" href="${SITE}${path}"`)&&/<h1\b/i.test(body)&&!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(body),{status:response.status,canonical:SITE+path});
 }catch(error){record(path,false,String(error));}
}));
try{
 const response=await request('/sitemap.xml'),body=await response.text();
 const urls=[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
 record('sitemap',response.status===200&&urls.length===paths.length&&new Set(urls).size===paths.length&&paths.every(path=>urls.includes(SITE+path)),{status:response.status,urls});
}catch(error){record('sitemap',false,String(error));}
for(const [path,status,location] of [['/app.html?source=seo-monitor',301,'/app?source=seo-monitor'],['/guides/seo-monitor-retired',410,null],['/seo-monitor-unknown-route',404,null],['https://www.unpackingtheworld.com/tools?source=seo-monitor',308,SITE+'/tools?source=seo-monitor'],['https://unpackingtheworld.sandiledlmn.workers.dev/tools?source=seo-monitor',308,SITE+'/tools?source=seo-monitor']]){
 try{
  const response=await request(path),actual=response.headers.get('location');
  record(path,response.status===status&&(location===null||actual===location||actual===SITE+location),{status:response.status,location:actual});
 }catch(error){record(path,false,String(error));}
}
report.checks.sort((a,b)=>a.name.localeCompare(b.name));
const output=process.argv[2]??`seo-audit-evidence/live-check-${report.checkedAt.slice(0,10)}.json`;
await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log(`${report.checks.length-report.failures.length}/${report.checks.length} live SEO checks passed. Report: ${output}`);
if(report.failures.length){console.error(report.failures.join('\n'));process.exitCode=1;}
