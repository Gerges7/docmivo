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
 }
 async fetch(req){
  if(req.method!=='POST')return json({ok:false},405);
  const path=new URL(req.url).pathname;
  const x=await req.json();const now=Date.now();
  if(!keyOk(x?.hash))return json({ok:false},400);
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
    if(row){this.sql.exec('DELETE FROM workspaces WHERE sub=?',row.sub);this.sql.exec('DELETE FROM sessions WHERE sub=?',row.sub);this.sql.exec('DELETE FROM accounts WHERE sub=?',row.sub);}
   });return json({ok:true});
  }
  return json({ok:false},404);
 }
 async alarm(){
  this.sql.exec('DELETE FROM sessions WHERE expires_at<=?',Date.now());
  const row=this.sql.exec('SELECT MIN(expires_at) AS next FROM sessions').toArray()[0];
  if(row?.next!=null)await this.ctx.storage.setAlarm(Math.max(Date.now()+1000,row.next));
 }
}
