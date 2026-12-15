import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {improveMetadataPage,METADATA_PAGE_FAQS} from '../scripts/metadata-page-quality.mjs';

const source=fs.readFileSync(new URL('../../tools/remove-metadata/index.html',import.meta.url),'utf8');

test('metadata page uses Arabic search intent and precise tool-specific FAQ content',()=>{
 const updated=improveMetadataPage(source);
 assert.match(updated,/<title>إزالة البيانات الوصفية من PDF مجانًا \| DocMivo<\/title>/);
 assert.match(updated,/احذف حقول Title وAuthor وSubject وKeywords وCreator وProducer/);
 assert.match(updated,/property="og:title" content="إزالة البيانات الوصفية من PDF مجانًا \| DocMivo"/);
 assert.match(updated,/name="twitter:title" content="إزالة البيانات الوصفية من PDF مجانًا \| DocMivo"/);
 assert.match(updated,/dm-metadata-search-intent/);
 for(const [question,answer] of METADATA_PAGE_FAQS){
  assert.ok(updated.includes(question),question);
  assert.ok(updated.includes(answer),question);
 }
 const scripts=[...updated.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 const objects=scripts.flatMap(m=>{try{return JSON.parse(m[1])}catch{return[]}});
 const app=objects.find(x=>x['@type']==='WebApplication');
 const faq=objects.find(x=>x['@type']==='FAQPage');
 assert.equal(app.name,'إزالة البيانات الوصفية من PDF مجانًا | DocMivo');
 assert.equal(faq.mainEntity.length,4);
 assert.deepEqual(faq.mainEntity.map(x=>[x.name,x.acceptedAnswer.text]),METADATA_PAGE_FAQS);
 assert.doesNotMatch(updated,/هل أداة إزالة البيانات الوصفية مجانية/);
});

test('metadata page patch fails closed on repeat or malformed FAQ input',()=>{
 const updated=improveMetadataPage(source);
 assert.throws(()=>improveMetadataPage(updated),/already applied/);
 assert.throws(()=>improveMetadataPage(source.replace('class="content-block faq"','class="content-block other"')),/visible metadata FAQ/);
});
