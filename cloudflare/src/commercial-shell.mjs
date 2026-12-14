// Shared commercial page design; uses the public site's palette and preference keys.
const labels={
 en:['Tools','Guides','Account','Pricing','Theme','System','Light','Dark','Privacy','Contact'],
 ar:['الأدوات','الأدلة','الحساب','الأسعار','المظهر','تلقائي','فاتح','داكن','الخصوصية','تواصل معنا'],
 fr:['Outils','Guides','Compte','Tarifs','Thème','Système','Clair','Sombre','Confidentialité','Contact'],
 es:['Herramientas','Guías','Cuenta','Tarifas','Tema','Sistema','Claro','Oscuro','Privacidad','Contacto']
};
export const commercialCss=`
:root{color-scheme:light;--bg:#f7f8fc;--surface:#fff;--surface2:#f0f3fb;--text:#111827;--muted:#475569;--border:#dce1ed;--primary:#635bff;--primary2:#7c3aed;--accent:#0ea5e9;--link:#4338ca;--action:#5145cd;--focus:#635bff;--shadow:0 8px 28px rgba(15,23,42,.06)}
:root[data-theme=dark]{color-scheme:dark;--bg:#0c1323;--surface:#172238;--surface2:#202e47;--text:#eef2ff;--muted:#b4c1d6;--border:#7889a5;--link:#c4b5fd;--action:#5140c4;--focus:#c4b5fd;--shadow:0 18px 48px rgba(0,0,0,.3)}
@media(prefers-color-scheme:dark){:root:not([data-theme]){color-scheme:dark;--bg:#0c1323;--surface:#172238;--surface2:#202e47;--text:#eef2ff;--muted:#b4c1d6;--border:#7889a5;--link:#c4b5fd;--action:#5140c4;--focus:#c4b5fd;--shadow:0 18px 48px rgba(0,0,0,.3)}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:var(--bg);color:var(--text);font:16px/1.65 Inter,"Segoe UI",Tahoma,Arial,sans-serif}
a{color:var(--link);text-underline-offset:3px}a:hover{text-decoration-thickness:2px}
.dm-commercial-header{background:var(--surface);border-bottom:1px solid var(--border)}
.dm-commercial-nav{width:min(1180px,calc(100% - 32px));margin:auto;min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-block:12px}
.dm-commercial-brand{display:inline-flex;align-items:center;gap:10px;color:var(--text);font-weight:800;font-size:22px;text-decoration:none}
.dm-commercial-mark{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;color:#fff;background:linear-gradient(135deg,var(--primary),var(--accent));font-weight:900}
.dm-commercial-links,.dm-commercial-languages,.dm-commercial-controls,main>nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.dm-commercial-links a,.dm-commercial-languages a,main>nav a{font-size:14px;font-weight:650;padding:8px 10px;border-radius:10px;text-decoration:none}
.dm-commercial-links a[aria-current=page],.dm-commercial-languages a[aria-current=true]{background:var(--surface2);color:var(--text);text-decoration:underline}
.dm-commercial-preferences{display:flex;flex-wrap:wrap;align-items:center;gap:10px;min-width:0}.dm-commercial-controls[hidden]{display:none}.dm-commercial-controls{gap:8px}.dm-commercial-controls label{font-size:13px}
main{width:min(1180px,calc(100% - 32px));margin:0 auto;padding:38px 0 56px;flex:1;min-width:0;overflow-wrap:anywhere}
main>nav{margin:0 0 20px}.dm-account-layout{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:20px;max-width:960px}.dm-account-layout section{margin:0}.dm-account-back{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border:1px solid var(--border);border-radius:11px;font-size:14px;font-weight:700;text-decoration:none;color:var(--text);background:var(--surface2)}@media(max-width:720px){.dm-account-layout{grid-template-columns:1fr}}h1{font-size:clamp(28px,4vw,42px);line-height:1.2;letter-spacing:-.025em;margin:12px 0 18px}h2{font-size:clamp(20px,2.5vw,25px);line-height:1.35;margin:24px 0 12px}h3{font-size:16px;margin:0 0 8px}p{margin:8px 0 16px;color:var(--muted)}strong,b,label{color:var(--text)}
section,article{background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:clamp(16px,3vw,24px);min-width:0;box-shadow:var(--shadow)}
section{margin-block:20px}section>h2:first-child{margin-top:0}section article{box-shadow:none;background:var(--surface2)}
.metrics,.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:16px;margin-block:16px}.metrics strong,.plans strong{font-size:1.55rem;overflow-wrap:anywhere}
.plans article{display:flex;flex-direction:column;align-items:flex-start}.plans article h2{margin-top:0}
form{display:grid;gap:10px;margin-block:16px;max-width:600px}form button{justify-self:start}label{font-weight:650}input:not([type=checkbox]):not([type=radio]),select,textarea{min-width:0;max-width:100%;min-height:44px;border:1px solid var(--border);border-radius:11px;background:var(--surface2);color:var(--text);padding:9px 12px;font:inherit}
input[type=checkbox],input[type=radio]{accent-color:var(--action);width:18px;height:18px;vertical-align:middle}
button{min-height:44px;max-width:100%;padding:10px 16px;border:1px solid transparent;border-radius:12px;background:var(--action);color:#fff;font:inherit;font-weight:700;cursor:pointer;white-space:normal}
button:hover:not(:disabled){filter:brightness(1.08)}button:disabled{color:var(--muted);background:var(--surface2);border-color:var(--border);cursor:not-allowed}.dm-global-header .dm-global-theme{width:44px;height:44px;min-height:44px;max-height:44px;padding:0;line-height:1;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:0 0 44px}form[action$="/delete"] button{background:#b91c1c}
:where(a,button,input,select,textarea):focus-visible{outline:3px solid var(--focus);outline-offset:3px}
.sync-actions{display:flex;flex-wrap:wrap;gap:10px}.scroll,pre{max-width:100%;overflow:auto}pre{padding:12px;background:var(--surface2);border-radius:12px;white-space:pre-wrap}
table{border-collapse:collapse;width:100%;text-align:start}th,td{padding:12px;text-align:start;border-bottom:1px solid var(--border);white-space:nowrap}thead th{background:var(--surface2)}
dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 16px}dd{margin:0;font-weight:700}dt{color:var(--muted)}
[role=status]:not(:empty),[role=alert]:not(:empty){padding:10px 14px;border:1px solid var(--border);border-radius:12px;background:var(--surface2);color:var(--text)}
#dm-sandbox button{margin:4px}#dm-sandbox section{max-width:850px}
.dm-commercial-footer{background:var(--surface);border-top:1px solid var(--border);color:var(--muted);padding:20px 0}.dm-commercial-footer>div{width:min(1180px,calc(100% - 32px));margin:auto;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
.dm-commercial-preferences select{max-width:135px}html[data-commercial-language-ready] main>nav a[hreflang]{display:none}html[data-commercial-language-ready] main>nav.dm-commercial-languages{display:none}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}@media(max-width:600px){.dm-commercial-nav{gap:8px}.dm-commercial-links{order:3;width:100%;gap:4px}.dm-commercial-links a{padding:8px}.dm-commercial-controls label{font-size:12px}main{padding-top:22px}.metrics,.plans{gap:10px}section,article{border-radius:14px}main>nav{gap:4px}}
`;
export function commercialShell(html,lang,page){
 if(!Object.hasOwn(labels,lang))lang='en';
 const t=labels[lang],about={en:'About',ar:'عن الموقع',fr:'À propos',es:'Acerca de'}[lang],links=[['/#tools',t[0]],['/guides',t[1]],['/account?lang='+lang,t[2]],['/pricing?lang='+lang,t[3]],['/about',about],['/privacy',t[8]]];
 const nav=links.map(([href,label])=>'<a href="'+href+'"'+(href.startsWith('/'+page+'?')?' aria-current="page"':'')+'>'+label+'</a>').join('');
 const theme='<div class="dm-commercial-controls"><label for="dm-commercial-theme">'+t[4]+'</label><select id="dm-commercial-theme" disabled hidden>'+['system','light','dark'].map((v,i)=>'<option value="'+v+'">'+t[i+5]+'</option>').join('')+'</select><button type="button" class="dm-global-theme" id="dm-commercial-theme-toggle" aria-label="'+t[4]+'" disabled>◐</button></div>';
 const languageLabel={en:'Language',ar:'اللغة',fr:'Langue',es:'Idioma'}[lang];
 const language='<div class="dm-commercial-controls" id="dm-commercial-language-wrap" hidden><label for="dm-commercial-language">'+languageLabel+'</label><select id="dm-commercial-language">'+[['ar','العربية'],['en','English'],['fr','Français'],['es','Español']].map(([code,name])=>'<option value="'+code+'"'+(code===lang?' selected':'')+'>'+name+'</option>').join('')+'</select></div>';
 const header='<header class="dm-commercial-header dm-global-header"><div class="dm-commercial-nav dm-global-inner"><a class="dm-commercial-brand dm-global-brand" href="/"><span class="dm-commercial-mark dm-global-mark" aria-hidden="true">D</span><span>DocMivo</span></a><nav class="dm-commercial-links dm-global-links" aria-label="DocMivo">'+nav+'</nav><div class="dm-commercial-preferences dm-global-actions">'+language+theme+'</div></div></header>';
 const footer='<footer class="dm-commercial-footer dm-global-footer"><div><strong>DocMivo</strong><span><a href="/privacy">'+t[8]+'</a> · <a href="/contact">'+t[9]+'</a></span></div></footer>';
 if(!/<style>[\s\S]*?<\/style>/.test(html)||!html.includes('<body>')||!html.includes('</body>'))throw Error('commercial_shell_structure');
 return html.replace(/<style>[\s\S]*?<\/style>/,'<meta name="docmivo-design" content="commercial-v1"><script src="/assets/js/commercial-theme.js"></script><style>'+commercialCss+'</style><link rel="stylesheet" href="/assets/css/global-shell.css">').replace('<body>','<body>'+header).replace('</body>',footer+'</body>');
}
