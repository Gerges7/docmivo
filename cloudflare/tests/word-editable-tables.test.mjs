import test from 'node:test';
import assert from 'node:assert/strict';
import {wordTableCandidate,docxParts} from '../../assets/js/pdf-office-core.mjs';
const item=(str,x,y)=>({str,transform:[12,0,0,12,x,y],width:40,height:12,dir:'ltr'});
const rows=[['Item','Quantity','Price'],['Pencil','','2.50'],['Folder','00342','8.00'],['Notebook','3','10.00']];
const items=rows.flatMap((r,i)=>r.flatMap((v,j)=>v?[item(v,40+j*175,780-i*36)]:[]));
test('Word table preserves sparse cells, numeric strings and XML structure',()=>{
 const grid=wordTableCandidate(items);assert.deepEqual(grid,rows);
 const xml=docxParts(['table text','Original fallback'],[grid,null])['word/document.xml'];
 assert.equal((xml.match(/<w:tbl>/g)||[]).length,1);
 assert.equal((xml.match(/<w:tc>/g)||[]).length,12);
 assert.match(xml,/>00342</);assert.match(xml,/>Original fallback</);
});
test('mixed page, irregular rows and RTL content abstain instead of dropping text',()=>{
 assert.equal(wordTableCandidate([...items,item('Heading',40,820)]),null);
 assert.equal(wordTableCandidate([...items,item('Footer',40,500)]),null);
 assert.equal(wordTableCandidate(items.map((i,n)=>n===0?{...i,str:'رقم',dir:'rtl'}:i)),null);
 assert.equal(wordTableCandidate(items.map((i,n)=>n===0?{...i,transform:[0,12,-12,0,40,780]}:i)),null);
});
