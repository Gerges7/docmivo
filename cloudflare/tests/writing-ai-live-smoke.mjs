// Explicitly bounded production smoke: at most two synthetic provider requests,
// no POST retries, no user data, no secret or challenge bypass.
import assert from 'node:assert/strict';
const base='https://getdocmivo.com';
let ready=false,last='no response';
for(let i=0;i<18;i++){
 try{const r=await fetch(base+'/api/writing-ai',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});last='HTTP '+r.status+'; cf-mitigated='+String(r.headers.get('cf-mitigated')||'none');if(r.ok){const h=await r.json();ready=h.configured===true&&h.dailyNeuronBudget===4000;last+='; configured='+h.configured+'; configuration='+String(h.configuration||'not reported')+'; budget='+h.dailyNeuronBudget;if(ready)break}console.log('Read-only readiness probe '+(i+1)+': '+last);if(r.status===403||r.headers.get('cf-mitigated')==='challenge')break;}
 catch(e){last='Readiness request failed: '+e.name;console.log(last)}
 if(i<17)await new Promise(r=>setTimeout(r,10000));
}
assert.ok(ready,'Production did not confirm configured AI and expected budget: '+last);
for(const [task,text,language,verify] of [
 ['grammar','The cats is sleeping.','English',s=>/cats\s+are\s+sleeping/i.test(s)],
 ['translate','The library opens at 9 AM.','Arabic',s=>/\p{Script=Arabic}/u.test(s)&&/(9|٩|التاسعة|تاسعة)/u.test(s)]
]){
 const r=await fetch(base+'/api/writing-ai',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','Origin':base},body:JSON.stringify({task,text,language,style:'natural',consent:true}),signal:AbortSignal.timeout(90000)});
 const d=await r.json();assert.ok(r.ok&&d.ok===true,'Live '+task+' failed: HTTP '+r.status+' '+String(d.error||'').slice(0,150));
 assert.equal(d.model,'@cf/google/gemma-4-26b-a4b-it');
 assert.ok(typeof d.result==='string'&&d.result.length>0&&verify(d.result),'Live '+task+' output failed semantic fixture: '+String(d.result).slice(0,200));
 console.log('PASS real provider '+task+': '+d.result.slice(0,200));
}
console.log('PASS two bounded live fixtures; not a comprehensive quality assessment.');
