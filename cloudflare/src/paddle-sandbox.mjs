// Paddle Billing sandbox only. No live endpoint, checkout UI, or production entitlement.
const enc=new TextEncoder();
const id=(v,p)=>typeof v==='string'&&new RegExp('^'+p+'_[a-z0-9]{26}$').test(v);
export const validPrice=v=>id(v,'pri');
export const validTransaction=v=>id(v,'txn');
export const validSubscription=v=>id(v,'sub');
export const validCustomer=v=>id(v,'ctm');
export const validEvent=v=>id(v,'evt');
export const maxEventBytes=256*1024;
export function sandboxReady(env){
 return env.BILLING_SANDBOX_ENABLED==='true'&&typeof env.PADDLE_SANDBOX_API_KEY==='string'&&env.PADDLE_SANDBOX_API_KEY.length>=20&&typeof env.PADDLE_SANDBOX_WEBHOOK_SECRET==='string'&&env.PADDLE_SANDBOX_WEBHOOK_SECRET.length>=16&&validPrice(env.PADDLE_SANDBOX_MONTHLY_PRICE)&&validPrice(env.PADDLE_SANDBOX_ANNUAL_PRICE)&&env.PADDLE_SANDBOX_MONTHLY_PRICE!==env.PADDLE_SANDBOX_ANNUAL_PRICE&&typeof env.PADDLE_SANDBOX_TEST_EMAIL==='string'&&env.PADDLE_SANDBOX_TEST_EMAIL.includes('@');
}
export function sandboxPrice(env,interval){
 return interval==='monthly'?env.PADDLE_SANDBOX_MONTHLY_PRICE:interval==='annual'?env.PADDLE_SANDBOX_ANNUAL_PRICE:null;
}
const hexBytes=s=>new Uint8Array(s.match(/../g).map(x=>parseInt(x,16)));
export async function verifyPaddleSignature(header,raw,secret,now=Date.now()){
 if(typeof header!=='string'||header.length>1024||!(raw instanceof Uint8Array)||raw.length>maxEventBytes||typeof secret!=='string'||secret.length<16)return false;
 const parts=header.split(';').map(x=>x.trim()),timestamps=parts.filter(x=>x.startsWith('ts=')),signatures=parts.filter(x=>x.startsWith('h1=')).map(x=>x.slice(3));
 if(timestamps.length!==1||signatures.length<1||signatures.length>4||parts.length!==1+signatures.length||!signatures.every(s=>/^[a-f0-9]{64}$/i.test(s)))return false;
 const ts=timestamps[0].slice(3);
 if(!/^\d{10}$/.test(ts)||Math.abs(now-Number(ts)*1000)>5000)return false;
 const prefix=enc.encode(ts+':'),signed=new Uint8Array(prefix.length+raw.length);signed.set(prefix);signed.set(raw,prefix.length);
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 for(const sig of signatures)if(await crypto.subtle.verify('HMAC',key,hexBytes(sig),signed))return true;
 return false;
}
const types=new Set(['subscription.created','subscription.updated','subscription.activated','subscription.canceled','subscription.paused','subscription.resumed','subscription.past_due','subscription.trialing','subscription.imported']);
const statuses=new Set(['active','trialing','past_due','paused','canceled']);
const time=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z$/.test(v)?Date.parse(v):NaN;
export function subscriptionEvent(event,env,now=Date.now()){
 if(!types.has(event?.event_type))return {ignored:true};
 const d=event.data,occurred=time(event.occurred_at);
 if(!validEvent(event.event_id)||!Number.isSafeInteger(occurred)||occurred>now+60000||!validSubscription(d?.id)||!validCustomer(d?.customer_id)||!statuses.has(d?.status))return null;
 const created=event.event_type==='subscription.created';
 if(created&&!validTransaction(d.transaction_id))return null;
 // A signed change away from a known price revokes sandbox access rather than
 // retaining an obsolete active entitlement. Never trust custom_data for identity.
 const p=d.items?.length===1&&d.items[0].quantity===1?d.items[0].price?.id:null;
 const price=validPrice(p)?p:null;
 const approved=price===env.PADDLE_SANDBOX_MONTHLY_PRICE||price===env.PADDLE_SANDBOX_ANNUAL_PRICE;
 const expiry=time(d.current_billing_period?.ends_at);
 const active=d.status==='active'&&approved&&Number.isSafeInteger(expiry)&&expiry>now&&expiry<=now+370*86400000;
 return {eventId:event.event_id,occurred,subscriptionId:d.id,customerId:d.customer_id,transactionId:created?d.transaction_id:null,price,status:d.status,expiresAt:active?expiry:0,active,created};
}
export async function readLimited(req,max){
 const reader=req.body?.getReader();if(!reader)return null;
 const parts=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return null;}parts.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.byteLength;}return bytes;
}
export async function createSandboxTransaction(env,price,fetcher=fetch){
 if(!sandboxReady(env)||![env.PADDLE_SANDBOX_MONTHLY_PRICE,env.PADDLE_SANDBOX_ANNUAL_PRICE].includes(price))throw Error('sandbox_disabled');
 const result=await fetcher('https://sandbox-api.paddle.com/transactions',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+env.PADDLE_SANDBOX_API_KEY,'Content-Type':'application/json','Paddle-Version':'1'},body:JSON.stringify({items:[{price_id:price,quantity:1}],collection_mode:'automatic',currency_code:'USD'}),signal:AbortSignal.timeout(15000)});
 if(!result.ok)throw Error('sandbox_transaction_failed');
 const d=(await result.json()).data;
 if(!validTransaction(d?.id)||!['draft','ready'].includes(d.status)||d.collection_mode!=='automatic'||d.items?.length!==1||d.items[0].price?.id!==price||d.items[0].quantity!==1)throw Error('invalid_sandbox_transaction');
 // Return only the ID to trusted server code; browser checkout is a later gate.
 return d.id;
}

