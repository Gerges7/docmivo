import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyProductionEvidence} from './production-evidence-core.mjs';
const release={route:'/assets/docmivo-release.json',passed:true,httpStatus:200,expectedRelease:'a',observedRelease:'a'};
test('matching manifest and HTTP 403 are distinct from deployment mismatch',()=>{
 const result=classifyProductionEvidence([release,{route:'/',passed:false,httpStatus:403,cfRay:'test-ray'}]);
 assert.equal(result.releaseManifestMatches,true);
 assert.equal(result.verification,'access_denied_release_manifest_matches');
 assert.equal(result.denied[0].cfRay,'test-ray');
});
test('mixed failures do not become access-only diagnosis',()=>{
 assert.equal(classifyProductionEvidence([release,{route:'/',passed:false,httpStatus:403},{route:'/tools/a',passed:false,httpStatus:200}]).verification,'release_manifest_matches_other_checks_failed');
});
test('wrong manifest does not become verified on blocked homepage',()=>{
 assert.equal(classifyProductionEvidence([{...release,passed:false,observedRelease:'b'},{route:'/',passed:false,httpStatus:403}]).verification,'release_manifest_unverified');
});
test('all checks passing verifies release',()=>assert.equal(classifyProductionEvidence([release]).verification,'verified'));
