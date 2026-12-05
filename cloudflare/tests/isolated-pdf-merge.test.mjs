import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMergeWorkspace,makeMergeAdShell} from '../scripts/isolated-pdf-merge.mjs';
test('Merge workspace preserves all controls and excludes advertising and remote libraries',()=>{
 const html=fs.readFileSync(new URL('../../tools/merge-pdf/index.html',import.meta.url),'utf8');
 const child=makeMergeWorkspace(html);
 assert.match(child,/noindex,nofollow/);
 for(const id of ['fileInput','runTool','dm-workflow-pages','dm-workflow-rotate','dm-workflow-metadata'])assert.ok(child.includes('id="'+id+'"'));
 assert.match(child,/\/assets\/js\/vendor\/pdf-lib\.min\.js/);
 assert.match(child,/\/assets\/js\/isolated-pdf-merge\.js/);
 assert.doesNotMatch(child,/googletagmanager|adsbygoogle|cdn\.jsdelivr|monetization\.js|consent-manager/);
 assert.throws(()=>makeMergeWorkspace(html.replace('id="runTool"','id="wrong"')),/Missing merge workspace control/);
});
test('merge shell removes file controls and external document libraries and preserves an isolated workspace link',()=>{
 const html=fs.readFileSync(new URL('../../tools/merge-pdf/index.html',import.meta.url),'utf8');
 const shell=makeMergeAdShell(html);
 assert.match(shell,/sandbox="allow-scripts allow-forms allow-downloads"/);
 assert.match(shell,/src="\/isolated-tools\/merge-pdf"/);
 assert.equal((shell.match(/data-ad-placement="isolatedTool"/g)||[]).length,1);
 assert.doesNotMatch(shell,/id="fileInput"|id="runTool"|tool-engine\.v14\.js|cdn\.jsdelivr\.net\/npm\/(?:pdf-lib|pdfjs-dist|jszip)/);
});
