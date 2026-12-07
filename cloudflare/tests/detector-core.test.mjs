import test from 'node:test';
import assert from 'node:assert/strict';
import {validateText,detectorSignal} from '../../assets/js/detector-core.mjs';
test('experimental detector rejects short and non-Latin input',()=>{assert.throws(()=>validateText('short'));assert.throws(()=>validateText('هذه فقرة عربية '.repeat(30)));assert.ok(validateText('This is a sample sentence '.repeat(15)).length)});
test('only actual expected model output is accepted; no authorship verdict',()=>{const s=detectorSignal([{label:'human',score:.65},{label:'ai',score:.35}]);assert.equal(s.aiSignal,.35);assert.match(s.interpretation,/Uncalibrated/);assert.throws(()=>detectorSignal([{label:'AI',score:0.5}]));assert.throws(()=>detectorSignal([{label:'LABEL_0',score:.5},{label:'LABEL_1',score:.5}]))});
