import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {searchableOcrGuidePhrases} from '../../assets/js/searchable-ocr-guide-locales.mjs';
test('Searchable OCR guide fragments have all three target translations',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 assert.equal(searchableOcrGuidePhrases.size,21);
 for(const [key,values] of searchableOcrGuidePhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.deepEqual(dict.get(key),values,key);}
});
