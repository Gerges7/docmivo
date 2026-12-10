import test from 'node:test';
import assert from 'node:assert/strict';
import {visualPageScale,visualDocxParts} from '../../assets/js/pdf-visual-docx.mjs';
function fakeHeader(width,height){
 const bytes=new Uint8Array(24);bytes.set([137,80,78,71,13,10,26,10]);
 const view=new DataView(bytes.buffer);view.setUint32(16,width);view.setUint32(20,height);return {bytes,width,height};
}
test('visual package contains one image relationship and section per page, with no text runs',()=>{
 const parts=visualDocxParts([fakeHeader(800,1200),fakeHeader(1200,800)]);
 const doc=parts['word/document.xml'],rels=parts['word/_rels/document.xml.rels'];
 assert.equal((doc.match(/<w:drawing>/g)||[]).length,2);
 assert.equal((doc.match(/<w:sectPr>/g)||[]).length,2);
 assert.match(doc,/w:orient="landscape"/);
 assert.doesNotMatch(doc,/<w:t[ >]/);
 assert.match(rels,/Target="media\/page-2.png"/);
 assert.match(doc,/r:embed="rId2"/);
 assert.ok(parts['word/media/page-1.png']);
});
test('limits invalid dimensions and image payloads',()=>{
 assert.throws(()=>visualPageScale(0,100),/dimensions/);
 assert.ok(visualPageScale(10000,20000)*20000<=1800);
 assert.throws(()=>visualDocxParts(Array.from({length:21},()=>fakeHeader(8,8))),/20 pages/);
 assert.throws(()=>visualDocxParts([{...fakeHeader(8,8),width:9}]),/Invalid rendered/);
});

test('hybrid retains page image relationships and follows them with editable text',()=>{
 const parts=visualDocxParts([fakeHeader(800,1200),fakeHeader(1200,800)],['Editable text appendix\nPDF page: 1\nرقم INV 2026','PDF page: 2\nNo selectable text on this page.']);
 const xml=parts['word/document.xml'];
 assert.equal((xml.match(/<w:drawing>/g)||[]).length,2);
 assert.equal((xml.match(/<w:sectPr>/g)||[]).length,3);
 assert.ok(xml.indexOf('Editable text appendix')>xml.lastIndexOf('</w:drawing>'));
 assert.match(xml,/رقم INV 2026/);
 assert.match(xml,/No selectable text on this page\./);
 assert.throws(()=>visualDocxParts([fakeHeader(8,8)],[]),/supported limit/);
 assert.throws(()=>visualDocxParts([fakeHeader(8,8)],['a'.repeat(500001)]),/supported limit/);
});
