import test from 'node:test';
import assert from 'node:assert/strict';
import {homePhrases,legacyCards,newCards,languages} from '../../assets/js/home-locales.mjs';
test('homepage translations supply all four supported languages',()=>{
 assert.deepEqual(languages,['ar','en','fr','es']);
 for(const [key,values] of homePhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>typeof v==='string'&&v.trim()&&!/\p{Script=Arabic}/u.test(v)),key)}
 for(const [key,values] of legacyCards){assert.equal(values.length,6,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key)}
 for(const [key,values] of newCards){assert.equal(values.length,4,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key)}
});