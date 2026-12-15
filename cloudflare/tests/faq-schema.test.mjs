import test from 'node:test';
import assert from 'node:assert/strict';
import {replaceFaqStructuredData} from '../scripts/faq-schema.mjs';

const source = '<html><head><script type="application/ld+json">[' +
  '{"@context":"https://schema.org","@type":"WebApplication","name":"Tool"},' +
  '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Generic?","acceptedAnswer":{"@type":"Answer","text":"Generic."}}]}' +
  ']</script></head></html>';

test('replaces exactly one FAQPage object while preserving other structured data', () => {
  const faqs = [['Does it upload files?', 'No, this workflow runs in the browser.'],
    ['What is the output?', 'A plain TXT file.']];
  const result = replaceFaqStructuredData(source, faqs, 'extract-text');
  const json = JSON.parse(result.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(json.length, 2);
  assert.equal(json[0]['@type'], 'WebApplication');
  assert.deepEqual(json[1].mainEntity.map(x => [x.name, x.acceptedAnswer.text]), faqs);
  assert.doesNotMatch(result, /Generic\?/);
});

test('missing, duplicate, malformed and empty FAQ schema fail closed', () => {
  assert.throws(() => replaceFaqStructuredData('<html></html>', [['Q?', 'A.'], ['Q2?', 'A2.']]), /exactly one FAQPage/);
  assert.throws(() => replaceFaqStructuredData(source.replace('"@type":"FAQPage"', '"@type":"WebPage"'), [['Q?', 'A.'], ['Q2?', 'A2.']]), /exactly one FAQPage/);
  const duplicated = source.replace(']</script>', ',{"@type":"FAQPage","mainEntity":[]}]</script>');
  assert.throws(() => replaceFaqStructuredData(duplicated, [['Q?', 'A.'], ['Q2?', 'A2.']]), /exactly one FAQPage/);
  assert.throws(() => replaceFaqStructuredData(source, [['Q?', ''], ['Q2?', 'A2.']]), /empty or invalid/);
  assert.throws(() => replaceFaqStructuredData(source, [['Q?', 'A.'], ['Q?', 'Duplicate.']]), /duplicate question/);
});
