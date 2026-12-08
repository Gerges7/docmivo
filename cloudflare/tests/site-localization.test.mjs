import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDictionary,inventory} from '../scripts/site-localization.mjs';
const home='<a class="tool-card" href="/tools/merge-pdf"><h3>دمج PDF</h3><p>ادمج ملفات</p></a>';
test('static coverage is explicit rather than claiming unknown text is translated',()=>{
 const dict=makeDictionary(home);assert.deepEqual(dict.get('دمج PDF'),['Merge PDF','Fusionner des PDF','Unir PDF']);assert.equal(dict.get('ابدأ العملية')[0],'Start processing');
 const r=inventory('<html><body><h1>دمج PDF</h1><p>غير مترجم</p><script>const x="تجاهل";</script><textarea>بيانات خاصة</textarea></body></html>',dict);
 assert.deepEqual(r.missing,['غير مترجم']);assert.equal(r.strings,2);
});
test('translation of known UI controls includes all three target locales',()=>{
 const dict=makeDictionary(home);for(const [k,v] of dict){assert.equal(v.length,3,k);assert.ok(v.every(s=>typeof s==='string'&&s.trim()),k)}
});