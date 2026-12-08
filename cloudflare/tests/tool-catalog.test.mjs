import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogHome,featuredTools} from '../scripts/tool-catalog.mjs';
const cards=Array.from({length:32},(_,i)=>'<a class="tool-card" data-cat="organize" href="/tools/test-'+i+'"><h3>Example</h3></a>').join('');
const fixture='<html><head></head><body><section id="tools">'+cards+'</section><section id="v17-new-tools">old images</section><section id="writing-preview">old writing</section><div data-ad-placement="home"></div></body></html>';
test('catalog consolidates sections, unique slugs, seven categories, safe beta navigation',()=>{
 const {html,slugs}=catalogHome(fixture);assert.equal(new Set(slugs).size,slugs.length);assert.equal(slugs.length,56);assert.equal((html.match(/data-catalog-group=/g)||[]).length,7);assert.doesNotMatch(html,/old images|old writing/);assert.match(html,/data-tool="ai-humanizer"/);assert.match(html,/data-tool="qr-code"/);assert.doesNotMatch(html,/data-tool="ai-detector"|data-tool="word-to-pdf"/);assert.match(html,/data-ad-placement="home"/);assert.match(html,/id="writing-preview"/);assert.match(html,/tool-catalog\.mjs/);
 assert.throws(()=>catalogHome(html),/already installed/);
});
test('unexpected paused, duplicate or unknown cards fail closed',()=>{
 assert.throws(()=>catalogHome(fixture.replace(cards,cards+'<a class="tool-card" data-cat="convert" href="/tools/word-to-pdf">Paused</a>')),/Invalid catalog card/);
 assert.throws(()=>catalogHome(fixture.replace(cards,cards+cards)),/Invalid catalog card/);
});
test('featured order is explicit, stable and applied before remaining cards',()=>{
 const source=[['optimize','compress-pdf'],['organize','merge-pdf'],['organize','extract-pages'],['text','extract-text'],['text','ocr-pdf'],['convert','images-to-pdf'],['edit','sign-pdf'],['edit','add-image-pdf'],['edit','add-text-pdf'],['security','pdf-info'],['security','compare-pdf'],['security','remove-metadata']].map(([cat,slug])=>'<a class="tool-card" data-cat="'+cat+'" href="/tools/'+slug+'"><h3>Example</h3></a>').join('');
 const {html}=catalogHome(fixture.replace(cards,cards+source));
 for(const [group,featured] of Object.entries(featuredTools)){
  const block=html.match(new RegExp('<section[^>]*data-catalog-group="'+group+'"[^>]*>[\\s\\S]*?<\\/section>'))[0];
  assert.deepEqual([...block.matchAll(/data-tool="([^"]+)"/g)].slice(0,3).map(x=>x[1]),featured,group);
 }
});