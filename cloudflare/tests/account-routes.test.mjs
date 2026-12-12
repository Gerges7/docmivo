import test from 'node:test';
import assert from 'node:assert/strict';
import {accountRoute,accountReady} from '../src/account-routes.mjs';
import {PLANS,effectivePlan,billingAvailable} from '../src/saas-plans.mjs';
const base='https://getdocmivo.com';
const make=(path,init={})=>new Request(base+path,init);
const env={ACCOUNTS_ENABLED:'true',GOOGLE_OAUTH_CLIENT_ID:'test.apps.googleusercontent.com',GOOGLE_OAUTH_CLIENT_SECRET:'synthetic-secret-not-for-deployment',ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{const data=JSON.parse(init.body);assert.match(data.hash,/^[a-f0-9]{64}$/);return Response.json({ok:true,user:null});}})}};
const post={method:'POST',headers:{Origin:base}};
test('plans are server-owned and billing is inactive',()=>{
 assert.equal(PLANS.pro.monthlyCents,499);assert.equal(PLANS.pro.annualCents,3999);
 assert.equal(effectivePlan({status:'active',expiresAt:Date.now()+10000}), 'free');
 assert.equal(effectivePlan({verified:true,status:'active',expiresAt:Date.now()-1}), 'free');
 assert.equal(billingAvailable(),false);
});
test('disabled state has no active signup or payment and keeps tools accessible',async()=>{
 assert.equal(accountReady({}),false);
 const r=await accountRoute(make('/api/account/status'),{});assert.deepEqual((await r.json()).configured,false);
 assert.equal((await accountRoute(make('/api/account/start',post),{})).status,503);
 for(const lang of ['ar','en','fr','es']){
  const p=await accountRoute(make('/pricing?lang='+lang),{});
  const text=await p.text();assert.match(text,new RegExp('lang="'+lang+'"'));assert.match(text,/\$4\.99/);assert.match(text,/\$39\.99/);assert.doesNotMatch(text,/checkout/i);
  assert.match(p.headers.get('Cache-Control'),/no-store/);
 }
});
test('Google flow uses state, PKCE and secure host-only cookie; rejects CSRF',async()=>{
 assert.equal((await accountRoute(make('/api/account/start',{method:'POST',headers:{Origin:'https://evil.test','Sec-Fetch-Site':'same-origin'}}),env)).status,403);
 assert.equal((await accountRoute(make('/api/account/start',{method:'POST',headers:{'Sec-Fetch-Site':'same-origin'}}),env)).status,303,'same-origin browser metadata is a safe fallback when Origin is omitted');
 assert.equal((await accountRoute(make('/api/account/start',{method:'POST',headers:{'Sec-Fetch-Site':'cross-site'}}),env)).status,403);
 assert.equal((await accountRoute(make('/api/account/start',{method:'POST'}),env)).status,403,'missing Origin and Fetch Metadata must fail closed');
 const r=await accountRoute(make('/api/account/start',post),env);assert.equal(r.status,303);
 const target=new URL(r.headers.get('Location'));assert.equal(target.origin,'https://accounts.google.com');assert.equal(target.searchParams.get('code_challenge_method'),'S256');assert.equal(target.searchParams.get('scope'),'openid email');
 assert.match(r.headers.get('Set-Cookie'),/__Host-dm-oauth=[a-f0-9]{64}\.[a-f0-9]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=600/);
 const fail=await accountRoute(make('/api/account/callback?code=x&state=wrong'),env,()=>{throw Error('must not call provider')});assert.equal(fail.headers.get('Location'),'/account?error=signin');
});
test('verified provider callback creates hashed session, rejects unverified email',async()=>{
 const flow=await accountRoute(make('/api/account/start',post),env),state=new URL(flow.headers.get('Location')).searchParams.get('state'),cookie=flow.headers.get('Set-Cookie').split(';')[0];
 let calls=0,stored;
 const e={...env,ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{stored=JSON.parse(init.body);assert.equal(url,'https://internal/login');return Response.json({ok:true});}})}};
 const provider=async(url,init)=>{
  calls++;assert.equal(init.redirect,'manual');
  if(url.includes('/token')){assert.equal(init.body.get('code_verifier'),cookie.split('.')[1]);return Response.json({access_token:'synthetic-access-token'});}
  assert.equal(init.headers.Authorization,'Bearer synthetic-access-token');return Response.json({sub:'12345',email:'test@example.test',email_verified:true});
 };
 const r=await accountRoute(make('/api/account/callback?code=synthetic&state='+state,{headers:{Cookie:cookie}}),e,provider);
 assert.equal(calls,2);assert.equal(r.status,303);assert.equal(r.headers.get('Location'),'/account');
 const session=r.headers.get('Set-Cookie').match(/__Host-dm-session=([a-f0-9]{64})/)[1];
 assert.notEqual(session,stored.hash);assert.equal(stored.sub,'12345');assert.equal(stored.email,'test@example.test');
 const bad=await accountRoute(make('/api/account/callback?code=synthetic&state='+state,{headers:{Cookie:cookie}}),e,async url=>Response.json(url.includes('/token')?{access_token:'synthetic-access-token'}:{sub:'12345',email:'test@example.test',email_verified:false}));
 assert.equal(bad.headers.get('Location'),'/account?error=signin');
});
test('logout/delete require same-origin POST; noncanonical preview cannot authenticate',async()=>{
 for(const route of ['logout','delete']){
  assert.equal((await accountRoute(make('/api/account/'+route,{method:'POST'}),env)).status,403);
  assert.equal((await accountRoute(make('/api/account/'+route,post),env)).status,303);
 }
 assert.equal((await accountRoute(new Request('https://preview.example.test/api/account/start',post),env)).status,403);
 const preview=await accountRoute(new Request('https://preview.example.test/account'),env);assert.match(await preview.text(),/Accounts are not enabled yet/);
});

