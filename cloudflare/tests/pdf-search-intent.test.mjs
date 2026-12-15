import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeDictionary,inventory} from '../scripts/site-localization.mjs';

const root=new URL('../../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,root),'utf8');
const parseSchemas=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{const value=JSON.parse(m[1]);return Array.isArray(value)?value:[value];});
const visibleFaq=html=>[...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)].map(m=>[m[1].replace(/<[^>]+>/g,'').trim(),m[2].replace(/<[^>]+>/g,'').trim()]);

test('search-intent tool and guide phrases have reviewed EN, FR and ES translations',()=>{
 const dict=makeDictionary(read('index.html'));
 for(const [key] of dict){
  if(key.includes('PDF text extraction FAQs')||key.includes('PDF page reordering FAQs'))continue;
 }
 const phrases=[
  'استخراج النص من PDF إلى TXT مجانًا | DocMivo',
  'استخرج النص من PDF إلى ملف TXT قابل للنسخ. تعمل الأداة مع طبقة النص الموجودة داخل المستند؛ استخدم OCR للصفحات الممسوحة ضوئيًا.',
  'ترتيب صفحات PDF مجانًا أونلاين | DocMivo',
  'غيّر ترتيب صفحات PDF بكتابة تسلسلها مثل 3,1,2. يجب إدراج كل صفحة مرة واحدة؛ تُعالج الملفات داخل المتصفح.',
  'أسئلة شائعة حول استخراج النص من PDF',
  'أسئلة شائعة حول ترتيب صفحات PDF',
  'أسئلة شائعة حول دمج ملفات PDF',
  'فحص نهائي قبل مشاركة ملف PDF المدمج'
 ];
 for(const phrase of phrases){const values=dict.get(phrase);assert.ok(values,phrase);assert.equal(values.length,3,phrase);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),phrase);}
});

test('visible FAQs exactly match structured data on the three improved pages',()=>{
 for(const path of ['tools/extract-text/index.html','tools/reorder-pages/index.html','guides/merge-pdf-guide.html']){
  const html=read(path);
  const visible=visibleFaq(html);
  const schema=parseSchemas(html).find(x=>x['@type']==='FAQPage');
  assert.ok(schema,path+' FAQPage schema missing');
  const structured=schema.mainEntity.map(x=>[x.name,x.acceptedAnswer.text]);
  assert.deepEqual(visible,structured,path+' visible FAQ and JSON-LD must match');
  assert.equal(visible.length,3,path+' should contain three task-specific FAQs');
 }
});

test('improved tool titles and descriptions match the page intent',()=>{
 const extract=read('tools/extract-text/index.html');
 const reorder=read('tools/reorder-pages/index.html');
 assert.match(extract,/<title>استخراج النص من PDF إلى TXT مجانًا \| DocMivo<\/title>/);
 assert.match(extract,/name="description"/);
 assert.match(reorder,/<title>ترتيب صفحات PDF مجانًا أونلاين \| DocMivo<\/title>/);
 assert.match(reorder,/3,1,2/);
});
