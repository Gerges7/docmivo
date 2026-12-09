import test from 'node:test';
import assert from 'node:assert/strict';
import {workflowPageIndices,planWorkflow} from '../../assets/js/pdf-workflow-core.mjs';
test('select pages in explicit order without duplication',()=>{
 assert.deepEqual(workflowPageIndices('3,1-2',3),[2,0,1]);
 for(const invalid of ['', '0','1,1','2-1','4','1,,2','1.5','1-99999999999999999999'])assert.throws(()=>workflowPageIndices(invalid,3),undefined,invalid);
});
test('workflow resolves page numbers against intermediate results',()=>{
 const result=planWorkflow([{operation:'reverse'},{operation:'select-pages',pages:'3,1'},{operation:'rotate270'}],4);
 assert.deepEqual(result.pages,[1,3]);assert.equal(result.rotation,270);
 assert.throws(()=>planWorkflow([{operation:'select-pages',pages:'1'},{operation:'select-pages',pages:'2'}],4),/out of range/);
 assert.throws(()=>planWorkflow([{operation:'unknown'}],4),/Unknown/);
 assert.throws(()=>planWorkflow([],4),/one to three/);
});
