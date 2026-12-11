// Read theme before CSS paint; never send preferences to the server.
(function(){
 'use strict';
 const root=document.documentElement,key='docmivo.theme',mq=matchMedia('(prefers-color-scheme: dark)');
 // Restore an existing interface preference on direct public account/pricing visits.
 // Private finance POST responses must not be redirected automatically.
 const initial=new URL(location.href);
 if(/^\/(account|pricing)\/?$/.test(initial.pathname)&&!initial.searchParams.has('lang')){
  try{const saved=localStorage.getItem('docmivo.language');if(['ar','en','fr','es'].includes(saved)&&saved!==root.lang){initial.searchParams.set('lang',saved);location.replace(initial.href);}}catch{}
 }
 let preference='system';
 try{const saved=localStorage.getItem(key);if(['system','light','dark'].includes(saved))preference=saved;}catch{}
 function apply(){root.dataset.theme=preference==='system'?(mq.matches?'dark':'light'):preference;root.dataset.themePreference=preference;}
 apply();
 function setupLanguage(){
  const control=document.getElementById('dm-commercial-language'),wrap=document.getElementById('dm-commercial-language-wrap');
  if(!control||!wrap)return;
  const allowed=['ar','en','fr','es'],key='docmivo.language',url=new URL(location.href);
  const explicit=url.searchParams.get('lang');
  // An explicit language link reflects a user-selected interface language.
  if(allowed.includes(explicit)){try{localStorage.setItem(key,explicit);}catch{}}
  control.value=root.lang;wrap.hidden=false;root.dataset.commercialLanguageReady='true';
  control.addEventListener('change',()=>{
   if(!allowed.includes(control.value))return;
   try{localStorage.setItem(key,control.value);}catch{}
   const next=new URL(location.href);next.searchParams.set('lang',control.value);
   // The finance page may have just rendered a POST; use the server's current period.
   if(next.pathname==='/admin/commercial/finance'){
    const fallback=document.querySelector('main>nav a[hreflang="'+control.value+'"]');
    if(fallback){const selected=new URL(fallback.href);for(const k of ['month','currency'])if(selected.searchParams.has(k))next.searchParams.set(k,selected.searchParams.get(k));}
   }
   location.assign(next.href);
  });
 }
 function setup(){setupLanguage();const control=document.getElementById('dm-commercial-theme'),toggle=document.getElementById('dm-commercial-theme-toggle');if(!control||!toggle)return;control.disabled=false;toggle.disabled=false;control.value=preference;
  const refresh=()=>{toggle.textContent=preference==='system'?'◐':root.dataset.theme==='dark'?'☀':'☾';toggle.setAttribute('aria-label',control.options[control.selectedIndex].textContent);toggle.title=toggle.getAttribute('aria-label');toggle.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));};
  control.addEventListener('change',()=>{if(!['system','light','dark'].includes(control.value))return;preference=control.value;try{localStorage.setItem(key,preference);}catch{}apply();refresh();});
  toggle.addEventListener('click',()=>{control.value=preference==='system'?'dark':preference==='dark'?'light':'system';control.dispatchEvent(new Event('change'));});
  refresh();if(mq.addEventListener)mq.addEventListener('change',refresh);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);
})();
