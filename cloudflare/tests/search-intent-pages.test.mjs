import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {improveWave2Page} from '../scripts/editorial-wave2.mjs';
const read=slug=>fs.readFileSync(new URL('../../tools/'+slug+'/index.html',import.meta.url),'utf8');
test('Extract Pages has specific search metadata and valid, explicit extraction examples',()=>{
 const html=improveWave2Page(read('extract-pages'),'extract-pages');
 assert.match(html,/<title>استخراج صفحات من PDF مجانًا/);
 assert.equal((html.match(/class="content-block dm-wave2 dm-wave2-/g)||[]).length,6);
 assert.match(html,/2,4-5/);
 assert.match(html,/extracted-pages\.pdf/);
 assert.match(html,/href="\/tools\/pdf-info"/);
 assert.doesNotMatch(html,/اختر الملف أو الملفات المطلوبة من جهازك/);
});
test('Metadata cleaner describes limited scope and verified independent batch outputs',()=>{
 const html=read('remove-metadata');
 assert.match(html,/<title>إزالة Metadata من PDF مجانًا/);
 assert.match(html,/20 ملفًا/);
 assert.match(html,/metadata-removed-batch\.zip/);
 assert.match(html,/ليست تنقيحًا أمنيًا كاملًا/);
});
