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
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[])}
export function installGlobalShell(dist){
 let count=0;
 for(const file of walk(dist)){
  const rel=path.relative(dist,file).split(path.sep).join('/');
  if(/^(isolated-tools|v17-preview|assets)\//.test(rel))continue;
  const before=fs.readFileSync(file,'utf8'),after=normalizePublicShell(before);
  if(after!==before){fs.writeFileSync(file,after);count++;}
 }
 console.log('Global public header normalized: '+count+' pages');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))installGlobalShell(path.resolve('dist'));
