import test from 'node:test';
import assert from 'node:assert/strict';
import {workspaceKey,readWorkspace,saveWorkspace,visitTool} from '../../assets/js/local-workspace-core.mjs';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
test('history defaults off and records only after explicit enablement',()=>{
 const s=storage();assert.deepEqual(readWorkspace(s),{favorites:[],recent:[],remember:false});
 assert.equal(visitTool(s,'merge-pdf'),false);assert.equal(s.getItem(workspaceKey),null);
 saveWorkspace(s,{favorites:['compress-pdf'],recent:[],remember:true});
 visitTool(s,'merge-pdf');visitTool(s,'compress-pdf');visitTool(s,'merge-pdf');
 assert.deepEqual(readWorkspace(s),{favorites:['compress-pdf'],recent:['merge-pdf','compress-pdf'],remember:true});
 saveWorkspace(s,{...readWorkspace(s),remember:false});
 assert.deepEqual(readWorkspace(s).recent,[]);assert.equal(visitTool(s,'ocr-pdf'),false);
});
test('workspace state validates identifiers and bounds persisted arrays',()=>{
 const s=storage(),slugs=Array.from({length:20},(_,i)=>'tool-'+i);
 saveWorkspace(s,{favorites:['https://evil.example','../x','tool-0',...slugs],recent:slugs,remember:true});
 assert.deepEqual(readWorkspace(s).favorites,slugs.slice(0,12));assert.deepEqual(readWorkspace(s).recent,slugs.slice(0,8));
 assert.equal(visitTool(s,'../x'),false);
 s.setItem(workspaceKey,'{broken');assert.deepEqual(readWorkspace(s),{favorites:[],recent:[],remember:false});
 assert.equal(saveWorkspace(null,{favorites:[],recent:[],remember:false}),false);
});
