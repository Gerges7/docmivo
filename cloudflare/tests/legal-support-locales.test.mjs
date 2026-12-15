import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {legalSupportPhrases} from '../../assets/js/legal-support-locales.mjs';import {makeDictionary,inventory} from '../scripts/site-localization.mjs';
test('translated legal/support pages have all authored Arabic article fragments mapped',()=>{
 const root=new URL('../../',import.meta.url);const read=n=>fs.readFileSync(new URL(n,root),'utf8');
 const dict=makeDictionary(read('index.html'));
 for(const route of ['terms.html','about.html','contact.html']){
  const article=read(route).match(/<article class="prose">[\s\S]*?<\/article>/)[0];
  assert.deepEqual(inventory('<body>'+article+'</body>',dict).missing,[],route);
 }
 for(const [key,values] of legalSupportPhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key)}
});