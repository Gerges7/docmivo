/**
 * Wait for the Cloudflare Git integration to publish the monetization-safe build.
 * This polls public HTTP paths only; it does not bypass Cloudflare or enable ads.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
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
// Match actual generated workspaces/shells, not just legacy route markers.
// No user files, secrets or network ad requests are involved.
for(const dir of ['isolated-tools','ad-tool-shells']){
 const folder=path.resolve('dist',dir);
 if(!fs.existsSync(folder))throw Error('Build the current release before production verification: '+folder);
 for(const name of fs.readdirSync(folder).filter(n=>n.endsWith('.html')).sort()){
  const expected=digest(fs.readFileSync(path.join(folder,name)));
  checks.push(['/'+dir+'/'+name.slice(0,-5),body=>digest(body)===expected]);
 }
}
for(const file of ['assets/js/isolated-pdf-merge.js','assets/js/isolated-pdf-pages.js','assets/js/vendor/pdf-lib.min.js','assets/js/vendor/jszip.min.js']){
 const expected=digest(fs.readFileSync(path.resolve('dist',file)));
 checks.push(['/'+file,body=>digest(body)===expected]);
}
async function get(route){
 const response=await fetch(BASE+route,{redirect:'follow',headers:{'User-Agent':'DocMivo-GitHub-Production-QA/1.0','Accept':'text/html,application/json,text/plain,*/*','Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
 if(response.status!==200)throw new Error(route+' returned HTTP '+response.status);
 return response.text();
}
for(let attempt=1;attempt<=24;attempt++){
 const failures=[];
 for(const [route,validate] of checks){
  try{const body=await get(route);if(!validate(body))failures.push(route+' does not contain the expected deployed configuration');}
  catch(e){failures.push(route+': '+e.message);}
 }
 if(!failures.length){console.log('PASS production monetization guards and content routes are deployed; consent required, isolated workspaces deployed and nonisolated PDF tools remain ad-free');process.exit(0);}
 console.log('Waiting for Cloudflare deployment ('+attempt+'/24): '+failures.join(' | '));
 if(attempt<24)await new Promise(resolve=>setTimeout(resolve,10000));
}
console.error('Production deployment did not publish the expected monetization-safe build within the deployment polling window.');
process.exit(1);
