import test from 'node:test';
import assert from 'node:assert/strict';
import {validateText,detectorSignal} from '../../assets/js/detector-core.mjs';
test('experimental detector rejects short and non-Latin input',()=>{assert.throws(()=>validateText('short'));assert.throws(()=>validateText('هذه فقرة عربية '.repeat(30)));assert.ok(validateText('This is a sample sentence '.repeat(15)).length)});
test('only actual expected model output is accepted; no authorship verdict',()=>{const s=detectorSignal([{label:'human',score:.65},{label:'ai',score:.35}]);assert.equal(s.aiSignal,.35);assert.match(s.interpretation,/Uncalibrated/);assert.throws(()=>detectorSignal([{label:'AI',score:0.5}]));assert.throws(()=>detectorSignal([{label:'LABEL_0',score:.5},{label:'LABEL_1',score:.5}]))});

test('invalid raw classifier outputs fail closed',()=>{
 for(const output of [[null,{label:'ai',score:.5}],[{label:'ai',score:'0.5'},{label:'human',score:.5}],[{label:'ai',score:.7},{label:'ai',score:.3}],[{label:'ai',score:.8},{label:'human',score:.8}],[{label:'ai',score:NaN},{label:'human',score:.3}]])assert.throws(()=>detectorSignal(output));
});