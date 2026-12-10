// Future server-side tool adapter. A browser may never supply action, units or
// reservation ID. Caller must enforce sandbox gate, consent, validated inputs,
// global provider budgets and the actual provider deadline separately.
export async function withTestCredit({call,feature,id,perform}){
 const reserve=await call('/test-credit-reserve',{id,feature});
 if(!reserve.ok||reserve.result!=='created')throw Error(reserve.error||'duplicate_operation');
 let dispatch;
 try{dispatch=await call('/test-credit-dispatch',{id});}
 catch{throw Error('credit_dispatch_uncertain');}
 if(!dispatch.ok){
  // Release only an undispatched hold; the ledger refuses any other state.
  await call('/test-credit-release',{id});
  throw Error(dispatch.error||'credit_dispatch_failed');
 }
 if(dispatch.result!=='updated')throw Error('duplicate_operation');
 // Once dispatched, the provider may bill even on a timeout. Never silently
 // refund an ambiguous error or retry a potentially chargeable invocation.
 let output;
 try{output=await perform();}
 finally{
  const settled=await call('/test-credit-commit',{id});
  if(!settled.ok)throw Error('credit_settlement_uncertain');
 }
 return output;
}
