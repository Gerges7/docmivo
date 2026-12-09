import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {pageSelectionPhrases} from '../../assets/js/page-selection-locales.mjs';
test('page selection translations are present for all three target languages',()=>{
 const dictionary=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 assert.equal(pageSelectionPhrases.size,79);
 for(const [key,values] of pageSelectionPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dictionary.has(key),key);}
});