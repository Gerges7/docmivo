// Prepaint only. The page's existing preferences controller owns later changes.
(function(){
 'use strict';
 let theme='system';
 try{const saved=localStorage.getItem('docmivo.theme');if(['system','light','dark'].includes(saved))theme=saved;}catch{}
 const root=document.documentElement;
 root.dataset.theme=theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):theme;
 root.dataset.themePreference=theme;
})();
