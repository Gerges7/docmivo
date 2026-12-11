// Prepaint on all supported pages; only fixed-language guides use the optional controls here.
(function(){
 'use strict';
 let theme='system';
 try{const saved=localStorage.getItem('docmivo.theme');if(['system','light','dark'].includes(saved))theme=saved;}catch{}
 const root=document.documentElement;
 root.dataset.theme=theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;
 root.dataset.themePreference=theme;
 function setupGuide(){
  const toggle=document.getElementById('dm-guide-theme');
  if(!toggle)return;
  const mq=matchMedia('(prefers-color-scheme: dark)'),label=toggle.getAttribute('aria-label');
  const modes={ar:['تلقائي','فاتح','داكن'],en:['System','Light','Dark'],fr:['Système','Clair','Sombre'],es:['Sistema','Claro','Oscuro']};
  function apply(){
   root.dataset.theme=theme==='system'?(mq.matches?'dark':'light'):theme;
   root.dataset.themePreference=theme;
   toggle.textContent=theme==='system'?'◐':theme==='dark'?'☀':'☾';
   toggle.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));
   toggle.setAttribute('aria-label',label+': '+(modes[root.lang]||modes.en)[['system','light','dark'].indexOf(theme)]);
   toggle.title=toggle.getAttribute('aria-label');
  }
  toggle.disabled=false;
  toggle.addEventListener('click',()=>{theme=theme==='system'?'dark':theme==='dark'?'light':'system';try{localStorage.setItem('docmivo.theme',theme);}catch{}apply();});
  if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);
  const language=document.getElementById('dm-guide-language');
  if(language)language.addEventListener('change',()=>{
   const selected=language.options[language.selectedIndex],route=selected?.dataset.route;
   if(!route||!/^\/(?:ar\/|fr\/|es\/)?guides\/[a-z0-9-]+$/.test(route))return;
   try{localStorage.setItem('docmivo.language',selected.value);}catch{}
   location.assign(route);
  });
  apply();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setupGuide,{once:true});else setupGuide();
})();
