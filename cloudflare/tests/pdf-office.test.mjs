import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {docxParts,makeDocx,tableRows,makeXlsx} from '../../assets/js/pdf-office-core.mjs';
test('editable DOCX is a package containing actual page text',async()=>{
 const bytes=await makeDocx(['Hello & <world>','مرحبا بالعالم'],JSZip);
 const zip=await JSZip.loadAsync(bytes);
 const doc=await zip.file('word/document.xml').async('string');
 assert.match(doc,/Hello &amp; &lt;world&gt;/);
 assert.match(doc,/مرحبا بالعالم/);
 assert.match(doc,/w:type="page"/);
 assert.match(doc,/w:bidi/);
 assert.ok(zip.file('[Content_Types].xml'));
 assert.ok(zip.file('_rels/.rels'));
 assert.throws(()=>docxParts([' ']));
});

test('XLSX contains actual positioned text as non-executable inline strings',async()=>{
 const item=(str,x,y)=>({str,width:20,height:10,transform:[10,0,0,10,x,y]});
 const rows=tableRows([item('Name',10,100),item('Value',100,100),item('Alice',10,80),item('=1+1',100,80)]);
 assert.deepEqual(rows,[['Name','Value'],['Alice','=1+1']]);
 const zip=await JSZip.loadAsync(await makeXlsx([rows],JSZip));
 const sheet=await zip.file('xl/worksheets/sheet1.xml').async('string');
 assert.match(sheet,/r="B2" t="inlineStr"/);assert.match(sheet,/>=1\+1</);assert.doesNotMatch(sheet,/<f>/);
});
