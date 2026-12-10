import test from 'node:test';
import assert from 'node:assert/strict';
import {creditMonth,creditResetAt,CREDIT_COST,TEST_CREDITS} from '../src/credit-ledger.mjs';
import {withTestCredit} from '../src/test-credit-operation.mjs';
test('credit calendar uses UTC months, including year rollover',()=>{
 const now=Date.UTC(2026,11,31,23,59,59);
 assert.equal(creditMonth(now),'2026-12');assert.equal(creditResetAt(now),Date.UTC(2027,0,1));
 assert.equal(TEST_CREDITS.free,20);assert.equal(TEST_CREDITS.pro,200);
 assert.equal(CREDIT_COST.office_conversion,3);
});
test('dispatch and settlement surround one provider invocation',async()=>{
 const order=[],id='a'.repeat(64);
 const call=async(path,x)=>{order.push(path);assert.equal(x.id,id);return {ok:true,result:path.endsWith('reserve')?'created':'updated'};};
 const result=await withTestCredit({call,id,feature:'writing_ai',perform:async()=>{order.push('provider');return 'synthetic result';}});
 assert.equal(result,'synthetic result');
 assert.deepEqual(order,['/test-credit-reserve','/test-credit-dispatch','provider','/test-credit-commit']);
});
test('a duplicate, denied reservation or failed dispatch never calls provider',async()=>{
 for(const reservation of [{ok:true,result:'existing'},{ok:false,error:'insufficient_credits'}]){
  await assert.rejects(withTestCredit({id:'a'.repeat(64),feature:'writing_ai',call:async()=>reservation,perform:()=>assert.fail('provider invoked')}));
 }
 const order=[];
 await assert.rejects(withTestCredit({id:'a'.repeat(64),feature:'writing_ai',call:async(path)=>{order.push(path);return path.endsWith('reserve')?{ok:true,result:'created'}:path.endsWith('dispatch')?{ok:false,error:'reservation_expired'}:{ok:true,result:'updated'};},perform:()=>assert.fail('provider invoked')}),/reservation_expired/);
 assert.deepEqual(order,['/test-credit-reserve','/test-credit-dispatch','/test-credit-release']);
});
test('uncertain provider errors settle conservatively instead of refunding',async()=>{
 const order=[];
 await assert.rejects(withTestCredit({id:'a'.repeat(64),feature:'office_conversion',call:async(path)=>{order.push(path);return {ok:true,result:path.endsWith('reserve')?'created':'updated'};},perform:async()=>{throw Error('provider_timeout');}}),/provider_timeout/);
 assert.deepEqual(order,['/test-credit-reserve','/test-credit-dispatch','/test-credit-commit']);
});
