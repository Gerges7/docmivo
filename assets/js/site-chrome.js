/* Shared navigation behavior; never reads file data or alters authentication. */
(function(){
 'use strict';
 const root=document.documentElement,header=document.querySelector('[data-site-chrome]'),footer=document.querySelector('[data-site-footer]');
 if(!header)return;
 const langs=['ar','en','fr','es'],themes=['system','light','dark'],mq=matchMedia('(prefers-color-scheme: dark)');
 function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
 function save(key,val){try{localStorage.setItem(key,val)}catch{}}
 function refresh(){
  const lang=langs.includes(root.lang)?root.lang:'en';
  for(const e of document.querySelectorAll('.dm-site-topbar [data-chrome-ar], [data-site-chrome] [data-chrome-ar], [data-site-footer] [data-chrome-ar]')){
   const value=e.getAttribute('data-chrome-'+lang);
   if(value&&e.textContent!==value)e.textContent=value;
  }
  for(const a of header.querySelectorAll('[data-chrome-account]'))a.href=a.dataset.chromeAccount+'?lang='+lang;
  header.dir=lang==='ar'?'rtl':'ltr';if(footer)footer.dir=header.dir;
 }
 refresh();new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('docmivo:languagechange',refresh);
 document.addEventListener('writing:languagechange',refresh);
 const menu=header.querySelector('.menu-btn'),mobile=header.querySelector('.mobile-nav');
 if(menu&&mobile&&!header.hasAttribute('data-chrome-legacy-menu')){
  const set=open=>{mobile.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));};
  menu.addEventListener('click',()=>set(!mobile.classList.contains('open')));
  mobile.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile.classList.contains('open')){set(false);menu.focus()}});
 }
 const theme=header.querySelector('[data-chrome-theme]'),langControl=header.querySelector('[data-chrome-language]');
 if(theme){
  let preference=read('docmivo.theme','system');if(!themes.includes(preference))preference='system';
  const apply=()=>{root.dataset.theme=preference==='system'?(mq.matches?'dark':'light'):preference;root.dataset.themePreference=preference;theme.value=preference;};
  apply();theme.addEventListener('change',()=>{if(themes.includes(theme.value)){preference=theme.value;save('docmivo.theme',preference);apply()}});
  mq.addEventListener('change',apply);
 }
 if(langControl){
  langControl.value=root.lang;
  langControl.addEventListener('change',()=>{
   const lang=langControl.value;if(!langs.includes(lang))return;
   save('docmivo.language',lang);
   const alternate=[...document.querySelectorAll('link[rel=alternate][hreflang]')].find(e=>e.hreflang===lang);
   if(alternate){const url=new URL(alternate.href);if(url.hostname==='getdocmivo.com'||url.origin===location.origin){location.assign(url.pathname+url.search);return;}}
   location.assign('/?lang='+lang);
  });
 }
})();
