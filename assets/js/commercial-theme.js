// Read theme before CSS paint; never send preferences to the server.
(function(){
 'use strict';
 const root=document.documentElement,key='docmivo.theme',mq=matchMedia('(prefers-color-scheme: dark)');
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
   location.assign(next.href);
  });
 }
 function setup(){setupLanguage();const control=document.getElementById('dm-commercial-theme');if(!control)return;control.disabled=false;control.value=preference;
  control.addEventListener('change',()=>{if(!['system','light','dark'].includes(control.value))return;preference=control.value;try{localStorage.setItem(key,preference);}catch{}apply();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);
})();
