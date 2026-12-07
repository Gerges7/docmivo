import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {stats,similarity,citation,markdownPage} from '../../assets/js/writing-core.mjs';
import {buildWritingSuite,tools,aiTools,localPdfTools} from '../scripts/writing-suite.mjs';
test('Unicode word counts, empty input and sentences',()=>{
 assert.equal(stats('Hello world. مرحبا بالعالم!').words,4);
 assert.equal(stats('Hello world. مرحبا بالعالم!').sentences,2);
 assert.equal(stats(' ').words,0);
});
test('similarity reports observed overlap without inferring plagiarism',()=>{
 assert.equal(similarity('one two three four five six','one two three four five six').coverage,100);
 assert.equal(similarity('one two three four five','a b c d e').coverage,0);
 assert.equal(similarity('one two three four five six','one two three four five other').coverage,50);
 assert.throws(()=>similarity('a b','a b'));
});
test('citation validation and Markdown escaping',()=>{
 const input={author:'Doe, J.',title:'Example',year:'2026',publisher:'Site',url:'https://example.com',style:'apa'};
 assert.match(citation(input),/Doe, J\. \(2026\)\. Example\./);
 assert.throws(()=>citation({...input,url:'javascript:alert(1)'}));
 assert.throws(()=>citation({...input,title:''}));
 assert.match(markdownPage('# text',1),/\\# text/);
});
test('all generated pages remain noindex, local and ad-free until QA',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dm-writing-'));
 try{buildWritingSuite(dir);for(const slug of [...tools.map(t=>t[0]),...aiTools.map(t=>t[0]),...localPdfTools.map(t=>t[0]),'writing-suite','plagiarism-checker','ai-detector','pdf-visual-compare']){
 const html=fs.readFileSync(path.join(dir,'tools',slug,'index.html'),'utf8');
 assert.match(html,/noindex,follow/);assert.doesNotMatch(html,/monetization\.js|googletagmanager|https:\/\/cdn/);
 assert.match(html,new RegExp('https://getdocmivo.com/tools/'+slug));
 }}finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('preview homepage links and AI controls preserve beta scope',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dm-writing-home-'));
 try{fs.writeFileSync(path.join(dir,'index.html'),'<html><head></head><body><section id="editorial-guides"></section></body></html>');buildWritingSuite(dir);
 const home=fs.readFileSync(path.join(dir,'index.html'),'utf8');assert.match(home,/id="writing-preview"/);assert.match(home,/href="\/tools\/word-counter"/);assert.doesNotMatch(home,/href="\/tools\/ai-detector"/);
 const page=fs.readFileSync(path.join(dir,'tools/ai-translator/index.html'),'utf8');assert.match(page,/id="writing-language"/);assert.match(page,/<option value="Arabic">/);assert.match(page,/writing-preferences\.mjs/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('Arabic combining marks are part of words and do not split phrase matches',()=>{
 assert.equal(stats('السَّلَامُ عَلَيْكُمْ').words,2);
 assert.equal(stats('café cafe\u0301').words,2);
 assert.equal(similarity('هَذَا نَصٌّ عَرَبِيٌّ قَصِيرٌ جِدًّا','هذا نص عربي قصير جدا').coverage,100);
});