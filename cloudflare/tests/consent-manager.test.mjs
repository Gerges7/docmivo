import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('consent and ad runtime scripts parse and keep third-party tags behind the feature and consent gates',()=>{
  const consent=read('assets/js/consent-manager.js');
  const ads=read('assets/js/monetization.js');
  const scope=read('cloudflare/scripts/adsense-page-scope.mjs');
  assert.doesNotThrow(()=>new vm.Script(consent));
  assert.doesNotThrow(()=>new vm.Script(ads));
  assert.match(consent,/docmivo:consent:v1/);
  assert.match(consent,/globalPrivacyControl/);
  assert.match(consent,/doNotTrack/);
  assert.match(consent,/shouldPrompt/);
  assert.ok(consent.includes("path==='/en'"));
  assert.ok(consent.includes("path.startsWith('/en/tools/')"));
  assert.ok(consent.includes('/cookies?lang=en'));
  assert.match(consent,/Privacy choices/);
  assert.match(consent,/data-consent-reject/);
  assert.match(ads,/data-ads-enabled/);
  assert.match(ads,/consentGranted/);
  assert.match(ads,/api\/monetization\/config/);
  assert.match(ads,/hasTcfConsent/);
  assert.match(ads,/data-ads-requires-tcf/);
  assert.match(ads,/IntersectionObserver/);
  assert.match(ads,/rootMargin:'300px 0px'/);
  assert.match(scope,/analytics_storage:"denied"/);
  assert.match(scope,/ad_storage:"denied"/);
  assert.match(scope,/send_page_view:false/);
});

test('private monetization dashboard JavaScript parses and does not store the admin token persistently',()=>{
  const html=read('cloudflare/cloudflare-overrides/admin/monetization/index.html');
  assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
  assert.match(html,/id="admin-token" type="password"/);
  assert.match(html,/api\/monetization\/admin\/config/);
  assert.match(html,/api\/monetization\/reports/);
  assert.doesNotMatch(html,/localStorage\.setItem\([^)]*admin-token/i);
  const script=html.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(script,'Admin script is missing');
  assert.doesNotThrow(()=>new vm.Script(script[1]));
});

test('saved ad consent cannot bypass a browser privacy signal',async()=>{
 const ads=read('assets/js/monetization.js');
 for(const navigator of [{globalPrivacyControl:true},{doNotTrack:'1'}]){
  let rendered=0;
  const ctx={navigator,window:{DocMivoConsent:{get:()=>({ads:true})}},
   location:{pathname:'/'},document:{body:{getAttribute:()=> 'true'},addEventListener:()=>{},
    documentElement:{classList:{add:()=>{rendered++;}}}},
   fetch:async()=>({ok:true,json:async()=>({enabled:true,placements:[]})})};
  vm.runInNewContext(ads,ctx);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(rendered,0);
 }
});

test('modern Adsterra banner loads directly after consent without an extra iframe',async()=>{
 const key='0123456789abcdef0123456789abcdef';
 const node=tag=>({tag,style:{removeProperty(){}},dataset:{},children:[],attrs:{},
  setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
  appendChild(v){this.children.push(v);},replaceChildren(){this.children=[];}});
 const slot=node('div');slot.parentElement={clientWidth:1000};slot.dataset.adPlacement='home';
 const listeners={};let consent=true;let reloads=0;
 const window={DocMivoConsent:{get:()=>({ads:consent})},matchMedia:()=>({matches:false})};
 const document={body:{getAttribute:()=> 'true'},documentElement:{lang:'en',classList:{add(){},remove(){}}},
  createElement:node,querySelector:()=>slot,querySelectorAll:()=>[slot],
  addEventListener:(event,callback)=>{listeners[event]=callback;}};
 const placement={id:'home',provider:'adsterra',desktop:true,mobile:false,
  desktopZone:{key,width:728,height:90,scriptUrl:'https://bauval.org/22/'+key}};
 vm.runInNewContext(read('assets/js/monetization.js'),{window,document,navigator:{},location:{pathname:'/',reload:()=>{reloads++;}},
  fetch:async()=>({ok:true,json:async()=>({enabled:true,placements:[placement]})})});
 await new Promise(resolve=>setImmediate(resolve));
 const script=slot.children[1]?.children[0];
 assert.equal(script?.tag,'script');
 assert.equal(script.attrs['data-cfasync'],'false');
 assert.equal(script.src,'https://bauval.org/22/'+key);
 assert.equal(window.atOptions.key,key);
 assert.equal(window.atOptions.format,'iframe');
 assert.equal(slot.children[1].children.some(n=>n.tag==='iframe'),false);
 consent=false;listeners['docmivo:consent-updated']({detail:{ads:false}});
 assert.equal(slot.children.length,0);
 assert.equal(slot.hidden,true);
 assert.equal(reloads,1);
 assert.equal(window.atOptions,undefined);
});
