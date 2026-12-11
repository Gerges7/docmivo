import test from 'node:test';
import assert from 'node:assert/strict';
import {stampHtml,releaseMarker,trackedAssets,pinConsentScript} from '../scripts/release-integrity.mjs';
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

test('Visual design assets are covered by production identity without duplicate entries',()=>{
 for(const asset of ["assets/css/styles.css","assets/css/experience.css","assets/css/v17-tools.css","assets/js/commercial-theme.js","assets/js/isolated-theme.js","assets/js/theme-bootstrap.js"])assert.ok(trackedAssets.includes(asset),asset);
 assert.equal(new Set(trackedAssets).size,trackedAssets.length);
});

test('Consent script URL is content-addressed while unrelated scripts are unchanged',()=>{
 const h='a'.repeat(64), html='<script defer src="/assets/js/consent-manager.js?v=4"></script><script src="../../assets/js/consent-manager.js"></script><script src="/assets/js/other.js"></script>';
 const result=pinConsentScript(html,h);
 assert.equal(result,'<script defer src="/assets/js/consent-manager.js?release='+h+'"></script><script src="../../assets/js/consent-manager.js?release='+h+'"></script><script src="/assets/js/other.js"></script>');
 assert.equal(pinConsentScript(result,h),result);
 assert.throws(()=>pinConsentScript(html,'bad'),/Invalid/);
});
