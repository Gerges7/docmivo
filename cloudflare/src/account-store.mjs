import {initFinance,validPeriod,financeSnapshot,saveFinance,financeExport} from './commercial-finance.mjs';
import {commercialMetrics} from './commercial-admin-core.mjs';
import {initCreditLedger,creditSummary,mutateCredit,expireCreditJobs} from './credit-ledger.mjs';
import {validPrice,validTransaction,validSubscription,validCustomer,validEvent} from './paddle-sandbox.mjs';
import {validateWorkspace,validRevision} from './account-workspace.mjs';
// Private SQLite-backed Durable Object; reachable only through the Worker binding.
const SESSION_TTL=7*24*60*60*1000;
const keyOk=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const subOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s);
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export class AccountStore{
 constructor(ctx){this.ctx=ctx;this.sql=ctx.storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS accounts (sub TEXT PRIMARY KEY, email TEXT NOT NULL, created_at INTEGER NOT NULL)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, sub TEXT NOT NULL REFERENCES accounts(sub), expires_at INTEGER NOT NULL)');
  this.sql.exec('CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at)');
  this.sql.exec('CREATE INDEX IF NOT EXISTS sessions_sub ON sessions(sub)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS workspaces (sub TEXT PRIMARY KEY REFERENCES accounts(sub), revision INTEGER NOT NULL, payload TEXT)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS sandbox_checkouts (sub TEXT PRIMARY KEY REFERENCES accounts(sub), price TEXT NOT NULL, reservation TEXT NOT NULL UNIQUE, transaction_id TEXT UNIQUE, created_at INTEGER NOT NULL)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS sandbox_subscriptions (id TEXT PRIMARY KEY, sub TEXT NOT NULL UNIQUE REFERENCES accounts(sub), customer TEXT NOT NULL, price TEXT, status TEXT NOT NULL, expires_at INTEGER NOT NULL, occurred_at INTEGER NOT NULL, event_id TEXT NOT NULL)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS sandbox_events (id TEXT PRIMARY KEY, occurred_at INTEGER NOT NULL)');
  initCreditLedger(this.sql);
  initFinance(this.sql);
 }
 async fetch(req){
  if(req.method!=='POST')return json({ok:false},405);
  const path=new URL(req.url).pathname;
  const x=await req.json();const now=Date.now();
  // This path is called only by the Worker after raw webhook verification.
  if(path==='/sandbox-event'){
   const e=x.event;
   if(!validEvent(e?.eventId)||!validSubscription(e.subscriptionId)||!validCustomer(e.customerId)||!Number.isSafeInteger(e.occurred)||!Number.isSafeInteger(e.expiresAt)||!['active','trialing','past_due','paused','canceled'].includes(e.status)||!(e.price===null||validPrice(e.price))||typeof e.created!=='boolean'||typeof e.active!=='boolean'||(e.created&&!validTransaction(e.transactionId)))return json({ok:false,error:'invalid_event'});
   return this.ctx.storage.transactionSync(()=>{
    if(this.sql.exec('SELECT id FROM sandbox_events WHERE id=?',e.eventId).toArray().length)return json({ok:true,result:'duplicate'});
    const existing=this.sql.exec('SELECT * FROM sandbox_subscriptions WHERE id=?',e.subscriptionId).toArray()[0];
    let owner=existing?.sub;
    if(existing&&existing.customer!==e.customerId)return json({ok:false,error:'customer_conflict'});
    if(!existing){
     // Bind only to a transaction actually created and recorded by this server.
     if(!e.created)return json({ok:false,error:'unbound_subscription'});
     const checkout=this.sql.exec('SELECT sub,price FROM sandbox_checkouts WHERE transaction_id=?',e.transactionId).toArray()[0];
     if(!checkout)return json({ok:false,error:'unbound_subscription'});
     if(checkout.price!==e.price)return json({ok:false,error:'price_conflict'});
     owner=checkout.sub;
     if(this.sql.exec('SELECT id FROM sandbox_subscriptions WHERE sub=?',owner).toArray().length)return json({ok:false,error:'subscription_conflict'});
    }
    // Timestamp is rounded to milliseconds by JS. On equal-time conflicting
    // updates, prefer revoked access; never reactivate on an ambiguous tie.
    const stale=existing&&(e.occurred<existing.occurred_at||(e.occurred===existing.occurred_at&&e.active));
    if(!stale)this.sql.exec('INSERT INTO sandbox_subscriptions(id,sub,customer,price,status,expires_at,occurred_at,event_id) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET price=excluded.price,status=excluded.status,expires_at=excluded.expires_at,occurred_at=excluded.occurred_at,event_id=excluded.event_id',e.subscriptionId,owner,e.customerId,e.price,e.status,e.active?e.expiresAt:0,e.occurred,e.eventId);
    this.sql.exec('INSERT INTO sandbox_events(id,occurred_at) VALUES(?,?)',e.eventId,e.occurred);
    // Sandbox diagnostics only: bound dedupe history; older events still fail the monotonic timestamp gate.
    this.sql.exec('DELETE FROM sandbox_events WHERE occurred_at<?',now-7*86400000);
    return json({ok:true,result:stale?'stale':'applied'});
   });
  }
  if(!keyOk(x?.hash))return json({ok:false},400);
  if(path==='/commercial-finance-read'||path==='/commercial-finance-save'||path==='/commercial-finance-export'){
   if(!subOk(x.adminSub))return json({ok:false,error:'admin_denied'});
   return this.ctx.storage.transactionSync(()=>{
    const owner=this.sql.exec('SELECT sub FROM sessions WHERE hash=? AND expires_at>?',x.hash,now).toArray()[0];
    if(!owner||owner.sub!==x.adminSub)return json({ok:false,error:'admin_denied'});
    if(!validPeriod(x.month,x.currency,now))return json({ok:false,error:'invalid_finance'});
    if(path.endsWith('-export'))return json({ok:true,snapshot:financeExport(this.sql,x.month,x.currency)});
    return json(path.endsWith('-read')?{ok:true,snapshot:financeSnapshot(this.sql,x.month,x.currency)}:saveFinance(this.sql,owner.sub,now,x));
   });
  }
  if(path==='/commercial-admin-metrics'){
   // Admin identity is a configured immutable Google subject, not an email,
   // a client role, or a requested account. Check live session inside DO.
   if(!subOk(x.adminSub))return json({ok:false,error:'admin_denied'});
   return this.ctx.storage.transactionSync(()=>{
    const owner=this.sql.exec('SELECT sub FROM sessions WHERE hash=? AND expires_at>?',x.hash,now).toArray()[0];
    if(!owner||owner.sub!==x.adminSub)return json({ok:false,error:'admin_denied'});
    return json({ok:true,metrics:commercialMetrics(this.sql,now)});
   });
  }
  if(path==='/login'){
   if(!subOk(x.sub)||typeof x.email!=='string'||x.email.length>254||!x.email.includes('@'))return json({ok:false},400);
   this.ctx.storage.transactionSync(()=>{
    this.sql.exec('DELETE FROM sessions WHERE expires_at<=?',now);
    this.sql.exec('INSERT INTO accounts(sub,email,created_at) VALUES(?,?,?) ON CONFLICT(sub) DO UPDATE SET email=excluded.email',x.sub,x.email,now);
    // Limit each account to five concurrent sessions.
    this.sql.exec('DELETE FROM sessions WHERE sub=? AND hash NOT IN (SELECT hash FROM sessions WHERE sub=? ORDER BY expires_at DESC LIMIT 4)',x.sub,x.sub);
    this.sql.exec('INSERT INTO sessions(hash,sub,expires_at) VALUES(?,?,?)',x.hash,x.sub,now+SESSION_TTL);
   });
   if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm(now+SESSION_TTL);
   return json({ok:true});
  }
  if(path==='/session'){
   const row=this.sql.exec('SELECT a.email FROM sessions s JOIN accounts a ON a.sub=s.sub WHERE s.hash=? AND s.expires_at>?',x.hash,now).toArray()[0];
   return json({ok:true,user:row?{email:row.email,plan:'free'}:null});
  }
  if(path==='/sandbox-reserve'||path==='/sandbox-record'||path==='/sandbox-status'||path==='/sandbox-portal-owner'||path==='/sandbox-resume-owner'){
   return this.ctx.storage.transactionSync(()=>{
    const owner=this.sql.exec('SELECT a.sub,a.email FROM sessions s JOIN accounts a ON a.sub=s.sub WHERE s.hash=? AND s.expires_at>?',x.hash,now).toArray()[0];
    if(!owner)return json({ok:false,error:'not_signed_in'});
    if(typeof x.testEmail!=='string'||owner.email!==x.testEmail)return json({ok:false,error:'sandbox_test_only'});
    const old=this.sql.exec('SELECT * FROM sandbox_checkouts WHERE sub=?',owner.sub).toArray()[0];
    if(path==='/sandbox-portal-owner'){
     const sub=this.sql.exec('SELECT id,customer FROM sandbox_subscriptions WHERE sub=?',owner.sub).toArray()[0];
     return sub?json({ok:true,subscriptionId:sub.id,customerId:sub.customer}):json({ok:false,error:'subscription_missing'});
    }
    if(path==='/sandbox-resume-owner'){
     const sub=this.sql.exec('SELECT id FROM sandbox_subscriptions WHERE sub=?',owner.sub).toArray()[0];
     return old?.transaction_id&&!sub?json({ok:true,transactionId:old.transaction_id,price:old.price}):json({ok:false,error:'checkout_unavailable'});
    }
    if(path==='/sandbox-status'){
     const sub=this.sql.exec('SELECT status,expires_at,price FROM sandbox_subscriptions WHERE sub=?',owner.sub).toArray()[0];
     return json({ok:true,environment:'sandbox',transactionId:old?.transaction_id??null,pending:!!old&&!old.transaction_id,subscription:sub?{status:sub.status,expiresAt:sub.expires_at,price:sub.price,testActive:sub.status==='active'&&sub.expires_at>now}:null});
    }
    if(path==='/sandbox-reserve'){
     if(!validPrice(x.price)||!keyOk(x.reservation))return json({ok:false,error:'invalid_request'});
     if(old)return json({ok:false,error:'checkout_exists'});
     this.sql.exec('INSERT INTO sandbox_checkouts(sub,price,reservation,created_at) VALUES(?,?,?,?)',owner.sub,x.price,x.reservation,now);
     return json({ok:true});
    }
    if(!old||old.reservation!==x.reservation||old.transaction_id||!validTransaction(x.transactionId))return json({ok:false,error:'invalid_reservation'});
    this.sql.exec('UPDATE sandbox_checkouts SET transaction_id=? WHERE sub=?',x.transactionId,owner.sub);
    return json({ok:true});
   });
  }
  // Internal sandbox accounting; no public operation mutation route.
  if(path==='/test-credits'||path==='/test-credit-reserve'||path==='/test-credit-dispatch'||path==='/test-credit-commit'||path==='/test-credit-release'){
   return this.ctx.storage.transactionSync(()=>{
    const owner=this.sql.exec('SELECT a.sub,a.email FROM sessions s JOIN accounts a ON a.sub=s.sub WHERE s.hash=? AND s.expires_at>?',x.hash,now).toArray()[0];
    if(!owner)return json({ok:false,error:'not_signed_in'});
    if(typeof x.testEmail!=='string'||owner.email!==x.testEmail)return json({ok:false,error:'sandbox_test_only'});
    expireCreditJobs(this.sql,now);
    if(path==='/test-credits')return json({ok:true,...creditSummary(this.sql,owner.sub,now)});
    return json(mutateCredit(this.sql,owner.sub,now,path.slice('/test-credit-'.length),x));
   });
  }
  if(path==='/workspace'||path==='/workspace-save'||path==='/workspace-clear'){
   // Resolve the account from the live session inside the transaction; never
   // accept a user identifier supplied by the browser.
   if(path!=='/workspace'&&!validRevision(x.revision))return json({ok:false,error:'invalid_revision'});
   const data=path==='/workspace-save'?validateWorkspace(x.workspace):null;
   if(path==='/workspace-save'&&!data)return json({ok:false,error:'invalid_workspace'});
   return this.ctx.storage.transactionSync(()=>{
    const owner=this.sql.exec('SELECT sub FROM sessions WHERE hash=? AND expires_at>?',x.hash,now).toArray()[0];
    if(!owner)return json({ok:false,error:'not_signed_in'});
    const old=this.sql.exec('SELECT revision,payload FROM workspaces WHERE sub=?',owner.sub).toArray()[0];
    const revision=old?.revision??0;
    if(path==='/workspace')return json({ok:true,revision,workspace:old?.payload?JSON.parse(old.payload):null});
    if(revision!==x.revision)return json({ok:false,error:'workspace_conflict'});
    if(!validRevision(revision+1))return json({ok:false,error:'workspace_unavailable'});
    this.sql.exec('INSERT INTO workspaces(sub,revision,payload) VALUES(?,?,?) ON CONFLICT(sub) DO UPDATE SET revision=excluded.revision,payload=excluded.payload',owner.sub,revision+1,data===null?null:JSON.stringify(data));
    return json({ok:true,revision:revision+1,workspace:data});
   });
  }
  if(path==='/logout'){this.sql.exec('DELETE FROM sessions WHERE hash=?',x.hash);return json({ok:true});}
  if(path==='/delete'){
   this.ctx.storage.transactionSync(()=>{
    const row=this.sql.exec('SELECT sub FROM sessions WHERE hash=? AND expires_at>?',x.hash,now).toArray()[0];
    if(row){this.sql.exec('DELETE FROM test_credit_jobs WHERE sub=?',row.sub);this.sql.exec('DELETE FROM sandbox_subscriptions WHERE sub=?',row.sub);this.sql.exec('DELETE FROM sandbox_checkouts WHERE sub=?',row.sub);this.sql.exec('DELETE FROM workspaces WHERE sub=?',row.sub);this.sql.exec('DELETE FROM sessions WHERE sub=?',row.sub);this.sql.exec('DELETE FROM accounts WHERE sub=?',row.sub);}
   });return json({ok:true});
  }
  return json({ok:false},404);
 }
 async alarm(){
  expireCreditJobs(this.sql,Date.now());
  this.sql.exec('DELETE FROM sessions WHERE expires_at<=?',Date.now());
  const row=this.sql.exec('SELECT MIN(expires_at) AS next FROM sessions').toArray()[0];
  if(row?.next!=null)await this.ctx.storage.setAlarm(Math.max(Date.now()+1000,row.next));
 }
}
