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
});
