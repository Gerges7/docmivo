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
