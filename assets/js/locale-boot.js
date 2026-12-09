(function(){
 const r=document.documentElement,allowed=['ar','en','fr','es'];
 const source=r.lang||'ar';r.dataset.sourceLanguage=source;
 let wanted=source;
 try{const stored=localStorage.getItem('docmivo.language');if(allowed.includes(stored))wanted=stored;}catch{}
 const supported=(r.dataset.localeSupported||'ar,en,fr,es').split(',');
 if(!supported.includes(wanted))wanted=source;
 if(wanted!==source){r.lang=wanted;r.dir=wanted==='ar'?'rtl':'ltr';r.dataset.localePending='1';}
 window.DocMivoLocaleReady=function(){delete r.dataset.localePending;};
 // Do not leave the entire page inaccessible if an asset fails.
 window.setTimeout(window.DocMivoLocaleReady,2500);
})();