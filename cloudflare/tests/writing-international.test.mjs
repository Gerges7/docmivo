import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {writingInternational} from '../../assets/js/writing-international.mjs';
test('every existing Arabic writing dictionary key has French and Spanish coverage',()=>{
 const source=fs.readFileSync(new URL('../../assets/js/writing-preferences.mjs',import.meta.url),'utf8');
 const dict=source.slice(source.indexOf('const dict={'),source.indexOf('const supported='));
 const keys=[...dict.matchAll(/'([^']+)'\s*:/g)].map(m=>m[1]);
 assert.ok(keys.length>=140);
 for(const key of keys){const pair=writingInternational.get(key);assert.ok(Array.isArray(pair)&&pair.length===2&&pair.every(s=>typeof s==='string'&&s.trim()),key)}
});
