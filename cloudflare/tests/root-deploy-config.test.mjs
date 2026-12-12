import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url),'utf8'));
test('Root deployment wrapper delegates to canonical Cloudflare package',()=>{
 const root=read('../../package.json'),inner=read('../package.json');
 assert.equal(root.private,true);
 assert.equal(root.scripts.test,'npm --prefix cloudflare test');
 assert.equal(root.scripts.build,'npm --prefix cloudflare run build');
 assert.match(root.scripts['install:cloudflare'],/^npm --prefix cloudflare install /);
 assert.equal(root.scripts.pretest,'npm run install:cloudflare');
 assert.equal(root.scripts.prebuild,'npm run install:cloudflare');
 assert.equal(root.devDependencies.wrangler,inner.devDependencies.wrangler);
});
test('Root Wrangler config differs from canonical config only by file paths',()=>{
 const inner=read('../wrangler.jsonc'),root=read('../../wrangler.jsonc');
 assert.equal(root.main,'cloudflare/'+inner.main);
 assert.equal(root.assets.directory,'./cloudflare/dist');
 root.main=inner.main;root.assets.directory=inner.assets.directory;
 assert.deepEqual(root,inner);
 assert.equal(inner.keep_vars,true);
 for(const key of ['ACCOUNTS_ENABLED','BILLING_SANDBOX_ENABLED','COMMERCIAL_ADMIN_ENABLED'])assert.equal(Object.hasOwn(inner.vars,key),false, key+' must remain dashboard-controlled and absent by default');
});

test('Writing AI deployment uses owner-configured gateway with explicit activation',()=>{
 const cfg=read('../wrangler.jsonc');
 assert.deepEqual(cfg.ai,{binding:'AI'});
 assert.ok(cfg.durable_objects.bindings.some(b=>b.name==='WRITING_BUDGET'&&b.class_name==='WritingBudget'));
 assert.ok(cfg.migrations.some(m=>m.new_sqlite_classes?.includes('WritingBudget')));
 assert.equal(cfg.vars.WRITING_AI_ENABLED,'true');
 assert.equal(cfg.vars.WRITING_AI_GATEWAY,'docmivo-writing');
});
