/**
 * Wait for the Cloudflare Git integration to publish the monetization-safe build.
 * This polls public HTTP paths only; it does not bypass Cloudflare or enable ads.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {classifyProductionEvidence} from './production-evidence-core.mjs';
import {releaseMarker} from '../scripts/release-integrity.mjs';
const digest=value=>createHash('sha256').update(value).digest('hex');
const BASE=(process.env.DOCMIVO_BASE||'https://getdocmivo.com').replace(/\/+$/,'');
const publisher='1551519098591089';
const seller='google.com, pub-'+publisher+', DIRECT, f08c47fec0942fa0';
const checks=[
 ['/robots.txt',s=>/User-agent:\s*Mediapartners-Google\s*\nAllow:\s*\//i.test(s)&&/User-agent:\s*Google-Display-Ads-Bot\s*\nAllow:\s*\//i.test(s)],
 ['/ads.txt',s=>s.split(/\r?\n/).some(row=>row.trim()===seller)],
 ['/',s=>/name=["']google-adsense-account["']/.test(s)&&s.includes('consent-manager.js')&&s.includes('monetization.js')&&s.includes('data-ad-placement="home"')&&!s.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')],
 ['/contact',s=>s.includes('الإعلانات متوقفة افتراضيًا')&&!s.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')],
 ['/tools/add-text-pdf',s=>/noindex/i.test(s)&&!s.includes('monetization.js')&&!s.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')],
 ['/tools/compress-pdf',s=>!s.includes('monetization.js')&&!s.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')],
 ['/api/monetization/config?path=%2Fguides%2Fqr-code-guide',s=>{try{const c=JSON.parse(s);return typeof c.enabled==='boolean'&&c.requireConsent===true&&Array.isArray(c.placements)&&c.placements.length===(c.enabled?1:0);}catch{return false;}}],
 ['/api/monetization/config?path=%2Ftools%2Fcompress-pdf',s=>{try{const c=JSON.parse(s);return c.enabled===false&&c.requireConsent===true&&Array.isArray(c.placements)&&c.placements.length===0;}catch{return false;}}],
 ...['image-resize','image-compress','qr-code','merge-pdf','extract-pages','delete-pages','rotate-pdf','reorder-pages','split-pdf'].flatMap(slug=>[
  ['/isolated-tools/'+slug,s=>s.includes('noindex,nofollow')&&s.includes(slug==='qr-code'?'id="qrForm"':['merge-pdf','extract-pages','delete-pages','rotate-pdf','reorder-pages','split-pdf'].includes(slug)?'id="fileInput"':'id="imageInput"')&&!s.includes('monetization.js')],
  ['/ad-tool-shells/'+slug,s=>s.includes('data-ad-placement="isolatedTool"')&&s.includes('sandbox="allow-scripts allow-forms allow-downloads"')&&!s.includes('id="imageInput"')&&!s.includes('id="qrForm"')&&!s.includes('id="fileInput"')]
 ]),
 ['/admin/monetization',s=>/name=["']robots["'][^>]*noindex/i.test(s)&&s.includes('ADS_ADMIN_TOKEN')&&s.includes('id="adsterra-preset"')&&s.includes('id="tool-banners-enabled"')&&s.includes('id="pdf-merge-banners-enabled"')&&s.includes('id="pdf-page-banners-enabled"')],
 ['/sitemap.xml',s=>(s.match(/<loc>/g)||[]).length>=50&&s.includes('<loc>https://getdocmivo.com/guides/qr-code-guide</loc>')&&s.includes('<loc>https://getdocmivo.com/guides/image-optimization-guide</loc>')],
 ['/guides',s=>s.includes('href="/guides/qr-code-guide"')&&s.includes('href="/guides/image-optimization-guide"')],
 ['/guides/qr-code-guide',s=>s.includes('data-editorial-wave3="qr-code"')&&s.includes('data-ad-placement="guideArticle"')&&!/name=["']robots["'][^>]*noindex/i.test(s)],
 ['/guides/image-optimization-guide',s=>s.includes('data-editorial-wave3="image-optimization"')&&s.includes('data-ad-placement="guideArticle"')&&!/name=["']robots["'][^>]*noindex/i.test(s)]
];
// Match per-page build identities even if Cloudflare transforms HTML whitespace.
const manifest=JSON.parse(fs.readFileSync(path.resolve('dist/assets/docmivo-release.json'),'utf8'));
checks.push(['/assets/docmivo-release.json?release='+manifest.release,body=>{
 try{return JSON.parse(body).release===manifest.release;}catch{return false;}
}]);
for(const [route,expected] of Object.entries(manifest.pages))checks.push([route,body=>releaseMarker(body)===expected]);
for(const [route,expected] of Object.entries(manifest.assets))checks.push([route+'?release='+expected,body=>digest(body)===expected]);
// Preserve objective deployment evidence without weakening any release check.
const report={schema:1,base:BASE,expectedRelease:manifest.release,attempts:[],verified:false};
const reportPath=path.resolve('production-release-evidence.json');
function saveReport(){fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');}
async function get(route,evidence){
 const response=await fetch(BASE+route,{redirect:'follow',headers:{'User-Agent':'DocMivo-GitHub-Production-QA/1.0','Accept':'text/html,application/json,text/plain,*/*','Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
 evidence.httpStatus=response.status;
 evidence.cfRay=response.headers.get('cf-ray');
 evidence.cfMitigated=response.headers.get('cf-mitigated');
 evidence.cacheStatus=response.headers.get('cf-cache-status');
 evidence.server=response.headers.get('server');
 if(response.status!==200)throw new Error(route+' returned HTTP '+response.status);
 return response.text();
}
for(let attempt=1;attempt<=24;attempt++){
 const failures=[],details=[];
 for(const [route,validate] of checks){
  const evidence={route,passed:false};
  try{
   const body=await get(route,evidence);
   evidence.passed=!!validate(body);
   if(route.startsWith('/assets/docmivo-release.json?')){
    evidence.expectedRelease=manifest.release;
    try{evidence.observedRelease=JSON.parse(body).release??null;}catch{evidence.observedRelease=null;}
   }else if(route.startsWith('/assets/')&&route.includes('?release=')){
    evidence.expectedSha256=route.split('?release=')[1];evidence.observedSha256=digest(body);
   }else if(Object.hasOwn(manifest.pages,route)){
    evidence.expectedPageMarker=manifest.pages[route];evidence.observedPageMarker=releaseMarker(body);
   }
   if(!evidence.passed)failures.push(route+' does not contain the expected deployed configuration');
  }catch(e){evidence.error=String(e.message||e);failures.push(route+': '+evidence.error);}
  if(!evidence.passed||route.startsWith('/assets/docmivo-release.json?'))details.push(evidence);
 }
 report.attempts.push({attempt,checked:checks.length,failed:failures.length,details});
 report.verified=!failures.length;
 report.diagnosis=classifyProductionEvidence(details);saveReport();
 console.log('Production verification diagnosis '+JSON.stringify(report.diagnosis));
 if(!failures.length){console.log('PASS production monetization guards and content routes are deployed; consent required, isolated workspaces deployed and nonisolated PDF tools remain ad-free');process.exit(0);}
 console.log('Waiting for Cloudflare deployment ('+attempt+'/24): '+failures.join(' | '));
 const release=details.find(e=>e.expectedRelease);
 if(release)console.log('Production release expected='+manifest.release+' observed='+(release.observedRelease??'unavailable')+' HTTP '+(release.httpStatus??'unavailable'));
 if(attempt<24)await new Promise(resolve=>setTimeout(resolve,10000));
}
console.error('Production release verification incomplete: '+report.diagnosis.verification+'. A matching manifest does not establish full live access or functionality. See production-release-evidence.json.');
process.exit(1);
