/* Translate static, authored text only. Never inspect file lists, results, form values
   or subsequent dynamic text. No translation request, analytics or document upload. */
(function(){
 'use strict';
 const dict=window.DOCMIVO_STATIC_LOCALES;if(!dict)return;
 const languages=['ar','en','fr','es'],root=document.documentElement;
 const routeLocale=location.pathname.match(/^\/(en|fr|es)(?:\/|$)/)?.[1]||null;
 const queryLocale=new URL(location.href).searchParams.get('lang');
 const isolated=location.pathname.startsWith('/isolated-tools/');
 const scope=document.body;
 const skip='script,style,pre,code,textarea,noscript,.dm-preferences,.dm-language-notice,.dm-consent-banner,#fileList,#status,#infoBox,#result,#ocrReviewText,#dm-compression-summary,#dm-compression-canvases,output,[contenteditable]';
 const texts=[],attributes=[],untranslated=new Set(),groups=new Map();
 const originalTitle=document.title,description=document.querySelector('meta[name="description"]'),originalDescription=description?.content||'';
 const arabic=/\p{Script=Arabic}/u;
 const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){
  const el=n.parentElement;if(!el||el.closest(skip))continue;
  const original=n.nodeValue,key=original.trim();if(!arabic.test(key)&&!Object.hasOwn(dict,key))continue;
  const tr=Object.hasOwn(dict,key)?dict[key]:null;
  if(tr)texts.push({node:n,original,key,tr});else untranslated.add(key);
  // Keep genuinely untranslated prose in its proper direction.
  const block=el.closest('p,li,h1,h2,h3,h4,label,summary,small,button,a,option,td,th');
  if(block){let g=groups.get(block);if(!g){g={total:0,translated:0,lang:block.getAttribute('lang'),dir:block.getAttribute('dir')};groups.set(block,g)}g.total++;if(tr)g.translated++;}
 }
 for(const el of scope.querySelectorAll('[aria-label],[title],[placeholder]')){
  if(el.closest(skip))continue;
  for(const name of ['aria-label','title','placeholder']){const key=el.getAttribute(name);if(key&&Object.hasOwn(dict,key))attributes.push({el,name,key,tr:dict[key]});}
 }
 function pref(){try{return localStorage.getItem('docmivo.language')}catch{return null}}
 function set(lang){
  if(!languages.includes(lang))lang='ar';const i=languages.indexOf(lang);
  for(const {node,original,key,tr} of texts){if(node.isConnected)node.nodeValue=i?original.replace(key,tr[i-1]):original;}
  for(const {el,name,key,tr} of attributes)el.setAttribute(name,i?tr[i-1]:key);
  for(const [block,g] of groups){
   if(i){const fully=g.total===g.translated;block.lang=fully?lang:'ar';block.dir=fully?'ltr':'rtl'}
   else{if(g.lang===null)block.removeAttribute('lang');else block.lang=g.lang;if(g.dir===null)block.removeAttribute('dir');else block.dir=g.dir}
  }
  if(Object.hasOwn(dict,originalTitle))document.title=i?dict[originalTitle][i-1]:originalTitle;
  if(description&&Object.hasOwn(dict,originalDescription))description.content=i?dict[originalDescription][i-1]:originalDescription;
  const main=document.querySelector('main');if(main){main.lang=lang;main.dir=i?'ltr':'rtl'}
  if(isolated){root.lang=lang;root.dir=i?'ltr':'rtl'}
  root.dataset.staticLocaleMissing=String(untranslated.size);
  document.dispatchEvent(new CustomEvent('docmivo:staticlocalechange',{detail:{language:lang}}));
  const notice=document.querySelector('.dm-language-notice');
  if(notice)notice.hidden=lang==='ar'||untranslated.size===0;
 }
 window.DocMivoStaticLocale={set,missing:untranslated.size};
 if(isolated){
  const fromQuery=new URL(location.href).searchParams.get('lang');
  set(languages.includes(fromQuery)?fromQuery:pref()||'ar');
  if(!root.dataset.localeAwaitParent)window.DocMivoLocaleReady?.();
  window.addEventListener('message',e=>{
   if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='docmivo:locale'||!languages.includes(e.data.language))return;
   set(e.data.language);
   window.DocMivoLocaleReady?.();
  });
 }else{
  const update=lang=>{set(lang);for(const f of document.querySelectorAll('iframe.dm-isolated-image-frame')){
   const url=new URL(f.getAttribute('src'),location.href);if(url.origin===location.origin&&url.pathname.startsWith('/isolated-tools/'))f.contentWindow?.postMessage({type:'docmivo:locale',language:lang},'*');
  }window.DocMivoLocaleReady?.();};
  document.addEventListener('docmivo:languagechange',e=>update(e.detail.language));
  for(const f of document.querySelectorAll('iframe.dm-isolated-image-frame'))f.addEventListener('load',()=>update(root.lang));
  update(routeLocale||queryLocale||pref()||'ar');
 }
})();