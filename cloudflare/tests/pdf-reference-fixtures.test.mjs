import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {referenceFixtures,referenceCases,fixtureManifest} from './pdf-reference-fixtures.mjs';

test('reference PDF fixtures are deterministic and structurally valid',async()=>{
 const a=referenceFixtures(),b=referenceFixtures();
 assert.deepEqual(a.map(f=>f.sha256),b.map(f=>f.sha256));
 assert.equal(new Set(a.map(f=>f.sha256)).size,a.length);
 for(const f of a){
  const doc=await PDFDocument.load(f.bytes,{updateMetadata:false});
  assert.equal(doc.getPageCount(),f.pages.length);
  for(const [i,p] of doc.getPages().entries()){
   assert.deepEqual([p.getWidth(),p.getHeight()],[f.pages[i].width,f.pages[i].height]);
   assert.equal(p.getRotation().angle,0);
   assert.ok(f.bytes.includes(Buffer.from(f.pages[i].label)));
  }
 }
});
test('reference case expectations use known page identities and unique ids',()=>{
 const manifest=fixtureManifest(),known=new Map(manifest.fixtures.flatMap(f=>f.pages.map(p=>[p.label,p])));
 assert.equal(referenceCases.length,13);
 assert.equal(new Set(referenceCases.map(c=>c.id)).size,referenceCases.length);
 for(const c of referenceCases){
  assert.ok(c.inputs.every(i=>manifest.fixtures.some(f=>f.id===i)));
  for(const output of c.outputs){
   assert.ok(output.length>0);
   for(const {rotation,...p} of output){assert.deepEqual(p,known.get(p.label));assert.ok([0,90,180,270].includes(rotation))}
  }
 }
 assert.ok(manifest.fixtures.every(f=>!Object.hasOwn(f,'bytes')&&f.size>0&&/^[a-f0-9]{64}$/.test(f.sha256)));
});
