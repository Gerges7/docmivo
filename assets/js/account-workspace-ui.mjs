import {readWorkspace,saveWorkspace} from './local-workspace-core.mjs';
const panel=document.getElementById('dm-account-workspace');
if(panel){
 const messages=JSON.parse(panel.dataset.messages),byId=id=>document.getElementById('dm-sync-'+id);
 const load=byId('load'),save=byId('save'),restore=byId('restore'),clear=byId('clear'),status=byId('status'),preview=byId('preview');
 const languages=['ar','en','fr','es'],themes=['system','light','dark'];
 let cloud=null,revision=null,busy=false;
 function readLocal(){
  const local=readWorkspace(localStorage);
  const language=localStorage.getItem('docmivo.language'),theme=localStorage.getItem('docmivo.theme');
  return {favorites:local.favorites,language:languages.includes(language)?language:document.documentElement.lang,theme:themes.includes(theme)?theme:'system'};
 }
 function render(){
  load.disabled=busy;save.disabled=busy||revision===null;restore.disabled=busy||!cloud;clear.disabled=busy||!cloud;
  preview.textContent=cloud?cloud.favorites.join(', ')+'\n'+cloud.language+' · '+cloud.theme:'';
 }
 async function request(path,body){
  const response=await fetch('/api/account/workspace'+path,body===undefined?{credentials:'same-origin',cache:'no-store'}:{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(response.status===409){revision=null;cloud=null;throw new Error('conflict');}
  if(!response.ok)throw new Error('unavailable');
  const data=await response.json();if(!data.ok||!Number.isSafeInteger(data.revision))throw new Error('unavailable');
  revision=data.revision;cloud=data.workspace;
 }
 async function task(fn){
  if(busy)return;busy=true;render();
  try{await fn();}catch(e){status.textContent=e.message==='conflict'?messages[5]:messages[6];}finally{busy=false;render();}
 }
 load.addEventListener('click',()=>task(async()=>{await request('');status.textContent=messages[cloud?1:0];}));
 save.addEventListener('click',()=>{if(revision===null||!confirm(messages[7]))return;task(async()=>{let workspace;try{workspace=readLocal();}catch{status.textContent=messages[10];return;}await request('',{revision,workspace});status.textContent=messages[2];});});
 restore.addEventListener('click',()=>{if(!cloud||!confirm(messages[8]))return;try{
  const previous=readWorkspace(localStorage);
  if(!saveWorkspace(localStorage,{...previous,favorites:cloud.favorites}))throw Error('storage');
  localStorage.setItem('docmivo.language',cloud.language);localStorage.setItem('docmivo.theme',cloud.theme);
  status.textContent=messages[3];
 }catch{status.textContent=messages[10];}});
 clear.addEventListener('click',()=>{if(!cloud||!confirm(messages[9]))return;task(async()=>{await request('/clear',{revision});status.textContent=messages[4];});});
 render();
}