test('workspace rejects anonymous, cross-origin, oversized and non-preference payloads',async()=>{
 const auth='__Host-dm-session='+'a'.repeat(64),headers={Cookie:auth,Origin:base,'Content-Type':'application/json'};
 assert.equal((await accountRoute(make('/api/account/workspace'),env)).status,401);
 const body={revision:0,workspace:{favorites:['merge-pdf'],language:'en',theme:'dark'}};
 const req=(obj,h=headers)=>make('/api/account/workspace',{method:'POST',headers:h,body:JSON.stringify(obj)});
 assert.equal((await accountRoute(req(body,{...headers,Origin:'https://evil.test'}),env)).status,403);
 assert.equal((await accountRoute(req({...body,filename:'secret.pdf'}),env)).status,400);
 assert.equal((await accountRoute(req({...body,workspace:{...body.workspace,history:[]}}),env)).status,400);
 assert.equal((await accountRoute(req({...body,filename:'x'.repeat(5000)}),env)).status,413);
 const e={...env,ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  assert.equal(url,'https://internal/workspace-save');const sent=JSON.parse(init.body);
  assert.deepEqual(sent.workspace,body.workspace);assert.equal(sent.revision,0);return Response.json({ok:false,error:'workspace_conflict'});
 }})}};
 assert.equal((await accountRoute(req(body),e)).status,409);
});

test('billing sandbox disabled by default and only signed webhook or same-origin test account may proceed',async()=>{
 const path='/api/account/billing/sandbox/';
 const auth='__Host-dm-session='+'a'.repeat(64),headers={Cookie:auth,Origin:base,'Content-Type':'application/json'};
 const body=JSON.stringify({interval:'monthly'});
 assert.equal((await accountRoute(make(path+'checkout',{method:'POST',headers,body}),env)).status,503);
 const e={...env,BILLING_SANDBOX_ENABLED:'true',PADDLE_SANDBOX_API_KEY:'synthetic-key-not-real-123456',PADDLE_SANDBOX_WEBHOOK_SECRET:'synthetic-secret-not-real',PADDLE_SANDBOX_MONTHLY_PRICE:'pri_'+'m'.repeat(26),PADDLE_SANDBOX_ANNUAL_PRICE:'pri_'+'a'.repeat(26),PADDLE_SANDBOX_TEST_EMAIL:'test@example.test'};
 assert.equal((await accountRoute(make(path+'webhook',{method:'POST',body:'{}'}),e)).status,401);
 assert.equal((await accountRoute(make(path+'status'),e)).status,401);
 assert.equal((await accountRoute(make(path+'checkout',{method:'POST',headers:{...headers,Origin:'https://evil.test'},body}),e)).status,403);
 assert.equal((await accountRoute(make(path+'checkout',{method:'POST',headers,body:JSON.stringify({interval:'monthly',price:'forged'})}),e)).status,400);
});

