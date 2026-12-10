import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {AccountStore} from '../src/account-store.mjs';
function setup(){
 const db=new DatabaseSync(':memory:');let alarm=null;
 const storage={sql:{exec(query,...args){const stmt=db.prepare(query);if(/^\s*SELECT\b/i.test(query))return {toArray:()=>stmt.all(...args)};stmt.run(...args);return {toArray:()=>[]};}},transactionSync(fn){db.exec('BEGIN');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}},async getAlarm(){return alarm;},async setAlarm(v){alarm=v;}};
 const store=new AccountStore({storage});
 const call=async(path,data)=>(await store.fetch(new Request('https://internal'+path,{method:'POST',body:JSON.stringify(data)}))).json();
 return {db,store,call};
}
const h=i=>i.toString(16).padStart(64,'0');
test('SQL account storage isolates identities, revokes sessions and deletes all sessions',async()=>{
 const {db,call}=setup();
 try{
  await call('/login',{hash:h(1),sub:'google-1',email:'a@example.test'});
  await call('/login',{hash:h(2),sub:'google-2',email:'a@example.test'});
  await call('/login',{hash:h(3),sub:'google-1',email:'updated@example.test'});
  assert.deepEqual((await call('/session',{hash:h(1)})).user,{email:'updated@example.test',plan:'free'});
  assert.deepEqual((await call('/session',{hash:h(2)})).user,{email:'a@example.test',plan:'free'});
  await call('/logout',{hash:h(1)});assert.equal((await call('/session',{hash:h(1)})).user,null);
  await call('/delete',{hash:h(3)});assert.equal((await call('/session',{hash:h(3)})).user,null);
  assert.notEqual((await call('/session',{hash:h(2)})).user,null);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM accounts').get().n,1);
 }finally{db.close();}
});
test('SQL store refuses expired sessions, limits concurrent sessions and alarm removes expired rows',async()=>{
 const {db,store,call}=setup();
 try{
  for(let i=1;i<=8;i++)await call('/login',{hash:h(i),sub:'google-1',email:'a@example.test'});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n,5);
  db.prepare('UPDATE sessions SET expires_at=?').run(Date.now()-1);
  assert.equal((await call('/session',{hash:h(8)})).user,null);
  await store.alarm();assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n,0);
 }finally{db.close();}
});

test('workspace is private to each live session identity; revision conflicts and clear are atomic',async()=>{
 const {db,call}=setup();try{
  await call('/login',{hash:h(1),sub:'one',email:'one@example.test'});
  await call('/login',{hash:h(2),sub:'two',email:'two@example.test'});
  const workspace={favorites:['merge-pdf','ocr-pdf'],language:'ar',theme:'dark'};
  assert.deepEqual(await call('/workspace',{hash:h(1)}),{ok:true,revision:0,workspace:null});
  assert.deepEqual(await call('/workspace-save',{hash:h(1),revision:0,workspace}),{ok:true,revision:1,workspace});
  assert.deepEqual(await call('/workspace',{hash:h(2)}),{ok:true,revision:0,workspace:null});
  assert.equal((await call('/workspace-save',{hash:h(1),revision:0,workspace})).error,'workspace_conflict');
  assert.equal((await call('/workspace-save',{hash:h(1),revision:1,workspace:{...workspace,recent:['pdf-to-word']}})).error,'invalid_workspace');
  assert.equal((await call('/workspace',{hash:h(3)})).error,'not_signed_in');
  assert.deepEqual(await call('/workspace-clear',{hash:h(1),revision:1}),{ok:true,revision:2,workspace:null});
  assert.equal((await call('/workspace-save',{hash:h(1),revision:0,workspace})).error,'workspace_conflict');
  await call('/workspace-save',{hash:h(1),revision:2,workspace});
  await call('/delete',{hash:h(1)});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM workspaces').get().n,0);
 }finally{db.close();}
});

