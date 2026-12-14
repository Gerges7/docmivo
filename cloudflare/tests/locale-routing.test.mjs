import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const boot=fs.readFileSync(path.join(ROOT,'assets/js/locale-boot.js'),'utf8');
const staticLocale=fs.readFileSync(path.join(ROOT,'assets/js/site-localization.js'),'utf8');
const experience=fs.readFileSync(path.join(ROOT,'assets/js/experience.js'),'utf8');

test('locale boot prioritizes a language route and accepts lang query on ordinary pages',()=>{
 assert.ok(boot.includes("const routeLocale=location.pathname.match(/^\\/(en|fr|es)"));
 assert.ok(boot.includes("new URL(location.href).searchParams.get('lang')"));
 assert.ok(boot.includes('if(allowed.includes(requested))wanted=requested'));
 assert.ok(boot.includes('if(allowed.includes(routeLocale))wanted=routeLocale'));
 assert.ok(boot.includes('r.dataset.localeSource||r.lang||\'ar\''));
});

test('static localization initializes from route or query before stored preference',()=>{
 assert.ok(staticLocale.includes('const routeLocale=location.pathname.match'));
 assert.ok(staticLocale.includes("const queryLocale=new URL(location.href).searchParams.get('lang')"));
 assert.ok(staticLocale.includes("update(routeLocale||queryLocale||pref()||'ar')"));
});

test('language selector opens the dedicated English route and returns to Arabic',()=>{
 assert.ok(experience.includes('const routeLocale=location.pathname.match'));
 assert.ok(experience.includes("const queryLocale=new URL(location.href).searchParams.get('lang')"));
 assert.ok(experience.includes("return clean==='/'?'/en/':'/en'+clean"));
 assert.ok(experience.includes("path.replace(/^\\/en(?=\\/|$)/,'')"));
 assert.ok(experience.includes("'/tools/extract-text'"));
 assert.ok(experience.includes("'/tools/remove-metadata'"));
 assert.ok(experience.includes("'/tools/extract-pages'"));
});