test('sandbox billing page and portal require configured tester; no browser-supplied billing identity',async()=>{
 const p='/api/account/billing/sandbox/',auth='__Host-dm-session='+'a'.repeat(64),headers={Cookie:auth,Origin:base};
 const customer='ctm_'+'c'.repeat(26),sub='sub_'+'s'.repeat(26);
 const e={...env,BILLING_SANDBOX_ENABLED:'true',PADDLE_SANDBOX_API_KEY:'synthetic-key-not-real-123456',PADDLE_SANDBOX_WEBHOOK_SECRET:'synthetic-secret-not-real',PADDLE_SANDBOX_MONTHLY_PRICE:'pri_'+'m'.repeat(26),PADDLE_SANDBOX_ANNUAL_PRICE:'pri_'+'a'.repeat(26),PADDLE_SANDBOX_TEST_EMAIL:'test@example.test',PADDLE_SANDBOX_CLIENT_TOKEN:'test_'+'a'.repeat(32),ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  const data=JSON.parse(init.body);assert.equal(data.testEmail,'test@example.test');
  assert.deepEqual(Object.keys(data).sort(),['hash','testEmail']);
  return Response.json(url.endsWith('/sandbox-portal-owner')?{ok:true,customerId:customer,subscriptionId:sub}:{ok:true,environment:'sandbox',transactionId:null,subscription:null});
 }})}};
 assert.equal((await accountRoute(make(p+'page'),e)).status,401);
 assert.equal((await accountRoute(make(p+'page',{headers}),{...e,PADDLE_SANDBOX_CLIENT_TOKEN:'live_'+'a'.repeat(32)})).status,503);
 for(const lang of ['ar','en','fr','es']){
  const r=await accountRoute(make(p+'page?lang='+lang,{headers}),e);assert.equal(r.status,200);
  assert.match(r.headers.get('Cache-Control'),/no-store/);const html=await r.text();
  assert.match(html,new RegExp('lang="'+lang+'"'));assert.match(html,/sandbox-billing-ui\.mjs/);
  assert.doesNotMatch(html,/synthetic-key-not-real/);assert.doesNotMatch(html,/synthetic-secret-not-real/);
 }
 const url='https://sandbox-customer-portal.paddle.com/cpl_'+'a'.repeat(26)+'?action=overview&token=synthetic';
 assert.equal((await accountRoute(make(p+'portal',{method:'POST',headers:{...headers,Origin:'https://evil.test'}}),e)).status,403);
 const portal=await accountRoute(make(p+'portal',{method:'POST',headers}),e,async(u,init)=>{
  assert.equal(u,'https://sandbox-api.paddle.com/customers/'+customer+'/portal-sessions');
  assert.deepEqual(JSON.parse(init.body),{subscription_ids:[sub]});
  return Response.json({data:{customer_id:customer,urls:{general:{overview:url}}}});
 });
 assert.equal(portal.status,303);assert.equal(portal.headers.get('Location'),url);
 assert.match(portal.headers.get('Cache-Control'),/no-store/);
});

test('sandbox credit balance is read-only and guarded by the configured tester session',async()=>{
 const p='/api/account/billing/sandbox/credits',cookie='__Host-dm-session='+'a'.repeat(64);
 const e={...env,BILLING_SANDBOX_ENABLED:'true',PADDLE_SANDBOX_API_KEY:'synthetic-key-not-real-123456',PADDLE_SANDBOX_WEBHOOK_SECRET:'synthetic-secret-not-real',PADDLE_SANDBOX_MONTHLY_PRICE:'pri_'+'m'.repeat(26),PADDLE_SANDBOX_ANNUAL_PRICE:'pri_'+'a'.repeat(26),PADDLE_SANDBOX_TEST_EMAIL:'test@example.test',ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  assert.equal(url,'https://internal/test-credits');
  assert.deepEqual(Object.keys(JSON.parse(init.body)).sort(),['hash','testEmail']);
  return Response.json({ok:true,environment:'sandbox',plan:'free',limit:20,spent:0,reserved:0,remaining:20});
 }})}};
 assert.equal((await accountRoute(make(p),env)).status,503);
 assert.equal((await accountRoute(make(p),e)).status,401);
 const r=await accountRoute(make(p+'?plan=pro&limit=9999',{headers:{Cookie:cookie}}),e);
 assert.equal(r.status,200);assert.equal((await r.json()).remaining,20);
 assert.equal((await accountRoute(make(p,{method:'POST',headers:{Cookie:cookie,Origin:base},body:'{}'}),e)).status,404);
 assert.equal((await accountRoute(make('/api/account/billing/sandbox/test-credit-reserve',{method:'POST',headers:{Cookie:cookie,Origin:base},body:'{}'}),e)).status,404);
});

