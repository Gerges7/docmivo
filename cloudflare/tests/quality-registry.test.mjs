import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {catalogEntries,buildQualityRegistry,capabilityNotes} from '../scripts/quality-registry.mjs';
import {pausedTools} from '../scripts/cloudflare-only-cleanup.mjs';
const card=(slug,category='convert',beta=false)=>'<a class="tool-card" data-tool="'+slug+'" href="/tools/'+slug+'" data-cat="'+category+'">'+(beta?'<span class="dm-catalog-beta">Beta</span>':'')+'</a>';
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'dm-quality-')),dist=path.join(root,'dist');t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 fs.mkdirSync(dist);const write=(slug,html='<html><head></head><body>Tool</body></html>')=>{const dir=path.join(dist,'tools',slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),html)};
 for(const slug of pausedTools)write(slug,'<html><head><meta name="robots" content="noindex,follow"></head></html>');
 write('merge-pdf');write('pdf-to-word');write('writing-suite');
 fs.writeFileSync(path.join(dist,'index.html'),card('merge-pdf','organize')+card('pdf-to-word','convert',true));
 return {root,dist,write};
}
test('catalog inventory rejects duplicate or mismatched links',()=>{
 assert.throws(()=>catalogEntries(card('merge-pdf')+card('merge-pdf')),/duplicate/);
 assert.throws(()=>catalogEntries(card('merge-pdf').replace('/tools/merge-pdf','/tools/split-pdf')),/Invalid/);
});
test('registry classifies built routes without certifying unmeasured quality',t=>{
 const {root,dist}=fixture(t),r=buildQualityRegistry(dist);
 assert.deepEqual(r.counts,{total:pausedTools.length+3,listed:1,beta:1,paused:pausedTools.length,unlisted:1});
 assert.equal(r.tools.find(x=>x.slug==='pdf-to-word').status,'beta');
 assert.match(r.tools.find(x=>x.slug==='pdf-to-word').limitation,/Selectable text only/);
 assert.ok(r.tools.every(x=>x.certification==='not-certified'));
 assert.ok(r.tools.filter(x=>x.status==='paused').every(x=>!x.indexable&&x.processing==='unavailable'));
 assert.equal(fs.existsSync(path.join(root,'quality-registry.json')),true);
 assert.equal(fs.existsSync(path.join(dist,'quality-registry.json')),false);
});
test('registry rejects exposed paused and missing catalog routes',t=>{
 const {dist,write}=fixture(t),home=path.join(dist,'index.html');
 fs.appendFileSync(home,card(pausedTools[0]));
 assert.throws(()=>buildQualityRegistry(dist),/Paused tool exposed/);
 fs.writeFileSync(home,card('missing-tool'));
 assert.throws(()=>buildQualityRegistry(dist),/missing tool/);
 fs.writeFileSync(home,card('merge-pdf'));write(pausedTools[0]);
 assert.throws(()=>buildQualityRegistry(dist),/indexable/);
});
test('priority PDF tools have explicit measurable acceptance dimensions',()=>{
 for(const slug of ['compress-pdf','merge-pdf','pdf-to-word','pdf-to-excel','word-to-pdf','ocr-pdf','searchable-ocr-pdf']){
  assert.equal(capabilityNotes[slug].priority,'P0');assert.ok(capabilityNotes[slug].benchmark.length>10);
 }
});
