import test from 'node:test';
import assert from 'node:assert/strict';
import {alternateLinks,localizedGuide,guideUrls} from '../scripts/international-guide-pilot.mjs';
test('each static translation is self-canonical and has all reciprocal language links',()=>{
 for(const lang of ['ar','fr','es']){
  const html=localizedGuide(lang);
  assert.ok(html.includes('<html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"'));
  assert.ok(html.includes('<link rel="canonical" href="https://getdocmivo.com'+guideUrls[lang]+'">'));
  assert.ok(html.includes(alternateLinks()));
  assert.equal((html.match(/<link rel="alternate"/g)||[]).length,5);
  assert.equal((html.match(/<h2>/g)||[]).length,4);
  assert.match(html,/480/);assert.match(html,/553/);
  assert.doesNotMatch(html,/<script\b|noindex/);
 }
});
