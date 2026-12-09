import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeDictionary,inventory} from '../scripts/site-localization.mjs';
import {privacyCookiePhrases} from '../../assets/js/privacy-cookie-locales.mjs';
test('privacy and cookies authored articles have complete static translation coverage',()=>{
 const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 const dict=makeDictionary(read('index.html'));
 for(const route of ['privacy.html','cookies.html']){
  const article=read(route).match(/<article class="prose">[\s\S]*?<\/article>/)[0];
  assert.deepEqual(inventory('<body>'+article+'</body>',dict).missing,[],route);
 }
 for(const [key,values] of privacyCookiePhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key);}
});