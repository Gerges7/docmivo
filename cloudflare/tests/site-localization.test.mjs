import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDictionary,inventory,addLocaleBoot,installSiteLocalization} from '../scripts/site-localization.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const home='<a class="tool-card" href="/tools/merge-pdf"><h3>دمج PDF</h3><p>ادمج ملفات</p></a>';
test('static coverage is explicit rather than claiming unknown text is translated',()=>{
 const dict=makeDictionary(home);assert.deepEqual(dict.get('دمج PDF'),['Merge PDF','Fusionner des PDF','Unir PDF']);assert.equal(dict.get('ابدأ العملية')[0],'Start processing');
 const r=inventory('<html><body><h1>دمج PDF</h1><p>غير مترجم</p><script>const x="تجاهل";</script><textarea>بيانات خاصة</textarea></body></html>',dict);
 assert.deepEqual(r.missing,['غير مترجم']);assert.equal(r.strings,2);
});
test('translation of known UI controls includes all three target locales',()=>{
 const dict=makeDictionary(home);for(const [k,v] of dict){assert.equal(v.length,3,k);assert.ok(v.every(s=>typeof s==='string'&&s.trim()),k)}
});
test('early locale boot precedes body and is installed once',()=>{
 const out=addLocaleBoot('<html lang="ar"><head><title>Example</title></head><body>Text</body></html>','ar,en,fr,es');
 assert.match(out,/data-locale-supported="ar,en,fr,es"/);
 assert.ok(out.indexOf('locale-boot.js')<out.indexOf('<body>'));
 assert.throws(()=>addLocaleBoot(out,'ar,en'),/already installed/);
});
import {guidePhrases} from '../../assets/js/guide-locales.mjs';
test('reviewed guide translations contain three non-Arabic locale values',()=>{
 assert.ok(guidePhrases.size>=50);
 for(const [key,values] of guidePhrases){assert.equal(values.length,3,key);assert.ok(values.every(v=>v.trim()&&!/\p{Script=Arabic}/u.test(v)),key)}
});
test('inventory keeps authored text fragments separate around inline code',()=>{
 const dictionary=new Map([['قبل',['before','avant','antes']],['بعد',['after','après','después']]]);
 assert.deepEqual(inventory('<body><p>قبل <code>ABC</code> بعد</p></body>',dictionary).missing,[]);
});
import {activeToolPhrases} from '../../assets/js/active-tool-locales.mjs';
test('active PDF information, signature and watermark tools have reviewed EN FR ES translations',()=>{
 assert.equal(activeToolPhrases.size,76);
 for(const [source,values] of activeToolPhrases){
  assert.ok(source.trim(), 'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
});

import {qualityPagePhrases} from '../../assets/js/quality-page-locales.mjs';
test('public quality page has reviewed EN FR ES translations for current evidence',()=>{
 assert.equal(qualityPagePhrases.size,46);
 for(const [source,values] of qualityPagePhrases){
  assert.ok(source.trim(), 'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
 const root=new URL('../../',import.meta.url);
 const read=n=>readFileSync(new URL(n,root),'utf8');
 const dict=makeDictionary(read('index.html'));
 assert.deepEqual(inventory(read('quality.html'),dict).missing,[],'quality page evidence must be translated in EN, FR and ES');
});

import {specificGuidePhrases} from '../../assets/js/specific-guide-locales.mjs';
test('Office, signature and watermark guides have reviewed EN FR ES translations',()=>{
 assert.equal(specificGuidePhrases.size,95);
 for(const [source,values] of specificGuidePhrases){
  assert.ok(source.trim(), 'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
});

import {pdfaGuidePhrases} from '../../assets/js/pdfa-guide-locales.mjs';
import {repairGuidePhrases} from '../../assets/js/repair-guide-locales.mjs';
test('PDF/A and repair guides have reviewed EN FR ES translations',()=>{
 assert.equal(pdfaGuidePhrases.size,25);
 assert.equal(repairGuidePhrases.size,25);
 for(const dictionary of [pdfaGuidePhrases,repairGuidePhrases]){
  for(const [source,values] of dictionary){
   assert.ok(source.trim(), 'source phrase must be present');
   assert.equal(values.length,3,source);
   assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
  }
 }
});

import {pdfWorkflowsPhrases} from '../../assets/js/pdf-workflows-locales.mjs';
test('PDF workflows guide has reviewed EN FR ES translations',()=>{
 assert.equal(pdfWorkflowsPhrases.size,90);
 for(const [source,values] of pdfWorkflowsPhrases){
  assert.ok(source.trim(), 'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
});


import {adminMonetizationPhrases} from '../../assets/js/admin-monetization-locales.mjs';
import {toolsDirectoryPhrases} from '../../assets/js/tools-directory-locales.mjs';
test('monetization admin dashboard has reviewed EN FR ES translations',()=>{
 assert.equal(adminMonetizationPhrases.size,55);
 for(const [source,values] of adminMonetizationPhrases){
  assert.ok(source.trim(), 'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
});


test('all Arabic source pages receive the locale runtime, including static guides without experience.js',()=>{
 const temp=mkdtempSync(join(tmpdir(),'docmivo-locale-'));
 const root=join(temp,'source'),dist=join(temp,'dist');
 try{
  mkdirSync(root,{recursive:true});mkdirSync(join(dist,'assets/js'),{recursive:true});mkdirSync(join(dist,'guides'),{recursive:true});mkdirSync(join(dist,'admin/monetization'),{recursive:true});mkdirSync(join(dist,'tools/merge-pdf'),{recursive:true});mkdirSync(join(dist,'tools/qr-code'),{recursive:true});mkdirSync(join(dist,'isolated-tools/qr-code'),{recursive:true});
  writeFileSync(join(root,'index.html'),'<html lang="ar"><body><a class="tool-card" href="/tools/merge-pdf"><h3>دمج PDF</h3><p>ادمج ملفات</p></a></body></html>');
  writeFileSync(join(dist,'index.html'),'<html lang="ar"><head></head><body>Home</body></html>');
  writeFileSync(join(dist,'guides/pdf-workflows.html'),'<html lang="ar" dir="rtl"><head></head><body><h1>أي أداة PDF تناسب مشكلتك؟</h1></body></html>');
  writeFileSync(join(dist,'admin/monetization/index.html'),'<html lang="ar" dir="rtl"><head></head><body><h1>إدارة تحقيق الدخل — DocMivo</h1></body></html>');
  writeFileSync(join(dist,'tools/merge-pdf/index.html'),'<html lang="ar" dir="rtl"><head></head><body><h1>دمج PDF</h1><script defer src="/assets/js/experience.js"></script></body></html>');
  writeFileSync(join(dist,'tools/qr-code/index.html'),'<html lang="ar" dir="rtl"><head></head><body><h1>إنشاء QR</h1><script src="/assets/js/v17-qr.js"></script></body></html>');
  writeFileSync(join(dist,'isolated-tools/qr-code/index.html'),'<html lang="ar" dir="rtl"><head></head><body><h1>إنشاء QR</h1><script src="/assets/js/image-qr-runtime-locales.js"></script></body></html>');
  installSiteLocalization(dist,root);
  const page=readFileSync(join(dist,'guides/pdf-workflows.html'),'utf8');
  assert.match(page,/locale-boot\.js/);
  assert.match(page,/site-static-locales\.js/);
  assert.match(page,/site-localization\.js/);
  assert.ok(page.indexOf('locale-boot.js')<page.indexOf('<body>'));
  assert.ok(page.indexOf('site-static-locales.js')<page.indexOf('site-localization.js'));
  assert.ok(page.indexOf('site-localization.js')>page.indexOf('<body>'));
  const admin=readFileSync(join(dist,'admin/monetization/index.html'),'utf8');
  assert.match(admin,/locale-boot\.js/);
  assert.match(admin,/site-static-locales\.js/);
  assert.match(admin,/site-localization\.js/);
  const tool=readFileSync(join(dist,'tools/merge-pdf/index.html'),'utf8');
  assert.ok(tool.indexOf('site-localization.js')<tool.indexOf('experience.js'));
  assert.match(tool,/isolated-runtime-locales\.js/);
  const qr=readFileSync(join(dist,'tools/qr-code/index.html'),'utf8');
  assert.match(qr,/image-qr-runtime-locales\.js/);
  assert.ok(qr.indexOf('image-qr-runtime-locales.js')<qr.indexOf('<body>'));
  const home=readFileSync(join(dist,'index.html'),'utf8');
  assert.match(home,/locale-boot\.js/);
  assert.doesNotMatch(home,/site-static-locales\.js/);
  assert.doesNotMatch(home,/site-localization\.js/);
  assert.match(home,/experience\.js/);
  const runtime=readFileSync(new URL('../../assets/js/site-localization.js',import.meta.url),'utf8');
  const isolated=readFileSync(join(dist,'isolated-tools/qr-code/index.html'),'utf8');
  assert.match(isolated,/locale-boot\.js/);
  assert.match(isolated,/isolated-runtime-locales\.js/);
  assert.match(isolated,/site-static-locales\.js/);
  assert.match(isolated,/site-localization\.js/);
  assert.doesNotMatch(isolated,/experience\.js/);
  assert.doesNotMatch(runtime,/const skip=[^;]*\.nav/);
  assert.match(runtime,/window\.DocMivoLocaleReady\?\.\(\)/);
  const experience=readFileSync(new URL('../../assets/js/experience.js',import.meta.url),'utf8');
  assert.match(experience,/window\.DocMivoStaticLocale\?\.set\(language\)/);
 }finally{rmSync(temp,{recursive:true,force:true});}
});

test('Arabic tools directory has reviewed EN FR ES translations for every visible fragment',()=>{
 assert.equal(toolsDirectoryPhrases.size,26);
 for(const [source,values] of toolsDirectoryPhrases){
  assert.ok(source.trim(),'source phrase must be present');
  assert.equal(values.length,3,source);
  assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
 }
 const html=readFileSync(new URL('../../tools/index.html',import.meta.url),'utf8');
 const home=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
 const coverage=inventory(html,makeDictionary(home));
 assert.deepEqual(coverage.missing,[]);
});
