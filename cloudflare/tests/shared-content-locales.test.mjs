import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {sharedContentPhrases} from '../../assets/js/shared-content-locales.mjs';
test('shared content and guide directory translations are mapped in each locale',()=>{
 const dictionary=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 assert.ok(sharedContentPhrases.size>=100);
 for(const [key,values] of sharedContentPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dictionary.has(key),key);}
});