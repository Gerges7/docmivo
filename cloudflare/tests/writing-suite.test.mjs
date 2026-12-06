import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {stats,similarity,citation,markdownPage} from '../../assets/js/writing-core.mjs';
import {buildWritingSuite,tools} from '../scripts/writing-suite.mjs';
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
 try{buildWritingSuite(dir);for(const slug of [...tools.map(t=>t[0]),'writing-suite']){
 const html=fs.readFileSync(path.join(dir,'tools',slug,'index.html'),'utf8');
 assert.match(html,/noindex,follow/);assert.doesNotMatch(html,/monetization\.js|googletagmanager|https:\/\/cdn/);
 assert.match(html,new RegExp('https://getdocmivo.com/tools/'+slug));
 }}finally{fs.rmSync(dir,{recursive:true,force:true})}
});
