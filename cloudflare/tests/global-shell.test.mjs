import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePublicShell,normalizeGuideShell,normalizeFooter,normalizeLegacyGuide} from '../scripts/global-shell.mjs';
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

test('Fixed guide preserves content, actual alternate URLs and consent footer',()=>{
 const alternate=['en','ar','fr','es'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="https://getdocmivo.com'+(l==='en'?'':'/'+l)+'/guides/example">').join('');
 const html='<html lang="fr" dir="ltr"><head>'+alternate+'</head><body><header class="container intl-nav">Old navigation</header><main><article><h1>Guide français</h1><a hreflang="en" href="/guides/example">English</a></article></main><footer class="container intl-nav"><a href="/privacy">Confidentialité</a><a id="privacy-settings-link" href="#">Choices</a></footer></body></html>';
 const out=normalizeFooter(normalizeGuideShell(html));
 assert.match(out,/dm-global-header/);assert.match(out,/id="dm-guide-language"/);assert.match(out,/data-route="\/fr\/guides\/example" selected/);assert.match(out,/id="dm-guide-theme"/);
 assert.ok(out.includes(alternate));assert.match(out,/<h1>Guide français<\/h1>/);assert.match(out,/hreflang="en" href="\/guides\/example"/);
 assert.match(out,/dm-global-footer-legacy/);assert.match(out,/id="privacy-settings-link"/);
 assert.match(out,/href="\/\?lang=fr"/);
 assert.match(out,/href="\/guides\?lang=fr"/);
 assert.match(out,/href="\/about\?lang=fr"/);
 assert.equal(normalizeFooter(normalizeGuideShell(out)),out);
});

test('English guide shell keeps navigation in English and home links canonical',()=>{
 const english='<html lang="en" dir="ltr"><head></head><body><header class="container english-nav">Old navigation</header><main><article><h1>English guide</h1></article></main><footer class="container english-nav">Footer</footer></body></html>';
 const englishOut=normalizeGuideShell(english);
 assert.match(englishOut,/dm-global-brand" href="\/en"/);
 assert.match(englishOut,/href="\/en\/tools"/);
 assert.match(englishOut,/href="\/en\/guides"/);
 assert.match(englishOut,/href="\/about\?lang=en"/);
});
test('Legacy image and QR guides receive the shared shell without changing article content',()=>{
 const body='<main class="v17-wrap" id="main-content"><header class="v17-intro"><h1>دليل</h1></header><article class="v17-content"><p>Original content</p></article></main>';
 const html='<html lang="ar" dir="rtl"><head><meta name="robots" content="noindex,follow"></head><body>'+body+'<script defer src="/assets/js/experience.js"></script></body></html>';
 for(const rel of ['guides/image-optimization-guide.html','guides/qr-code-guide.html']){
  const out=normalizeLegacyGuide(html,rel);
  assert.match(out,/dm-global-header/);assert.match(out,/dm-global-footer/);assert.match(out,/global-shell\.css/);assert.ok(out.includes(body));
  assert.match(out,/noindex,follow/);assert.equal(normalizeLegacyGuide(out,rel),out);
 }
 assert.equal(normalizeLegacyGuide(html,'tools/example/index.html'),html);
});
