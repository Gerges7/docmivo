// One renderer for static public pages, writing tools and authenticated commercial pages.
export const chromeCopy={
 ar:['الأدوات الأساسية مجانية • الحساب اختياري','الأدوات','الأدلة','عن الموقع','الخصوصية','الحساب','الأسعار','اللغة','المظهر','تلقائي','فاتح','داكن','القائمة','تواصل معنا','شروط الاستخدام','سياسة ملفات الارتباط','إعدادات الخصوصية وملفات الارتباط'],
 en:['Free basic tools • Optional account','Tools','Guides','About','Privacy','Account','Pricing','Language','Theme','System','Light','Dark','Menu','Contact','Terms','Cookie policy','Privacy and cookie settings'],
 fr:['Outils de base gratuits • Compte facultatif','Outils','Guides','À propos','Confidentialité','Compte','Tarifs','Langue','Thème','Système','Clair','Sombre','Menu','Contact','Conditions','Politique de cookies','Paramètres de confidentialité et cookies'],
 es:['Herramientas básicas gratuitas • Cuenta opcional','Herramientas','Guías','Acerca de','Privacidad','Cuenta','Tarifas','Idioma','Tema','Sistema','Claro','Oscuro','Menú','Contacto','Condiciones','Política de cookies','Preferencias de privacidad y cookies']
};
const langs=['ar','en','fr','es'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(i,lang)=>'<span '+langs.map(l=>'data-chrome-'+l+'="'+esc(chromeCopy[l][i])+'"').join(' ')+'>'+esc(chromeCopy[lang][i])+'</span>';
const links=[['/#tools',1],['/guides',2],['/about',3],['/privacy',4],['/account',5],['/pricing',6]];
function navLinks(lang,active){return links.map(([href,i])=>'<a href="'+href+(i===5||i===6?'?lang='+lang:'')+'"'+(i===5||i===6?' data-chrome-account="'+href+'"':'')+(href===active?' aria-current="page"':'')+'>'+txt(i,lang)+'</a>').join('');}
export function chromeControls(lang,{languageId='dm-chrome-language',themeId='dm-chrome-theme',generic=false}={}){
 return '<div class="dm-preferences"><label class="dm-chrome-sr" for="'+languageId+'">'+txt(7,lang)+'</label><select class="dm-language" id="'+languageId+'"'+(generic?' data-chrome-language':'')+' aria-label="'+esc(chromeCopy[lang][7])+'">'+[['ar','العربية'],['en','English'],['fr','Français'],['es','Español']].map(([l,n])=>'<option value="'+l+'"'+(l===lang?' selected':'')+'>'+n+'</option>').join('')+'</select><label class="dm-chrome-sr" for="'+themeId+'">'+txt(8,lang)+'</label><select class="dm-theme-select" id="'+themeId+'"'+(generic?' data-chrome-theme':'')+' aria-label="'+esc(chromeCopy[lang][8])+'">'+['system','light','dark'].map((v,i)=>'<option value="'+v+'" '+langs.map(l=>'data-chrome-'+l+'="'+esc(chromeCopy[l][9+i])+'"').join(' ')+'>'+esc(chromeCopy[lang][9+i])+'</option>').join('')+'</select></div>';
}
export function chromeHeader(lang='ar',{controls='',active='',kind='public',legacyMenu=false}={}){
 if(!langs.includes(lang))lang='en';
 return '<div class="topbar dm-site-topbar"><div class="container">'+txt(0,lang)+'</div></div><nav class="nav dm-site-header'+(kind==='writing'?' writing-header':kind==='commercial'?' dm-commercial-header':'')+'" data-site-chrome="v1"'+(legacyMenu?' data-chrome-legacy-menu':'')+' aria-label="DocMivo"><div class="container nav-inner dm-site-nav"><a class="brand dm-site-brand'+(kind==='writing'?' writing-brand':kind==='commercial'?' dm-commercial-brand':'')+'" href="/"><span class="brand-mark dm-site-mark" aria-hidden="true">D</span><span>DocMivo</span></a><div class="nav-links dm-site-links">'+navLinks(lang,active)+'</div><div class="nav-actions dm-site-actions">'+controls+'<button type="button" class="btn btn-ghost menu-btn" aria-label="'+esc(chromeCopy[lang][12])+'" aria-expanded="false" aria-controls="dm-site-mobile-nav">☰</button></div></div><div class="mobile-nav" id="dm-site-mobile-nav">'+navLinks(lang,active)+'</div></nav>';
}
export function chromeFooter(lang='ar',kind='public'){
 if(!langs.includes(lang))lang='en';
 return '<footer class="footer dm-site-footer'+(kind==='commercial'?' dm-commercial-footer':'')+'" data-site-footer="v1"><div class="container dm-site-footer-inner"><a class="dm-footer-brand" href="/">DocMivo</a><div class="dm-site-footer-links">'+[['/guides',2],['/about',3],['/contact',13],['/privacy',4],['/terms',14],['/cookies',15]].map(([url,i])=>'<a href="'+url+'">'+txt(i,lang)+'</a>').join('')+'<a href="#" id="privacy-settings-link" style="display:none">'+txt(16,lang)+'</a></div></div></footer>';
}
export const chromeAssets='<link rel="stylesheet" href="/assets/css/site-chrome.css"><script defer src="/assets/js/site-chrome.js"></script>';
