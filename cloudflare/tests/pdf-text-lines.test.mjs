import test from 'node:test';
import assert from 'node:assert/strict';
import {extractTextLines,readPdfText} from '../../assets/js/pdf-text-lines.mjs';
const item=(str,x,y,hasEOL=false)=>({str,transform:[12,0,0,12,x,y],height:12,width:20,hasEOL});
test('PDF text keeps explicit whitespace and line boundaries in stream order',()=>{
 assert.equal(extractTextLines([item('Invoice ',10,100),item('2026',50,100,true),item('رقم الفاتورة',10,80),item('INV 00042',70,80)]),'Invoice 2026\nرقم الفاتورة INV 00042');
 assert.equal(extractTextLines([item('First',10,100),item('Second',10,80)]),'First\nSecond');
 assert.equal(extractTextLines([item('A',10,100),{str:'',hasEOL:true},item('B',10,80)]),'A\nB');
 assert.equal(extractTextLines([{str:'123'},{str:' ABC'}]),'123 ABC');
});
test('unsupported geometry is not reordered and empty content remains empty',()=>{
 assert.equal(extractTextLines([{str:'Second',transform:[0,12,-12,0,10,80]},{str:'First',transform:[0,12,-12,0,10,100]}]),'Second First');
 assert.equal(extractTextLines([]),'');
});

test('explicit modes preserve all words and recover paired two-column layouts',()=>{
 const items=[item('Heading',40,810),item('LEFT ONE',40,760),item('RIGHT ONE',330,760),item('LEFT TWO',40,720),item('RIGHT TWO',330,720),item('Footer',40,620)];
 assert.deepEqual(readPdfText(items,'columns-ltr',595),{text:'Heading\nLEFT ONE\nLEFT TWO\nRIGHT ONE\nRIGHT TWO\nFooter',applied:true});
 assert.deepEqual(readPdfText([item('Third',40,680),item('First',40,760),item('Second',40,720)],'top-down',595),{text:'First\nSecond\nThird',applied:true});
 assert.equal(readPdfText(items).text,extractTextLines(items));
});
test('unsupported RTL, crossing gutter, and unpaired rows preserve source order',()=>{
 const items=[item('LEFT ONE',40,760),item('RIGHT ONE',330,760),item('LEFT TWO',40,720),item('RIGHT TWO',330,720)];
 for(const extra of [item('رقم الفاتورة',40,700),{...item('Cross',260,740),width:100},item('Unpaired',40,740)]){
  const input=[...items,extra];assert.deepEqual(readPdfText(input,'columns-ltr',595),{text:extractTextLines(input),applied:false});
 }
});
