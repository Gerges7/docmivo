(function(){
 const r=document.documentElement,allowed=['ar','en','fr','es'];
 const source=r.dataset.localeSource||r.lang||'ar';r.dataset.sourceLanguage=source;
 const routeLocale=location.pathname.match(/^\/(en|fr|es)(?:\/|$)/)?.[1]||null;
 const requested=new URL(location.href).searchParams.get('lang');
 let wanted=source;
 try{const stored=localStorage.getItem('docmivo.language');if(allowed.includes(stored))wanted=stored;}catch{}
 if(allowed.includes(requested))wanted=requested;
 if(allowed.includes(routeLocale))wanted=routeLocale;
 const isolated=location.pathname.startsWith('/isolated-tools/');
 const awaitParent=isolated&&window.parent!==window&&!allowed.includes(requested);
 if(awaitParent)r.dataset.localeAwaitParent='1';
 const supported=(r.dataset.localeSupported||'ar,en,fr,es').split(',');
 if(!supported.includes(wanted))wanted=source;
 if(wanted!==source){r.lang=wanted;r.dir=wanted==='ar'?'rtl':'ltr';}
 if(wanted!==source||awaitParent)r.dataset.localePending='1';
 window.DocMivoLocaleReady=function(){delete r.dataset.localePending;delete r.dataset.localeAwaitParent;};
 // Do not leave the entire page inaccessible if an asset fails.
 window.setTimeout(window.DocMivoLocaleReady,2500);
})();