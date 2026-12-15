import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');

test('AdSense reapplication evidence, legal disclosure, sitemap and disabled-ad safeguards are consistent',()=>{
 const quality=read('quality.html');
 for(const phrase of ['400 اختبار وحدة','159 رحلة Chromium','87 مسار أداة','72 صفحة','164 طلب HTTP' ,'حالة 200','Core Web Vitals','1012 × 1432','ملفات تدريبية أصلية'])assert.ok(quality.includes(phrase),'quality evidence missing: '+phrase);
 assert.doesNotMatch(quality,/396 اختبار|24 مللي ثانية|54 مللي ثانية/);
 assert.match(quality,/href="\/assets\/samples\/practice-cover\.pdf"/);
 assert.match(quality,/href="\/assets\/samples\/practice-report\.pdf"/);

 const contact=read('contact.html');
 assert.match(contact,/الإعلانات متوقفة افتراضيًا/);
 assert.match(contact,/مواضع منفصلة ومعلّمة/);
 assert.doesNotMatch(contact,/Banner فقط في الصفحة الرئيسية والأدلة التحريرية/);

 const sitemap=read('sitemap.xml');
 for(const route of ['about','contact','quality','tools/page-numbers','tools/pdf-to-jpg']){
  assert.ok(sitemap.includes('<loc>https://getdocmivo.com/'+route+'</loc><lastmod>2026-12-15</lastmod>'),route+' sitemap lastmod');
 }
 assert.ok(sitemap.includes('<loc>https://getdocmivo.com/privacy</loc><lastmod>2026-12-07</lastmod>'),'privacy sitemap lastmod');
 assert.ok(sitemap.includes('<loc>https://getdocmivo.com/cookies</loc><lastmod>2026-12-05</lastmod>'),'cookies sitemap lastmod');

 const ads=read('ads.txt');
 assert.match(ads,/^google\.com,\s*pub-1551519098591089,\s*DIRECT,\s*f08c47fec0942fa0\s*$/m);
 const home=read('index.html');
 assert.match(home,/name="google-adsense-account"/);
 const monetization=read('cloudflare/src/monetization.mjs');
 assert.match(monetization,/version:1, enabled:false/);
 assert.match(monetization,/adsense:\{enabled:false,approved:false/);
 const scope=read('cloudflare/scripts/adsense-page-scope.mjs');
 assert.match(scope,/if\(hasNoindex\(html\)\|\|rel\.startsWith\('tools\/'\)/);
});
