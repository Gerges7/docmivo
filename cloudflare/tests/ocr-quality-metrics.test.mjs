import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeTranscript,editDistance,scoreTranscript,parseOcrOutput,scanCases} from './ocr-quality-metrics.mjs';
test('CER and WER count substitutions, insertions and deletions',()=>{
 assert.equal(editDistance('kitten','sitting'),3);
 const s=scoreTranscript('ABC DEF','ABC XYZ');
 assert.equal(s.characterErrors,3);assert.equal(s.wordErrors,1);assert.equal(s.cer,3/7);assert.equal(s.wer,.5);
 assert.equal(scoreTranscript('one two','').wer,1);
 assert.equal(scoreTranscript('one','one two three').wer,2);
});
test('Arabic normalization keeps meaningful letter and numeral errors visible',()=>{
 assert.equal(normalizeTranscript('  نص\n عربي  '),'نص عربي');
 assert.equal(scoreTranscript('أحمد ١٢٣','احمد 123').characterErrors,4);
 assert.equal(scoreTranscript('رقم INV 2026','INV 2026 رقم').exact,false);
 assert.equal(scoreTranscript('cafe\u0301','café').exact,true);
 assert.throws(()=>scoreTranscript('','abc'),/nonempty/);
});
test('OCR page envelope parser preserves transcript and differentiates modes',()=>{
 assert.deepEqual(parseOcrOutput('--- Page 1 (OCR) ---\nنص عربي\nINV 2026\n\n--- Page 2 (embedded text) ---\nHello'),[{page:1,mode:'OCR',text:'نص عربي\nINV 2026'},{page:2,mode:'embedded text',text:'Hello'}]);
 assert.throws(()=>parseOcrOutput('no page marker'),/envelope/);
 assert.equal(new Set(scanCases.map(c=>c.id)).size,11);
 const mixed=scanCases.filter(c=>c.text==='رقم الفاتورة INV 2026');
 assert.equal(mixed.length,4);assert.equal(new Set(mixed.map(c=>c.text)).size,1);
 assert.equal(new Set(mixed.map(c=>c.language+':'+(c.layout||'line'))).size,4);
});
