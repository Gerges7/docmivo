import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {isolateImagePage,PILOT} from '../scripts/isolated-image-tools.mjs';
import worker from '../src/worker.mjs';
import {defaultConfig} from '../src/monetization.mjs';
for(const slug of PILOT)test(slug+' separates input, processing scripts and ad slot',()=>{
 const html=fs.readFileSync(new URL(slug==='qr-code'?'../cloudflare-overrides/tools/qr-code/index.html':'../../tools/'+slug+'/index.html',import.meta.url),'utf8');
 const {shell,child}=isolateImagePage(html,slug);
 assert.match(shell,/sandbox="allow-scripts allow-forms allow-downloads"/);
 assert.doesNotMatch(shell,/allow-same-origin|id="imageInput"|id="imageRun"|v17-image\.js/);
 assert.equal((shell.match(/data-ad-placement="isolatedTool"/g)||[]).length,1);
 assert.ok(shell.indexOf('</article>')<shell.indexOf('data-ad-placement="isolatedTool"'));
 if(slug==='qr-code'){assert.match(child,/id="qrForm"/);assert.match(child,/docmivo-qr-engine\.js/);assert.doesNotMatch(shell,/id="qrForm"|id="wifiPassword"|v17-qr\.js/);}else{assert.match(child,/id="imageInput"/);assert.match(child,/\/assets\/js\/v17-image\.js/);}
 assert.doesNotMatch(child,/monetization\.js|consent-manager|gtag|data-ad-placement/);
});
test('workspace response enforces opaque origin and denies outgoing requests and indexing',async()=>{
 const res=await worker.fetch(new Request('https://getdocmivo.com/isolated-tools/image-resize'),{ASSETS:{fetch:async()=>new Response('child',{headers:{'content-type':'text/html'}})}});
 const csp=res.headers.get('content-security-policy');
 assert.match(csp,/sandbox allow-scripts allow-forms allow-downloads/);
 assert.doesNotMatch(csp,/allow-same-origin/);
 assert.match(csp,/connect-src 'none'/);
 assert.match(csp,/form-action 'none'/);
 assert.match(res.headers.get('x-robots-tag'),/noindex/);
});
test('disabled tool ads preserve normal tool and enabled pilot uses generated shell',async()=>{
 const cfg=defaultConfig(),seen=[];
 const env={ADS_CONFIG_KV:{get:async()=>cfg},ASSETS:{fetch:async req=>{seen.push(new URL(req.url).pathname);return new Response('test',{headers:{'content-type':'text/html'}});}}};
 await worker.fetch(new Request('https://getdocmivo.com/tools/image-resize',{method:'HEAD'}),env);
 assert.deepEqual(seen,['/tools/image-resize']);
 cfg.enabled=true;cfg.providers.adsterra.enabled=true;cfg.providers.adsterra.approved=true;cfg.placements.home.enabled=true;
 cfg.placements.home.desktopCode='<script>atOptions={"key":"Abcdefghijklmnopqrstuvwxyz123456","format":"iframe","width":728,"height":90}</script><script src="https://www.highperformanceformat.com/Abcdefghijklmnopqrstuvwxyz123456/invoke.js"></script>';
 seen.length=0;
 await worker.fetch(new Request('https://getdocmivo.com/tools/image-resize',{method:'HEAD'}),env);
 assert.deepEqual(seen,['/ad-tool-shells/image-resize']);
 cfg.toolBannersEnabled=false;seen.length=0;
 await worker.fetch(new Request('https://getdocmivo.com/tools/image-resize',{method:'HEAD'}),env);
 assert.deepEqual(seen,['/tools/image-resize']);
});
