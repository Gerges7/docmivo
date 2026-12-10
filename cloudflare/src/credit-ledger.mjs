// Proposed quotas for isolated billing/usage testing only.
// Credits are product units, not currency, and are not yet cost-calibrated.
export const TEST_CREDITS=Object.freeze({free:20,pro:200});
export const CREDIT_COST=Object.freeze({writing_ai:1,office_conversion:3,advanced_ocr:3});
export const creditMonth=now=>new Date(now).toISOString().slice(0,7);
export function creditResetAt(now){
 const d=new Date(now);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1);
}
const idOk=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function initCreditLedger(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS test_credit_jobs (id TEXT PRIMARY KEY, sub TEXT NOT NULL REFERENCES accounts(sub), month TEXT NOT NULL, feature TEXT NOT NULL, cost INTEGER NOT NULL CHECK(cost>0), state TEXT NOT NULL, created_at INTEGER NOT NULL)');
 sql.exec('CREATE INDEX IF NOT EXISTS test_credit_jobs_owner_month ON test_credit_jobs(sub,month)');
}
export function testCreditPlan(sql,sub,now){
 // Sandbox activity never confers actual paid benefits.
 const row=sql.exec('SELECT status,expires_at FROM sandbox_subscriptions WHERE sub=?',sub).toArray()[0];
 return row?.status==='active'&&row.expires_at>now?'pro':'free';
}
export function creditSummary(sql,sub,now){
 const month=creditMonth(now),plan=testCreditPlan(sql,sub,now),limit=TEST_CREDITS[plan];
 const row=sql.exec("SELECT COALESCE(SUM(CASE WHEN state='spent' THEN cost ELSE 0 END),0) AS spent, COALESCE(SUM(CASE WHEN state IN ('reserved','dispatched') THEN cost ELSE 0 END),0) AS reserved FROM test_credit_jobs WHERE sub=? AND month=?",sub,month).toArray()[0];
 return {environment:'sandbox',plan,month,limit,spent:row.spent,reserved:row.reserved,remaining:Math.max(0,limit-row.spent-row.reserved),resetAt:creditResetAt(now)};
}
// Caller must run inside a synchronous database transaction. Every mutation
// is internal-only, with a live account identity resolved by the store.
export function mutateCredit(sql,sub,now,action,input){
 if(!idOk(input.id))return {ok:false,error:'invalid_job'};
 const old=sql.exec('SELECT sub,month,feature,cost,state FROM test_credit_jobs WHERE id=?',input.id).toArray()[0];
 if(old&&old.sub!==sub)return {ok:false,error:'job_missing'};
 if(action==='reserve'){
  if(!Object.hasOwn(CREDIT_COST,input.feature))return {ok:false,error:'invalid_feature'};
  if(old)return old.feature===input.feature?{ok:true,result:'existing',state:old.state}:{ok:false,error:'job_conflict'};
  const summary=creditSummary(sql,sub,now),cost=CREDIT_COST[input.feature];
  if(summary.remaining<cost)return {ok:false,error:'insufficient_credits'};
  // Bound even refunded rows to avoid unlimited journal growth.
  const count=sql.exec('SELECT COUNT(*) AS n FROM test_credit_jobs WHERE sub=? AND month=?',sub,summary.month).toArray()[0].n;
  if(count>=500)return {ok:false,error:'operation_limit'};
  sql.exec('INSERT INTO test_credit_jobs(id,sub,month,feature,cost,state,created_at) VALUES(?,?,?,?,?,?,?)',input.id,sub,summary.month,input.feature,cost,'reserved',now);
  return {ok:true,result:'created',state:'reserved',cost};
 }
 if(!old)return {ok:false,error:'job_missing'};
 const next={dispatch:['reserved','dispatched'],commit:['dispatched','spent'],release:['reserved','released']}[action];
 if(!next)return {ok:false,error:'invalid_action'};
 if(old.state===next[1])return {ok:true,result:'existing',state:old.state};
 if(old.state!==next[0])return {ok:false,error:'invalid_transition'};
 // Do not dispatch old-month or abandoned reservations; caller must release
 // and create a fresh ID. Already dispatched operations may settle later.
 if(action==='dispatch'){
  const current=creditMonth(now);
  const stamp=sql.exec('SELECT created_at FROM test_credit_jobs WHERE id=?',input.id).toArray()[0].created_at;
  if(old.month!==current||now-stamp>120000)return {ok:false,error:'reservation_expired'};
  // A downgrade/cancellation must not allow new dispatches above Free quota.
  const summary=creditSummary(sql,sub,now);
  if(summary.spent+summary.reserved>summary.limit)return {ok:false,error:'insufficient_credits'};
 }
 sql.exec('UPDATE test_credit_jobs SET state=? WHERE id=?',next[1],input.id);
 return {ok:true,result:'updated',state:next[1]};
}
// Only undispatched expired holds may be released. A timed-out provider
// call might incur cost, so dispatched holds are conservatively charged.
export function expireCreditJobs(sql,now){
 sql.exec("UPDATE test_credit_jobs SET state='released' WHERE state='reserved' AND created_at<?",now-120000);
 sql.exec("UPDATE test_credit_jobs SET state='spent' WHERE state='dispatched' AND created_at<?",now-300000);
 // Retain IDs to prevent replay in this prototype. A production ledger needs
 // a reviewed retention and idempotency-key policy before pruning.
}
