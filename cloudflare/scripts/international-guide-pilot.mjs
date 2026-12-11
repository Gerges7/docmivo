import {submissionTranslations} from './international-submission-guide.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {uploadTranslations} from './international-upload-guide.mjs';
import {checkCrawling} from './seo-readiness.mjs';
const origin='https://getdocmivo.com',slug='pdf-upload-size-limit',submissionSlug='pdf-submission-checklist';
const urlsFor=slug=>({en:'/guides/'+slug,ar:'/ar/guides/'+slug,fr:'/fr/guides/'+slug,es:'/es/guides/'+slug});
export const guideUrls=urlsFor(slug);
export const submissionUrls=urlsFor(submissionSlug);
const labels={en:'English',ar:'العربية',fr:'Français',es:'Español'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function alternateLinks(urls=guideUrls){
 return Object.entries({...urls,'x-default':urls.en}).map(([lang,url])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+url+'">').join('');
}
function switcher(lang,label,urls=guideUrls){
 return '<nav class="guide-language-links" aria-label="'+esc(label)+'">'+Object.entries(urls).map(([code,url])=>'<a href="'+url+'" lang="'+code+'" hreflang="'+code+'"'+(code===lang?' aria-current="page"':'')+'>'+labels[code]+'</a>').join(' · ')+'</nav>';
}
export function localizedGuide(lang,translations=uploadTranslations,urls=guideUrls){
 const g=translations[lang];if(!g)throw Error('Unsupported guide language');
 return '<!doctype html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(g.title)+' | DocMivo</title><meta name="description" content="'+esc(g.desc)+'"><link rel="canonical" href="'+origin+urls[lang]+'">'+alternateLinks(urls)+'<link rel="icon" href="/favicon.svg"><script src="/assets/js/theme-bootstrap.js"></script><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><style>.guide-language-links{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.guide-language-links a{text-decoration:underline;color:var(--text)}.guide-language-links a[aria-current=page]{font-weight:800;text-decoration-thickness:2px}.intl-nav{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding-block:16px;color:var(--text)}.intl-nav a:first-child{font-weight:800}.intl-nav a{overflow-wrap:anywhere}.prose{overflow-wrap:anywhere}.prose table{width:100%;table-layout:fixed;border-collapse:collapse}.prose th,.prose td{border:1px solid #aaa;padding:8px;text-align:start}@media(max-width:480px){.prose{padding:16px}.prose h1{font-size:1.7rem}}</style></head><body><header class="container intl-nav"><a href="/">DocMivo</a><a href="/#tools">'+g.nav[0]+'</a><a href="/guides">'+g.nav[1]+'</a><a href="/privacy">'+g.nav[2]+'</a></header><main class="page"><div class="container"><article class="prose">'+switcher(lang,g.label,urls)+'<h1>'+esc(g.title)+'</h1><p>'+esc(g.desc)+'</p>'+g.body+'</article></div></main><footer class="container intl-nav"><a href="/guides">'+g.nav[1]+'</a><a href="/contact">'+g.nav[3]+'</a><a href="/privacy">'+g.nav[2]+'</a></footer></body></html>';
}
export function buildInternationalGuide(dist){
 const hub=path.join(dist,'guides','index.html'),map=path.join(dist,'sitemap.xml');
 let hubHtml=fs.readFileSync(hub,'utf8'),xml=fs.readFileSync(map,'utf8');
 if(!hubHtml.includes('</main>')||!xml.includes('</urlset>'))throw Error('Missing guide hub or sitemap');
 const outputs=[],sections=[];
 for(const cluster of [
  {slug,urls:guideUrls,translations:uploadTranslations,heading:'PDF upload guide · دليل رفع PDF'},
  {slug:submissionSlug,urls:submissionUrls,translations:submissionTranslations,heading:'PDF submission checklist · مراجعة PDF قبل الإرسال'}
 ]){
  const {urls,translations}=cluster,english=path.join(dist,'guides',cluster.slug+'.html');
  let html=fs.readFileSync(english,'utf8');
  if(!html.includes('</head>')||!html.includes('<article class="prose">')||html.includes('hreflang='))throw Error('International guide anchors missing or already processed: '+cluster.slug);
  if(/<meta[^>]*noindex/i.test(html)||!xml.includes('<loc>'+origin+urls.en+'</loc>'))throw Error('English guide must already be indexable');
  html=html.replace('</head>',alternateLinks(urls)+'</head>').replace('<article class="prose">','<article class="prose">'+switcher('en','Language',urls));
  if(!html.includes('data-docmivo-experience')&&!html.includes('/assets/js/theme-bootstrap.js')){
   html=html.replace('</head>','<script src="/assets/js/theme-bootstrap.js"></script></head>');
  }
  if(!html.includes('/assets/css/experience.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/css/experience.css"></head>');
  outputs.push([english,html]);
  for(const lang of ['ar','fr','es']){
   const file=path.join(dist,urls[lang].slice(1)+'.html');
   if(fs.existsSync(file)||xml.includes('<loc>'+origin+urls[lang]+'</loc>'))throw Error('Duplicate localized guide route');
   outputs.push([file,localizedGuide(lang,translations,urls)]);
   xml=xml.replace('</urlset>','  <url><loc>'+origin+urls[lang]+'</loc></url>\n</urlset>');
  }
  sections.push('<section class="container content-block"><h2>'+esc(cluster.heading)+'</h2>'+switcher('en','Language',urls)+'</section>');
 }
 hubHtml=hubHtml.replace('</main>',sections.join('')+'</main>');
 for(const [file,body] of outputs){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body)}
 fs.writeFileSync(hub,hubHtml);fs.writeFileSync(map,xml);checkCrawling(dist);
 console.log('International guides: two clusters, eight reciprocal language URLs, six static translations.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildInternationalGuide(path.resolve('dist'));
