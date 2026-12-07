import test from 'node:test';
import assert from 'node:assert/strict';
import {writingAI,validate,messagesFor,WritingBudget,reserveNeurons,DAILY_NEURON_BUDGET} from '../src/writing-ai.mjs';
const base='https://getdocmivo.com/api/writing-ai';
const payload={task:'humanize',text:'A sample sentence.',consent:true,style:'academic'};
const request=(body=payload,origin='https://getdocmivo.com')=>new Request(base,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(body)});
function mock(reservation=200){
 let calls=0;return {env:{WRITING_AI_ENABLED:'true',WRITING_AI_GATEWAY:'docmivo-writing',AI:{run:async(model,params,options)=>{calls++;assert.equal(params.messages[1].content,payload.text);assert.equal(model,'@cf/google/gemma-4-26b-a4b-it');assert.equal(params.max_completion_tokens,1024);assert.equal(params.store,false);assert.deepEqual(options,{gateway:{id:'docmivo-writing',skipCache:true,collectLog:false}});return {choices:[{finish_reason:'stop',message:{content:'Edited sentence.'}}]}}},WRITING_BUDGET:{idFromName:()=>1,get:()=>({fetch:async()=>new Response(null,{status:reservation})})}},calls:()=>calls};
}
test('unconfigured endpoint fails closed',async()=>{assert.equal((await writingAI(new Request(base),{})).status,200);assert.equal((await writingAI(request(),{})).status,503)});
test('consent, mode and length validation',()=>{assert.throws(()=>validate({...payload,consent:false}));assert.throws(()=>validate({...payload,task:'toString'}));assert.throws(()=>validate({...payload,text:'x'.repeat(3001)}));assert.equal(messagesFor(validate(payload))[1].role,'user')});
test('cross-origin blocked and exhausted quota prevents provider call',async()=>{const m=mock(429);assert.equal((await writingAI(request(payload,'https://elsewhere.example'),m.env)).status,403);assert.equal((await writingAI(request(),m.env)).status,429);assert.equal(m.calls(),0)});
test('bounded body and provider invocation',async()=>{const m=mock();assert.equal((await writingAI(request({...payload,text:'x'.repeat(18000)}),m.env)).status,400);const r=await writingAI(request(),m.env);assert.equal(r.status,200);assert.equal((await r.json()).result,'Edited sentence.');assert.equal(m.calls(),1)});
test('budget caps each client and entire service',async()=>{const map=new Map();const budget=new WritingBudget({storage:{transaction:fn=>fn({get:k=>map.get(k),put:(k,v)=>map.set(k,v)})}});const reserve=i=>budget.fetch(new Request('https://budget.internal/reserve',{method:'POST',body:JSON.stringify({key:i.toString(16).padStart(64,'0'),neurons:40})}));for(let i=0;i<5;i++)assert.equal((await reserve(1)).status,200);assert.equal((await reserve(1)).status,429);for(let i=2;i<=20;i++)for(let j=0;j<5;j++)assert.equal((await reserve(i)).status,200);assert.equal((await reserve(21)).status,429)});

test('estimated neuron reservation counts Arabic UTF-8 bytes and cannot exceed daily cap',async()=>{assert.equal(DAILY_NEURON_BUDGET,4000);assert.ok(reserveNeurons(messagesFor(validate({...payload,text:'مرحبا '.repeat(300)})))>reserveNeurons(messagesFor(validate(payload))));const m=mock();delete m.env.WRITING_AI_GATEWAY;assert.equal((await writingAI(request(),m.env)).status,503);assert.equal(m.calls(),0);const map=new Map();const budget=new WritingBudget({storage:{transaction:fn=>fn({get:k=>map.get(k),put:(k,v)=>map.set(k,v)})}});const reserve=(key,neurons)=>budget.fetch(new Request('https://budget.internal/reserve',{method:'POST',body:JSON.stringify({key:key.repeat(64),neurons})}));assert.equal((await reserve('a',3900)).status,200);assert.equal((await reserve('b',101)).status,429);assert.equal((await reserve('b',100)).status,200);assert.equal((await reserve('c',1)).status,429);});

test('read-only readiness reports missing configuration without any inference',async()=>{
 const m=mock();const get=async env=>(await (await writingAI(new Request(base),env)).json()).configuration;
 assert.equal(await get({}),'disabled');assert.equal(await get({WRITING_AI_ENABLED:'true'}),'gateway-not-configured');
 assert.equal(await get({WRITING_AI_ENABLED:'true',WRITING_AI_GATEWAY:'docmivo-writing'}),'ai-binding-missing');
 assert.equal(await get({...m.env,WRITING_BUDGET:undefined}),'budget-binding-missing');assert.equal(await get(m.env),'configured');assert.equal(m.calls(),0);
});