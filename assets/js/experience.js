/* DocMivo: accessible, preference-aware theme and progressive UI localization.
   Static page copy is localized by site-localization.js; generated file content and processing results are not automatically translated. */
(function () {
  'use strict';
  const root=document.documentElement;
  const allowed=['ar','en','fr','es'];
  const home=Boolean(document.querySelector('[data-catalog="1"]'));
  const sourceLanguage=root.dataset.sourceLanguage||root.lang||'ar';
  const labels={
    ar:{language:'لغة الواجهة',theme:'المظهر',auto:'تلقائي',light:'فاتح',dark:'داكن',note:'تُترجم الصفحات الثابتة والقوائم؛ قد تبقى النتائج الديناميكية بلغة المصدر.'},
    en:{language:'Interface language',theme:'Theme',auto:'System',light:'Light',dark:'Dark',note:'Static pages, navigation, and basic controls are translated. Generated content may remain in its source language.'},
    fr:{language:"Langue de l’interface",theme:'Thème',auto:'Système',light:'Clair',dark:'Sombre',note:'Les pages statiques, les menus et les commandes principales sont traduits. Le contenu généré peut rester dans sa langue source.'},
    es:{language:'Idioma de interfaz',theme:'Tema',auto:'Sistema',light:'Claro',dark:'Oscuro',note:'Las páginas estáticas, los menús y los controles básicos están traducidos. El contenido generado puede permanecer en su idioma de origen.'}
  };
  // All entries are reviewed UI labels, not automatic translation of substantive guidance.
  const phrases={
    'الأدوات':['Tools','Outils','Herramientas'],
    'الحساب':['Account','Compte','Cuenta'],
    'الأسعار':['Pricing','Tarifs','Precios'],
    'أدوات مجانية • حساب اختياري':['Free tools • Optional accounts','Outils gratuits • Compte facultatif','Herramientas gratuitas • Cuenta opcional'],
    '✓ الأدوات الأساسية دون حساب':['✓ Basic tools without an account','✓ Outils de base sans compte','✓ Herramientas básicas sin cuenta'],
    'الأدوات الذكية':['AI tools','Outils IA','Herramientas IA'],
    'الدلائل':['Guides','Guides','Guías'],
    'الأدلة':['Guides','Guides','Guías'],
    'عن الموقع':['About','À propos','Acerca de'],
    'الخصوصية':['Privacy','Confidentialité','Privacidad'],
    'كل الأدوات':['All tools','Tous les outils','Todas las herramientas'],
    'الرئيسية':['Home','Accueil','Inicio'],
    'تواصل معنا':['Contact us','Contactez-nous','Contáctanos'],
    'تواصل':['Contact','Contact','Contacto'],
    'المحتوى':['Resources','Ressources','Recursos'],
    'قانوني':['Legal','Mentions légales','Legal'],
    'ابدأ العملية':['Start processing','Lancer le traitement','Iniciar proceso'],
    'اختيار ملفات':['Choose files','Choisir des fichiers','Elegir archivos'],
    'اختيار ملف':['Choose a file','Choisir un fichier','Elegir un archivo'],
    'اسحب الملفات هنا':['Drop files here','Déposez les fichiers ici','Suelta los archivos aquí'],
    'ابحث عن أداة':['Find a tool','Chercher un outil','Buscar herramienta'],
    'أسئلة شائعة':['Frequently asked questions','Questions fréquentes','Preguntas frecuentes'],
    'أدوات مرتبطة':['Related tools','Outils associés','Herramientas relacionadas'],
    'اقرأ المزيد':['Read more','En savoir plus','Leer más'],
    'العودة إلى الرئيسية':['Back to home','Retour à l’accueil','Volver al inicio'],
    'استكشف الأدوات ←':['Explore tools →','Explorer les outils →','Explorar herramientas →'],
    'مجاني • بدون تسجيل • بدون علامة مائية':['Free tools • Optional accounts','Outils gratuits • Compte facultatif','Herramientas gratuitas • Cuenta opcional'],
    'أدوات مجانية • معالجة محلية قدر الإمكان':['Free tools • Local processing when possible','Outils gratuits • Traitement local si possible','Herramientas gratis • Procesamiento local cuando sea posible'],
    'مجاني • سريع • بدون تسجيل':['Free tools • Fast • Optional account','Outils gratuits • Rapides • Compte facultatif','Herramientas gratuitas • Rápidas • Cuenta opcional'],
    '✓ بدون تسجيل':['✓ Basic tools without an account','✓ Outils de base sans compte','✓ Herramientas básicas sin cuenta'],
    '✓ بدون علامة مائية':['✓ No watermarks','✓ Sans filigrane','✓ Sin marcas de agua'],
    '✓ واجهة بسيطة':['✓ Simple interface','✓ Interface simple','✓ Interfaz sencilla'],
    '✓ عربي وإنجليزي':['✓ Interface translations (beta)','✓ Menus traduits (bêta)','✓ Menús traducidos (beta)'],
    'العودة إلى الأدوات':['Back to tools','Retour aux outils','Volver a herramientas'],
    'الأداة غير متاحة مؤقتًا':['Tool temporarily unavailable','Outil temporairement indisponible','Herramienta temporalmente no disponible']
  };
  const keys=Object.keys(phrases);
  const dictionary=new Map(keys.map(k=>[k,phrases[k]]));
  const original=new WeakMap();
  function storeRead(key,fallback){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}}
  function storeWrite(key,val){try{localStorage.setItem(key,val);}catch{}}
  const routeLocale=location.pathname.match(/^\/(en|fr|es)(?:\/|$)/)?.[1]||null;
  const queryLocale=new URL(location.href).searchParams.get('lang');
  let language=routeLocale||queryLocale||storeRead('docmivo.language','ar');
  if(!allowed.includes(language))language='ar';
  function localizedRoute(path,nextLanguage){
    const clean=path.replace(/\/+$/,'')||'/';
    const englishRoutes=new Set(['/','/guides','/tools','/tools/extract-text','/tools/remove-metadata','/tools/reorder-pages','/tools/extract-pages','/tools/merge-pdf','/tools/compress-pdf','/tools/ocr-pdf']);
    if(nextLanguage==='en'&&englishRoutes.has(clean))return clean==='/'?'/en':'/en'+clean;
    if(routeLocale==='en'&&nextLanguage!=='en'){
      const original=(path.replace(/^\/en(?=\/|$)/,'')||'/').replace(/\/+$/,'')||'/';
      const suffix=nextLanguage==='ar'?'':'?lang='+encodeURIComponent(nextLanguage);
      if(original==='/tools')return '/tools'+suffix;
      return original+suffix;
    }
    return null;
  }
  let theme=storeRead('docmivo.theme','system');
  if(!['light','dark','system'].includes(theme))theme='system';
  const mq=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(next,save){
    theme=next;
    if(save)storeWrite('docmivo.theme',next);
    root.dataset.theme=next==='system'?(mq&&mq.matches?'dark':'light'):next;
    root.dataset.themePreference=next;
    if(themeButton){
      const active=root.dataset.theme;
      themeButton.textContent=next==='system'?'◐':active==='dark'?'☀':'☾';
      themeButton.setAttribute('aria-label',labels[language].theme+': '+labels[language][next==='system'?'auto':next]);
      themeButton.title=themeButton.getAttribute('aria-label');
      themeButton.setAttribute('aria-pressed',String(active==='dark'));
    }
  }
  let themeButton=null,languageSelect=null,notice=null;
  function translate(){
    // Keep original text in memory so changing languages is reversible.
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let n;
    while((n=walker.nextNode())){
      const parent=n.parentElement;
      if(!parent||parent.closest('script,style,noscript,textarea,code,pre,option,#infoBox,#status,.dm-preferences,.dm-language-notice,.dm-consent-banner'))continue;
      if((home||window.DocMivoStaticLocale)&&!parent.closest('.nav'))continue;
      if(!original.has(n))original.set(n,n.nodeValue);
      const before=original.get(n),trimmed=before.trim(),found=dictionary.get(trimmed);
      if(!found){if(n.nodeValue!==before)n.nodeValue=before;continue;}
      const target=language==='ar'?trimmed:found[allowed.indexOf(language)-1];
      n.nodeValue=before.replace(trimmed,target);
    }
    root.lang=language;
    root.dir=language==='ar'?'rtl':'ltr';
    // Article and tool guidance remains in Arabic; preserve correct bidi semantics.
    const main=document.querySelector('main');
    if(main){main.lang=home||window.DocMivoStaticLocale?language:sourceLanguage;main.dir=main.lang==='ar'?'rtl':'ltr';}
    const navigation=document.querySelector('.nav');
    if(navigation){navigation.lang=language;navigation.dir=language==='ar'?'rtl':'ltr';}
    if(languageSelect){languageSelect.value=language;languageSelect.setAttribute('aria-label',labels[language].language);languageSelect.title=labels[language].language;}
    if(notice){notice.hidden=home||language==='ar'||!window.DocMivoStaticLocale||window.DocMivoStaticLocale.missing===0;notice.textContent=labels[language].note;}
    setTheme(theme,false);
    document.dispatchEvent(new CustomEvent('docmivo:languagechange',{detail:{language:language}}));
    // Apply the authored-page dictionary directly as well as broadcasting the event.
    // This keeps route-driven language switches deterministic on first load.
    window.DocMivoStaticLocale?.set(language);
    if(!home)window.DocMivoLocaleReady?.();
  }
  function createControls(){
    let nav=document.querySelector('.nav-actions')||document.querySelector('.nav-inner')||document.querySelector('.dm-global-actions');
    if(!nav&&document.querySelector('main.v17-wrap')){nav=document.createElement('div');nav.className='dm-standalone-preferences';document.querySelector('main.v17-wrap').prepend(nav);}
    if(!nav||document.querySelector('.dm-preferences'))return;
    const controls=document.createElement('div');
    controls.className='dm-preferences';
    controls.setAttribute('role','group');
    const select=document.createElement('select');
    select.className='dm-language';
    select.setAttribute('aria-label',labels[language].language);
    for(const [code,name] of [['ar','العربية'],['en','English'],['fr','Français'],['es','Español']]){
      const option=document.createElement('option');option.value=code;option.textContent=name;select.appendChild(option);
    }
    select.value=language;
    select.addEventListener('change',()=>{
      const nextLanguage=allowed.includes(select.value)?select.value:'ar';
      const target=localizedRoute(location.pathname,nextLanguage);
      if(target){storeWrite('docmivo.language',nextLanguage);location.assign(target+(target.includes('#')?'':location.hash));return;}
      language=nextLanguage;
      storeWrite('docmivo.language',language);
      const url=new URL(location.href);
      if(url.searchParams.has('lang')){
        if(language==='ar')url.searchParams.delete('lang');
        else url.searchParams.set('lang',language);
        history.replaceState(history.state,'',url.pathname+url.search+url.hash);
      }
      translate();
    });
    languageSelect=select;
    const btn=document.createElement('button');
    btn.type='button';btn.className='dm-theme-button dm-global-theme';btn.setAttribute('aria-label','Theme');
    btn.addEventListener('click',()=>{
      const next=theme==='system'?'dark':theme==='dark'?'light':'system';
      setTheme(next,true);
    });
    themeButton=btn;
    controls.append(select,btn);
    const menu=nav.querySelector('.menu-btn');
    if(menu)nav.insertBefore(controls,menu);else nav.appendChild(controls);
    const main=document.querySelector('main');
    if(main){
      notice=document.createElement('p');
      notice.className='dm-language-notice';
      notice.setAttribute('role','note');notice.hidden=true;
      main.insertBefore(notice,main.firstChild);
    }
  }
  createControls();
  translate();
  if(mq){
    const update=()=>{if(theme==='system')setTheme('system',false);};
    if(mq.addEventListener)mq.addEventListener('change',update);else if(mq.addListener)mq.addListener(update);
  }
})();