(function(){
  'use strict';
  var KEY='docmivo:consent:v1';
  var pageViewSent=false;
  var analyticsStarted=false;
  var sessionPrefs=null;
  function read(){
    if(sessionPrefs)return sessionPrefs;
    try{
      var value=JSON.parse(localStorage.getItem(KEY)||'null');
      if(value&&typeof value==='object')return {analytics:value.analytics===true,ads:value.ads===true,updatedAt:value.updatedAt||null};
    }catch(e){}
    return sessionPrefs;
  }
  function privacySignal(){
    try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';}
    catch(e){return false;}
  }
  function updateTags(prefs){
    var analytics=prefs.analytics===true&&!privacySignal();
    var ads=prefs.ads===true&&!privacySignal();
    var id=window.docmivoAnalyticsId;
    var revokeAnalytics=analyticsStarted&&!analytics;
    window.docmivoAnalyticsAllowed=analytics;
    if(id)window['ga-disable-'+id]=!analytics;
    if(typeof window.gtag==='function'){
      window.gtag('consent','update',{
        analytics_storage:analytics?'granted':'denied',
        ad_storage:ads?'granted':'denied',
        ad_user_data:ads?'granted':'denied',
        ad_personalization:ads?'granted':'denied'
      });
      if(analytics&&id&&!analyticsStarted){
        analyticsStarted=true;
        var script=document.createElement('script');
        script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
        script.dataset.docmivoAnalytics='true';
        document.head.appendChild(script);
      }
      if(analytics&&id&&!pageViewSent){window.gtag('event','page_view');pageViewSent=true;}
    }
    document.documentElement.classList.toggle('dm-ads-consented',ads);
    document.dispatchEvent(new CustomEvent('docmivo:consent-updated',{detail:{analytics:analytics,ads:ads}}));
    if(revokeAnalytics)location.reload();
  }
  function banner(){
    var existing=document.querySelector('.dm-consent-banner');
    if(existing)return existing;
    var box=document.createElement('aside');
    box.className='dm-consent-banner';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','false');
    box.setAttribute('aria-labelledby','dm-consent-title');
    var language=(document.documentElement.lang||'ar').split('-')[0];
    var copies={
      ar:['إعدادات الخصوصية','نستخدم ملفات ارتباط اختيارية لقياس الزيارات وعرض الإعلانات التي تدعم استمرار DocMivo مجانًا. يمكنك الرفض أو تخصيص اختياراتك في أي وقت.','قبول الكل','رفض الاختياري','تخصيص','قياس الزيارات','الإعلانات وملفاتها','حفظ اختياراتي','رجوع','تفاصيل الخصوصية'],
      en:['Privacy choices','We use optional cookies for visit analytics and advertising that helps keep DocMivo free. You can reject them or customize your choices at any time.','Accept all','Reject optional','Customize','Visit analytics','Advertising storage','Save choices','Back','Privacy details'],
      fr:['Choix de confidentialité','Nous utilisons des cookies facultatifs pour mesurer les visites et afficher des publicités qui aident à maintenir DocMivo gratuit. Vous pouvez les refuser ou personnaliser vos choix.','Tout accepter','Refuser','Personnaliser','Mesure des visites','Publicité','Enregistrer','Retour','Confidentialité'],
      es:['Preferencias de privacidad','Usamos cookies opcionales para medir visitas y mostrar anuncios que ayudan a mantener DocMivo gratis. Puedes rechazarlas o personalizar tus preferencias.','Aceptar todo','Rechazar','Personalizar','Medición de visitas','Publicidad','Guardar','Volver','Privacidad']
    };
    var copy=copies[language]||null;
    if(!copy)copy=['Privacy choices','We use optional cookies for analytics and advertising to help keep DocMivo free. You can reject or customize them.','Accept all','Reject optional','Customize','Visit analytics','Advertising storage','Save choices','Back','Privacy details'];
    box.dir=language==='ar'?'rtl':'ltr';
    var privacyHref=language==='en'?'/cookies?lang=en':language==='fr'?'/cookies?lang=fr':language==='es'?'/cookies?lang=es':'/cookies';
    box.innerHTML='<h2 id="dm-consent-title">'+copy[0]+'</h2><p>'+copy[1]+'</p>'+
      '<div class="dm-consent-actions" data-consent-main>'+
        '<button type="button" data-consent-all>'+copy[2]+'</button>'+
        '<button type="button" data-consent-reject>'+copy[3]+'</button>'+
        '<button type="button" data-consent-customize aria-expanded="false" aria-controls="dm-consent-details">'+copy[4]+'</button>'+
      '</div>'+
      '<div id="dm-consent-details" hidden>'+
        '<div class="dm-consent-options">'+
          '<label class="dm-consent-option"><input type="checkbox" id="dm-consent-analytics"> '+copy[5]+'</label>'+
          '<label class="dm-consent-option"><input type="checkbox" id="dm-consent-ads"> '+copy[6]+'</label>'+
        '</div>'+
        '<div class="dm-consent-actions">'+
          '<button type="button" data-consent-save>'+copy[7]+'</button>'+
          '<button type="button" data-consent-back>'+copy[8]+'</button>'+
        '</div>'+
      '</div><a href="'+privacyHref+'">'+copy[9]+'</a>';
    function customize(open){
      box.querySelector('#dm-consent-details').hidden=!open;
      box.querySelector('[data-consent-main]').hidden=open;
      box.querySelector('[data-consent-customize]').setAttribute('aria-expanded',String(open));
    }
    box.querySelector('[data-consent-customize]').addEventListener('click',function(){
      customize(true);box.querySelector('#dm-consent-analytics').focus({preventScroll:true});
    });
    box.querySelector('[data-consent-back]').addEventListener('click',function(){
      customize(false);box.querySelector('[data-consent-customize]').focus({preventScroll:true});
    });
    box.querySelector('[data-consent-save]').addEventListener('click',function(){
      save({analytics:box.querySelector('#dm-consent-analytics').checked,ads:box.querySelector('#dm-consent-ads').checked});
    });
    box.querySelector('[data-consent-all]').addEventListener('click',function(){save({analytics:true,ads:true});});
    box.querySelector('[data-consent-reject]').addEventListener('click',function(){save({analytics:false,ads:false});});
    document.addEventListener('docmivo:languagechange',function(){
      var lang=(document.documentElement.lang||'ar').split('-')[0],next=copies[lang];if(!next)return;
      box.dir=lang==='ar'?'rtl':'ltr';box.lang=lang;
      var selectors=['#dm-consent-title','p','[data-consent-all]','[data-consent-reject]','[data-consent-customize]','#dm-consent-analytics','#dm-consent-ads','[data-consent-save]','[data-consent-back]','a[href*="/cookies"]'];
      selectors.forEach(function(s,i){var el=box.querySelector(s);if(!el)return;if(i===5||i===6){el.nextSibling.nodeValue=' '+next[i];}else el.textContent=next[i];});
      var privacy=box.querySelector('a[href*="/cookies"]');if(privacy)privacy.href=lang==='en'?'/cookies?lang=en':lang==='fr'?'/cookies?lang=fr':lang==='es'?'/cookies?lang=es':'/cookies';
    });
    document.body.appendChild(box);
    return box;
  }
  function show(){
    var box=banner(),prefs=read()||{analytics:false,ads:false};
    box.querySelector('#dm-consent-analytics').checked=prefs.analytics;
    box.querySelector('#dm-consent-ads').checked=prefs.ads;
    box.querySelector('#dm-consent-details').hidden=true;
    box.querySelector('[data-consent-main]').hidden=false;
    box.querySelector('[data-consent-customize]').setAttribute('aria-expanded','false');
    box.hidden=false;
  }
  function save(value){
    var prefs={analytics:value.analytics===true,ads:value.ads===true,updatedAt:new Date().toISOString()};
    sessionPrefs=prefs;
    try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(e){}
    var box=document.querySelector('.dm-consent-banner');
    if(box)box.hidden=true;
    if(location.hash==='#privacy-settings'){
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}
    }
    updateTags(prefs);
  }
  function shouldPrompt(){
    var path=location.pathname;
    var englishRoute=path==='/en'||path==='/en/'||path==='/en/tools'||path==='/en/guides'||path.startsWith('/en/tools/')||path.startsWith('/en/guides/');
    return document.body.getAttribute('data-ads-enabled')==='true'||path==='/'||path==='/guides'||path.startsWith('/guides/')||path==='/cookies'||englishRoute;
  }
  function init(){
    var link=document.getElementById('privacy-settings-link');
    if(link){link.style.display='flex';link.style.alignItems='center';link.style.minHeight='44px';link.style.width='fit-content';link.style.maxWidth='100%';link.style.scrollMarginBlock='100px 24px';link.setAttribute('href','#privacy-settings');}
    // Keep privacy settings within reach before entering a sandboxed workspace.
    // Never attach controls to the child frame or expose its contents.
    var frame=document.querySelector('iframe.dm-isolated-image-frame');
    if(frame&&link){
      var shortcut=document.createElement('button');
      shortcut.type='button';
      shortcut.className='btn btn-ghost';
      shortcut.setAttribute('data-dm-privacy-shortcut','');
      shortcut.style.minHeight='44px';
      shortcut.style.marginBlock='8px 12px';
      function updateShortcut(){
        var labels={ar:'إعدادات الخصوصية',en:'Privacy settings',fr:'Paramètres de confidentialité',es:'Configuración de privacidad'};
        shortcut.textContent=labels[(document.documentElement.lang||'ar').split('-')[0]]||labels.en;
      }
      updateShortcut();
      document.addEventListener('docmivo:languagechange',updateShortcut);
      frame.parentNode.insertBefore(shortcut,frame);
    }
    // Delegate to the document: localized or regenerated footer links retain
    // their action even if the original node is replaced after initialization.
    document.addEventListener('click',function(event){
      var target=event.target;
      var control=target&&typeof target.closest==='function'&&target.closest('#privacy-settings-link,[data-dm-privacy-shortcut]');
      if(!control)return;
      event.preventDefault();
      show();
    },true);
    window.addEventListener('hashchange',function(){if(location.hash==='#privacy-settings')show();});
    window.DocMivoConsent={get:read,openSettings:show};
    document.documentElement.dataset.consentReady='true';
    var saved=read();
    if(privacySignal()){
      updateTags({analytics:false,ads:false});
      if(location.hash==='#privacy-settings')show();
      return;
    }
    if(saved)updateTags(saved);
    else{
      updateTags({analytics:false,ads:false});
      if(shouldPrompt())show();
    }
    if(location.hash==='#privacy-settings')show();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();