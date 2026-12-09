import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {makeDictionary,inventory} from '../scripts/site-localization.mjs';import {ocrGuidePhrases} from '../../assets/js/ocr-guide-locales.mjs';
test('OCR guide authored article is mapped completely without claiming searchable PDF output',()=>{
 const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),dict=makeDictionary(read('index.html'));
 const article=read('guides/ocr-guide.html').match(/<article class="prose">[\s\S]*?<\/article>/)[0];
 assert.deepEqual(inventory('<body>'+article+'</body>',dict).missing,[]);
 for(const [key,v] of ocrGuidePhrases){assert.equal(v.length,3,key);assert.ok(v.every(s=>s.trim()&&!/\p{Script=Arabic}/u.test(s)),key)}
 assert.match(dict.get('في النسخة الحالية ينتج TXT للمراجعة. ميزة إنشاء PDF قابل للبحث مباشرة ليست متاحة الآن، ولا ينبغي تقديم TXT على أنه مستند PDF جديد.')[0],/not currently available/);
});