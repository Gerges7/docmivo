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
 assert.match(boot,/location\.pathname\.match\(\/\^\\\/\(en\|fr\|es\)/);
 assert.match(boot,/new URL\(location\.href\)\.searchParams\.get\('lang'\)/);
 assert.match(boot,/if\(allowed\.includes\(requested\)\)wanted=requested/);
 assert.match(boot,/if\(allowed\.includes\(routeLocale\)\)wanted=routeLocale/);
});

test('static localization initializes from route or query before stored preference',()=>{
 assert.match(staticLocale,/const routeLocale=location\.pathname\.match/);
 assert.match(staticLocale,/const queryLocale=new URL\(location\.href\)\.searchParams\.get\('lang'\)/);
 assert.match(staticLocale,/update\(routeLocale\|\|queryLocale\|\|pref\(\)\|\|'ar'\)/);
});

test('language selector opens the dedicated English route and returns to Arabic',()=>{
 assert.match(experience,/const routeLocale=location\.pathname\.match/);
 assert.match(experience,/const queryLocale=new URL\(location\.href\)\.searchParams\.get\('lang'\)/);
 assert.match(experience,/\/en\+clean/);
 assert.match(experience,/path\.replace\(\/\^\\\/en/);
 assert.match(experience,/\/tools\/extract-text/);
 assert.match(experience,/\/tools\/remove-metadata/);
});
