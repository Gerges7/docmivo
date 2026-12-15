import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {homePhrases,legacyCards} from '../../assets/js/home-locales.mjs';
import {sharedPhrases} from '../../assets/js/site-locales.mjs';
import {guidePhrases} from '../../assets/js/guide-locales.mjs';
import {ocrGuidePhrases} from '../../assets/js/ocr-guide-locales.mjs';
import {sharedContentPhrases} from '../../assets/js/shared-content-locales.mjs';
import {pageSelectionPhrases} from '../../assets/js/page-selection-locales.mjs';
import {shortToolPhrases} from '../../assets/js/short-tool-locales.mjs';
import {imageStaticPhrases} from '../../assets/js/image-static-locales.mjs';
import {corePdfEditorialPhrases} from '../../assets/js/core-pdf-editorial-locales.mjs';
import {textOcrEditorialPhrases} from '../../assets/js/text-ocr-editorial-locales.mjs';
import {rotateImagesPhrases} from '../../assets/js/rotate-images-editorial-locales.mjs';
import {privacyMetadataPhrases} from '../../assets/js/pdf-privacy-metadata-locales.mjs';
import {pdfImageExportPhrases} from '../../assets/js/pdf-image-export-locales.mjs';
import {pageNumberingPhrases} from '../../assets/js/page-numbering-editorial-locales.mjs';
import {layoutFormComparisonPhrases} from '../../assets/js/layout-form-comparison-guide-locales.mjs';
import {searchableOcrGuidePhrases} from '../../assets/js/searchable-ocr-guide-locales.mjs';
import {activeToolPhrases} from '../../assets/js/active-tool-locales.mjs';
import {qualityPagePhrases} from '../../assets/js/quality-page-locales.mjs';
import {specificGuidePhrases} from '../../assets/js/specific-guide-locales.mjs';
import {pdfaGuidePhrases} from '../../assets/js/pdfa-guide-locales.mjs';
import {repairGuidePhrases} from '../../assets/js/repair-guide-locales.mjs';
import {pdfWorkflowsPhrases} from '../../assets/js/pdf-workflows-locales.mjs';
import {adminMonetizationPhrases} from '../../assets/js/admin-monetization-locales.mjs';
import {toolsDirectoryPhrases} from '../../assets/js/tools-directory-locales.mjs';
import {adsenseFaqPhrases} from '../../assets/js/adsense-faq-locales.mjs';
import {pdfSearchIntentPhrases} from '../../assets/js/pdf-search-intent-locales.mjs';
const sourceRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const arabic=/\p{Script=Arabic}/u;
export function makeDictionary(home){
 const dict=new Map([...homePhrases,...sharedPhrases,...guidePhrases,...ocrGuidePhrases,...sharedContentPhrases,...pageSelectionPhrases,...shortToolPhrases,...imageStaticPhrases,...corePdfEditorialPhrases,...textOcrEditorialPhrases,...rotateImagesPhrases,...privacyMetadataPhrases,...pdfImageExportPhrases,...pageNumberingPhrases,...layoutFormComparisonPhrases,...searchableOcrGuidePhrases,...activeToolPhrases,...qualityPagePhrases,...specificGuidePhrases,...pdfaGuidePhrases,...repairGuidePhrases,...pdfWorkflowsPhrases,...adminMonetizationPhrases,...toolsDirectoryPhrases,...adsenseFaqPhrases,...pdfSearchIntentPhrases]);
 for(const m of home.matchAll(/<a class="tool-card"[^>]*href="\/tools\/([^"]+)"[^>]*>[\s\S]*?<h3>(.*?)<\/h3><p>(.*?)<\/p>/g)){
  const values=legacyCards.get(m[1]);if(!values)continue;
  const names=[values[0],values[2],values[4]],descs=[values[1],values[3],values[5]];
  const title=m[2],description=m[3];dict.set(title,names);dict.set(description,descs);
  // Common generated headings are translated with the verified tool name.
  dict.set('← '+title,names.map(n=>'→ '+n));
  dict.set('كيفية استخدام أداة '+title,names.map((n,i)=>['How to use ','Comment utiliser ','Cómo usar '][i]+n));
  dict.set('متى تكون أداة '+title+' مفيدة؟',names.map((n,i)=>['When to use '+n+'?','Quand utiliser '+n+' ?','¿Cuándo usar '+n+'?'][i]));
  dict.set('هل أداة '+title+' مجانية؟',names.map((n,i)=>['Is '+n+' free?',''+n+' est-il gratuit ?','¿'+n+' es gratis?'][i]));
  dict.set('هل أستطيع استخدام '+title+' على الهاتف؟',names.map((n,i)=>['Can I use '+n+' on mobile?','Puis-je utiliser '+n+' sur mobile ?','¿Puedo usar '+n+' en el móvil?'][i]));
 }
 return dict;
}
export function inventory(html,dict){
 const body=(html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)||[])[1]||'';
 const plain=body.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|pre|code|textarea|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'<span></span>');
 const fragments=[...plain.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(s=>arabic.test(s));
 const missing=[...new Set(fragments.filter(s=>!dict.has(s)))];
 return {strings:fragments.length,missing};
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[])}
export function addLocaleBoot(html,supported){
 if(html.includes('/assets/js/locale-boot.js'))throw Error('Locale boot already installed');
 return html.replace(/<html\b/i,'<html data-locale-supported="'+supported+'"').replace(/<head>/i,'<head><link rel="stylesheet" href="/assets/css/locale-boot.css"><script src="/assets/js/locale-boot.js"></script>');
}
export function installSiteLocalization(dist,root=sourceRoot){
 const dict=makeDictionary(fs.readFileSync(path.join(root,'index.html'),'utf8'));
 const claims=new Map([
  ['مجاني • بدون تسجيل • بدون علامة مائية','أدوات مجانية • حساب اختياري'],
  ['مجاني • سريع • بدون تسجيل','أدوات مجانية • حساب اختياري'],
  ['⚡ مجاني • سريع • بدون تسجيل','⚡ أدوات مجانية • حساب اختياري'],
  ['✓ بدون تسجيل','✓ الأدوات الأساسية دون حساب']
 ]);
 for(const [before,after] of claims){if(dict.has(before))dict.set(after,dict.get(before));}
 const data='window.DOCMIVO_STATIC_LOCALES='+JSON.stringify(Object.fromEntries(dict)).replace(/</g,'\\u003c')+';\n';
 fs.writeFileSync(path.join(dist,'assets/js/site-static-locales.js'),data);
 const pages=[];
 for(const file of walk(dist)){
  const rel=path.relative(dist,file).replace(/\\/g,'/');
  let html=fs.readFileSync(file,'utf8');
  html=html.replace(/>([^<>]+)</g,(m,t)=>claims.has(t.trim())?'>'+t.replace(t.trim(),claims.get(t.trim()))+'<':m);
  fs.writeFileSync(file,html);
  if(rel.startsWith('v17-preview/'))continue;
  const isHome=rel==='index.html';
  const hasExperience=html.includes('/assets/js/experience.js');
  const isolated=rel.startsWith('isolated-tools/');
  const sourceArabic=/<html\b[^>]*\blang=["']ar["']/i.test(html);
  const scripts='<script defer src="/assets/js/site-static-locales.js"></script><script defer src="/assets/js/site-localization.js"></script>';
  const experienceScript='<script defer src="/assets/js/experience.js"></script>';
  if(isHome){
   // The homepage has a dedicated catalog dictionary and language runtime.
   const out=hasExperience?html:html.replace('</body>',experienceScript+'</body>');
   if(!hasExperience&&out===html)throw Error('Homepage experience insertion failed');
   fs.writeFileSync(file,addLocaleBoot(out,'ar,en,fr,es'));
   continue;
  }
  if(isolated){
   let localized=html;
   if(!localized.includes('/assets/js/isolated-runtime-locales.js'))localized=localized.replace('</head>','<script src="/assets/js/isolated-runtime-locales.js"></script></head>');
   const summary=inventory(html,dict);
   pages.push({page:rel,strings:summary.strings,missing:summary.missing.length,untranslated:summary.missing,runtime:'isolated'});
   const scripts='<script defer src="/assets/js/site-static-locales.js"></script><script defer src="/assets/js/site-localization.js"></script>';
   const out=localized.replace('</body>',scripts+'</body>');
   if(out===localized)throw Error('Isolated localization script insertion failed: '+rel);
   fs.writeFileSync(file,addLocaleBoot(out,'ar,en,fr,es'));
   continue;
  }
  if(!sourceArabic){
   if(html.includes('/assets/js/writing-preferences.mjs')&&html.includes('id="writing-language"'))fs.writeFileSync(file,addLocaleBoot(html,'en,ar,fr,es'));
   continue;
  }
  const summary=inventory(html,dict);
  pages.push({page:rel,strings:summary.strings,missing:summary.missing.length,untranslated:summary.missing});
  const out=hasExperience
   ?html.replace(/<script defer src="\/assets\/js\/experience\.js"><\/script>/,scripts+'$&')
   :html.replace('</body>',scripts+experienceScript+'</body>');
  if(out===html)throw Error('Localization script insertion failed: '+rel);
  const runtimeScripts=(isolated||hasExperience?'<script src="/assets/js/isolated-runtime-locales.js"></script>':'')+((html.includes('/assets/js/v17-qr.js')||html.includes('/assets/js/v17-image.js'))?'<script src="/assets/js/image-qr-runtime-locales.js"></script>':'');
  const localized=runtimeScripts?out.replace('</head>',runtimeScripts+'</head>'):out;
  fs.writeFileSync(file,addLocaleBoot(localized,'ar,en,fr,es'));
 }
 fs.writeFileSync(path.join(path.dirname(dist),'localization-coverage.json'),JSON.stringify({schema:1,pages},null,2)+'\n');
 const gaps=pages.filter(p=>p.missing>0).map(p=>({page:p.page,strings:p.strings,missing:p.missing,untranslated:p.untranslated.slice(0,12),additional:p.untranslated.length>12?p.untranslated.length-12:0}));
 if(gaps.length)console.log('STATIC LOCALE GAPS: '+JSON.stringify(gaps));
 console.log('Static locale coverage: '+pages.length+' Arabic-source routes inventoried; '+pages.filter(p=>p.missing===0).length+' with all inventoried fragments mapped. Remaining text requires translation/review.');
 return pages;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))installSiteLocalization(path.resolve('dist'));
