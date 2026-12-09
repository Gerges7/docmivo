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

const positioned=(str,x,y,width=20,height=10)=>({str,width,height,transform:[10,0,0,10,x,y]});
test('corroborated grid preserves missing leading, middle and trailing cells',async()=>{
 const source=[
  positioned('Item',20,150),positioned('Qty',120,150),positioned('Price',220,150),
  positioned('Pencil',20,130),positioned('2.50',220,130),
  positioned('12',120,110),positioned('3.00',220,110),
  positioned('Book',20,90),positioned('4',120,90),
  positioned('Notebook',21,70),positioned('3',119,70),positioned('10.00',221,70)
 ];
 const rows=tableRows(source);
 assert.deepEqual(rows,[['Item','Qty','Price'],['Pencil','','2.50'],['','12','3.00'],['Book','4',''],['Notebook','3','10.00']]);
 const zip=await JSZip.loadAsync(await makeXlsx([rows],JSZip),{checkCRC32:true});
 const sheet=await zip.file('xl/worksheets/sheet1.xml').async('string');
 assert.match(sheet,/r="C2" t="inlineStr"><is><t xml:space="preserve">2\.50</);
 assert.doesNotMatch(sheet,/r="B2"/);
 assert.doesNotMatch(sheet,/r="A3"/);
 assert.doesNotMatch(sheet,/r="C4"/);
 assert.match(sheet,/r="B3" t="inlineStr"/);
});
test('ambiguous or unsupported page grids retain conservative row extraction',()=>{
 assert.deepEqual(tableRows([positioned('A',20,100),positioned('B',120,100),positioned('C',220,100),positioned('D',20,80),positioned('E',220,80)]),[['A','B','C'],['D','E']]);
 assert.deepEqual(tableRows([positioned('A',20,100),positioned('B',120,100),positioned('C',20,80),positioned('D',120,80),positioned('Unaligned',70,60)]),[['A','B'],['C','D'],['Unaligned']]);
});
test('nearby fragments stay together rather than creating artificial columns',()=>{
 assert.deepEqual(tableRows([positioned('Item',20,100),positioned('Price',220,100),positioned('Blue',20,80,22),positioned('pen',46,80,15),positioned('3.50',220,80)]),[['Item','Price'],['Blue pen','3.50']]);
});
