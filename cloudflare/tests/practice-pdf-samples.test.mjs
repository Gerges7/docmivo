import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createPracticePdf,applyPracticeSamples,SAMPLE_FILES} from '../scripts/practice-pdf-samples.mjs';

test('practice PDFs contain valid cross-reference offsets and declared page counts',()=>{
 for(const pages of Object.values(SAMPLE_FILES)){
  const data=createPracticePdf(pages),pdf=data.toString('ascii');
  assert.ok(pdf.startsWith('%PDF-1.4'));
  const xref=Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(data.subarray(xref,xref+4).toString(),'xref');
  const entries=pdf.slice(xref).split('\n').slice(3,3+3+pages.length*2);
  entries.forEach((line,i)=>{
   const offset=Number(line.slice(0,10));
   assert.ok(pdf.slice(offset).startsWith((i+1)+' 0 obj\n'));
  });
  assert.ok(pdf.includes('/Count '+pages.length+' '));
  for(const page of pages)assert.ok(pdf.includes(page.label));
 }
});
test('sample links exist on all six relevant pages and build is idempotent',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'docmivo-practice-'));
 try{
  const slugs=['merge-pdf','split-pdf','rotate-pdf','extract-pages','pdf-info','extract-text'];
  for(const slug of slugs){
   const folder=path.join(dir,'tools',slug);fs.mkdirSync(folder,{recursive:true});
   fs.writeFileSync(path.join(folder,'index.html'),'<main><h1>PDF tool</h1></main>');
  }
  applyPracticeSamples(dir);applyPracticeSamples(dir);
  for(const slug of slugs){
   const html=fs.readFileSync(path.join(dir,'tools',slug,'index.html'),'utf8');
   assert.equal((html.match(/data-practice-samples/g)||[]).length,1);
   for(const match of html.matchAll(/href="\/assets\/samples\/([^"]+)"/g))assert.ok(fs.existsSync(path.join(dir,'assets','samples',match[1])));
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
