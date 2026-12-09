import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
test('image and QR runtime localization keeps numbers and unknown data intact',()=>{
 const window={},document={documentElement:{lang:'en'}};
 vm.runInNewContext(fs.readFileSync(new URL('../../assets/js/image-qr-runtime-locales.js',import.meta.url),'utf8'),{window,document});
 const t=window.DocMivoImageLocale.translate;
 assert.equal(t('الأصل: 1200 × 900 • 100.0 KB'),'Original: 1200 × 900 • 100.0 KB');
 assert.equal(t('النتيجة: 1200 × 900 • 100.0 KB. توفير 42% من حجم الملف'),'النتيجة: 1200 × 900 • 100.0 KB. توفير 42% من حجم الملف');
 assert.equal(t('النتيجة: 1200 × 900 • 100.0 KB. توفير 42% من حجم الملف.'),'Result: 1200 × 900 • 100.0 KB. File size reduced by 42%.');
 assert.equal(t('اسم شبكة Wi-Fi مطلوب.','es'),'Se requiere el nombre de la red Wi-Fi.');
 assert.equal(t('نص المستخدم'),'نص المستخدم');
 assert.equal(t('لون غير صالح.','ar'),'لون غير صالح.');
});