test('commercial admin is private, read-only and uses configured subject rather than browser claims',async()=>{
 const path='/api/account/admin/metrics',cookie='__Host-dm-session='+'a'.repeat(64);
 const metrics={asOf:Date.now(),month:'2026-12',accounts:{total:2,newThisMonth:1,withLiveSession:1,withCloudWorkspace:0},sandbox:{checkouts:1,pendingReservations:0,activeSubscriptions:1,subscriptionStates:[{status:'active',count:1}],creditsByFeature:[{feature:'office_conversion',operations:1,spent:3,reserved:0,released:0}]},production:{billingEnabled:false,paidSubscribers:0,subscriptionRevenue:null,advertisingRevenue:null,providerCost:null,profit:null}};
 let deny=false;
 const e={...env,COMMERCIAL_ADMIN_ENABLED:'true',COMMERCIAL_ADMIN_GOOGLE_SUB:'owner-sub',ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  assert.equal(url,'https://internal/commercial-admin-metrics');
  const data=JSON.parse(init.body);assert.deepEqual(Object.keys(data).sort(),['adminSub','hash']);assert.equal(data.adminSub,'owner-sub');assert.match(data.hash,/^[a-f0-9]{64}$/);
  return Response.json(deny?{ok:false,error:'admin_denied'}:{ok:true,metrics});
 }})}};
 assert.equal((await accountRoute(make(path,{headers:{Cookie:cookie}}),env)).status,404);
 assert.equal((await accountRoute(make(path),e)).status,401);
 assert.equal((await accountRoute(make(path,{method:'POST',headers:{Cookie:cookie,Origin:base},body:'{}'}),e)).status,405);
 assert.equal((await accountRoute(new Request('https://preview.example.test'+path,{headers:{Cookie:cookie}}),e)).status,403);
 const r=await accountRoute(make(path+'?adminSub=attacker&role=admin',{headers:{Cookie:cookie}}),e);assert.equal(r.status,200);assert.equal((await r.json()).metrics.production.subscriptionRevenue,null);assert.match(r.headers.get('Cache-Control'),/no-store/);
 for(const lang of ['ar','en','fr','es']){
  const page=await accountRoute(make('/admin/commercial?lang='+lang,{headers:{Cookie:cookie}}),e);
  assert.equal(page.status,200);assert.match(page.headers.get('X-Robots-Tag'),/noindex/);assert.equal(page.headers.get('X-Frame-Options'),'DENY');
  const html=await page.text();assert.match(html,new RegExp('lang="'+lang+'"'));assert.match(html,/<script src="\/assets\/js\/commercial-theme\.js"><\/script>/);assert.doesNotMatch(html.replace('<script src="/assets/js/commercial-theme.js"></script>',''),/<script|owner-sub|googleusercontent/);
 }
 deny=true;assert.equal((await accountRoute(make(path,{headers:{Cookie:cookie}}),e)).status,403);
});

