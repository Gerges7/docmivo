import {submissionTranslations} from '../scripts/international-submission-guide.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {alternateLinks,localizedGuide,guideUrls,submissionUrls} from '../scripts/international-guide-pilot.mjs';
test('each static translation is self-canonical and has all reciprocal language links',()=>{
 for(const lang of ['ar','fr','es']){
  const html=localizedGuide(lang);
  assert.ok(html.includes('<html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"'));
  assert.ok(html.includes('<link rel="canonical" href="https://getdocmivo.com'+guideUrls[lang]+'">'));
  assert.ok(html.includes(alternateLinks()));
  assert.equal((html.match(/<link rel="alternate"/g)||[]).length,5);
  assert.equal((html.match(/<h2>/g)||[]).length,4);
  assert.match(html,/480/);assert.match(html,/553/);
  assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi),['<script src="/assets/js/theme-bootstrap.js"></script>']);
  assert.doesNotMatch(html.replace('<script src="/assets/js/theme-bootstrap.js"></script>',''),/<script\b|noindex/);
  assert.match(html,/<link rel="stylesheet" href="\/assets\/css\/experience\.css">/);
 }
});

test('second guide has its own canonical cluster and same-language related guide',()=>{
 for(const lang of ['ar','fr','es']){
  const html=localizedGuide(lang,submissionTranslations,submissionUrls);
  assert.ok(html.includes(alternateLinks(submissionUrls)));
  assert.ok(html.includes('rel="canonical" href="https://getdocmivo.com'+submissionUrls[lang]+'"'));
  assert.ok(html.includes('href="/'+lang+'/guides/pdf-upload-size-limit"'));
  assert.ok(html.includes('/assets/samples/practice-cover.pdf'));
  assert.ok(html.includes('/assets/samples/practice-report.pdf'));
  assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi),['<script src="/assets/js/theme-bootstrap.js"></script>']);
  assert.equal((html.match(/<h2>/g)||[]).length,4);
 }
});
