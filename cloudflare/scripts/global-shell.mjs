import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
// Preserve legacy menu handlers and tool IDs; normalize only the site chrome.
export function normalizePublicShell(html){
 if(!html.includes('/assets/js/experience.js')||!/<nav class="nav">/.test(html))return html;
 const links='<a href="/#tools">الأدوات</a><a href="/guides">الأدلة</a><a href="/account">الحساب</a><a href="/pricing">الأسعار</a><a href="/about">عن الموقع</a><a href="/privacy">الخصوصية</a>';
 let out=html.replace('<nav class="nav">','<nav class="nav dm-global-header">')
  .replace('class="container nav-inner"','class="container nav-inner dm-global-inner"')
  .replace('class="brand"','class="brand dm-global-brand"')
  .replace('class="brand-mark"','class="brand-mark dm-global-mark"')
  .replace(/<div class="nav-links">[\s\S]*?<\/div>/,'<div class="nav-links dm-global-links">'+links+'</div>')
  .replace(/<div class="mobile-nav">[\s\S]*?<\/div>/,'<div class="mobile-nav">'+links+'</div>')
  .replace('class="nav-actions"','class="nav-actions dm-global-actions"')
  .replace(/(<div class="nav-actions dm-global-actions">)<a class="btn btn-ghost" href="\/#tools">[^<]*<\/a>/,'$1');
 // Standalone/paused pages without actions get a preference slot.
 if(!out.includes('dm-global-actions'))out=out.replace(/(<div class="nav-links dm-global-links">[\s\S]*?<\/div>)/,'$1<div class="nav-actions dm-global-actions"></div>');
 out=out.replace(/<div class="topbar">[\s\S]*?<\/div><\/div>/,'');
 return out.replace('</head>','<link rel="stylesheet" href="/assets/css/global-shell.css"></head>');
}
// Fixed-language guides keep crawlable alternate links and never auto-translate article text.
const guideLabels={en:['Tools','Guides','Account','Pricing','About','Privacy','Language','Theme'],ar:['الأدوات','الأدلة','الحساب','الأسعار','عن الموقع','الخصوصية','اللغة','المظهر'],fr:['Outils','Guides','Compte','Tarifs','À propos','Confidentialité','Langue','Thème'],es:['Herramientas','Guías','Cuenta','Tarifas','Acerca de','Privacidad','Idioma','Tema']};
export function normalizeGuideShell(html){
 if(!/<header class="container (?:english-nav|intl-nav)">/.test(html))return html;
 const lang=html.match(/<html\b[^>]*\blang="(ar|en|fr|es)"/)?.[1]||'en',t=guideLabels[lang];
 const home=lang==='en'?'/en':lang==='ar'?'/':'/?lang='+lang;
 const tools=lang==='en'?'/en/tools':home+'#tools';
 const guides=lang==='en'?'/en/guides':lang==='ar'?'/guides':'/guides?lang='+lang;
 const localized=href=>lang==='ar'?href:href+'?lang='+lang;
 const links=[tools,guides,localized('/account'),localized('/pricing'),localized('/about'),localized('/privacy')].map((href,i)=>'<a href="'+href+'">'+t[i]+'</a>').join('');
 const alternatives=[...html.matchAll(/<link rel="alternate" hreflang="(ar|en|fr|es)" href="https:\/\/getdocmivo\.com(\/[^"]+)">/g)];
 const names={ar:'العربية',en:'English',fr:'Français',es:'Español'};
 const language=alternatives.length===4?'<select id="dm-guide-language" aria-label="'+t[6]+'">'+alternatives.map(([,code,href])=>'<option value="'+code+'" data-route="'+href+'"'+(code===lang?' selected':'')+'>'+names[code]+'</option>').join('')+'</select>':'';
 const header='<header class="dm-global-header"><div class="dm-global-inner"><a class="dm-global-brand" href="'+home+'"><span class="dm-global-mark" aria-hidden="true">D</span>DocMivo</a><nav class="dm-global-links" aria-label="DocMivo">'+links+'</nav><div class="dm-global-actions">'+language+'<button type="button" id="dm-guide-theme" class="dm-global-theme" aria-label="'+t[7]+'" disabled>◐</button></div></div></header>';
 let out=html.replace(/<header class="container (?:english-nav|intl-nav)">[\s\S]*?<\/header>/,header);
 if(!out.includes('/assets/js/theme-bootstrap.js'))out=out.replace('</head>','<script src="/assets/js/theme-bootstrap.js"></script></head>');
 return out.replace('</head>','<link rel="stylesheet" href="/assets/css/global-shell.css"></head>');
}
// Retain every existing footer resource, legal link and consent setting control.
export function normalizeFooter(html){
 if(!html.includes('dm-global-header')||html.includes('dm-global-footer'))return html;
 return html.replace(/<footer\b([^>]*)>([\s\S]*?)<\/footer>/i,(all,attrs,body)=>{
  const cls=/\bclass="([^"]*)"/.test(attrs)?attrs.replace(/\bclass="([^"]*)"/,'class="$1 dm-global-footer dm-global-footer-legacy"'):attrs+' class="dm-global-footer dm-global-footer-legacy"';
  return '<footer'+cls+'><div class="dm-global-footer-content">'+body+'</div></footer>';
 });
}
// The two original image/QR articles use an old headerless v17 template.
export function normalizeLegacyGuide(html,rel){
 if(!['guides/image-optimization-guide.html','guides/qr-code-guide.html'].includes(rel)||html.includes('dm-global-header'))return html;
 const main=/<main\b(?=[^>]*\bclass="[^"]*\bv17-wrap\b[^"]*")[^>]*>/i;
 if(!main.test(html)||!html.includes('/assets/js/experience.js'))throw Error('Unexpected legacy guide template: '+rel+' (main='+main.test(html)+', experience='+html.includes('/assets/js/experience.js')+')');
 const header='<nav class="nav"><div class="container nav-inner"><a class="brand" href="/"><span class="brand-mark" aria-hidden="true">D</span><span>DocMivo</span></a><div class="nav-links"><a href="/guides">الأدلة</a></div><div class="nav-actions"></div></div></nav>';
 const footer='<footer class="footer"><div class="container"><a href="/">DocMivo</a> · <a href="/guides">الأدلة</a> · <a href="/privacy">الخصوصية</a> · <a href="/contact">تواصل معنا</a> · <a href="/cookies">ملفات الارتباط</a></div></footer>';
 let out=html.replace(main,tag=>header+tag);
 if(!/<footer\b/.test(out))out=out.replace('</main>','</main>'+footer);
 return normalizeFooter(normalizePublicShell(out));
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[])}
export function installGlobalShell(dist){
 let count=0;
 const coverage=[];
 for(const file of walk(dist)){
  const rel=path.relative(dist,file).split(path.sep).join('/');
  if(/^(isolated-tools|v17-preview|assets)\//.test(rel)){coverage.push({page:rel,scope:rel.startsWith('isolated-tools/')?'isolated-workspace':'excluded-preview-or-asset'});continue;}
  const before=fs.readFileSync(file,'utf8'),after=normalizeFooter(normalizeGuideShell(normalizePublicShell(normalizeLegacyGuide(before,rel))));
  if(after!==before){fs.writeFileSync(file,after);count++;}
  coverage.push({page:rel,scope:'top-level',header:/class="[^"]*\bdm-global-header\b/.test(after),footer:/class="[^"]*\bdm-global-footer\b/.test(after),stylesheet:after.includes('/assets/css/global-shell.css')});
 }
 const top=coverage.filter(p=>p.scope==='top-level'),missing=top.filter(p=>!p.header||!p.footer||!p.stylesheet);
 fs.writeFileSync(path.join(path.dirname(dist),'shell-coverage.json'),JSON.stringify({schema:1,topLevel:top.length,missing,coverage},null,2)+'\n');
 console.log('Global public header normalized: '+count+' pages');
 console.log('GLOBAL SHELL COVERAGE '+JSON.stringify({topLevel:top.length,complete:top.length-missing.length,missing}));
 if(missing.length)throw Error('Global shell coverage incomplete: '+missing.map(p=>p.page).join(', '));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))installGlobalShell(path.resolve('dist'));
