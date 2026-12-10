import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {validPeriod,parseMoney,cashResult,initFinance,financeSnapshot,saveFinance} from '../src/commercial-finance.mjs';
const now=Date.UTC(2026,11,11),amounts={subscriptions:0,advertising:12345,infrastructure:500,providers:1000,other:0};
test('decimal amounts, blank vs zero, currency and month validation',()=>{
 assert.equal(parseMoney(''),null);assert.equal(parseMoney('0'),0);assert.equal(parseMoney('123.45'),12345);assert.equal(parseMoney('1.2'),120);
 for(const x of ['-1','1e3','1.234','12,34','Infinity','1000000001',' 2','1.'])assert.throws(()=>parseMoney(x));
 assert.equal(validPeriod('2026-12','EGP',now),true);assert.equal(validPeriod('2027-01','USD',now),false);assert.equal(validPeriod('2026-12','EUR',now),false);
 assert.equal(cashResult(amounts),10845);assert.equal(cashResult({...amounts,other:null}),null);
});
test('SQLite snapshot corrections preserve revision history and separate currencies',()=>{
 const db=new DatabaseSync(':memory:');const sql={exec(q,...a){const s=db.prepare(q);if(/^SELECT/.test(q))return {toArray:()=>s.all(...a)};s.run(...a);}};
 try{initFinance(sql);const input={month:'2026-12',currency:'USD',revision:0,amounts};
 assert.equal(financeSnapshot(sql,input.month,input.currency).revision,0);
 assert.equal(saveFinance(sql,'owner',now,input).snapshot.revision,1);
 assert.equal(saveFinance(sql,'owner',now,input).error,'finance_conflict');
 assert.equal(saveFinance(sql,'owner',now,{...input,revision:1}).result,'unchanged');
 const next=saveFinance(sql,'owner',now+1,{...input,revision:1,amounts:{...amounts,other:100}}).snapshot;
 assert.equal(next.revision,2);assert.equal(next.history[1].amounts.other,0);assert.equal(cashResult(next.amounts),10745);
 assert.equal(financeSnapshot(sql,'2026-12','EGP').revision,0);
 assert.equal(saveFinance(sql,'owner',now,{...input,currency:'EGP',amounts:{...amounts,other:null}}).snapshot.amounts.other,null);
 assert.equal(saveFinance(sql,'owner',now,{...input,amounts:{...amounts,secret:'x'}}).error,'invalid_finance');
 }finally{db.close()}
});
