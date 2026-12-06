import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeImagesWorkspace} from '../scripts/isolated-images-to-pdf.mjs';
test('Images workspace preserves upload ordering controls without remote code or ads',()=>{
 const html=fs.readFileSync(new URL('../../tools/images-to-pdf/index.html',import.meta.url),'utf8');
 const child=makeImagesWorkspace(html);
 assert.match(child,/noindex,nofollow/);
 assert.match(child,/id="fileInput"[^>]*multiple/);
 assert.match(child,/\/assets\/js\/vendor\/pdf-lib\.min\.js/);
 assert.match(child,/\/assets\/js\/isolated-images-to-pdf\.js/);
 assert.doesNotMatch(child,/monetization\.js|googletagmanager|cdn\.jsdelivr|adsbygoogle/);
});
