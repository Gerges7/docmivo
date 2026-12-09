import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTsvWords,geometryCandidate} from './ocr-bidi-diagnostics.mjs';
const w=(text,left)=>({text,left,top:0,width:20,height:20,confidence:95});
test('RTL geometry preserves left-to-right Latin token run and reverses Arabic word positions',()=>{
 assert.deepEqual(geometryCandidate([[w('INV',0),w('2026',30),w('الفاتورة',60),w('رقم',90)]],'rtl'),{status:'candidate',text:'رقم الفاتورة INV 2026'});
});
test('LTR geometry retains surrounding runs and Arabic word order',()=>{
 assert.equal(geometryCandidate([[w('Invoice',0),w('الفاتورة',30),w('رقم',60),w('ABC',90),w('123',120)]],'ltr').text,'Invoice رقم الفاتورة ABC 123');
});
test('ambiguous tokens, multiple lines and overlaps abstain',()=>{
 assert.equal(geometryCandidate([[w('1250.75',0),w('المبلغ',30)]],'rtl').status,'abstained');
 assert.equal(geometryCandidate([[w('one',0)],[w('two',30)]],'ltr').status,'abstained');
 assert.equal(geometryCandidate([[w('one',0),w('two',10)]],'ltr').status,'abstained');
});
test('TSV retains recognized word evidence and bounds',()=>{
 const header='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext';
 const tsv=header+'\n5\t1\t1\t1\t1\t1\t30\t20\t50\t12\t95.4\tINV';
 assert.deepEqual(parseTsvWords(tsv),[[{text:'INV',left:30,top:20,width:50,height:12,confidence:95.4}]]);
});
