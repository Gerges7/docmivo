import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {textOcrEditorialPhrases} from '../../assets/js/text-ocr-editorial-locales.mjs';
test('text extraction and OCR editorial localization has all 43 source fragments',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 assert.equal(textOcrEditorialPhrases.size,43);
 for(const [key,values] of textOcrEditorialPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dict.has(key),key)}
});