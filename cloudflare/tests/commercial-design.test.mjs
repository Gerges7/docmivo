import {financePage} from '../src/commercial-finance-page.mjs';
import {sandboxBillingPage} from '../src/sandbox-billing-page.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {accountRoute} from '../src/account-routes.mjs';
import {commercialAdminPage} from '../src/commercial-admin-page.mjs';
import {commercialCss} from '../src/commercial-shell.mjs';
const metrics={asOf:Date.now(),month:'2026-12',accounts:{total:0,newThisMonth:0,withLiveSession:0,withCloudWorkspace:0},sandbox:{checkouts:0,pendingReservations:0,activeSubscriptions:0,subscriptionStates:[],creditsByFeature:[]},production:{paidSubscribers:0,subscriptionRevenue:null,advertisingRevenue:null,providerCost:null,profit:null}};
test('shared account and pricing shell uses site theme, brand and localized navigation',async()=>{
 for(const lang of ['ar','en','fr','es'])for(const page of ['account','pricing']){
  const r=await accountRoute(new Request('https://getdocmivo.com/'+page+'?lang='+lang),{});
  const html=await r.text();
  assert.equal(r.status,200);
  assert.match(html,/name="docmivo-design" content="commercial-v1"/);
  assert.match(html,/class="dm-commercial-brand dm-global-brand"/);
  assert.match(html,/id="dm-commercial-theme"/);assert.match(html,/id="dm-commercial-language"/);
  assert.match(html,new RegExp('lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"'));
  assert.ok(html.includes(commercialCss));
  assert.match(html,/aria-current="page"/);
  assert.match(r.headers.get('Cache-Control'),/no-store/);
 }
});
test('private dashboard uses same shell without exposing credentials or third-party assets',async()=>{
 for(const lang of ['ar','en','fr','es']){
  const r=commercialAdminPage(lang,metrics,new Headers({'Cache-Control':'no-store'}));
  const html=await r.text();
  assert.ok(html.includes(commercialCss));
  assert.match(html,/dm-commercial-footer/);
  assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
  assert.match(r.headers.get('Content-Security-Policy'),/script-src 'self'/);
  assert.doesNotMatch(html,/<script[^>]+src="https?:/);
 }
});
test('shared palette supports dark mode, focus, mobile cards and reduced overflow',()=>{
 assert.match(commercialCss,/data-theme=dark/);
 assert.match(commercialCss,/#0c1323/);
 assert.match(commercialCss,/:focus-visible/);
 assert.match(commercialCss,/@media\(max-width:600px\)/);
 assert.match(commercialCss,/overflow-wrap:anywhere/);
});

test('finance and sandbox use same shell while retaining functional controls',async()=>{
 const snapshot={month:'2026-12',currency:'USD',revision:0,amounts:{subscriptions:null,advertising:null,infrastructure:null,providers:null,other:null},history:[]};
 for(const lang of ['ar','en','fr','es']){
  const finance=financePage(lang,snapshot,new Headers());
  const billing=sandboxBillingPage(lang,'test_synthetic',new Headers());
  const f=await finance.text(),b=await billing.text();
  for(const html of [f,b]){assert.ok(html.includes(commercialCss));assert.match(html,/id="dm-commercial-theme"/);assert.match(html,/class="dm-commercial-brand dm-global-brand"/);}
  assert.match(f,/name="confirmed"/);assert.match(f,/format=csv/);assert.match(f,/hreflang="fr"/);
  assert.match(b,/id="dm-monthly"/);assert.match(b,/id="dm-test-credits"/);
  assert.match(billing.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
 }
});
