import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.mjs';
const env={ASSETS:{fetch:async()=>new Response('<html><body>fixture</body></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public, max-age=60'}})}};
test('HTML preserves existing caching while refusing edge transformations',async()=>{
 const r=await worker.fetch(new Request('https://getdocmivo.com/about'),env);
 assert.equal(r.status,200);
 assert.equal(r.headers.get('Cache-Control'),'public, max-age=60, no-transform');
});
test('isolated HTML remains noncacheable and sandboxed; transformations prohibited',async()=>{
 const r=await worker.fetch(new Request('https://getdocmivo.com/isolated-tools/merge-pdf'),env);
 assert.equal(r.status,200);
 assert.equal(r.headers.get('Cache-Control'),'no-store, max-age=0, no-transform');
 assert.match(r.headers.get('Content-Security-Policy'),/connect-src 'none'/);
 assert.match(r.headers.get('Content-Security-Policy'),/sandbox allow-scripts allow-forms allow-downloads/);
 assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');
});
test('private account preserves no-store when transformations prohibited',async()=>{
 const r=await worker.fetch(new Request('https://getdocmivo.com/account?lang=en'),{});
 assert.equal(r.status,200);
 assert.match(r.headers.get('Cache-Control'),/no-store/);
 assert.match(r.headers.get('Cache-Control'),/no-transform/);
 assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
});
