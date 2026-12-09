import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {rotateImagesPhrases} from '../../assets/js/rotate-images-editorial-locales.mjs';
test('rotation and image conversion editorial strings are mapped in every target language',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of rotateImagesPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dict.has(key),key);}
});