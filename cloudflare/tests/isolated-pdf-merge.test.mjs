import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeMergeWorkspace} from '../scripts/isolated-pdf-merge.mjs';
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