import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkCrawling} from './seo-readiness.mjs';
import {guides} from './english-guides.mjs';
import {makeDictionary} from './site-localization.mjs';

const ORIGIN='https://getdocmivo.com';
const SOURCE_ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const TOOL_ROUTES=Object.freeze([
 {slug:'extract-text',title:'Extract Text from PDF to TXT Online Free | DocMivo',description:'Extract selectable Arabic or English text from PDF files to a TXT download. Files stay in your browser; scanned pages need OCR.'},
 {slug:'remove-metadata',title:'Remove PDF Metadata Online Free | DocMivo',description:'Clear selected PDF properties: Title, Author, Subject, Keywords, Creator and Producer. Processing stays in your browser; this is not full redaction.'},
 {slug:'reorder-pages',title:'Reorder PDF Pages Online Free | DocMivo',description:'Change PDF page order by entering a page sequence, then download a new PDF. Processing stays in your browser; review the result before sharing.'},
 {slug:'extract-pages',title:'Extract Pages from PDF Online Free | DocMivo',description:'Select PDF page numbers or ranges and save them as a separate file. Processing stays in your browser; review the result before sharing.'},
 {slug:'merge-pdf',title:'Merge PDF Files Online Free | DocMivo',description:'Combine multiple PDFs in your chosen order, with page selection, rotation and selected metadata cleanup in one browser workflow.'},
 {slug:'compress-pdf',title:'Compress PDF Online Free | DocMivo',description:'Reduce PDF size with text-preserving or image-based compression. Set a KB target and preview the result; image mode can remove searchable text.'},
 {slug:'ocr-pdf',title:'OCR PDF Online: Extract Text from Scanned PDFs | DocMivo',description:'Recognize text in scanned PDF pages using OCR in your browser. Review names, numbers and Arabic text before relying on the result.'},
]);
const toolSlugs=new Set(TOOL_ROUTES.map(x=>x.slug));
const guideSlugs=new Set(guides.map(x=>x.slug));
const LASTMOD='2026-12-14';

