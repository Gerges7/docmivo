// Loaded only on the authenticated sandbox billing page.
const root=document.getElementById('dm-sandbox');
if(root){
 const token=root.dataset.token,m=JSON.parse(root.dataset.messages),byId=id=>document.getElementById('dm-'+id);
 const monthly=byId('monthly'),annual=byId('annual'),resume=byId('resume'),refresh=byId('refresh'),portal=byId('portal'),state=byId('billing-status'),message=byId('billing-message');
 const endpoint='/api/account/billing/sandbox/';
 let snapshot=null,busy=false,checkoutOpen=false,sdkPromise=null;
 const validTxn=x=>typeof x==='string'&&/^txn_[a-z0-9]{26}$/.test(x);
 function render(){
  const blocked=busy||checkoutOpen||!snapshot;
  monthly.disabled=annual.disabled=blocked||!!snapshot?.pending||!!snapshot?.transactionId||!!snapshot?.subscription;
  resume.disabled=blocked||!validTxn(snapshot?.transactionId)||!!snapshot?.subscription;
  portal.disabled=blocked||!snapshot?.subscription;
  refresh.disabled=busy||checkoutOpen;
  state.textContent=snapshot?.subscription?(m[5]+': '+snapshot.subscription.status+(snapshot.subscription.testActive?' (Sandbox)':'')):snapshot?.pending?m[1]:snapshot?.transactionId?m[2]:m[0];
 }
 async function request(path,body){
  const res=await fetch(endpoint+path,body===undefined?{cache:'no-store',credentials:'same-origin'}:{method:'POST',cache:'no-store',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!res.ok)throw Error('unavailable');
  const result=await res.json();if(!result.ok||result.environment!=='sandbox')throw Error('invalid_response');return result;
 }
 async function updateCredits(){
  const panel=document.getElementById('dm-test-credits');if(!panel)return;
  const labels=JSON.parse(panel.dataset.labels),msg=byId('credit-message');
  try{
   const c=await request('credits');
   if(!['free','pro'].includes(c.plan)||!['limit','spent','reserved','remaining','resetAt'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0))throw Error('invalid credits');
   const format=new Intl.NumberFormat(document.documentElement.lang);
   byId('credit-plan').textContent=labels[c.plan==='pro'?2:1];
   for(const k of ['limit','spent','reserved','remaining'])byId('credit-'+k).textContent=format.format(c[k]);
   byId('credit-reset').textContent=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(c.resetAt));
   msg.textContent='';
  }catch{
   for(const k of ['plan','limit','spent','reserved','remaining','reset'])byId('credit-'+k).textContent='—';
   msg.textContent=labels[0];
  }
 }
 async function update(){snapshot=await request('status');render();await updateCredits();}

 async function task(fn){
  if(busy||checkoutOpen)return;
  busy=true;message.textContent='';render();
  try{await fn();}catch{snapshot=null;message.textContent=m[4];}finally{busy=false;render();}
 }
 function sdk(){
  if(!/^test_[A-Za-z0-9_-]{16,200}$/.test(token))throw Error('sandbox_token_required');
  if(!sdkPromise)sdkPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://cdn.paddle.com/paddle/v2/paddle.js';
   script.onload=()=>{try{
    const paddle=window.Paddle;paddle.Environment.set('sandbox');
    paddle.Initialize({token,eventCallback(event){
     if(event.name==='checkout.completed'){message.textContent=m[3];}
     if(event.name==='checkout.closed'){checkoutOpen=false;render();task(update);}
    }});resolve(paddle);
   }catch(e){reject(e);}};
   script.onerror=()=>reject(Error('sdk_unavailable'));document.head.append(script);
  }).catch(e=>{sdkPromise=null;throw e;});
  return sdkPromise;
 }
 async function open(interval){
  const paddle=await sdk();
  const result=await request(interval?'checkout':'resume',interval?{interval}:{});
  if(!validTxn(result.transactionId))throw Error('invalid_transaction');
  checkoutOpen=true;render();
  try{paddle.Checkout.open({transactionId:result.transactionId,settings:{displayMode:'overlay'}});}
  catch(e){checkoutOpen=false;throw e;}
 }
 monthly.addEventListener('click',()=>task(()=>open('monthly')));
 annual.addEventListener('click',()=>task(()=>open('annual')));
 resume.addEventListener('click',()=>task(()=>open(null)));
 refresh.addEventListener('click',()=>task(update));
 // No checkout auto-open, and browser events never activate paid access.
 render();task(update);
}
