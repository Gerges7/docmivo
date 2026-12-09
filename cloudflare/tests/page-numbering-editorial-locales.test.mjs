import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {pageNumberingPhrases} from '../../assets/js/page-numbering-editorial-locales.mjs';
test('Page numbering and Bates authored phrases have all three target translations',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of pageNumberingPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.deepEqual(dict.get(key),values,key);}
});