// Only tool identifiers are persisted; no document data, filenames, queries or timestamps.
export const workspaceKey='docmivo.workspace.v1';
export const validSlug=s=>typeof s==='string'&&s.length<=64&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const unique=(items,limit)=>Array.isArray(items)?[...new Set(items.filter(validSlug))].slice(0,limit):[];
export function readWorkspace(storage){
 try{
  const raw=storage.getItem(workspaceKey);
  if(!raw||raw.length>12000)return {favorites:[],recent:[],remember:false};
  const s=JSON.parse(raw);
  return {favorites:unique(s?.favorites,12),recent:s?.remember===true?unique(s.recent,8):[],remember:s?.remember===true};
 }catch{return {favorites:[],recent:[],remember:false}}
}
export function saveWorkspace(storage,state){
 try{storage.setItem(workspaceKey,JSON.stringify({favorites:unique(state.favorites,12),recent:state.remember?unique(state.recent,8):[],remember:state.remember===true}));return true}catch{return false}
}
export function visitTool(storage,slug){
 const s=readWorkspace(storage);
 if(!s.remember||!validSlug(slug))return false;
 return saveWorkspace(storage,{...s,recent:[slug,...s.recent.filter(x=>x!==slug)]});
}
