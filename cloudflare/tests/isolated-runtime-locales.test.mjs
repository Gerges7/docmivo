import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
test('runtime status translations preserve filenames, unknown text and counts',()=>{
 const document={documentElement:{lang:'en'},addEventListener(){}},window={};vm.runInNewContext(fs.readFileSync(new URL('../../assets/js/isolated-runtime-locales.js',import.meta.url),'utf8'),{document,window});
 const t=window.DocMivoRuntimeLocale.translate;
 assert.equal(t('تمت العملية بنجاح. عدد الصفحات: 7'),'Completed successfully. Pages: 7');
 assert.equal(t('تمت العملية بنجاح. عدد الصفحات: 7','fr'),'Opération réussie. Pages : 7');
 assert.equal(t('امتداد الصورة لا يطابق محتواها: ملف.png'),'Image extension does not match content: ملف.png');
 assert.equal(t('تعذر استخراج النص: ملف غير مدعوم أو محمي.'),'Could not extract text: Unsupported or protected file.');
 assert.equal(t('نص غير معروف'),'نص غير معروف');
 assert.equal(t('جاري المعالجة محليًا…','ar'),'جاري المعالجة محليًا…');
});