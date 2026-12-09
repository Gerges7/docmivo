import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {layoutFormComparisonPhrases} from '../../assets/js/layout-form-comparison-guide-locales.mjs';
test('Comparison, booklet and forms guide fragments have all three translations',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of layoutFormComparisonPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.deepEqual(dict.get(key),values,key);}
});