test('cash register writes require same origin, explicit confirmation, strict fields and verified admin',async()=>{
 const p='/admin/commercial/finance',cookie='__Host-dm-session='+'a'.repeat(64),month=new Date().toISOString().slice(0,7),headers={Cookie:cookie,Origin:base,'Content-Type':'application/x-www-form-urlencoded'};
 const amounts={subscriptions:0,advertising:12345,infrastructure:500,providers:1000,other:null};
 const snapshot={month,currency:'USD',revision:1,amounts,history:[]};
 let calls=0;
 const e={...env,COMMERCIAL_ADMIN_ENABLED:'true',COMMERCIAL_ADMIN_GOOGLE_SUB:'owner-sub',ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  calls++;const data=JSON.parse(init.body);assert.equal(data.adminSub,'owner-sub');assert.equal(data.month,month);assert.equal(data.currency,'USD');
  if(url.endsWith('-save')){assert.equal(data.revision,0);assert.deepEqual(data.amounts,amounts);}
  return Response.json({ok:true,snapshot});
 }})}};
 const form={lang:'ar',month,currency:'USD',revision:'0',confirmed:'yes',subscriptions:'0',advertising:'123.45',infrastructure:'5',providers:'10',other:''};
 const post=(body,h=headers)=>make(p,{method:'POST',headers:h,body:new URLSearchParams(body)});
 assert.equal((await accountRoute(make(p),e)).status,401);
 assert.equal((await accountRoute(post(form,{...headers,Origin:'https://evil.test'}),e)).status,403);
 assert.equal((await accountRoute(post({...form,confirmed:'no'}),e)).status,400);
 assert.equal((await accountRoute(post({...form,role:'admin'}),e)).status,400);
 assert.equal((await accountRoute(post({...form,advertising:'1e6'}),e)).status,400);
 assert.equal(calls,0);
 const r=await accountRoute(post(form),e);assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/no-store/);
 assert.match(await r.text(),/lang="ar"/);assert.equal(calls,1);
 const read=await accountRoute(make(p+'?month='+month+'&currency=USD&lang=en',{headers:{Cookie:cookie}}),e);
 assert.equal(read.status,200);assert.match(await read.text(),/Incomplete figures/);
});

test('monthly finance CSV is owner-only attachment with no cache and strict format',async()=>{
 const p='/admin/commercial/finance',cookie='__Host-dm-session='+'a'.repeat(64),month=new Date().toISOString().slice(0,7);
 let deny=false,calls=0;
 const e={...env,COMMERCIAL_ADMIN_ENABLED:'true',COMMERCIAL_ADMIN_GOOGLE_SUB:'owner-sub',ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  calls++;assert.match(url,/commercial-finance-export$/);const data=JSON.parse(init.body);
  assert.equal(data.adminSub,'owner-sub');assert.equal(data.month,month);assert.equal(data.currency,'EGP');
  return Response.json(deny?{ok:false,error:'admin_denied'}:{ok:true,snapshot:{month,currency:'EGP',history:[]}});
 }})}};
 const path=p+'?format=csv&month='+month+'&currency=EGP',headers={Cookie:cookie};
 assert.equal((await accountRoute(make(path),e)).status,401);
 assert.equal((await accountRoute(make(path+'&format=csv',{headers}),e)).status,400);
 assert.equal(calls,0);
 const r=await accountRoute(make(path,{headers}),e);
 assert.equal(r.status,200);assert.match(r.headers.get('Content-Type'),/^text\/csv/);
 assert.match(r.headers.get('Content-Disposition'),/attachment; filename="docmivo-cash-\d{4}-\d{2}-EGP.csv"/);
 assert.match(r.headers.get('Cache-Control'),/no-store/);assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
 assert.match(await r.text(),/^month_utc,currency,revision,/);
 deny=true;assert.equal((await accountRoute(make(path,{headers}),e)).status,403);
});

