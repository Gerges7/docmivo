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
