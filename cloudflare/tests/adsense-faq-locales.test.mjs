import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeDictionary} from '../scripts/site-localization.mjs';
import {adsenseFaqPhrases} from '../../assets/js/adsense-faq-locales.mjs';

test('all 42 new tool FAQ fragments have reviewed EN, FR and ES translations', () => {
  const dict=makeDictionary(fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8'));
  assert.equal(adsenseFaqPhrases.size,42);
  for(const [key,values] of adsenseFaqPhrases){
    assert.equal(values.length,3,key);
    assert.ok(values.every(value=>value.trim()&&!/\p{Script=Arabic}/u.test(value)),key);
    assert.deepEqual(dict.get(key),values,key);
  }
});
