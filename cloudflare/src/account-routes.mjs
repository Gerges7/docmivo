import {commercialShell} from './commercial-shell.mjs';
import {writingAI} from './writing-ai.mjs';
import {withTestCredit} from './test-credit-operation.mjs';
import {fields as financeFields,validPeriod,parseMoney,financeCsv} from './commercial-finance.mjs';
import {financePage} from './commercial-finance-page.mjs';
import {adminConfigured} from './commercial-admin-core.mjs';
import {commercialAdminPage} from './commercial-admin-page.mjs';
import {sandboxBillingPage} from './sandbox-billing-page.mjs';
import {sandboxReady,sandboxPrice,verifyPaddleSignature,subscriptionEvent,readLimited,maxEventBytes,createSandboxTransaction,sandboxUiReady,createSandboxPortal,sandboxCheckoutResumable} from './paddle-sandbox.mjs';
import {validateWorkspace,validRevision} from './account-workspace.mjs';
import {PLANS} from './saas-plans.mjs';
const ORIGIN='https://getdocmivo.com',CALLBACK=ORIGIN+'/api/account/callback';
const SESSION='__Host-dm-session',FLOW='__Host-dm-oauth';
const encoder=new TextEncoder();
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const challenge=async s=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const cookie=(name,value,age)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
function cookies(req,name){
 const matches=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'='));
 return matches.length===1?matches[0].slice(name.length+1):'';
}
const tokenOk=v=>/^[a-f0-9]{64}$/.test(v);
const headers=()=>new Headers({'Cache-Control':'no-store, private','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
function json(body,status=200){const h=headers();h.set('Content-Type','application/json; charset=utf-8');return new Response(JSON.stringify(body),{status,headers:h});}
function redirect(path,values=[]){const h=headers();h.set('Location',path);for(const value of values)h.append('Set-Cookie',value);return new Response(null,{status:303,headers:h});}
export function accountReady(env){return String(env.ACCOUNTS_ENABLED??'').trim().toLowerCase()==='true'&&typeof env.GOOGLE_OAUTH_CLIENT_ID==='string'&&env.GOOGLE_OAUTH_CLIENT_ID.endsWith('.apps.googleusercontent.com')&&typeof env.GOOGLE_OAUTH_CLIENT_SECRET==='string'&&env.GOOGLE_OAUTH_CLIENT_SECRET.length>=16&&!!env.ACCOUNT_STORE;}
// Browsers send Origin on most POST requests. If a privacy layer omits it,
 // accept only the browser-controlled same-origin Fetch Metadata value. Never
 // fall back to Referer (this page intentionally uses Referrer-Policy: no-referrer).
const sameOrigin=req=>{
 const url=new URL(req.url),origin=req.headers.get('Origin'),site=req.headers.get('Sec-Fetch-Site');
 if(url.origin!==ORIGIN||site==='cross-site')return false;
 if(origin!==null)return origin===ORIGIN;
 return site==='same-origin';
};
async function store(env,path,data){
 const stub=env.ACCOUNT_STORE.get(env.ACCOUNT_STORE.idFromName('accounts-v1'));
 const r=await stub.fetch('https://internal'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!r.ok)throw Error('store unavailable');return r.json();
}
async function current(req,env){
 const token=cookies(req,SESSION);
 if(!tokenOk(token))return null;
 return (await store(env,'/session',{hash:await hash(token)})).user||null;
}
const langs=['en','ar','fr','es'];
const words={
 en:['Account','Create a free account or sign in with Google. Basic tools remain free without an account.','Continue with Google','Accounts are not enabled yet.','Signed in as','Sign out','Delete account and all sessions','Pricing','Guest','Free account','Pro (planned)','No payment is collected yet. Premium features and limits are not active.','Back to tools','Monthly','Yearly','Free','Sign-in could not be completed. Please try again.','Google sign-in uses your verified email and account identifier. Documents are not stored by this account system.'],
 ar:['الحساب','أنشئ حسابًا مجانيًا أو سجّل الدخول باستخدام Google. تظل الأدوات الأساسية مجانية دون حساب.','المتابعة باستخدام Google','الحسابات غير مفعّلة بعد.','تم تسجيل الدخول باسم','تسجيل الخروج','حذف الحساب وكل جلساته','الأسعار','زائر','حساب مجاني','Pro (مخطط له)','لا يتم تحصيل أي مدفوعات الآن. المزايا المدفوعة وحدودها غير مفعّلة.','العودة للأدوات','شهريًا','سنويًا','مجاني','تعذر تسجيل الدخول. حاول مرة أخرى.','يستخدم تسجيل Google بريدك المؤكد ومعرّف حسابك. لا يخزن نظام الحسابات مستنداتك.'],
 fr:['Compte','Créez un compte gratuit ou connectez-vous avec Google. Les outils de base restent gratuits sans compte.','Continuer avec Google','Les comptes ne sont pas encore activés.','Connecté en tant que','Se déconnecter','Supprimer le compte et toutes ses sessions','Tarifs','Invité','Compte gratuit','Pro (prévu)','Aucun paiement pour le moment. Les fonctions payantes et leurs limites ne sont pas actives.','Retour aux outils','Par mois','Par an','Gratuit','Connexion impossible. Réessayez.','Google utilise votre adresse vérifiée et votre identifiant. Les documents ne sont pas stockés par ce système de compte.'],
 es:['Cuenta','Crea una cuenta gratis o inicia sesión con Google. Las herramientas básicas siguen siendo gratuitas sin cuenta.','Continuar con Google','Las cuentas todavía no están activadas.','Sesión iniciada como','Cerrar sesión','Eliminar cuenta y todas sus sesiones','Precios','Invitado','Cuenta gratuita','Pro (previsto)','Todavía no se cobran pagos. Las funciones de pago y sus límites no están activos.','Volver a las herramientas','Al mes','Al año','Gratis','No se pudo iniciar sesión. Inténtalo de nuevo.','Google utiliza tu correo verificado y tu identificador. Este sistema de cuentas no almacena documentos.']
};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function language(req){const u=new URL(req.url),v=u.searchParams.get('lang');if(langs.includes(v))return v;const first=(req.headers.get('Accept-Language')||'').slice(0,2).toLowerCase();return langs.includes(first)?first:'en';}
const workspaceWords={
 en:['Sync workspace','Sync only favorites, language and theme. Your recent tools and documents stay on this device. Saving replaces the cloud copy; restoring replaces these three browser preferences.','Load cloud copy','Save browser preferences to cloud','Restore cloud copy to this browser','Clear cloud copy','No cloud copy saved.','Cloud copy loaded.','Saved.','Restored. Open tools to see changes.','Cloud copy cleared.','Cloud copy changed on another device. Load it again.','Workspace unavailable.','Confirm replacing the saved cloud preferences?','Confirm replacing your browser favorites, language and theme?','Confirm clearing the cloud copy?','Browser storage is unavailable.'],
 ar:['مزامنة مساحة العمل','تتم مزامنة المفضلة واللغة والمظهر فقط. تبقى الأدوات الأخيرة والمستندات على جهازك. الحفظ يستبدل النسخة السحابية والاستعادة تستبدل هذه الإعدادات الثلاثة في المتصفح.','تحميل النسخة السحابية','حفظ إعدادات المتصفح سحابيًا','استعادة النسخة السحابية إلى المتصفح','مسح النسخة السحابية','لا توجد نسخة سحابية محفوظة.','تم تحميل النسخة السحابية.','تم الحفظ.','تمت الاستعادة. افتح الأدوات لرؤية التغييرات.','تم مسح النسخة السحابية.','تغيرت النسخة على جهاز آخر. حمّلها مرة أخرى.','مساحة العمل غير متاحة.','هل تريد استبدال الإعدادات السحابية المحفوظة؟','هل تريد استبدال المفضلة واللغة والمظهر في هذا المتصفح؟','هل تريد مسح النسخة السحابية؟','التخزين في المتصفح غير متاح.'],
 fr:['Synchroniser l’espace de travail','Synchronisez uniquement favoris, langue et thème. Les documents et outils récents restent sur cet appareil. Enregistrer remplace la copie distante ; restaurer remplace ces trois préférences locales.','Charger la copie distante','Enregistrer les préférences locales','Restaurer la copie dans ce navigateur','Effacer la copie distante','Aucune copie distante.','Copie chargée.','Enregistré.','Restauré. Ouvrez les outils pour voir les changements.','Copie effacée.','Copie modifiée sur un autre appareil. Rechargez-la.','Espace indisponible.','Remplacer les préférences distantes ?','Remplacer les favoris, la langue et le thème de ce navigateur ?','Effacer la copie distante ?','Stockage du navigateur indisponible.'],
 es:['Sincronizar espacio de trabajo','Sincroniza solo favoritos, idioma y tema. Los documentos y herramientas recientes permanecen en este dispositivo. Guardar reemplaza la copia remota; restaurar reemplaza estas tres preferencias locales.','Cargar copia remota','Guardar preferencias del navegador','Restaurar copia en este navegador','Borrar copia remota','No hay copia remota.','Copia cargada.','Guardado.','Restaurado. Abre las herramientas para ver los cambios.','Copia borrada.','La copia cambió en otro dispositivo. Cárgala de nuevo.','Espacio no disponible.','¿Reemplazar preferencias remotas?','¿Reemplazar favoritos, idioma y tema de este navegador?','¿Borrar la copia remota?','Almacenamiento del navegador no disponible.']
};
function workspacePanel(lang){
 const w=workspaceWords[lang],buttons=['load','save','restore','clear'].map((id,i)=>'<button type="button" id="dm-sync-'+id+'"'+(i?' disabled':'')+'>'+escape(w[i+2])+'</button>').join(' ');
 return '<section id="dm-account-workspace" data-messages="'+escape(JSON.stringify(w.slice(6)))+'"><h2>'+escape(w[0])+'</h2><p>'+escape(w[1])+'</p><div class="sync-actions">'+buttons+'</div><p role="status" id="dm-sync-status"></p><pre id="dm-sync-preview" dir="auto"></pre></section><script type="module" src="/assets/js/account-workspace-ui.mjs"></script>';
}
async function workspaceRoute(req,env,p){
 const token=cookies(req,SESSION);
 if(!tokenOk(token))return json({ok:false,error:'not_signed_in'},401);
 const data={hash:await hash(token)};
 let action='/workspace';
 if(req.method==='POST'){
  if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
  if((req.headers.get('Content-Type')||'').split(';')[0].trim()!=='application/json')return json({ok:false,error:'invalid_content_type'},415);
  const reader=req.body?.getReader();if(!reader)return json({ok:false,error:'invalid_workspace'},400);
  let total=0,parts=[];
  try{
   while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>4096){await reader.cancel();return json({ok:false,error:'input_limit'},413);}parts.push(value);}
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(total);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
  let body;try{body=JSON.parse(new TextDecoder().decode(bytes));}catch{return json({ok:false,error:'invalid_workspace'},400);}
  if(!validRevision(body?.revision))return json({ok:false,error:'invalid_revision'},400);
  data.revision=body.revision;
  if(p.endsWith('/clear')){
   if(Object.keys(body).join(',')!=='revision')return json({ok:false,error:'invalid_workspace'},400);
   action='/workspace-clear';
  }else{
   if(Object.keys(body).sort().join(',')!=='revision,workspace'||!(data.workspace=validateWorkspace(body.workspace)))return json({ok:false,error:'invalid_workspace'},400);
   action='/workspace-save';
  }
 }
 const result=await store(env,action,data);
 return json(result,result.ok?200:result.error==='not_signed_in'?401:result.error==='workspace_conflict'?409:400);
}
function page(req,env,user,pricing=false){
 const lang=language(req),t=words[lang],url=new URL(req.url),p=pricing?'/pricing':'/account';
 const form=(path,label)=>'<form method="post" action="'+path+'"><button type="submit">'+escape(label)+'</button></form>';
 const content=pricing?'<div class="plans"><article><h2>'+t[8]+'</h2><strong>'+t[15]+'</strong></article><article><h2>'+t[9]+'</h2><strong>'+t[15]+'</strong></article><article><h2>'+t[10]+'</h2><strong>$'+(PLANS.pro.monthlyCents/100).toFixed(2)+' / '+t[13]+'</strong><p>$'+(PLANS.pro.annualCents/100).toFixed(2)+' / '+t[14]+'</p></article></div><p>'+t[11]+'</p>':user?'<p>'+t[4]+' <b>'+escape(user.email)+'</b></p><p>'+t[9]+'</p>'+workspacePanel(lang)+(sandboxUiReady(env)&&user.email===env.PADDLE_SANDBOX_TEST_EMAIL?'<p><a href="/api/account/billing/sandbox/page?lang='+lang+'">Paddle Sandbox</a></p>':'')+form('/api/account/logout',t[5])+(url.searchParams.get('confirm')==='delete'?form('/api/account/delete',t[6]):'<p><a href="/account?lang='+lang+'&amp;confirm=delete">'+t[6]+'</a></p>') :'<div class="dm-account-layout"><section class="dm-account-card"><p>'+t[1]+'</p>'+(accountReady(env)?form('/api/account/start',t[2]):'<p role="status">'+t[3]+'</p>')+'<a class="dm-account-back" href="/#tools">'+t[12]+'</a></section><section class="dm-account-privacy"><h2>'+({en:'Privacy',ar:'الخصوصية',fr:'Confidentialité',es:'Privacidad'}[lang])+'</h2><p>'+t[17]+'</p></section></div>';
 const title=pricing?t[7]:t[0];const h=headers();h.set('Content-Type','text/html; charset=utf-8');
 return new Response(commercialShell('<!doctype html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+' | DocMivo</title><style>:root{color-scheme:light dark}body{font:16px/1.6 system-ui,sans-serif;margin:0;background:Canvas;color:CanvasText}main{max-width:900px;margin:auto;padding:24px}nav{display:flex;gap:14px;flex-wrap:wrap}a{color:LinkText}button{font:inherit;min-height:44px;padding:10px 18px;border:1px solid ButtonText;border-radius:8px;cursor:pointer}form{margin:12px 0}.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}article{padding:18px;border:1px solid GrayText;border-radius:12px}</style></head><body><main><nav class="dm-commercial-languages">'+langs.map(l=>'<a href="'+p+'?lang='+l+'" hreflang="'+l+'">'+l.toUpperCase()+'</a>').join('')+'</nav><h1>'+title+'</h1>'+(url.searchParams.has('error')?'<p role="alert">'+t[16]+'</p>':'')+content+'</main></body></html>',lang,pricing?'pricing':'account'),{headers:h});
}
async function sandboxRoute(req,env,p,fetcher){
 if(!sandboxReady(env))return json({ok:false,error:'sandbox_disabled'},503);
 if(p==='/api/account/billing/sandbox/webhook'){
  if(req.method!=='POST')return json({ok:false,error:'method_not_allowed'},405);
  const raw=await readLimited(req,maxEventBytes);
  if(!raw)return json({ok:false,error:'input_limit'},413);
  if(!await verifyPaddleSignature(req.headers.get('Paddle-Signature'),raw,env.PADDLE_SANDBOX_WEBHOOK_SECRET))return json({ok:false,error:'invalid_signature'},401);
  let body;try{body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));}catch{return json({ok:false,error:'invalid_event'},400);}
  const event=subscriptionEvent(body,env);
  if(!event)return json({ok:false,error:'invalid_event'},400);
  if(event.ignored)return json({ok:true,result:'ignored'});
  const result=await store(env,'/sandbox-event',{event});
  // An out-of-order creation may be delivered later. Ask Paddle to retry.
  return json(result,result.ok?200:503);
 }
 if(!accountReady(env))return json({ok:false,error:'accounts_disabled'},503);
 const token=cookies(req,SESSION);
 if(!tokenOk(token))return json({ok:false,error:'not_signed_in'},401);
 const data={hash:await hash(token),testEmail:env.PADDLE_SANDBOX_TEST_EMAIL};
 const status=(r)=>r.error==='not_signed_in'?401:r.error==='sandbox_test_only'?403:r.error==='checkout_exists'?409:400;
 if(p==='/api/account/billing/sandbox/page'&&req.method==='GET'){
  if(!sandboxUiReady(env))return json({ok:false,error:'sandbox_ui_disabled'},503);
  const result=await store(env,'/sandbox-status',data);
  if(!result.ok)return json(result,status(result));
  return sandboxBillingPage(language(req),env.PADDLE_SANDBOX_CLIENT_TOKEN,headers());
 }
 if(p==='/api/account/billing/sandbox/portal'&&req.method==='POST'){
  if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
  const owner=await store(env,'/sandbox-portal-owner',data);
  if(!owner.ok)return json(owner,status(owner));
  const url=await createSandboxPortal(env,owner.customerId,owner.subscriptionId,fetcher);
  return redirect(url);
 }
 if(p==='/api/account/billing/sandbox/resume'&&req.method==='POST'){
  if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
  const owner=await store(env,'/sandbox-resume-owner',data);
  if(!owner.ok)return json(owner,status(owner));
  if(!await sandboxCheckoutResumable(env,owner.transactionId,owner.price,fetcher))return json({ok:false,error:'checkout_unavailable'},409);
  return json({ok:true,environment:'sandbox',transactionId:owner.transactionId});
 }
 if(p==='/api/account/billing/sandbox/writing'&&req.method==='POST'){
  // Separate, disabled-by-default pilot; existing anonymous writing route is unchanged.
  if(env.SANDBOX_WRITING_METERING_ENABLED!=='true')return json({ok:false,error:'sandbox_writing_disabled'},503);
  if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
  const summary=await store(env,'/test-credits',data);
  if(!summary.ok)return json(summary,status(summary));
  if(summary.remaining<1)return json({ok:false,error:'insufficient_credits'},429);
  const id=random();
  let accountingError=null;
  const result=await writingAI(req,env,async perform=>{
   return withTestCredit({id,feature:'writing_ai',call:async(path,params)=>{
    try{
     const r=await store(env,path,{...data,...params});
     if(!r.ok)accountingError=r.error||'credit_unavailable';
     return r;
    }catch(e){accountingError='credit_unavailable';throw e;}
   },perform});
  });
  if(accountingError==='insufficient_credits'||accountingError==='operation_limit')return json({ok:false,error:accountingError},429);
  if(accountingError==='not_signed_in'||accountingError==='sandbox_test_only')return json({ok:false,error:accountingError},status({error:accountingError}));
  if(accountingError)return json({ok:false,error:'credit_unavailable'},503);
  return result;
 }
 if(p==='/api/account/billing/sandbox/credits'&&req.method==='GET'){
  const result=await store(env,'/test-credits',data);return json(result,result.ok?200:status(result));
 }
 if(p==='/api/account/billing/sandbox/status'&&req.method==='GET'){
  const result=await store(env,'/sandbox-status',data);return json(result,result.ok?200:status(result));
 }
 if(p==='/api/account/billing/sandbox/checkout'&&req.method==='POST'){
  if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
  if((req.headers.get('Content-Type')||'').split(';')[0].trim()!=='application/json')return json({ok:false,error:'invalid_content_type'},415);
  const raw=await readLimited(req,512);if(!raw)return json({ok:false,error:'input_limit'},413);
  let body;try{body=JSON.parse(new TextDecoder().decode(raw));}catch{return json({ok:false,error:'invalid_request'},400);}
  if(!body||Object.keys(body).join(',')!=='interval'||!['monthly','annual'].includes(body.interval))return json({ok:false,error:'invalid_request'},400);
  const price=sandboxPrice(env,body.interval),reservation=random();
  const reserved=await store(env,'/sandbox-reserve',{...data,price,reservation});
  if(!reserved.ok)return json(reserved,status(reserved));
  // Keep ambiguous reservations locked; never automatically create a duplicate
  // transaction after a timeout or uncertain provider response.
  const transactionId=await createSandboxTransaction(env,price,fetcher);
  const recorded=await store(env,'/sandbox-record',{...data,reservation,transactionId});
  if(!recorded.ok)return json({ok:false,error:'sandbox_reconciliation_required'},503);
  return json({ok:true,environment:'sandbox',transactionId});
 }
 return json({ok:false,error:'not_found'},404);
}
async function commercialFinanceRoute(req,env){
 if(!['GET','POST'].includes(req.method))return json({ok:false,error:'method_not_allowed'},405);
 if(!accountReady(env)||!adminConfigured(env))return json({ok:false,error:'not_found'},404);
 const token=cookies(req,SESSION);
 if(!tokenOk(token))return json({ok:false,error:'not_signed_in'},401);
 const auth={hash:await hash(token),adminSub:env.COMMERCIAL_ADMIN_GOOGLE_SUB};
 const u=new URL(req.url),now=Date.now();
 let month=u.searchParams.get('month')??new Date(now).toISOString().slice(0,7),currency=u.searchParams.get('currency')??'USD',lang=language(req);
 if(req.method==='GET'){
  if(!validPeriod(month,currency,now))return json({ok:false,error:'invalid_finance'},400);
  const format=u.searchParams.get('format');
  if(u.searchParams.getAll('format').length>1||(format!==null&&format!=='csv'))return json({ok:false,error:'invalid_finance'},400);
  if(format==='csv'){
   const r=await store(env,'/commercial-finance-export',{...auth,month,currency});
   if(!r.ok)return json({ok:false,error:'admin_denied'},403);
   const h=headers();h.set('Content-Type','text/csv; charset=utf-8');h.set('Content-Disposition','attachment; filename="docmivo-cash-'+month+'-'+currency+'.csv"');
   return new Response(financeCsv(r.snapshot),{headers:h});
  }
  const r=await store(env,'/commercial-finance-read',{...auth,month,currency});
  return r.ok?financePage(lang,r.snapshot,headers(),{now}):json({ok:false,error:'admin_denied'},403);
 }
 if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
 if((req.headers.get('Content-Type')||'').split(';')[0].trim()!=='application/x-www-form-urlencoded')return json({ok:false,error:'invalid_content_type'},415);
 const raw=await readLimited(req,2048);if(!raw)return json({ok:false,error:'input_limit'},413);
 const form=new URLSearchParams(new TextDecoder().decode(raw));
 const keys=['lang','month','currency','revision','confirmed',...financeFields];
 if([...form.keys()].length!==keys.length||keys.some(k=>form.getAll(k).length!==1)||form.get('confirmed')!=='yes')return json({ok:false,error:'invalid_finance'},400);
 month=form.get('month');currency=form.get('currency');lang=langs.includes(form.get('lang'))?form.get('lang'):'en';
 const revision=form.get('revision');
 if(!validPeriod(month,currency,now)||!/^\d{1,3}$/.test(revision))return json({ok:false,error:'invalid_finance'},400);
 let amounts;try{amounts=Object.fromEntries(financeFields.map(k=>[k,parseMoney(form.get(k))]));}catch{return json({ok:false,error:'invalid_amount'},400);}
 const r=await store(env,'/commercial-finance-save',{...auth,month,currency,revision:Number(revision),amounts});
 if(r.ok)return financePage(lang,r.snapshot,headers(),{saved:true,now});
 if(r.error==='finance_conflict'){
  const latest=await store(env,'/commercial-finance-read',{...auth,month,currency});
  if(latest.ok)return financePage(lang,latest.snapshot,headers(),{conflict:true,now});
 }
 return json({ok:false,error:r.error==='admin_denied'?'admin_denied':r.error},r.error==='admin_denied'?403:400);
}
async function commercialAdminRoute(req,env,p){
 if(req.method!=='GET')return json({ok:false,error:'method_not_allowed'},405);
 if(!accountReady(env)||!adminConfigured(env))return json({ok:false,error:'not_found'},404);
 const token=cookies(req,SESSION);
 if(!tokenOk(token))return json({ok:false,error:'not_signed_in'},401);
 const result=await store(env,'/commercial-admin-metrics',{hash:await hash(token),adminSub:env.COMMERCIAL_ADMIN_GOOGLE_SUB});
 if(!result.ok)return json({ok:false,error:'admin_denied'},403);
 return p==='/admin/commercial'?commercialAdminPage(language(req),result.metrics,headers()):json(result);
}
export async function accountRoute(req,env,fetcher=fetch){
 const u=new URL(req.url),p=u.pathname.replace(/\/$/,'');
 if(u.origin!==ORIGIN){
  if((p==='/account'||p==='/pricing')&&req.method==='GET')return page(req,{ACCOUNTS_ENABLED:'false'},null,p==='/pricing');
  return json({ok:false,error:'canonical_origin_required'},403);
 }
 try{
  if(p==='/admin/commercial/finance')return await commercialFinanceRoute(req,env);
  if(p==='/admin/commercial'||p==='/api/account/admin/metrics')return await commercialAdminRoute(req,env,p);
  if((p==='/account'||p==='/pricing')&&req.method==='GET')return page(req,env,accountReady(env)?await current(req,env):null,p==='/pricing');
  if(p==='/api/account/status'&&req.method==='GET')return json({ok:true,configured:accountReady(env),user:accountReady(env)?await current(req,env):null,billing:false,plans:PLANS});
  if(p.startsWith('/api/account/billing/sandbox/'))return await sandboxRoute(req,env,p,fetcher);
  if(!accountReady(env))return json({ok:false,error:'accounts_disabled'},503);
  if((p==='/api/account/workspace'&&['GET','POST'].includes(req.method))||(p==='/api/account/workspace/clear'&&req.method==='POST'))return await workspaceRoute(req,env,p);
  if(p==='/api/account/start'&&req.method==='POST'){
   if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
   const state=random(),verifier=random(),url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
   for(const [k,v] of Object.entries({client_id:env.GOOGLE_OAUTH_CLIENT_ID,redirect_uri:CALLBACK,response_type:'code',scope:'openid email',state,code_challenge:await challenge(verifier),code_challenge_method:'S256'}))url.searchParams.set(k,v);
   return redirect(url.toString(),[cookie(FLOW,state+'.'+verifier,600)]);
  }
  if(p==='/api/account/callback'&&req.method==='GET'){
   const [state,verifier,extra]=cookies(req,FLOW).split('.'),code=u.searchParams.get('code');
   const bad=()=>redirect('/account?error=signin',[cookie(FLOW,'',0)]);
   if(extra!==undefined||!tokenOk(state||'')||!tokenOk(verifier||'')||u.searchParams.getAll('state').length!==1||state!==u.searchParams.get('state')||!code||code.length>2048||u.searchParams.has('error'))return bad();
   const result=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GOOGLE_OAUTH_CLIENT_ID,client_secret:env.GOOGLE_OAUTH_CLIENT_SECRET,code,code_verifier:verifier,redirect_uri:CALLBACK,grant_type:'authorization_code'})});
   if(!result.ok)return bad();const {access_token}=await result.json();
   if(typeof access_token!=='string'||access_token.length>4096||!/^[A-Za-z0-9._~+\/=-]+$/.test(access_token))return bad();
   const profile=await fetcher('https://openidconnect.googleapis.com/v1/userinfo',{redirect:'manual',headers:{Authorization:'Bearer '+access_token}});
   if(!profile.ok)return bad();const user=await profile.json();
   if(user.email_verified!==true||typeof user.sub!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(user.sub)||typeof user.email!=='string'||user.email.length>254||!user.email.includes('@'))return bad();
   const token=random();await store(env,'/login',{hash:await hash(token),sub:user.sub,email:user.email});
   const previous=cookies(req,SESSION);if(tokenOk(previous))await store(env,'/logout',{hash:await hash(previous)});
   return redirect('/account',[cookie(FLOW,'',0),cookie(SESSION,token,604800)]);
  }
  if((p==='/api/account/logout'||p==='/api/account/delete')&&req.method==='POST'){
   if(!sameOrigin(req))return json({ok:false,error:'origin_denied'},403);
   const token=cookies(req,SESSION);if(tokenOk(token))await store(env,p.endsWith('/delete')?'/delete':'/logout',{hash:await hash(token)});
   return redirect('/account',[cookie(SESSION,'',0)]);
  }
  return json({ok:false,error:'not_found'},404);
 }catch{return json({ok:false,error:'account_unavailable'},503);}
}
