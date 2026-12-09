import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary,inventory} from '../scripts/site-localization.mjs';import {pdfGuidePhrases} from '../../assets/js/pdf-guide-locales.mjs';
test('PDF compression and merge guide source text is fully mapped',()=>{
 const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),dict=makeDictionary(read('index.html'));
 for(const route of ['guides/compress-pdf-guide.html','guides/merge-pdf-guide.html']){
  const article=read(route).match(/<article class="prose">[\s\S]*?<\/article>/)[0];
  assert.deepEqual(inventory('<body>'+article+'</body>',dict).missing,[],route);
 }
 for(const [key,v] of pdfGuidePhrases){assert.equal(v.length,3,key);assert.ok(v.every(s=>s.trim()&&!/\p{Script=Arabic}/u.test(s)),key);}
});