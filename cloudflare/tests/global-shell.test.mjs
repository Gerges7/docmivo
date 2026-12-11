import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePublicShell} from '../scripts/global-shell.mjs';
test('Public header normalization preserves existing menu and tool controls',()=>{
 const html='<html><head></head><body><div class="topbar"><div class="container">Legacy claim</div></div><nav class="nav"><div class="container nav-inner"><a class="brand" href="/"><span class="brand-mark">D</span>DocMivo</a><div class="nav-links"><a href="/guides">Guides</a></div><div class="nav-actions"><a class="btn btn-ghost" href="/#tools">All tools</a><button class="menu-btn">Menu</button></div></div><div class="mobile-nav"></div></nav><main><input id="fileInput"></main><script defer src="/assets/js/experience.js"></script></body></html>';
 const out=normalizePublicShell(html);
 assert.match(out,/dm-global-header/);assert.match(out,/dm-global-inner/);assert.match(out,/dm-global-brand/);assert.match(out,/dm-global-actions/);assert.match(out,/global-shell\.css/);
 assert.match(out,/class="menu-btn"/);assert.match(out,/id="fileInput"/);assert.match(out,/href="\/account"/);assert.match(out,/href="\/pricing"/);
 assert.doesNotMatch(out,/Legacy claim|>All tools</);
 assert.equal(normalizePublicShell(out),out);
});
test('Isolated processing markup is untouched',()=>{
 const html='<html><head></head><body><main><input id="fileInput"></main></body></html>';
 assert.equal(normalizePublicShell(html),html);
});