test('sandbox writing requires separate flag, authorized tester, consent and both budgets',async()=>{
 const path='/api/account/billing/sandbox/writing',cookie='__Host-dm-session='+'a'.repeat(64);
 const order=[];let denial='',remaining=20,budget=200,providerFails=false,id;
 const e={...env,BILLING_SANDBOX_ENABLED:'true',PADDLE_SANDBOX_API_KEY:'synthetic-sandbox-key-not-real',PADDLE_SANDBOX_WEBHOOK_SECRET:'synthetic-signing-secret',PADDLE_SANDBOX_MONTHLY_PRICE:'pri_'+'a'.repeat(26),PADDLE_SANDBOX_ANNUAL_PRICE:'pri_'+'b'.repeat(26),PADDLE_SANDBOX_TEST_EMAIL:'tester@example.test',SANDBOX_WRITING_METERING_ENABLED:'true',WRITING_AI_ENABLED:'true',WRITING_AI_GATEWAY:'docmivo-writing',
 ACCOUNT_STORE:{idFromName:x=>x,get:()=>({fetch:async(url,init)=>{
  const p=new URL(url).pathname,x=JSON.parse(init.body);order.push(p);
  assert.match(x.hash,/^[a-f0-9]{64}$/);assert.equal(x.testEmail,'tester@example.test');
  if(p==='/test-credits')return Response.json(denial==='owner'?{ok:false,error:'sandbox_test_only'}:{ok:true,remaining});
  if(p==='/test-credit-reserve'){assert.equal(x.feature,'writing_ai');assert.match(x.id,/^[a-f0-9]{64}$/);assert.notEqual(x.id,'b'.repeat(64));id=x.id;return Response.json(denial==='reserve'?{ok:false,error:'insufficient_credits'}:{ok:true,result:'created'});}
  assert.equal(x.id,id);
  if(p==='/test-credit-dispatch'&&denial==='dispatch')return Response.json({ok:false,error:'insufficient_credits'});
  return Response.json({ok:true,result:'updated'});
 }})},
 WRITING_BUDGET:{idFromName:x=>x,get:()=>({fetch:async()=>{order.push('budget');return new Response(null,{status:budget});}})},
 AI:{run:async()=>{order.push('provider');if(providerFails)throw Error('synthetic timeout');return {choices:[{finish_reason:'stop',message:{content:'Edited sentence.'}}]};}}};
 const body={task:'grammar',text:'Sample.',consent:true,id:'b'.repeat(64),plan:'pro',cost:0};
 const req=(payload=body,headers={})=>make(path,{method:'POST',headers:{Cookie:cookie,Origin:base,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...headers},body:JSON.stringify(payload)});
 assert.equal((await accountRoute(req(),{...e,SANDBOX_WRITING_METERING_ENABLED:'false'})).status,503);
 assert.equal((await accountRoute(req(body,{Cookie:''}),e)).status,401);
 assert.equal((await accountRoute(req(body,{Origin:'https://evil.test'}),e)).status,403);
 assert.deepEqual(order,[]);
 denial='owner';assert.equal((await accountRoute(req(),e)).status,403);assert.deepEqual(order.splice(0),['/test-credits']);
 denial='';remaining=0;assert.equal((await accountRoute(req(),e)).status,429);assert.deepEqual(order.splice(0),['/test-credits']);
 remaining=20;assert.equal((await accountRoute(req({...body,consent:false}),e)).status,400);assert.deepEqual(order.splice(0),['/test-credits']);
 budget=429;assert.equal((await accountRoute(req(),e)).status,429);assert.deepEqual(order.splice(0),['/test-credits','budget']);
 budget=200;denial='reserve';assert.equal((await accountRoute(req(),e)).status,429);assert.deepEqual(order.splice(0),['/test-credits','budget','/test-credit-reserve']);
 denial='dispatch';assert.equal((await accountRoute(req(),e)).status,429);assert.deepEqual(order.splice(0),['/test-credits','budget','/test-credit-reserve','/test-credit-dispatch','/test-credit-release']);
 denial='';const r=await accountRoute(req(),e);assert.equal(r.status,200);assert.equal((await r.json()).result,'Edited sentence.');
 const expected=['/test-credits','budget','/test-credit-reserve','/test-credit-dispatch','provider','/test-credit-commit'];assert.deepEqual(order.splice(0),expected);
 providerFails=true;assert.equal((await accountRoute(req(),e)).status,502);assert.deepEqual(order.splice(0),expected);
});

test('account activation flag is normalized consistently with Worker feature flags',async()=>{
 for(const value of ['true','True','TRUE',' true ','tRuE']){
  const configured={...env,ACCOUNTS_ENABLED:value};
  assert.equal(accountReady(configured),true,'should accept '+JSON.stringify(value));
  const status=await accountRoute(make('/api/account/status'),configured);
  assert.equal((await status.json()).configured,true);
  const page=await accountRoute(make('/account'),configured);
  assert.match(await page.text(),/Continue with Google/);
 }
 for(const value of ['false','False','0','','yes',null,undefined]){
  assert.equal(accountReady({...env,ACCOUNTS_ENABLED:value}),false,'should reject '+JSON.stringify(value));
 }
});
