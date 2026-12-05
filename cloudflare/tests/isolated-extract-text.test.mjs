import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeTextWorkspace} from '../scripts/isolated-extract-text.mjs';
test('Text extraction workspace uses only local code and remains ad-free',()=>{
 const html=fs.readFileSync(new URL('../../tools/extract-text/index.html',import.meta.url),'utf8');
 const child=makeTextWorkspace(html);
 assert.match(child,/name="robots" content="noindex,nofollow"/);
 assert.match(child,/id="fileInput"/);
 assert.match(child,/type="module" src="\/assets\/js\/isolated-extract-text\.mjs" crossorigin="anonymous"/);
 assert.doesNotMatch(child,/monetization\.js|cdn\.jsdelivr|googletagmanager|adsbygoogle/);
});