export function sandboxUiReady(env){
 return sandboxReady(env)&&/^test_[A-Za-z0-9_-]{16,200}$/.test(env.PADDLE_SANDBOX_CLIENT_TOKEN||'');
}
export function validSandboxPortalUrl(value){
 if(typeof value!=='string'||value.length>4096)return false;
 try{const u=new URL(value);return u.origin==='https://sandbox-customer-portal.paddle.com'&&!u.username&&!u.password&&!u.hash&&/^\/cpl_[a-z0-9]{26}\/?$/.test(u.pathname);}catch{return false;}
}
export async function createSandboxPortal(env,customerId,subscriptionId,fetcher=fetch){
 if(!sandboxReady(env)||!validCustomer(customerId)||!validSubscription(subscriptionId))throw Error('sandbox_disabled');
 const r=await fetcher('https://sandbox-api.paddle.com/customers/'+customerId+'/portal-sessions',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+env.PADDLE_SANDBOX_API_KEY,'Content-Type':'application/json','Paddle-Version':'1'},body:JSON.stringify({subscription_ids:[subscriptionId]}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('sandbox_portal_failed');
 const d=(await r.json()).data;
 const url=d?.urls?.general?.overview;
 if(d?.customer_id!==customerId||!validSandboxPortalUrl(url))throw Error('invalid_sandbox_portal');
 return url;
}
export async function sandboxCheckoutResumable(env,transactionId,price,fetcher=fetch){
 if(!sandboxReady(env)||!validTransaction(transactionId)||![env.PADDLE_SANDBOX_MONTHLY_PRICE,env.PADDLE_SANDBOX_ANNUAL_PRICE].includes(price))return false;
 const r=await fetcher('https://sandbox-api.paddle.com/transactions/'+transactionId,{redirect:'manual',headers:{Authorization:'Bearer '+env.PADDLE_SANDBOX_API_KEY,'Paddle-Version':'1'},signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('sandbox_transaction_failed');
 const d=(await r.json()).data;
 return d?.id===transactionId&&['draft','ready'].includes(d.status)&&d.collection_mode==='automatic'&&d.items?.length===1&&d.items[0].price?.id===price&&d.items[0].quantity===1;
}