test('sandbox subscription binds only recorded transaction, deduplicates and rejects stale activation',async()=>{
 const {db,call}=setup();const id=(p,c)=>p+'_'+c.repeat(26),price=id('pri','m'),now=Date.now();
 const a={hash:h(1),testEmail:'one@example.test'};
 try{
  await call('/login',{hash:h(1),sub:'one',email:a.testEmail});
  await call('/login',{hash:h(2),sub:'two',email:'two@example.test'});
  const event={eventId:id('evt','a'),occurred:now,subscriptionId:id('sub','s'),customerId:id('ctm','c'),transactionId:id('txn','t'),price,status:'active',expiresAt:now+86400000,active:true,created:true};
  assert.equal((await call('/sandbox-event',{event})).error,'unbound_subscription');
  assert.equal((await call('/sandbox-reserve',{hash:h(2),testEmail:a.testEmail,price,reservation:h(5)})).error,'sandbox_test_only');
  assert.equal((await call('/sandbox-reserve',{...a,price,reservation:h(5)})).ok,true);
  assert.equal((await call('/sandbox-reserve',{...a,price,reservation:h(6)})).error,'checkout_exists');
  assert.equal((await call('/sandbox-record',{...a,reservation:h(5),transactionId:event.transactionId})).ok,true);
  assert.deepEqual(await call('/sandbox-resume-owner',a),{ok:true,transactionId:event.transactionId,price});
  assert.equal((await call('/sandbox-portal-owner',a)).error,'subscription_missing');
  assert.equal((await call('/sandbox-event',{event})).result,'applied');
  assert.deepEqual(await call('/sandbox-portal-owner',a),{ok:true,subscriptionId:event.subscriptionId,customerId:event.customerId});
  assert.equal((await call('/sandbox-resume-owner',a)).error,'checkout_unavailable');
  assert.equal((await call('/sandbox-portal-owner',{hash:h(2),testEmail:a.testEmail})).error,'sandbox_test_only');
  assert.equal((await call('/sandbox-event',{event})).result,'duplicate');
  assert.equal((await call('/sandbox-status',a)).subscription.testActive,true);
  assert.equal((await call('/session',{hash:h(1)})).user.plan,'free');
  const cancel={...event,eventId:id('evt','b'),occurred:now+1,created:false,transactionId:null,status:'canceled',active:false,expiresAt:0};
  assert.equal((await call('/sandbox-event',{event:cancel})).result,'applied');
  assert.equal((await call('/sandbox-event',{event:{...event,eventId:id('evt','c')}})).result,'stale');
  assert.equal((await call('/sandbox-status',a)).subscription.testActive,false);
  await call('/delete',{hash:h(1)});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sandbox_subscriptions').get().n,0);
 }finally{db.close();}
});

test('test credits enforce account ownership, plan-derived quotas and state transitions',async()=>{
 const {db,call}=setup(),a={hash:h(1),testEmail:'one@example.test'};
 const op=(path,x={})=>call(path,{...a,...x});
 try{
  await call('/login',{hash:h(1),sub:'one',email:a.testEmail});
  await call('/login',{hash:h(2),sub:'two',email:'two@example.test'});
  assert.equal((await op('/test-credits')).remaining,20);
  assert.equal((await op('/test-credit-reserve',{id:h(100),feature:'office_conversion',cost:0,plan:'pro'})).cost,3);
  assert.equal((await op('/test-credit-reserve',{id:h(100),feature:'office_conversion'})).result,'existing');
  assert.equal((await op('/test-credit-reserve',{id:h(100),feature:'writing_ai'})).error,'job_conflict');
  assert.equal((await op('/test-credits')).reserved,3);
  assert.equal((await op('/test-credit-release',{id:h(100)})).state,'released');
  assert.equal((await op('/test-credit-release',{id:h(100)})).result,'existing');
  assert.equal((await op('/test-credits')).remaining,20);
  for(let i=101;i<=106;i++)assert.equal((await op('/test-credit-reserve',{id:h(i),feature:'office_conversion'})).ok,true);
  assert.equal((await op('/test-credit-reserve',{id:h(107),feature:'office_conversion'})).error,'insufficient_credits');
  assert.equal((await op('/test-credit-dispatch',{id:h(101)})).state,'dispatched');
  assert.equal((await op('/test-credit-release',{id:h(101)})).error,'invalid_transition');
  assert.equal((await op('/test-credit-commit',{id:h(101)})).state,'spent');
  assert.equal((await op('/test-credit-commit',{id:h(101)})).result,'existing');
  assert.equal((await op('/test-credits')).spent,3);
  assert.equal((await call('/test-credits',{hash:h(2),testEmail:a.testEmail})).error,'sandbox_test_only');
  assert.equal((await call('/test-credit-commit',{hash:h(2),testEmail:'two@example.test',id:h(101)})).error,'job_missing');
  await call('/delete',{hash:h(1)});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM test_credit_jobs').get().n,0);
 }finally{db.close();}
});
test('expired holds release, dispatched timeouts charge, sandbox activation never grants production Pro',async()=>{
 const {db,call}=setup(),a={hash:h(1),testEmail:'one@example.test'},op=(path,x={})=>call(path,{...a,...x}),now=Date.now();
 try{
  await call('/login',{hash:h(1),sub:'one',email:a.testEmail});
  await op('/test-credit-reserve',{id:h(200),feature:'office_conversion'});
  await op('/test-credit-reserve',{id:h(201),feature:'writing_ai'});
  await op('/test-credit-dispatch',{id:h(201)});
  db.prepare('UPDATE test_credit_jobs SET created_at=?').run(now-400000);
  const expired=await op('/test-credits');
  assert.equal(expired.reserved,0);assert.equal(expired.spent,1);assert.equal(expired.remaining,19);
  db.prepare('INSERT INTO sandbox_subscriptions(id,sub,customer,price,status,expires_at,occurred_at,event_id) VALUES(?,?,?,?,?,?,?,?)').run('sub_test','one','ctm_test','pri_test','active',now+86400000,now,'evt_test');
  assert.equal((await op('/test-credits')).limit,200);
  assert.equal((await call('/session',{hash:h(1)})).user.plan,'free');
  for(let i=210;i<218;i++)await op('/test-credit-reserve',{id:h(i),feature:'office_conversion'});
  db.prepare("UPDATE sandbox_subscriptions SET status='canceled'").run();
  assert.equal((await op('/test-credits')).remaining,0);
  assert.equal((await op('/test-credit-dispatch',{id:h(210)})).error,'insufficient_credits');
  // Previous-month reservations do not reduce a fresh month's balance.
  db.prepare("UPDATE test_credit_jobs SET month='2000-01'").run();
  assert.equal((await op('/test-credits')).remaining,20);
  assert.equal((await op('/test-credit-dispatch',{id:h(210)})).error,'reservation_expired');
 }finally{db.close();}
});

