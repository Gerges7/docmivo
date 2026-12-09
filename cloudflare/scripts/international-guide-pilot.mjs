import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {uploadTranslations} from './international-upload-guide.mjs';
import {checkCrawling} from './seo-readiness.mjs';
const origin='https://getdocmivo.com',slug='pdf-upload-size-limit';
export const guideUrls={en:'/guides/'+slug,ar:'/ar/guides/'+slug,fr:'/fr/guides/'+slug,es:'/es/guides/'+slug};
const labels={en:'English',ar:'العربية',fr:'Français',es:'Español'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function alternateLinks(){
 return Object.entries({...guideUrls,'x-default':guideUrls.en}).map(([lang,url])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+url+'">').join('');
}
function switcher(lang,label){
 return '<nav class="guide-language-links" aria-label="'+esc(label)+'">'+Object.entries(guideUrls).map(([code,url])=>'<a href="'+url+'" lang="'+code+'" hreflang="'+code+'"'+(code===lang?' aria-current="page"':'')+'>'+labels[code]+'</a>').join(' · ')+'</nav>';
}
export function localizedGuide(lang){
 const g=uploadTranslations[lang];if(!g)throw Error('Unsupported guide language');
 return '<!doctype html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(g.title)+' | DocMivo</title><meta name="description" content="'+esc(g.desc)+'"><link rel="canonical" href="'+origin+guideUrls[lang]+'">'+alternateLinks()+'<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/css/styles.css"><style>.guide-language-links{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.guide-language-links a{text-decoration:underline}.intl-nav{display:flex;flex-wrap:wrap;gap:16px;padding-block:16px}.prose{overflow-wrap:anywhere}.prose table{width:100%;table-layout:fixed;border-collapse:collapse}.prose th,.prose td{border:1px solid #aaa;padding:8px;text-align:start}@media(max-width:480px){.prose{padding:16px}.prose h1{font-size:1.7rem}}</style></head><body><header class="container intl-nav"><a href="/">DocMivo</a><a href="/#tools">'+g.nav[0]+'</a><a href="/guides">'+g.nav[1]+'</a><a href="/privacy">'+g.nav[2]+'</a></header><main class="page"><div class="container"><article class="prose">'+switcher(lang,g.label)+'<h1>'+esc(g.title)+'</h1><p>'+esc(g.desc)+'</p>'+g.body+'</article></div></main><footer class="container intl-nav"><a href="/guides">'+g.nav[1]+'</a><a href="/contact">'+g.nav[3]+'</a><a href="/privacy">'+g.nav[2]+'</a></footer></body></html>';
}
export function buildInternationalGuide(dist){
 const english=path.join(dist,'guides',slug+'.html'),hub=path.join(dist,'guides','index.html'),map=path.join(dist,'sitemap.xml');
 let html=fs.readFileSync(english,'utf8'),hubHtml=fs.readFileSync(hub,'utf8'),xml=fs.readFileSync(map,'utf8');
 if(!html.includes('</head>')||!html.includes('<article class="prose">')||html.includes('hreflang=')||!hubHtml.includes('</main>')||!xml.includes('</urlset>'))throw Error('International guide anchors missing or already processed');
 if(/<meta[^>]*noindex/i.test(html)||!xml.includes('<loc>'+origin+guideUrls.en+'</loc>'))throw Error('English guide must already be indexable');
 const links=alternateLinks();
 html=html.replace('</head>',links+'</head>').replace('<article class="prose">','<article class="prose">'+switcher('en','Language'));
 const outputs=[];
 for(const lang of ['ar','fr','es']){
  const file=path.join(dist,guideUrls[lang].slice(1)+'.html');
  if(fs.existsSync(file)||xml.includes('<loc>'+origin+guideUrls[lang]+'</loc>'))throw Error('Duplicate localized guide route');
  outputs.push([file,localizedGuide(lang)]);
  xml=xml.replace('</urlset>','  <url><loc>'+origin+guideUrls[lang]+'</loc></url>\n</urlset>');
 }
 hubHtml=hubHtml.replace('</main>','<section class="container content-block" aria-label="PDF upload guide"><h2>PDF upload guide · دليل رفع PDF</h2>'+switcher('en','Language')+'</section></main>');
 for(const [file,body] of outputs){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body)}
 fs.writeFileSync(english,html);fs.writeFileSync(hub,hubHtml);fs.writeFileSync(map,xml);
 checkCrawling(dist);
 console.log('International guide pilot: four reciprocal language URLs, three new static translations.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildInternationalGuide(path.resolve('dist'));
