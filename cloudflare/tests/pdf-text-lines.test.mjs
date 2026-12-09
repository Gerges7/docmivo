import test from 'node:test';
import assert from 'node:assert/strict';
import {extractTextLines} from '../../assets/js/pdf-text-lines.mjs';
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
