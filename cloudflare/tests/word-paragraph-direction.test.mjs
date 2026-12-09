import test from 'node:test';
import assert from 'node:assert/strict';
import {paragraphDirection,docxParts} from '../../assets/js/pdf-office-core.mjs';
test('first strong letter determines base direction without reversing mixed-script text',()=>{
 assert.equal(paragraphDirection('123 — Invoice رقم الفاتورة'),'ltr');
 assert.equal(paragraphDirection('2026 — رقم الفاتورة INV 123'),'rtl');
 assert.equal(paragraphDirection('123.45'),'ltr');
 assert.equal(paragraphDirection('שלום ABC'),'rtl');
 const xml=docxParts(['Invoice رقم الفاتورة\nرقم الفاتورة INV 2026','Order 00042\t1250.75'])['word/document.xml'];
 assert.match(xml,/<w:bidi w:val="0"\/><w:jc w:val="left"\/><\/w:pPr><w:r><w:t xml:space="preserve">Invoice رقم الفاتورة<\/w:t>/);
 assert.match(xml,/<w:bidi\/><w:jc w:val="right"\/><\/w:pPr><w:r><w:t xml:space="preserve">رقم الفاتورة INV 2026<\/w:t>/);
 assert.match(xml,/<w:br w:type="page"\/>/);
 assert.match(xml,/Order 00042<\/w:t><w:tab\/><w:t xml:space="preserve">1250.75/);
});
test('XML escaping and empty paragraphs remain intact',()=>{
 const xml=docxParts(['A & B < C\n\n  00042  '])['word/document.xml'];
 assert.match(xml,/A &amp; B &lt; C/);
 assert.match(xml,/<w:t xml:space="preserve"><\/w:t>/);
 assert.match(xml,/<w:t xml:space="preserve">  00042  <\/w:t>/);
});
