import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {addEnglishGuides,guides} from '../scripts/english-guides.mjs';
import {scopeAdSensePage} from '../scripts/adsense-page-scope.mjs';
test('English guides have useful standalone content, self-canonicals, navigation and consent-gated placement',()=>{
 const dist=fs.mkdtempSync(path.join(os.tmpdir(),'docmivo-english-'));
 try{
  fs.mkdirSync(path.join(dist,'guides'));fs.writeFileSync(path.join(dist,'guides/index.html'),'<html><head></head><body><main>Guides</main></body></html>');
  fs.writeFileSync(path.join(dist,'sitemap.xml'),'<urlset></urlset>');
  fs.writeFileSync(path.join(dist,'robots.txt'),'Sitemap: https://getdocmivo.com/sitemap.xml');
  addEnglishGuides(dist);addEnglishGuides(dist);
  const hub=fs.readFileSync(path.join(dist,'guides/index.html'),'utf8'),map=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
  assert.equal((hub.match(/data-english-guides/g)||[]).length,1);
  for(const g of guides){
   const html=fs.readFileSync(path.join(dist,'guides',g.slug+'.html'),'utf8');
   assert.match(html,/<html lang="en" dir="ltr">/);
   assert.equal((html.match(/<h1>/g)||[]).length,1);
   assert.ok(html.includes('href="https://getdocmivo.com/guides/'+g.slug+'"'));
   assert.ok(g.body.replace(/<[^>]*>/g,' ').split(/\s+/).length>250);
   assert.ok(hub.includes('href="/guides/'+g.slug+'"'));
   assert.match(html,/href="\/en\/tools\//);
   const utilityLinks=[...html.matchAll(/href="(\/tools\/[^\"]+)"/g)].map(match=>match[1]);
   assert.ok(utilityLinks.every(link=>link==='/tools/pdf-info?lang=en'));
   assert.ok(html.includes('href="/en"'));
   assert.ok(!html.includes('href="/en/"'));
   assert.ok(html.includes('href="/en/guides"'));
   assert.ok(html.includes('id="privacy-settings-link"'));
   assert.equal(map.split('<loc>https://getdocmivo.com/guides/'+g.slug+'</loc>').length,2);
   const scoped=scopeAdSensePage(html,'guides/'+g.slug+'.html','1551519098591089');
   assert.equal((scoped.match(/data-ad-placement="guideArticle"/g)||[]).length,1);
   assert.match(scoped,/consent-manager\.js/);
   assert.doesNotMatch(scoped,/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/);
  }
 }finally{fs.rmSync(dist,{recursive:true,force:true});}
});
