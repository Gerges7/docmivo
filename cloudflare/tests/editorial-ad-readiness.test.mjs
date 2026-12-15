import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {EDITORIAL_SLUGS,improveToolPage,improveContactPage,validateAdsTxt,applyEditorialReadiness} from '../scripts/editorial-ad-readiness.mjs';
const fixture=(slug)=>`<html lang="ar"><main><div class="workspace"></div><section class="content-block v16-editorial"><h2>قبل العمل</h2></section><section class="content-block"><h2>كيفية استخدام أداة ${slug}</h2><div class="steps"><div class="step">عام</div></div></section><section class="content-block v5-seo"><h2>متى تكون أداة ${slug} مفيدة؟</h2><p>generic</p></section><section class="content-block v5-seo"><h2>نصائح للحصول على نتيجة أفضل</h2><p>generic</p></section><section class="content-block v5-seo"><h2>الخصوصية وطريقة المعالجة</h2><p>generic</p></section><section class="content-block v5-seo"><h2>أدوات مرتبطة</h2><p>untouched</p></section><section class="content-block faq"><h2>أسئلة شائعة</h2><details><summary>هل مجانية؟</summary><p>نعم</p></details></section><script type="application/ld+json">[{"@type":"WebApplication","name":"Fixture"},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"هل مجانية؟","acceptedAnswer":{"@type":"Answer","text":"نعم"}}]}]</script><h1>${({'merge-pdf':'دمج PDF','split-pdf':'تقسيم PDF','compress-pdf':'ضغط PDF','ocr-pdf':'OCR PDF','images-to-pdf':'صور إلى PDF','extract-text':'استخراج النص'})[slug]}</h1></main></html>`;
const seller='google.com, pub-1551519098591089, DIRECT, f08c47fec0942fa0\n';
const contactOriginal='الإعلانات متوقفة افتراضيًا، وقد نفعّل وحدات Banner من شبكة معتمدة بعد الموافقة على الموقع. لا نبيع مساحات إعلانية مباشرة حاليًا، ولا نطلب من المستخدمين الدفع مقابل الأدوات المجانية المنشورة في الموقع. لأي استفسار عن الخصوصية أو الإعلانات، يرجى توضيح ذلك في عنوان الرسالة.';
const contactCurrent='الإعلانات متوقفة افتراضيًا. إذا تم اعتماد الموقع وتفعيل شبكة إعلانية لاحقًا، فستظهر الوحدات في مواضع منفصلة ومعلّمة، ولن تكون جزءًا من أزرار رفع الملفات أو تنزيلها أو عناصر التنقل. نوضح أنواع الشبكات ومواضعها في سياسة الخصوصية وملفات الارتباط. لا نبيع مساحات إعلانية مباشرة حاليًا، ولا نطلب الدفع مقابل الأدوات المجانية المنشورة. لأي استفسار عن الخصوصية أو الإعلانات، يرجى توضيح ذلك في عنوان الرسالة.';
const otherSeller='example.com, fixture-seller, RESELLER, 1234567890abcdef\n';
for(const slug of EDITORIAL_SLUGS){
 test(`${slug} replaces repeated guidance and FAQs with tool-specific content`,()=>{
   const out=improveToolPage(fixture(slug),slug);
   assert.equal((out.match(/dm-verified-editorial/g)||[]).length,6);
   assert.doesNotMatch(out,/generic/);
   assert.match(out,/untouched/);
   assert.match(out,/من اختبارات DocMivo/);
   assert.match(out,/<h1>/);
   assert.doesNotMatch(out,/هل مجانية؟/);
   const visibleQuestion=out.split('<summary>')[1].split('</summary>')[0];
   const schemaBlock=out.split('<script type="application/ld+json">')[1].split('</script>')[0];
   const schema=JSON.parse(schemaBlock);
   const faq=schema.find(item=>item['@type']==='FAQPage');
   assert.equal(visibleQuestion,faq.mainEntity[0].name);
   assert.equal(faq.mainEntity.length,3);
   assert.throws(()=>improveToolPage(out,slug),/already patched/);
 });
}
test('only reviewed tools may be published',()=>{
 assert.throws(()=>improveToolPage(fixture('word-to-pdf'),'word-to-pdf'),/unreviewed/);
 assert.deepEqual(EDITORIAL_SLUGS,['merge-pdf','split-pdf','compress-pdf','ocr-pdf','images-to-pdf','extract-text']);
});
test('realistic invalid page template fails closed',()=>{
 assert.throws(()=>improveToolPage('<main><h1>دمج PDF</h1></main>','merge-pdf'),/template changed/);
 assert.throws(()=>improveToolPage(fixture('merge-pdf').replace('نصائح للحصول على نتيجة أفضل','ملاحظات أخرى'),'merge-pdf'),/expected one section/);
});
test('support page reports current ad status without promising fixed placements',()=>{
 const legacy=improveContactPage('<p>'+contactOriginal+'</p>');
 assert.match(legacy,/مواضع منفصلة ومعلّمة/);
 assert.doesNotMatch(legacy,/Banner فقط في الصفحة الرئيسية/);
 assert.equal(improveContactPage(legacy),legacy);
 const current=improveContactPage('<p>'+contactCurrent+'</p>');
 assert.equal(current,'<p>'+contactCurrent+'</p>');
 assert.throws(()=>improveContactPage('<p>'+contactCurrent+'</p><p>'+contactCurrent+'</p>'),/missing, duplicated or inconsistent/);
});
test('ads.txt seller record validated and malformed records rejected',()=>{
 assert.equal(validateAdsTxt(seller),true);
 assert.equal(validateAdsTxt(seller+otherSeller+'# additional authorized seller fixture\n'),true);
 for(const bad of ['', 'Not found', 'google.com, pub-1234, RESELLER, f08c47fec0942fa0', 'google.com, pub-1234, DIRECT, other', seller+'example.com, , DIRECT'])assert.throws(()=>validateAdsTxt(bad));
});
test('dist patch is atomic for missing or malformed inputs',()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'docmivo-v19-'));
 try{
   const p=(rel,data)=>{const dest=path.join(tmp,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data);};
   for(const slug of EDITORIAL_SLUGS)p(`tools/${slug}/index.html`,fixture(slug));
   p('contact.html','<p>'+contactOriginal+'</p>');
   p('ads.txt',seller+otherSeller);
   p('assets/css/styles.css',':root{}');
   assert.deepEqual(applyEditorialReadiness(tmp),{editorialPages:6,adsTxtValid:true});
   assert.match(fs.readFileSync(path.join(tmp,'tools/ocr-pdf/index.html'),'utf8'),/DOCMIVOOCRQA/);
   assert.match(fs.readFileSync(path.join(tmp,'assets/css/styles.css'),'utf8'),/DocMivo V19/);
   assert.throws(()=>applyEditorialReadiness(tmp));
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});

test('Extract Text clearly identifies PDF-to-TXT intent and routes scanned documents to OCR',()=>{
 const html=improveToolPage(fixture('extract-text'),'extract-text');
 assert.match(html,/<h1>استخراج النص من PDF إلى TXT<\/h1>/);
 assert.match(html,/dm-extract-text-choice/);
 assert.match(html,/href="\/tools\/ocr-pdf"/);
 assert.match(html,/لا تحوّل هذه الأداة PDF إلى Word/);
});
