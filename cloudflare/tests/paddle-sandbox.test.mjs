import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {verifyPaddleSignature,subscriptionEvent,sandboxReady,createSandboxTransaction} from '../src/paddle-sandbox.mjs';
const id=(p,c)=>p+'_'+c.repeat(26);
const now=Date.now(),ts=Math.floor(now/1000),secret='synthetic-webhook-secret-only';
const env={BILLING_SANDBOX_ENABLED:'true',PADDLE_SANDBOX_API_KEY:'synthetic-key-never-deploy-123456',PADDLE_SANDBOX_WEBHOOK_SECRET:secret,PADDLE_SANDBOX_MONTHLY_PRICE:id('pri','m'),PADDLE_SANDBOX_ANNUAL_PRICE:id('pri','a'),PADDLE_SANDBOX_TEST_EMAIL:'test@example.test'};
const raw=new TextEncoder().encode('{"event_type":"subscription.created","data":{"x":1}}');
const signature=(body=raw,t=ts)=>'ts='+t+';h1='+createHmac('sha256',secret).update(String(t)+':').update(body).digest('hex');
test('Paddle HMAC verifies exact raw bytes, rejects forgery, stale/future signatures',async()=>{
 assert.equal(await verifyPaddleSignature(signature(),raw,secret,now),true);
 assert.equal(await verifyPaddleSignature(signature(),new TextEncoder().encode(' '+new TextDecoder().decode(raw)),secret,now),false);
 assert.equal(await verifyPaddleSignature(signature(raw,ts-60),raw,secret,now),false);
 assert.equal(await verifyPaddleSignature(signature(raw,ts+60),raw,secret,now),false);
 assert.equal(await verifyPaddleSignature(signature(),raw,'wrong-secret-never-deploy',now),false);
 assert.equal(await verifyPaddleSignature(signature()+';ts='+ts,raw,secret,now),false);
 assert.equal(await verifyPaddleSignature('ts='+ts+';h1='+'a'.repeat(64)+';'+signature().split(';')[1],raw,secret,now),true);
});
test('sandbox only: transaction price is chosen server-side and provider identity is validated',async()=>{
 assert.equal(sandboxReady({}),false);assert.equal(sandboxReady(env),true);
 const result=await createSandboxTransaction(env,env.PADDLE_SANDBOX_MONTHLY_PRICE,async(url,init)=>{
  assert.equal(url,'https://sandbox-api.paddle.com/transactions');assert.equal(init.redirect,'manual');assert.equal(init.headers.Authorization,'Bearer '+env.PADDLE_SANDBOX_API_KEY);
  assert.deepEqual(JSON.parse(init.body),{items:[{price_id:env.PADDLE_SANDBOX_MONTHLY_PRICE,quantity:1}],collection_mode:'automatic',currency_code:'USD'});
  return Response.json({data:{id:id('txn','t'),status:'draft',collection_mode:'automatic',items:[{price:{id:env.PADDLE_SANDBOX_MONTHLY_PRICE},quantity:1}]}});
 });
 assert.equal(result,id('txn','t'));
 await assert.rejects(createSandboxTransaction(env,id('pri','x'),()=>{throw Error('must not fetch');}),/sandbox_disabled/);
});
test('signed subscription event normalization does not trust custom data and revokes inactive or unknown plans',()=>{
 const d={id:id('sub','s'),customer_id:id('ctm','c'),status:'active',transaction_id:id('txn','t'),items:[{price:{id:env.PADDLE_SANDBOX_MONTHLY_PRICE},quantity:1}],current_billing_period:{ends_at:new Date(now+86400000).toISOString()},custom_data:{sub:'attacker'}};
 const e={event_id:id('evt','e'),event_type:'subscription.created',occurred_at:new Date(now).toISOString(),data:d};
 assert.equal(subscriptionEvent(e,env,now).active,true);
 assert.equal(subscriptionEvent(e,env,now).sub,undefined);
 for(const status of ['canceled','paused','past_due','trialing'])assert.equal(subscriptionEvent({...e,data:{...d,status}},env,now).active,false);
 assert.equal(subscriptionEvent({...e,data:{...d,items:[{price:{id:id('pri','x')},quantity:1}]}},env,now).active,false);
 assert.equal(subscriptionEvent({...e,data:{...d,current_billing_period:null}},env,now).active,false);
 assert.equal(subscriptionEvent({...e,data:{...d,transaction_id:null}},env,now),null);
 assert.deepEqual(subscriptionEvent({...e,event_type:'transaction.completed'},env,now),{ignored:true});
});
