import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const BASE=process.env.DOCMIVO_BASE||'http://127.0.0.1:8787';
if(!['localhost','127.0.0.1'].includes(new URL(BASE).hostname))throw Error('Visual audit requires a local Worker');
const OUT=path.resolve('qa-artifacts/visual'),DIST=path.resolve('dist');
fs.mkdirSync(OUT,{recursive:true});
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[]);}
const excluded=[],routes=new Set(['/account','/pricing']);
for(const file of walk(DIST)){
 const rel=path.relative(DIST,file).split(path.sep).join('/');
 if(/^(assets|v17-preview)\//.test(rel)){excluded.push(rel);continue;}
 const route='/'+rel.replace(/(^|\/)index\.html$/,'$1').replace(/\.html$/,'').replace(/\/$/,'');
 routes.add(route);
}
if(routes.size<60)throw Error('Incomplete route inventory');
const browser=await chromium.launch({headless:true,...(process.env.DOCMIVO_BROWSER_CHANNEL?{channel:process.env.DOCMIVO_BROWSER_CHANNEL}:{})});
const results=[];
const locale=process.env.DOCMIVO_AUDIT_LOCALE||'ar';
const locales={ar:'ar-EG',en:'en-US',fr:'fr-FR',es:'es-ES'};
if(!Object.hasOwn(locales,locale))throw Error('Unsupported visual audit locale');
const configs=[{width:1440,height:900,theme:'light'},{width:390,height:844,theme:'light'},{width:1440,height:900,theme:'dark'},{width:390,height:844,theme:'dark'}];
try{
 for(const cfg of configs){
  const context=await browser.newContext({viewport:{width:cfg.width,height:cfg.height},colorScheme:cfg.theme,reducedMotion:'reduce',locale:locales[locale]});
  await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(BASE).origin?r.continue():r.abort());
  await context.addInitScript(({theme,locale})=>{try{localStorage.setItem('docmivo.theme',theme);localStorage.setItem('docmivo.language',locale);}catch{}},{theme:cfg.theme,locale});
  // Four workers bound concurrency while visiting every inventory entry.
  const queue=[...routes].sort();
  await Promise.all(Array.from({length:4},async()=>{
   const p=await context.newPage();
   try{while(queue.length){
    const route=queue.shift(),row={route,...cfg,requestedLanguage:locale,findings:[]};
    try{
     const response=await p.goto(BASE+route,{waitUntil:'domcontentloaded',timeout:20000});
     row.status=response?.status()??0;
     if(row.status!==200)row.findings.push('http_status');
     await p.evaluate(async()=>{await Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(r=>setTimeout(r,1200))]);});
     await p.waitForTimeout(200);
     const metrics=await p.evaluate(()=>{
      const w=document.documentElement.clientWidth;
      const visible=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility==='visible'&&Number(s.opacity)>0&&r.width>0&&r.height>0;};
      const name=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
      const controls=[...document.querySelectorAll('button,a,input,select,textarea')].filter(visible);
      const clipped=controls.filter(e=>{const r=e.getBoundingClientRect();return r.left< -2||r.right>w+2;}).slice(0,20).map(name);
      const nav=controls.filter(e=>e.closest('header,.nav,.dm-commercial-header')&&e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight);
      const overlaps=[];
      for(let i=0;i<nav.length;i++)for(let j=i+1;j<nav.length;j++){if(nav[i].contains(nav[j])||nav[j].contains(nav[i]))continue;const a=nav[i].getBoundingClientRect(),b=nav[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>4&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)overlaps.push([name(nav[i]),name(nav[j])]);}
      function rgb(s){const m=s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null;}
      const lum=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
      function background(e){for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x),c=rgb(s.backgroundColor);if(s.backgroundImage!=='none'||s.opacity!=='1'||!c)return null;if(c[3]===1)return c;if(c[3]>0)return null;}return null;}
      const lowContrast=[];
      for(const e of document.querySelectorAll('h1,h2,h3,p,label,button,a,small,span')){
       if(lowContrast.length>=30)break;
       if(!visible(e)||e.matches(':disabled,[aria-disabled=true]')||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
       const s=getComputedStyle(e),fg=rgb(s.color),bg=background(e);if(!fg||fg[3]!==1||!bg)continue;
       const ratio=(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05);
       const large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.67&&parseInt(s.fontWeight)>=700);
       if(ratio<(large?3:4.5))lowContrast.push({element:name(e),text:e.textContent.trim().slice(0,70),ratio:+ratio.toFixed(2)});
      }
      return {viewportWidth:w,scrollWidth:document.documentElement.scrollWidth,observedTheme:document.documentElement.dataset.theme||null,observedLanguage:document.documentElement.lang||null,observedDirection:document.documentElement.dir||null,h1:document.querySelectorAll('h1').length,clipped,navOverlaps:overlaps.slice(0,20),lowContrast};
     });
     Object.assign(row,metrics);
     if(metrics.observedTheme!==cfg.theme)row.findings.push('theme_not_confirmed');
     if(metrics.scrollWidth>metrics.viewportWidth+2)row.findings.push('horizontal_overflow');
     if(metrics.clipped.length)row.findings.push('offscreen_controls');
     if(metrics.navOverlaps.length)row.findings.push('navigation_overlap');
     if(metrics.lowContrast.length)row.findings.push('potential_low_contrast');
     const key=route==='/'?'home':route.slice(1).replace(/[^a-zA-Z0-9_-]/g,'_');
     row.screenshot=key+'-'+cfg.width+'-'+cfg.theme+'.png';
     await p.screenshot({path:path.join(OUT,row.screenshot),animations:'disabled',timeout:15000});
    }catch(e){row.error=String(e);row.findings.push('inspection_failed');}
    results.push(row);
   }}finally{await p.close();}
  }));
  await context.close();
 }
}finally{await browser.close();}
const counts={};for(const row of results)for(const f of row.findings)counts[f]=(counts[f]||0)+1;
const report={schema:1,scope:'local build; requested interface preference; above-fold screenshots; automated contrast estimates for solid backgrounds only; fixed-language routes retain their own locale',locale,excluded,privateRoutesNotAuthenticated:['/admin/commercial','/admin/commercial/finance','/api/account/billing/sandbox/page'],routeCount:routes.size,expectedCases:routes.size*configs.length,completedCases:results.length,counts,results:results.sort((a,b)=>a.route.localeCompare(b.route)||a.width-b.width||a.theme.localeCompare(b.theme))};
fs.writeFileSync(path.join(OUT,'visual-audit.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({locale,routes:report.routeCount,cases:report.completedCases,counts},null,2));
// Emit compact, actionable diagnostics in CI as well as the full downloadable report.
const grouped=new Map();
for(const row of results){
 for(const item of row.lowContrast||[]){
  const key=row.theme+' | '+item.element+' | '+item.text;
  const old=grouped.get(key)||{theme:row.theme,element:item.element,text:item.text,minRatio:item.ratio,cases:0,routes:[]};
  old.cases++;old.minRatio=Math.min(old.minRatio,item.ratio);
  if(!old.routes.includes(row.route)&&old.routes.length<5)old.routes.push(row.route);
  grouped.set(key,old);
 }
}
console.log('VISUAL TOP CONTRAST '+JSON.stringify([...grouped.values()].sort((a,b)=>b.cases-a.cases||a.minRatio-b.minRatio).slice(0,25)));
console.log('VISUAL THEME ROUTES '+JSON.stringify([...new Set(results.filter(r=>r.findings.includes('theme_not_confirmed')).map(r=>r.route))].sort()));
console.log('VISUAL CLIPPED '+JSON.stringify(results.filter(r=>r.findings.includes('offscreen_controls')||r.findings.includes('horizontal_overflow')||r.findings.includes('navigation_overlap')).map(r=>({route:r.route,width:r.width,theme:r.theme,clipped:r.clipped,navOverlaps:r.navOverlaps,scrollWidth:r.scrollWidth})).slice(0,40)));
// Findings are report-only until triaged; inspection failures must not be hidden.
if(results.length!==report.expectedCases||counts.inspection_failed||counts.http_status)process.exitCode=1;
