/**
 * Read-only public production audit. Use alongside the Playwright user journeys.
 * Do not claim this establishes AdSense acceptance or actual Google indexation.
 */
import assert from 'node:assert/strict';
const BASE=(process.env.DOCMIVO_BASE||'https://getdocmivo.com').replace(/\/+$/,'');
const failures=[],measurements=[],pageBodies=new Map();
function check(name,fn){return Promise.resolve().then(fn).then(()=>console.log('PASS '+name)).catch(e=>{failures.push({name,reason:e.message});console.error('FAIL '+name+': '+e.message);});}
async function fetchText(route){
 const url=route.startsWith('https://')?route:BASE+route;
 let last;
 for(let i=0;i<2;i++){
  try{
   const start=Date.now();
   const r=await fetch(url,{headers:{'User-Agent':'DocMivo-GitHub-Production-QA/1.0','Accept':'text/html,application/json,text/plain,*/*'},redirect:'follow',signal:AbortSignal.timeout(30000)});
   const body=await r.text();measurements.push({url,status:r.status,ms:Date.now()-start,bytes:body.length});pageBodies.set(url,body);
   if(r.status>=500||r.status===429){last=new Error('HTTP '+r.status);continue;}
   assert.equal(r.status,200,'HTTP '+r.status+' '+url);
   assert.ok(body.length>15,'Empty response '+url);
   assert.ok(!/Just a moment\.\.\.|Checking your browser|Attention Required! \| Cloudflare/i.test(body.slice(0,1800)),'Cloudflare challenge '+url);
   return {body,headers:r.headers,url:r.url};
  }catch(e){last=e;if(i===0)continue;}
 }
 throw last||new Error('Unable to fetch '+url);
}
function metadata(html,url){
 assert.match(html,/<html\b/i,'Missing HTML document');
 assert.match(html,/<title>[^<]{8,}<\/title>/i,'Missing meaningful title: '+url);
 const desc=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]).find(tag=>/\bname=["']description["']/i.test(tag));
 const description=desc?.match(/\bcontent=["']([^"']+)["']/i)?.[1]||'';
 assert.ok(description.length>=40,'Missing meaningful description: '+url);
 assert.match(html,/<h1\b[^>]*>/i,'Missing H1: '+url);
 assert.ok(!/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*noindex)/i.test(html),'Listed page contains noindex: '+url);
 const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).find(x=>/\brel=["']canonical["']/i.test(x));
 assert.ok(canonical,'Missing canonical tag: '+url);
 const href=canonical.match(/\bhref=["']([^"']+)/i)?.[1];
 assert.equal(href,url,'Canonical mismatch');
 const main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
 const clean=main.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 assert.ok(clean.length>=140,'No meaningful main content: '+url);
}
await check('Production health reports Cloudflare Worker',async()=>{
 const {body,headers}=await fetchText('/api/health');
 const h=JSON.parse(body);
 assert.equal(h.ok,true);assert.equal(h.service,'docmivo-cloudflare');
 assert.match(headers.get('content-type')||'',/application\/json/i);
 console.log('INFO: converter='+h.converter+'; AI='+h.ai);
});

await check('Google account activation is configured while paid billing remains disabled',async()=>{
 const {body,headers}=await fetchText('/api/account/status');
 const status=JSON.parse(body);
 assert.equal(status.ok,true);
 assert.equal(status.configured,true,'Google account sign-in requires the activation flag, OAuth client ID and secret, and AccountStore binding');
 assert.equal(status.billing,false,'Paid billing must remain disabled until separately verified');
 assert.match(headers.get('cache-control')||'',/no-store/i);
 assert.match(headers.get('x-robots-tag')||'',/noindex/i);
 const {body:account}=await fetchText('/account?lang=en');
 assert.match(account,/Continue with Google/);
 assert.doesNotMatch(account,/Accounts are not enabled yet/);
 const start=await fetch(BASE+'/api/account/start',{method:'POST',headers:{'User-Agent':'DocMivo-GitHub-Production-QA/1.0','Sec-Fetch-Site':'same-origin'},redirect:'manual',signal:AbortSignal.timeout(20000)});
 assert.equal(start.status,303,'Google OAuth start must return a redirect');
 const target=new URL(start.headers.get('location'));
 assert.equal(target.origin,'https://accounts.google.com');
 assert.equal(target.searchParams.get('redirect_uri'),BASE+'/api/account/callback');
 assert.equal(target.searchParams.get('response_type'),'code');
 assert.equal(target.searchParams.get('code_challenge_method'),'S256');
 assert.equal(target.searchParams.get('scope'),'openid email');
 assert.match(start.headers.get('set-cookie')||'',/__Host-dm-oauth=/);
});

await check('Writing AI beta endpoint and pages are configured, noindex and ad-free',async()=>{
 const {body,headers}=await fetchText('/api/writing-ai');const h=JSON.parse(body);
 assert.equal(h.ok,true);assert.equal(h.configured,true);assert.equal(h.dailyNeuronBudget,4000);assert.equal(h.tasks.length,7);
 assert.match(headers.get('cache-control')||'',/no-store/i);
 for(const slug of ['writing-suite','ai-humanizer','grammar-checker','paraphrasing-tool','text-summarizer','text-expander','text-shortener','ai-translator','plagiarism-checker','ai-detector','pdf-to-word','pdf-to-excel','pdf-to-markdown','scan-to-pdf','redact-pdf','pdf-editor','pdf-forms-builder','pdf-visual-compare','pdf-workflow-builder']){
  const {body:page}=await fetchText('/tools/'+slug);assert.match(page,/noindex,follow/i);assert.doesNotMatch(page,/monetization\.js|adsbygoogle\.js|highperformanceformat\.com/i);
 }
});
await check('Ad networks stay disabled until approval and explicit consent',async()=>{
 const ads=(await fetchText('/ads.txt')).body;
 assert.match(ads,/^google\.com,\s*pub-\d{10,24},\s*DIRECT,\s*f08c47fec0942fa0\s*$/im,'Existing Google seller record must remain valid');
 const home=(await fetchText('/')).body;
 assert.match(home,/name=["']google-adsense-account["']/i,'AdSense ownership meta should remain on homepage');
 assert.doesNotMatch(home,/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/,'AdSense loader must not run before approval');
 assert.match(home,/consent-manager\.js/,'First-party consent manager missing');
 assert.match(home,/monetization\.js/,'Eligible homepage ad manager missing');
 assert.match(home,/data-ad-placement=["']home["']/,'Homepage banner placeholder missing');
 const hub=(await fetchText('/guides')).body;
 assert.match(hub,/data-ad-placement=["']guidesHub["']/,'Guides hub placement missing');
 assert.match(hub,/monetization\.js/,'Guides hub manager missing');
 const article=(await fetchText('/guides/merge-pdf-guide')).body;
 assert.match(article,/data-ad-placement=["']guideArticle["']/,'Editorial article placement missing');
 assert.match(article,/monetization\.js/,'Article manager missing');
 for(const route of ['/tools/compress-pdf']){
  const page=(await fetchText(route)).body;
  assert.doesNotMatch(page,/monetization\.js|adsbygoogle\.js|highperformanceformat\.com/i,'Interactive tool must remain ad-free: '+route);
 }
 for(const route of ['/privacy','/cookies','/terms','/contact','/about']){
  const page=(await fetchText(route)).body;
  assert.doesNotMatch(page,/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js|highperformanceformat\.com/i,'Legal/support page must not load ad network code: '+route);
 }
 const admin=(await fetchText('/admin/monetization')).body;
 assert.match(admin,/name=["']robots["'][^>]*noindex/i,'Monetization admin must be noindex');
 const robots=(await fetchText('/robots.txt')).body;
 assert.match(robots,/User-agent:\s*Mediapartners-Google\s*\nAllow:\s*\//i);
 assert.match(robots,/https:\/\/getdocmivo\.com\/sitemap\.xml/i);
 assert.ok(!/^Disallow:\s*\/\s*$/m.test(robots),'robots.txt blocks entire site');
 for(const route of ['/','/guides','/guides/merge-pdf-guide','/guides/pdf-upload-size-limit','/guides/pdf-submission-checklist']){
  const config=JSON.parse((await fetchText('/api/monetization/config?path='+encodeURIComponent(route))).body);
  assert.equal(config.requireConsent,true);
  assert.equal(typeof config.enabled,'boolean');
  assert.ok(Array.isArray(config.placements)&&config.placements.length<2,'At most one configured ad placement per page');
  assert.equal(config.placements.length,config.enabled?1:0);
  const placement=config.placements[0];
  const desktop=placement?.desktopZone,mobile=placement?.mobileZone;
  if(config.activeProvider==='adsterra'){
   if(desktop)assert.deepEqual([desktop.width,desktop.height],[728,90]);
   if(mobile)assert.deepEqual([mobile.width,mobile.height],[320,50]);
  }
  console.log('MONETIZATION '+route+' '+JSON.stringify({enabled:config.enabled,provider:config.activeProvider,desktop:desktop?desktop.width+'x'+desktop.height:null,mobile:mobile?mobile.width+'x'+mobile.height:null,requiresConsent:config.requireConsent}));
 }
 const toolConfig=JSON.parse((await fetchText('/api/monetization/config?path=%2Ftools%2Fcompress-pdf')).body);
 assert.equal(toolConfig.enabled,false,'File processing pages must never receive ad configuration');
 assert.equal(toolConfig.requireConsent,true);
});
const sitemap=await fetchText('/sitemap.xml').then(r=>r.body).catch(e=>{failures.push({name:'Sitemap fetch',reason:e.message});return '';});
const urls=[...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(x=>x[1].replace(/&amp;/g,'&'));
await check('Sitemap is canonical, nonempty and excludes paused tools',async()=>{
 assert.match(sitemap,/<urlset\b/i);
 assert.ok(urls.length>=50,'Too few curated indexable entries: '+urls.length);
 assert.equal(new Set(urls).size,urls.length,'Sitemap duplicate URL');
 for(const url of urls)assert.ok(url.startsWith(BASE+'/'),'Noncanonical sitemap host '+url);
 for(const paused of ['word-to-pdf','excel-to-pdf','protect-pdf','repair-pdf','searchable-ocr-pdf','pdfa-converter'])assert.ok(!urls.includes(BASE+'/tools/'+paused),'Paused tool indexed: '+paused);
 for(const required of ['/','/guides','/guides/pdf-workflows','/guides/qr-code-guide','/guides/image-optimization-guide','/tools/qr-code','/tools/image-resize','/tools/image-compress'])assert.ok(urls.includes(BASE+required),'Missing important sitemap URL: '+required);
 const expectedLastmod={
  '/guides/qr-code-guide':'2026-11-24',
  '/guides/image-optimization-guide':'2026-11-24',
  '/guides/pdf-workflows':'2026-11-24',
  '/guides/merge-pdf-guide':'2026-12-15',
  '/about':'2026-12-15',
  '/contact':'2026-12-15',
  '/privacy':'2026-12-07',
  '/cookies':'2026-12-05',
  '/quality':'2026-12-15',
  '/tools/page-numbers':'2026-12-15',
  '/tools/pdf-to-jpg':'2026-12-15'
 };
 for(const [required,lastmod] of Object.entries(expectedLastmod)){
  const loc='<loc>'+BASE+required+'</loc>',at=sitemap.indexOf(loc);
  assert.ok(at>=0,'Missing lastmod target '+required);
  const a=sitemap.lastIndexOf('<url>',at),b=sitemap.indexOf('</url>',at)+6;
  assert.ok(sitemap.slice(a,b).includes('<lastmod>'+lastmod+'</lastmod>'),'Stale lastmod for '+required+' (expected '+lastmod+')');
 }
});
const targets=urls.filter(u=>u.startsWith(BASE+'/'));
let cursor=0;const workers=Array.from({length:3},async()=>{
 while(cursor<targets.length){
  const url=targets[cursor++];
  await check('Sitemap route '+new URL(url).pathname,async()=>{
   const {body,headers}=await fetchText(url);
   assert.match(headers.get('content-type')||'',/text\/html/i,'Sitemap page not HTML');
   metadata(body,url);
  });
 }
});
await Promise.all(workers);
await check('every indexed page is free of active third-party ad scripts by default',async()=>{
 for(const url of targets){
  const body=pageBodies.get(url)|| (await fetchText(url)).body;
  assert.doesNotMatch(body,/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js|highperformanceformat\.com|resources\.infolinks\.com|contextual\.media\.net/i,'Unexpected active ad script: '+url);
 }
 console.log('INFO: ad network scripts are absent from all '+targets.length+' sitemap pages until explicit activation.');
});
await check('Nonisolated interactive tools remain ad-free; isolated tools may show approved banners',async()=>{
 const monetizationExcluded=['/tools/compress-pdf','/tools/sign-pdf','/tools/watermark-pdf','/tools/ocr-pdf' ];
 for(const route of monetizationExcluded){
  const page=(await fetchText(route)).body;
  assert.doesNotMatch(page,/monetization\.js|adsbygoogle\.js|highperformanceformat\.com/i,'Tool must not load ads: '+route);
  assert.ok(!page.includes('data-ad-placement='),'Tool must not contain ad slot: '+route);
 }
 for(const route of ['/tools/add-text-pdf','/tools/pdf-to-powerpoint']){
  const page=(await fetchText(route)).body;
  assert.match(page,/noindex/i,'Untested beta tool should remain noindex: '+route);
  assert.doesNotMatch(page,/monetization\.js|adsbygoogle\.js/i,'Untested beta tool must not load ads: '+route);
  assert.ok(!urls.includes(BASE+route),'Untested beta tool must not be in sitemap: '+route);
 }
});
await check('Tool pilot has a separate isolated workspace whenever ad configuration is active',async()=>{
 for(const slug of ['image-resize','image-compress','qr-code','merge-pdf','extract-pages','delete-pages','rotate-pdf','reorder-pages','split-pdf']){
  const route='/tools/'+slug;
  const config=JSON.parse((await fetchText('/api/monetization/config?path='+encodeURIComponent(route))).body);
  const {body}=await fetchText(route);
  const workspace=await fetchText('/isolated-tools/'+slug);
  assert.match(workspace.headers.get('content-security-policy')||'',/sandbox allow-scripts allow-forms allow-downloads/);
  assert.doesNotMatch(workspace.headers.get('content-security-policy')||'',/allow-same-origin/);
  assert.match(workspace.headers.get('content-security-policy')||'',/connect-src 'none'/);
  assert.match(workspace.headers.get('x-robots-tag')||'',/noindex/);
  assert.doesNotMatch(workspace.body,/monetization\.js|data-ad-placement|consent-manager/);
  assert.equal(config.requireConsent,true);
  if(config.enabled){
   assert.match(body,/data-ad-placement="isolatedTool"/);
   assert.match(body,/sandbox="allow-scripts allow-forms allow-downloads"/);
   assert.doesNotMatch(body,/id="imageInput"|id="imageRun"|id="qrForm"|id="wifiPassword"|id="fileInput"|id="runTool"/);
   assert.equal(config.placements.length,1);
   assert.equal(config.activeProvider,'adsterra');
  }else{
   assert.match(body,slug==='qr-code'?/id="qrForm"/:['merge-pdf','extract-pages','delete-pages','rotate-pdf','reorder-pages','split-pdf'].includes(slug)?/id="fileInput"/:/id="imageInput"/);
   assert.doesNotMatch(body,/data-ad-placement=/);
  }
  console.log('ISOLATED TOOL MONETIZATION '+slug+' '+JSON.stringify({enabled:config.enabled,provider:config.activeProvider,requiresConsent:config.requireConsent}));
 }
});
await check('Production HTML prevents edge-injected analytics and preserves isolated privacy',async()=>{
 for(const route of ['/','/account','/pricing','/tools/ai-humanizer','/isolated-tools/extract-text','/isolated-tools/merge-pdf']){
  const {body,headers}=await fetchText(route);
  assert.match(headers.get('cache-control')||'',/(?:^|,)\s*no-transform\s*(?:,|$)/i,'Missing live no-transform directive: '+route);
  assert.doesNotMatch(body,/<script\b[^>]*\bsrc=["'][^"']*static\.cloudflareinsights\.com\/beacon\.min\.js/i,'Unexpected injected analytics script: '+route);
  if(route.startsWith('/isolated-tools/')){
   assert.match(headers.get('content-security-policy')||'',/connect-src 'none'/);
   assert.match(headers.get('cache-control')||'',/no-store/);
  }
 }
});
await check('Paused converter accurately warns users and remains noindex',async()=>{
 const {body}=await fetchText('/tools/word-to-pdf');
 assert.match(body,/noindex/i);
 assert.match(body,/غير متاحة|متوقفة|غير مفعّل/i);
});
await check('Critical static frontend assets are available',async()=>{
 for(const p of ['/assets/css/styles.css','/assets/css/experience.css','/assets/js/experience.js','/assets/js/tool-engine.v14.js','/favicon.svg']){
  const {body}=await fetchText(p);
  assert.ok(body.length>100,'Static asset unexpectedly small: '+p);
 }
});
await check('New original PDF workflow guide and theme are deployed',async()=>{
 const home=(await fetchText('/')).body;
 assert.match(home,/href=["']\/guides\/pdf-workflows["']/,'Homepage does not promote workflow guide');
 assert.match(home,/data-docmivo-experience/,'Global dark-mode boot missing');
 const guide=(await fetchText('/guides/pdf-workflows')).body;
 for(const id of ['too-large','wrong-order','scanned','privacy','format','office'])assert.ok(guide.includes('id="'+id+'"'),'Missing scenario '+id);
 const hub=(await fetchText('/guides')).body;
 assert.ok(hub.includes('href="/guides/qr-code-guide"'),'QR guide is missing from guide hub');
 assert.ok(hub.includes('href="/guides/image-optimization-guide"'),'Image optimization guide is missing from guide hub');
 for(const [route,marker] of [['/guides/qr-code-guide','data-editorial-wave3="qr-code"'],['/guides/image-optimization-guide','data-editorial-wave3="image-optimization"']]){
  const page=(await fetchText(route)).body;
  assert.ok(page.includes(marker),'Missing original content section: '+route);
  assert.ok(!/name=["']robots["'][^>]*noindex/i.test(page),'New guide remains noindex: '+route);
 }
});
const oks=measurements.filter(x=>x.status===200),sorted=oks.map(x=>x.ms).sort((a,b)=>a-b);
console.log('PRODUCTION HTTP SUMMARY: '+JSON.stringify({pages:urls.length,requests:measurements.length,status200:oks.length,medianMs:sorted[Math.floor(sorted.length/2)]||0,p95Ms:sorted[Math.floor(sorted.length*.95)]||0,failures:failures.length}));
if(failures.length){console.error('FAILURE DETAILS: '+JSON.stringify(failures));process.exitCode=1;}