test('commercial metrics require immutable administrator subject and live session; no individual identities or fake revenue',async()=>{
 const {db,call}=setup(),a={hash:h(1),testEmail:'admin@example.test'},now=Date.now();
 try{
  await call('/login',{hash:h(1),sub:'owner-sub',email:a.testEmail});
  await call('/login',{hash:h(2),sub:'different-sub',email:a.testEmail});
  await call('/workspace-save',{hash:h(2),revision:0,workspace:{favorites:['merge-pdf'],language:'en',theme:'dark'}});
  await call('/test-credit-reserve',{...a,id:h(99),feature:'office_conversion'});
  await call('/test-credit-dispatch',{...a,id:h(99)});
  await call('/test-credit-commit',{...a,id:h(99)});
  assert.equal((await call('/commercial-admin-metrics',{hash:h(2),adminSub:'owner-sub'})).error,'admin_denied');
  assert.equal((await call('/commercial-admin-metrics',{hash:h(3),adminSub:'owner-sub'})).error,'admin_denied');
  const r=await call('/commercial-admin-metrics',{hash:h(1),adminSub:'owner-sub'});
  assert.equal(r.ok,true);
  assert.equal(r.metrics.accounts.total,2);assert.equal(r.metrics.accounts.withLiveSession,2);
  assert.equal(r.metrics.accounts.withCloudWorkspace,1);
  assert.equal(r.metrics.sandbox.creditsByFeature[0].spent,3);
  assert.equal(r.metrics.production.subscriptionRevenue,null);
  assert.equal(r.metrics.production.advertisingRevenue,null);
  assert.equal(r.metrics.production.paidSubscribers,0);
  assert.doesNotMatch(JSON.stringify(r),/admin@example|owner-sub|different-sub/);
  db.prepare('UPDATE sessions SET expires_at=? WHERE hash=?').run(now-1000,h(1));
  assert.equal((await call('/commercial-admin-metrics',{hash:h(1),adminSub:'owner-sub'})).error,'admin_denied');
 }finally{db.close();}
});

test('cash snapshots are accessible and mutable only to configured live admin',async()=>{
 const {db,call}=setup(),owner={hash:h(1),adminSub:'owner'},month=new Date().toISOString().slice(0,7);
 try{
  await call('/login',{hash:h(1),sub:'owner',email:'admin@example.test'});
  await call('/login',{hash:h(2),sub:'other',email:'admin@example.test'});
  const input={...owner,month,currency:'USD',revision:0,amounts:{subscriptions:0,advertising:20000,infrastructure:500,providers:1000,other:null}};
  assert.equal((await call('/commercial-finance-save',{...input,hash:h(2)})).error,'admin_denied');
  assert.equal((await call('/commercial-finance-save',input)).snapshot.revision,1);
  assert.equal((await call('/commercial-finance-read',{...input,hash:h(2)})).error,'admin_denied');
  assert.equal((await call('/commercial-finance-export',{...input,hash:h(2)})).error,'admin_denied');
  assert.equal((await call('/commercial-finance-export',input)).snapshot.history.length,1);
  assert.equal((await call('/commercial-finance-export',{...input,currency:'EGP'})).snapshot.history.length,0);
  assert.equal((await call('/commercial-finance-read',{...input,currency:'EGP'})).snapshot.revision,0);
  assert.equal((await call('/commercial-finance-save',input)).error,'finance_conflict');
  await call('/logout',{hash:h(1)});
  assert.equal((await call('/commercial-finance-save',{...input,revision:1})).error,'admin_denied');
  assert.equal((await call('/commercial-finance-export',input)).error,'admin_denied');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM commercial_cash_snapshots').get().n,1);
 }finally{db.close();}
});
