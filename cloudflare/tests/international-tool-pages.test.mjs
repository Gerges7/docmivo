import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {installInternationalToolPages,TOOL_ROUTES} from '../scripts/international-tool-pages.mjs';
import {makeDictionary,inventory} from '../scripts/site-localization.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dictionary=makeDictionary(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'));

test('builds crawlable English home, guide hub and localized core tool routes',()=>{
 const dist=fs.mkdtempSync(path.join(os.tmpdir(),'docmivo-international-'));
 try{
  fs.mkdirSync(path.join(dist,'guides'),{recursive:true});
  let homeSource=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  homeSource=homeSource.replace('</head>','<script>window.docmivoAnalyticsId="G-TEST";window.docmivoAnalyticsAllowed=false;gtag("consent","default",{analytics_storage:"denied"});</script></head>');
  homeSource=homeSource.replace('</body>','<script defer src="/assets/js/consent-manager.js?v=3"></script></body>');
  fs.writeFileSync(path.join(dist,'index.html'),homeSource);
  fs.copyFileSync(path.join(ROOT,'guides','index.html'),path.join(dist,'guides','index.html'));
  fs.copyFileSync(path.join(ROOT,'robots.txt'),path.join(dist,'robots.txt'));
  fs.mkdirSync(path.join(dist,'assets','js'),{recursive:true});
  fs.writeFileSync(path.join(dist,'assets','js','site-static-locales.js'),'window.DocMivoStaticLocale={};');
  fs.writeFileSync(path.join(dist,'sitemap.xml'),'<urlset><url><loc>https://getdocmivo.com/</loc></url><url><loc>https://getdocmivo.com/guides</loc></url></urlset>');
  for(const route of TOOL_ROUTES){
   const target=path.join(dist,'tools',route.slug,'index.html');
   fs.mkdirSync(path.dirname(target),{recursive:true});
   fs.copyFileSync(path.join(ROOT,'tools',route.slug,'index.html'),target);
  }
  const result=installInternationalToolPages(dist,ROOT);
  assert.equal(result.toolPages,TOOL_ROUTES.length);
  assert.ok(result.sitemapUrls>=TOOL_ROUTES.length+4);
  const home=fs.readFileSync(path.join(dist,'en','index.html'),'utf8');
  assert.match(home,/<html lang="en" dir="ltr">/);
  assert.match(home,/<h1>Free PDF tools/);
  assert.match(home,/href="\/en\/tools\/extract-text"/);
  assert.equal((home.match(/class="tool-card"/g)||[]).length,3);
  assert.match(home,/href="\/en\/tools"/);
  assert.match(home,/hreflang="x-default"/);
  assert.match(home,/window\.docmivoAnalyticsId/);
  assert.match(home,/consent-manager\.js/);
  assert.match(home,/id="privacy-settings-link"/);
  assert.match(home,/theme-bootstrap\.js/);
  assert.match(home,/experience\.js/);
  assert.match(home,/experience\.css/);
  assert.doesNotMatch(home,/id="dm-guide-theme"|disabled>◐/);
  assert.match(home,/class="dm-global-actions"/);
  assert.match(home,/color:#4b5563!important/);
  assert.match(home,/color:#cbd5e1!important/);
  const toolsHub=fs.readFileSync(path.join(dist,'en','tools','index.html'),'utf8');
  assert.match(toolsHub,/<h1>Free PDF tools/);
  assert.equal((toolsHub.match(/class="tool-card"/g)||[]).length,TOOL_ROUTES.length+1);
  assert.match(toolsHub,/extract-pages/);
  assert.match(toolsHub,/href="\/tools\/pdf-info\?lang=en"/);
  assert.match(toolsHub,/window\.docmivoAnalyticsId/);
  assert.match(toolsHub,/consent-manager\.js/);
  assert.match(toolsHub,/id="privacy-settings-link"/);
  assert.match(toolsHub,/theme-bootstrap\.js/);
  assert.match(toolsHub,/experience\.js/);
  assert.match(toolsHub,/experience\.css/);
  assert.doesNotMatch(toolsHub,/id="dm-guide-theme"|disabled>◐/);
  const hub=fs.readFileSync(path.join(dist,'en','guides','index.html'),'utf8');
  assert.match(hub,/<h1>Practical PDF guides/);
  assert.match(hub,/extract-text-from-pdf/);
  assert.match(hub,/remove-pdf-metadata/);
  assert.match(hub,/window\.docmivoAnalyticsId/);
  assert.match(hub,/consent-manager\.js/);
  assert.match(hub,/id="privacy-settings-link"/);
  assert.match(hub,/theme-bootstrap\.js/);
  assert.match(hub,/experience\.js/);
  assert.match(hub,/experience\.css/);
  assert.doesNotMatch(hub,/id="dm-guide-theme"|disabled>◐/);
  for(const route of TOOL_ROUTES){
   const english=fs.readFileSync(path.join(dist,'en','tools',route.slug,'index.html'),'utf8');
   const arabic=fs.readFileSync(path.join(dist,'tools',route.slug,'index.html'),'utf8');
   assert.match(english,new RegExp('<link rel="canonical" href="https://getdocmivo.com/en/tools/'+route.slug+'">'));
   assert.match(english,/<html[^>]*lang="en"[^>]*dir="ltr"[^>]*data-locale-source="en"/);
   assert.match(english,/hreflang="ar"/);
   assert.match(english,/hreflang="en"/);
   assert.match(english,/locale-boot\.js/);
   assert.match(english,/site-static-locales\.js/);
   assert.match(english,/site-localization\.js/);
   assert.match(english,/experience\.js/);
   assert.match(english,/experience\.js/);
   assert.match(english,/<main[^>]*lang="en"[^>]*dir="ltr"/);
   assert.deepEqual(inventory(english,dictionary).missing,[],route.slug+' must be English in the initial HTML');
   assert.match(english,/name="description" content="/);
   assert.match(english,/inLanguage":"en"/);
   assert.doesNotMatch(english,/"inLanguage":"ar"|"@type":"FAQPage"/);
   assert.match(arabic,/hreflang="en"/);
  }
  const sitemap=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
  assert.ok(sitemap.includes('https://getdocmivo.com/en/'));
  assert.ok(sitemap.includes('https://getdocmivo.com/en/guides'));
  for(const route of TOOL_ROUTES)assert.ok(sitemap.includes('https://getdocmivo.com/en/tools/'+route.slug));
 }finally{fs.rmSync(dist,{recursive:true,force:true});}
});
