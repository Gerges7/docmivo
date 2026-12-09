import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary} from '../scripts/site-localization.mjs';import {shortToolPhrases} from '../../assets/js/short-tool-locales.mjs';
test('short tool authored translations cover every supplied phrase in three languages',()=>{
 const dictionary=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of shortToolPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dictionary.has(key),key);}
});