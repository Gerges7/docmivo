import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {imageStaticPhrases} from '../../assets/js/image-static-locales.mjs';
test('image/QR authored translations cover all three target languages',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of imageStaticPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dict.has(key),key);}
});