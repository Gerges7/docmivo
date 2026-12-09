import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary,inventory} from '../scripts/site-localization.mjs';import {privacyMetadataPhrases} from '../../assets/js/pdf-privacy-metadata-locales.mjs';
test('PDF privacy and metadata static translations contain three non-Arabic values',()=>{
 const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
 for(const [key,values] of privacyMetadataPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);assert.ok(dict.has(key),key);}
});