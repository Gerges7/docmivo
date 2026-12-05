import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PAGE_TOOLS,makePageWorkspace,makePageAdShell} from '../scripts/isolated-pdf-pages.mjs';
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

for(const slug of Object.keys(PAGE_TOOLS))test(slug+' ad shell separates controls from banner and preserves editorial content',()=>{
 const html=fs.readFileSync(new URL('../../tools/'+slug+'/index.html',import.meta.url),'utf8');
 const shell=makePageAdShell(html,slug);
 assert.match(shell,/sandbox="allow-scripts allow-forms allow-downloads"/);
 assert.ok(shell.includes('src="/isolated-tools/'+slug+'"'));
 assert.equal((shell.match(/data-ad-placement="isolatedTool"/g)||[]).length,1);
 assert.doesNotMatch(shell,/id="fileInput"|id="runTool"|tool-engine\.v14\.js|cdn\.jsdelivr\.net\/npm\/(?:pdf-lib|pdfjs-dist|jszip)/);
});

test('isolated Split PDF bundles ZIP code only inside the workspace',()=>{
 const html=fs.readFileSync(new URL('../../tools/split-pdf/index.html',import.meta.url),'utf8');
 const child=makePageWorkspace(html,'split-pdf');
 assert.match(child,/\/assets\/js\/vendor\/jszip\.min\.js/);
 const shell=makePageAdShell(html,'split-pdf');
 assert.doesNotMatch(shell,/jszip\.min\.js/);
 assert.match(shell,/src="\/isolated-tools\/split-pdf"/);
});
