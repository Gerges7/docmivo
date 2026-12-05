import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PAGE_TOOLS,makePageWorkspace} from '../scripts/isolated-pdf-pages.mjs';
for(const [slug,[title,field]] of Object.entries(PAGE_TOOLS)){
 test(slug+' workspace retains controls and contains no ad or remote scripts',()=>{
  const html=fs.readFileSync(new URL('../../tools/'+slug+'/index.html',import.meta.url),'utf8');
  const child=makePageWorkspace(html,slug);
  assert.ok(child.includes(title));
  assert.ok(child.includes('id="'+field+'"'));
  assert.match(child,/noindex,nofollow/);
  assert.match(child,/\/assets\/js\/vendor\/pdf-lib\.min\.js/);
  assert.match(child,/\/assets\/js\/isolated-pdf-pages\.js/);
  assert.doesNotMatch(child,/googletagmanager|adsbygoogle|cdn\.jsdelivr|monetization\.js|consent-manager/);
  assert.throws(()=>makePageWorkspace(html.replace('id="'+field+'"','id="wrong"'),slug),/Missing/);
 });
}
