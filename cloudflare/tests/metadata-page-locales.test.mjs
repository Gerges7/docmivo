import test from 'node:test';
import assert from 'node:assert/strict';
import {metadataPagePhrases} from '../../assets/js/metadata-page-locales.mjs';
import {makeDictionary} from '../scripts/site-localization.mjs';

test('all metadata page FAQ fragments have reviewed EN, FR and ES translations',()=>{
 const dict=makeDictionary('');
 assert.equal(metadataPagePhrases.size,11);
 for(const [source,translations] of metadataPagePhrases){
  assert.equal(translations.length,3,source);
  assert.ok(translations.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),source);
  assert.deepEqual(dict.get(source),translations,source);
 }
});
