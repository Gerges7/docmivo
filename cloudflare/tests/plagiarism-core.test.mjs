import test from 'node:test';
import assert from 'node:assert/strict';
import {samples,exactMatch,lookup} from '../../assets/js/plagiarism-core.mjs';
const text='One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen';
test('bounded excerpts and exact Unicode word sequence',()=>{assert.equal(samples(text).length,3);assert.throws(()=>samples('too short'));assert.equal(exactMatch('قال مرحبًا بالعالم.','مرحبا بالعالم'),true);assert.equal(exactMatch('one two other three','one two three'),false)});
test('only actual fetched source text counts as evidence',async()=>{
 const calls=[];
 const result=await lookup(text,'en',async url=>{
 const u=new URL(url);calls.push(u);
 assert.equal(u.hostname,'en.wikipedia.org');
 const data=u.searchParams.get('list')?{query:{search:[{pageid:42,snippet:'Fake match'}]}}:{query:{pages:[{pageid:42,title:'Actual source',extract:'One two three four five six seven eight.'}]}};
 return new Response(JSON.stringify(data));
 });
 assert.equal(result.matches.length,1);assert.equal(result.verifiedPages,1);assert.equal(calls.length,4);assert.equal(result.matches[0].url,'https://en.wikipedia.org/?curid=42');
});
test('failure remains visible and never produces a score',async()=>{const r=await lookup(text,'ar',async()=>new Response(null,{status:429}));assert.equal(r.matches.length,0);assert.ok(r.results.every(x=>x.status==='search failed'));assert.equal(r.verifiedPages,0)});

test('deduplicates source candidates and separates sampling coverage from originality',async()=>{
 const r=await lookup(text,'en',async url=>{
 const u=new URL(url);const data=u.searchParams.get('list')?{query:{search:[{pageid:42},{pageid:42},{pageid:42}]}}:{query:{pages:[{pageid:42,title:'Actual source',extract:text}]}};return new Response(JSON.stringify(data));
 });
 assert.equal(r.matches.length,3);assert.equal(r.sources.length,1);assert.equal(r.coverage.sampledPhrases,3);assert.equal(r.coverage.matchedPhrases,3);assert.equal(r.coverage.fullyCheckedPhrases,3);assert.equal(r.coverage.attemptedPages,1);assert.equal(r.coverage.incompletePhrases,0);assert.ok(!('score'in r));
});
test('distinguishes no candidates, failed searches and unverified article extraction',async()=>{
 let i=0;const r=await lookup(text,'en',async url=>{
 const u=new URL(url);if(u.searchParams.get('prop'))return new Response(null,{status:503});i++;
 if(i===1)return new Response(JSON.stringify({query:{search:[]}}));
 if(i===2)return new Response(null,{status:429});
 return new Response(JSON.stringify({query:{search:[{pageid:9}]}}));
 });
 assert.equal(r.coverage.withoutCandidates,1);assert.equal(r.coverage.incompletePhrases,2);assert.equal(r.coverage.matchedPhrases,0);assert.equal(r.verifiedPages,0);assert.equal(r.coverage.attemptedPages,1);
});