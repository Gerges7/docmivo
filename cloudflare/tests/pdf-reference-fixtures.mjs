// Synthetic reference fixtures; intentionally independent of the browser PDF writer.
import {createHash} from 'node:crypto';
import {createPracticePdf} from '../scripts/practice-pdf-samples.mjs';

const pages=Object.freeze([
 Object.freeze({width:595,height:842,label:'BENCH ALPHA 101'}),
 Object.freeze({width:842,height:595,label:'BENCH BRAVO 202'}),
 Object.freeze({width:420,height:600,label:'BENCH CHARLIE 303'}),
 Object.freeze({width:612,height:792,label:'BENCH DELTA 404'})
]);
const input=Object.freeze({primary:[0,1,2],secondary:[3]});
const fixtureFor=ids=>createPracticePdf(ids.map(i=>pages[i]));
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
export function referenceFixtures(){
 return Object.entries(input).map(([id,ids])=>{
  const bytes=fixtureFor(ids);
  return {id,filename:id+'.pdf',bytes,sha256:sha256(bytes),pages:ids.map(i=>({...pages[i]}))};
 });
}
const expected=(ids,rotation=0)=>ids.map(i=>({...pages[i],rotation}));
export const referenceCases=[
 {id:'merge-ordered',slug:'merge-pdf',inputs:['primary','secondary'],outputs:[expected([0,1,2,3])]},
 {id:'merge-reverse-files',slug:'merge-pdf',inputs:['secondary','primary'],outputs:[expected([3,0,1,2])]},
 {id:'split-ranges',slug:'split-pdf',inputs:['primary'],field:'#pageRanges',value:'3,1;2',outputs:[expected([2,0]),expected([1])]},
 {id:'split-individual',slug:'split-pdf',inputs:['primary'],field:'#pageRanges',value:'1;2;3',outputs:[expected([0]),expected([1]),expected([2])]},
 {id:'extract-reverse',slug:'extract-pages',inputs:['primary'],field:'#pageRanges',value:'3,1',outputs:[expected([2,0])]},
 {id:'extract-range',slug:'extract-pages',inputs:['primary'],field:'#pageRanges',value:'2-3',outputs:[expected([1,2])]},
 {id:'delete-middle',slug:'delete-pages',inputs:['primary'],field:'#pageRanges',value:'2',outputs:[expected([0,2])]},
 {id:'delete-ends',slug:'delete-pages',inputs:['primary'],field:'#pageRanges',value:'1,3',outputs:[expected([1])]},
 {id:'reorder-reverse',slug:'reorder-pages',inputs:['primary'],field:'#pageOrder',value:'3,2,1',outputs:[expected([2,1,0])]},
 {id:'reorder-cycle',slug:'reorder-pages',inputs:['primary'],field:'#pageOrder',value:'2,3,1',outputs:[expected([1,2,0])]},
 ...[90,180,270].map(angle=>({id:'rotate-'+angle,slug:'rotate-pdf',inputs:['primary'],field:'#rotation',value:String(angle),outputs:[expected([0,1,2],angle)]}))
];
export function fixtureManifest(){
 return {schema:1,fixtures:referenceFixtures().map(({bytes,...f})=>({...f,size:bytes.length})),cases:referenceCases};
}