function escapeAttr(value){return String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function setTitle(html,title){
 const tag='<title>'+escapeAttr(title)+'</title>';
 return /<title\b[^>]*>[\s\S]*?<\/title>/i.test(html)?html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i,tag):html.replace('</head>',tag+'</head>');
}
function setMeta(html,attribute,key,value){
 let found=false;
 const pattern=new RegExp("\\b"+attribute+"\\s*=\\s*[\"']"+key+"[\"']","i");
 html=html.replace(/<meta\b[^>]*>/gi,tag=>{
  if(!pattern.test(tag))return tag;
  found=true;
  return '<meta '+attribute+'="'+escapeAttr(key)+'" content="'+escapeAttr(value)+'">';
 });
 if(!found)html=html.replace('</head>','<meta '+attribute+'="'+escapeAttr(key)+'" content="'+escapeAttr(value)+'"></head>');
 return html;
}
function setCanonical(html,url){
 const tag='<link rel="canonical" href="'+ORIGIN+url+'">';
 const re=/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i;
 return re.test(html)?html.replace(re,tag):html.replace('</head>',tag+'</head>');
}
function addAlternates(html,arabicUrl,englishUrl){
 const tags='<link rel="alternate" hreflang="ar" href="'+ORIGIN+arabicUrl+'"><link rel="alternate" hreflang="en" href="'+ORIGIN+englishUrl+'"><link rel="alternate" hreflang="x-default" href="'+ORIGIN+arabicUrl+'">';
 html=html.replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=["'])[^>]*>\s*/gi,'');
 return html.replace('</head>',tags+'</head>');
}
function absoluteAssets(html){
 return String(html)
  .replace(/((?:href|src)=["'])(?:\.\.\/)+assets\//gi,'$1/assets/')
  .replace(/((?:href|src)=["'])assets\//gi,'$1/assets/')
  .replace(/((?:href|src)=["'])(?:\.\.\/)+favicon\.svg/gi,'$1/favicon.svg')
  .replace(/((?:href|src)=["'])favicon\.svg/gi,'$1/favicon.svg')
  .replace(/((?:href|src)=["'])(?:\.\.\/)+manifest\.webmanifest/gi,'$1/manifest.webmanifest')
  .replace(/((?:href|src)=["'])manifest\.webmanifest/gi,'$1/manifest.webmanifest');
}
function rewriteInternalUrl(value){
 let url;
 try{url=new URL(value,ORIGIN);}catch{return value;}
 if(url.origin!==ORIGIN)return value;
 const p=url.pathname;
 if(p==='/'){if(url.hash==='#tools'){url.pathname='/en/tools';url.hash='';}else{url.pathname='/en';url.search='';}}
 else if(p==='/guides'){url.pathname='/en/guides';}
 else if(p.startsWith('/tools/')){
  const slug=p.split('/')[2]||'';
  if(toolSlugs.has(slug)){url.pathname='/en'+p;url.searchParams.delete('lang');}
  else url.searchParams.set('lang','en');
 }
 else if(p.startsWith('/guides/')){
  const slug=p.split('/')[2]||'';
  if(!guideSlugs.has(slug))url.searchParams.set('lang','en');
 }
 else if(['/about','/privacy','/terms','/cookies','/contact','/quality','/account','/pricing'].includes(p)){
  url.searchParams.set('lang','en');
 }else return value;
 return url.pathname+url.search+url.hash;
}
function rewriteInternalLinks(html){
 return String(html).replace(/\bhref=(["'])(\/[^"']*)\1/gi,(match,q,value)=>{
  return 'href='+q+rewriteInternalUrl(value)+q;
 });
}
function setEnglishHtmlLanguage(html){
 return html.replace(/<html\b([^>]*)>/i,(match,attrs)=>{
  const cleaned=attrs.replace(/\s+lang=[\"'][^\"']*[\"']/i,'').replace(/\s+dir=[\"'][^\"']*[\"']/i,'').replace(/\s+data-locale-source=[\"'][^\"']*[\"']/i,'');
  return '<html'+cleaned+' lang="en" dir="ltr" data-locale-source="en">';
 });
}
function translateEnglishTextNodes(html,dict){
 const protectedBlocks=[];
 html=html.replace(/<(script|style|pre|code|textarea|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,block=>{
  const token='DOCMIVO_PROTECTED_'+protectedBlocks.length+'_END';
  protectedBlocks.push(block);return token;
 });
 html=html.replace(/>([^<>]+)</g,(match,text)=>{
  const key=text.trim();if(!key||!dict.has(key))return match;
  const values=dict.get(key),english=Array.isArray(values)?values[0]:values;
  if(typeof english!=='string'||!english)return match;
  return '>'+text.replace(key,english)+'<';
 });
 html=html.replace(/\b(aria-label|title|placeholder|alt)=(["'])(.*?)\2/gi,(match,name,quote,value)=>{
  const key=value.trim();if(!key||!dict.has(key))return match;
  const values=dict.get(key),english=Array.isArray(values)?values[0]:values;
  if(typeof english!=='string'||!english)return match;
  return name+'='+quote+escapeAttr(value.replace(key,english)).replace(/'/g,'&#39;')+quote;
 });
 return html.replace(/DOCMIVO_PROTECTED_(\d+)_END/g,(_,index)=>protectedBlocks[Number(index)]);
}
function setEnglishMainLanguage(html){
 return html.replace(/<main\b([^>]*)>/i,(match,attrs)=>{
  const cleaned=attrs.replace(/\s+lang=["'][^"']*["']/i,'').replace(/\s+dir=["'][^"']*["']/i,'');
  return '<main'+cleaned+' lang="en" dir="ltr">';
 });
}
function ensureLocaleRuntime(html){
 if(!html.includes('/assets/js/locale-boot.js'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/locale-boot.css"><script src="/assets/js/locale-boot.js"></script></head>');
 if(!html.includes('/assets/js/site-localization.js')){
  const scripts='<script defer src="/assets/js/site-static-locales.js"></script><script defer src="/assets/js/site-localization.js"></script>';
  const experience='<script defer src="/assets/js/experience.js"></script>';
  if(html.includes(experience))html=html.replace(experience,scripts+experience);
  else html=html.replace('</body>',scripts+experience+'</body>');
 }else if(!html.includes('/assets/js/experience.js'))html=html.replace('</body>','<script defer src="/assets/js/experience.js"></script></body>');
 return html;
}
function setEnglishStructuredData(html,route,englishUrl){
 const name=route.title.replace(' | DocMivo','');
 const app={"@context":"https://schema.org","@type":"WebApplication",name:name+' | DocMivo',url:ORIGIN+englishUrl,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript and a modern browser',offers:{"@type":"Offer",price:'0',priceCurrency:'USD'},description:route.description,inLanguage:'en'};
 const crumbs={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:'Home',item:ORIGIN+'/en'},{"@type":"ListItem",position:2,name:'Tools',item:ORIGIN+'/en/tools'},{"@type":"ListItem",position:3,name:name,item:ORIGIN+englishUrl}]};
 html=html.replace(/<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>\s*/gi,'');
 const scripts='<script type="application/ld+json">'+JSON.stringify(app)+'</script><script type="application/ld+json">'+JSON.stringify(crumbs)+'</script>';
 return html.replace('</head>',scripts+'</head>');
}
function addConsentAnalytics(html,sample,{english=true}={}){
 const analytics=(sample.match(/<script>window\.docmivoAnalyticsId=[\s\S]*?<\/script>/i)||[])[0];
 const consent=(sample.match(/<script defer src=["']\/assets\/js\/consent-manager\.js(?:\?[^"']*)?["']><\/script>/i)||[])[0];
 if(!analytics||!consent)throw new Error('Consent-gated GA4 bootstrap is missing from the production homepage.');
 if(!html.includes('window.docmivoAnalyticsId'))html=html.replace('</head>',analytics+'</head>');
 if(!html.includes('theme-bootstrap.js'))html=html.replace('</head>','<script src="/assets/js/theme-bootstrap.js"></script></head>');
 if(!html.includes('/assets/css/experience.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/experience.css"></head>');
 const contrast='<style>body.dm-english-recovery .eyebrow,body.dm-english-recovery .muted,body.dm-english-recovery .section-head p{color:#4b5563!important}html[data-theme=dark] body.dm-english-recovery .eyebrow,html[data-theme=dark] body.dm-english-recovery .muted,html[data-theme=dark] body.dm-english-recovery .section-head p{color:#cbd5e1!important}</style>';
 if(english&&!html.includes('class="dm-english-recovery"'))html=html.replace('<body>','<body class="dm-english-recovery">');
 if(english&&!html.includes('dm-english-recovery .eyebrow'))html=html.replace('</head>',contrast+'</head>');
 if(!html.includes('consent-manager.js'))html=html.replace('</body>',consent+'</body>');
 if(!html.includes('/assets/js/experience.js'))html=html.replace('</body>','<script defer src="/assets/js/experience.js"></script></body>');
 if(!html.includes('id="privacy-settings-link"'))html=html.replace('</div></footer>','<a id="privacy-settings-link" href="#privacy-settings">Privacy settings</a></div></footer>');
 return html;
}
function addArabicRouteLink(html,arabicUrl){
 if(html.includes('dm-language-route'))return html;
 const link='<a class="dm-language-route btn btn-ghost" href="'+arabicUrl+'" hreflang="ar">Arabic</a>';
 const re=/(<div class="nav-actions(?: [^"]*)?">)/;
 if(re.test(html))return html.replace(re,'$1'+link);
 return html.replace('</body>','<p class="container"><a class="dm-language-route btn btn-ghost" href="'+arabicUrl+'" hreflang="ar">Arabic</a></p></body>');
}
function addSitemapUrl(xml,url){
 const loc='<loc>'+ORIGIN+url+'</loc>';
 if(xml.includes(loc))return xml;
 return xml.replace('</urlset>','  <url>'+loc+'<lastmod>'+LASTMOD+'</lastmod></url>\n</urlset>');
}
function landingPage(){
 const featured=new Set(['extract-text','remove-metadata','reorder-pages']);
 const cards=TOOL_ROUTES.filter(t=>featured.has(t.slug)).map(t=>'<a class="tool-card" data-tool="'+t.slug+'" href="/en/tools/'+t.slug+'"><h3>'+t.title.replace(' | DocMivo','')+'</h3><p>'+t.description+'</p><span class="tool-meta">Free · Browser processing</span></a>').join('');
 return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Free PDF Tools for Everyday Documents | DocMivo</title><meta name="description" content="Merge, compress, reorder and inspect PDF files or extract text with free browser-based tools. Core tools process files locally; no account is required."><link rel="canonical" href="'+ORIGIN+'/en"><link rel="alternate" hreflang="ar" href="'+ORIGIN+'/"><link rel="alternate" hreflang="en" href="'+ORIGIN+'/en"><link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/global-shell.css"><link rel="icon" href="/favicon.svg"><meta property="og:title" content="Free PDF Tools for Everyday Documents | DocMivo"><meta property="og:description" content="Merge, compress, reorder and inspect PDF files or extract text with free browser-based tools."><meta property="og:url" content="'+ORIGIN+'/en"></head><body><header class="dm-global-header"><div class="dm-global-inner"><a class="dm-global-brand" href="/en"><span class="dm-global-mark" aria-hidden="true">D</span>DocMivo</a><nav class="dm-global-links" aria-label="DocMivo"><a href="/en/tools">Tools</a><a href="/en/guides">Guides</a><a href="/privacy?lang=en">Privacy</a></nav><div class="dm-global-actions"></div></div></header><main lang="en" dir="ltr"><section class="hero"><div class="container"><p class="eyebrow">Free browser-based document tools</p><h1>Free PDF tools that keep your work simple</h1><p class="lead">Merge files, reorder pages, extract selectable text, inspect document properties and reduce PDF size. The core tools below process files in your browser, so your documents are not sent to a conversion server.</p><div class="hero-actions"><a class="btn btn-primary" href="#tools">Browse popular tools</a><a class="btn btn-ghost" href="/en/guides">Read practical guides</a></div><p class="muted">No account is required to use these core tools. Always review important documents before sharing or submitting them.</p></div></section><section class="section" id="tools"><div class="container"><div class="section-head"><h2>PDF tools</h2><p>Choose a task to open its tool. Each page explains the supported operation and its limitations.</p></div><div class="tools-grid">'+cards+'</div><p><a href="/en/tools">Browse all PDF tools →</a></p></div></section><section class="section"><div class="container content-block"><h2>Privacy and processing</h2><p>These core PDF tools run in your browser. Your device performs the selected operation; the site does not need to upload the PDF to a conversion server for these workflows. Very large files may still be limited by available device memory and browser capabilities.</p><h2>Check the result before relying on it</h2><p>After processing, open the downloaded file and verify page order, text, page count, dimensions and signatures where relevant. Image-based PDF compression can rasterize pages and remove selectable text. Removing standard metadata fields is not the same as redacting visible or hidden content.</p><h2>Practical PDF guides</h2><p>Use the <a href="/en/guides">DocMivo guides</a> for step-by-step checks on text extraction, metadata, file size and document submission.</p></div></section></main><footer class="dm-global-footer"><div class="container"><a href="/en">DocMivo</a> · <a href="/en/guides">Guides</a> · <a href="/contact?lang=en">Contact</a> · <a href="/privacy?lang=en">Privacy</a> · <a href="/">Arabic</a></div></footer></body></html>';
}
function toolsHubPage(){
 const pdfInfoCard='<a class="tool-card" href="/tools/pdf-info?lang=en"><h3>Inspect PDF information</h3><p>Check page count, file size, dimensions, rotation and standard document properties.</p><span class="tool-meta">Free · Browser processing</span></a>';
 const cards=TOOL_ROUTES.map(t=>'<a class="tool-card" href="/en/tools/'+t.slug+'"><h3>'+t.title.replace(' | DocMivo','')+'</h3><p>'+t.description+'</p><span class="tool-meta">Free · Browser processing</span></a>').join('')+pdfInfoCard;
 const schema={"@context":"https://schema.org","@type":"CollectionPage",name:"Free PDF Tools | DocMivo",url:ORIGIN+"/en/tools",inLanguage:"en",mainEntity:{"@type":"ItemList",itemListElement:TOOL_ROUTES.map((t,i)=>({"@type":"ListItem",position:i+1,name:t.title.replace(" | DocMivo",""),item:ORIGIN+"/en/tools/"+t.slug}))}};
 return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Free PDF Tools | DocMivo</title><meta name="description" content="Browse DocMivo PDF tools for text extraction, OCR, metadata, page selection, reordering, merging, compression and document inspection."><link rel="canonical" href="'+ORIGIN+'/en/tools"><link rel="alternate" hreflang="ar" href="'+ORIGIN+'/tools"><link rel="alternate" hreflang="en" href="'+ORIGIN+'/en/tools"><link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/tools"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/global-shell.css"><link rel="icon" href="/favicon.svg"><script type="application/ld+json">'+JSON.stringify(schema)+'</script></head><body><header class="dm-global-header"><div class="dm-global-inner"><a class="dm-global-brand" href="/en"><span class="dm-global-mark" aria-hidden="true">D</span>DocMivo</a><nav class="dm-global-links" aria-label="DocMivo"><a href="/en/tools">Tools</a><a href="/en/guides">Guides</a><a href="/privacy?lang=en">Privacy</a></nav><div class="dm-global-actions"></div></div></header><main class="page" lang="en" dir="ltr"><div class="container"><div class="section-head"><h1>Free PDF tools</h1><p>Choose a focused task. Each tool explains its supported operation, privacy model and limitations before you process a document.</p></div><div class="section-head"><h2>Choose a PDF tool</h2></div><div class="tools-grid">'+cards+'</div></div></main><footer class="dm-global-footer"><div class="container"><a href="/en">DocMivo</a> · <a href="/en/guides">Guides</a> · <a href="/contact?lang=en">Contact</a> · <a href="/privacy?lang=en">Privacy</a> · <a href="/tools">Arabic tools</a></div></footer></body></html>';
}
function guidesHubPage(){
 const items=guides.map(g=>'<li><a href="/guides/'+g.slug+'">'+g.title+'</a><p>'+g.desc+'</p></li>').join('');
 return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Practical PDF Guides and Checklists | DocMivo</title><meta name="description" content="Step-by-step PDF guides for text extraction, metadata, compression, merging and document submission, with practical checks and clear limitations."><link rel="canonical" href="'+ORIGIN+'/en/guides"><link rel="alternate" hreflang="ar" href="'+ORIGIN+'/guides"><link rel="alternate" hreflang="en" href="'+ORIGIN+'/en/guides"><link rel="alternate" hreflang="x-default" href="'+ORIGIN+'/guides"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/global-shell.css"><link rel="icon" href="/favicon.svg"></head><body><header class="dm-global-header"><div class="dm-global-inner"><a class="dm-global-brand" href="/en"><span class="dm-global-mark" aria-hidden="true">D</span>DocMivo</a><nav class="dm-global-links" aria-label="DocMivo"><a href="/en/tools">Tools</a><a href="/en/guides">Guides</a><a href="/privacy?lang=en">Privacy</a></nav><div class="dm-global-actions"></div></div></header><main class="page" lang="en" dir="ltr"><div class="container"><article class="prose"><h1>Practical PDF guides and checklists</h1><p class="lead">Task-specific guidance for common document problems. Each guide explains what the tool does, what it does not do, and how to verify the result.</p><ul>'+items+'</ul><h2>Open a PDF tool</h2><p><a href="/en/tools/extract-text">Extract text</a> · <a href="/en/tools/remove-metadata">Remove selected metadata</a> · <a href="/en/tools/reorder-pages">Reorder pages</a> · <a href="/en/tools/merge-pdf">Merge PDFs</a> · <a href="/en/tools/compress-pdf">Compress PDF</a></p></article></div></main><footer class="dm-global-footer"><div class="container"><a href="/en">DocMivo</a> · <a href="/en/tools">Tools</a> · <a href="/contact?lang=en">Contact</a> · <a href="/privacy?lang=en">Privacy</a> · <a href="/guides">Arabic</a></div></footer></body></html>';
}
export function installInternationalToolPages(dist,root=SOURCE_ROOT){
 if(!fs.existsSync(path.join(dist,'assets','js','site-static-locales.js')))throw new Error('Static locale dictionary must be built before English SEO routes.');
 let sitemap=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
 const dictionary=makeDictionary(fs.readFileSync(path.join(root,'index.html'),'utf8'));
 const rootPage=path.join(dist,'index.html');
 const guideHub=path.join(dist,'guides','index.html');
 const arabicToolsHub=path.join(dist,'tools','index.html');
 if(!fs.existsSync(rootPage)||!fs.existsSync(guideHub)||!fs.existsSync(arabicToolsHub))throw new Error('Missing Arabic homepage, tools hub or guides hub for international SEO routes.');
 for(const route of TOOL_ROUTES){
  const arabicUrl='/tools/'+route.slug;
  const englishUrl='/en/tools/'+route.slug;
  const originalFile=path.join(dist,'tools',route.slug,'index.html');
  if(!fs.existsSync(originalFile))throw new Error('Missing built tool page '+route.slug);
  let original=fs.readFileSync(originalFile,'utf8');
  original=addAlternates(original,arabicUrl,englishUrl);
  fs.writeFileSync(originalFile,original);
  let html=fs.readFileSync(originalFile,'utf8');
  html=absoluteAssets(html);
  html=setEnglishHtmlLanguage(html);
  html=ensureLocaleRuntime(html);
  html=rewriteInternalLinks(html);
  html=translateEnglishTextNodes(html,dictionary);
  html=setEnglishMainLanguage(html);
  html=setTitle(html,route.title);
  html=setMeta(html,'name','description',route.description);
  html=setMeta(html,'property','og:title',route.title);
  html=setMeta(html,'property','og:description',route.description);
  html=setMeta(html,'property','og:url',ORIGIN+englishUrl);
  html=setMeta(html,'name','twitter:title',route.title);
  html=setMeta(html,'name','twitter:description',route.description);
  html=setCanonical(html,englishUrl);
  html=setEnglishStructuredData(html,route,englishUrl);
  html=addAlternates(html,arabicUrl,englishUrl);
  const target=path.join(dist,'en','tools',route.slug,'index.html');
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,html);
  sitemap=addSitemapUrl(sitemap,englishUrl);
 }
 let arHome=fs.readFileSync(rootPage,'utf8');
 arHome=addAlternates(arHome,'/','/en');
 fs.writeFileSync(rootPage,arHome);
 let arGuides=fs.readFileSync(guideHub,'utf8');
 arGuides=addAlternates(arGuides,'/guides','/en/guides');
 fs.writeFileSync(guideHub,arGuides);
 fs.mkdirSync(path.join(dist,'en','guides'),{recursive:true});
 const analyticsSample=fs.readFileSync(rootPage,'utf8');
 let arTools=fs.readFileSync(arabicToolsHub,'utf8');
 arTools=addAlternates(arTools,'/tools','/en/tools');
 arTools=addConsentAnalytics(arTools,analyticsSample,{english:false});
 fs.writeFileSync(arabicToolsHub,arTools);
 fs.writeFileSync(path.join(dist,'en','index.html'),addConsentAnalytics(landingPage(),analyticsSample));
 fs.mkdirSync(path.join(dist,'en','tools'),{recursive:true});
 fs.writeFileSync(path.join(dist,'en','tools','index.html'),addConsentAnalytics(toolsHubPage(),analyticsSample));
 fs.writeFileSync(path.join(dist,'en','guides','index.html'),addConsentAnalytics(guidesHubPage(),analyticsSample));
 sitemap=addSitemapUrl(sitemap,'/tools');
 sitemap=addSitemapUrl(sitemap,'/en');
 sitemap=addSitemapUrl(sitemap,'/en/tools');
 sitemap=addSitemapUrl(sitemap,'/en/guides');
 fs.writeFileSync(path.join(dist,'sitemap.xml'),sitemap);
 const checked=checkCrawling(dist);
 console.log('International SEO routes: '+TOOL_ROUTES.length+' English tool pages, Arabic/English tools hubs and English home/guide hubs; sitemap '+checked.sitemapUrls+' valid URLs.');
 return {toolPages:TOOL_ROUTES.length,sitemapUrls:checked.sitemapUrls};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))installInternationalToolPages(path.resolve('dist'));
