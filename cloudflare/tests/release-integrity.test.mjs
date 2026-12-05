import test from 'node:test';
import assert from 'node:assert/strict';
import {stampHtml,releaseMarker} from '../scripts/release-integrity.mjs';
test('Release marker is deterministic and differs for changed content',()=>{
 const html='<html><head><title>DocMivo</title></head><body>First</body></html>';
 const a=stampHtml(html),b=stampHtml(html),c=stampHtml(html.replace('First','Second'));
 assert.equal(a.hash,b.hash);assert.notEqual(a.hash,c.hash);
 assert.equal(releaseMarker(a.html),a.hash);
 assert.throws(()=>stampHtml(a.html),/Unexpected/);
 assert.equal(releaseMarker(html),null);
});
test('Release identity survives ordinary HTML formatting changes but rejects duplicate markers',()=>{
 const {hash,html}=stampHtml('<html><head></head><body>Original</body></html>');
 const transformed=html.replace('<meta name="docmivo-release" content="'+hash+'">',"<meta content='"+hash+"' name = 'docmivo-release' />");
 assert.equal(releaseMarker(transformed),hash);
 assert.equal(releaseMarker(html.replace('</head>','<meta name="docmivo-release" content="'+hash+'"></head>')),null);
});
