import test from 'node:test';
import assert from 'node:assert/strict';
import {tableRows,xlsxParts} from '../../assets/js/pdf-office-core.mjs';
const item=(str,x,y,width)=>({str,transform:[12,0,0,12,x,y],width,height:12});
test('right-aligned numeric values retain their columns when intervening cells are empty',()=>{
 const rows=tableRows([
 item('Item',40,780,25),item('Quantity',245,780,50),item('Price',435,780,35),
 item('Pencil',40,744,30),item('1',289,744,6),item('2.50',445,744,25),
 item('Notebook',40,708,48),item('10000.75',417,708,53),
 item('Folder',40,672,32),item('00342',265,672,30),item('8.00',445,672,25)
 ]);
 assert.deepEqual(rows,[['Item','Quantity','Price'],['Pencil','1','2.50'],['Notebook','','10000.75'],['Folder','00342','8.00']]);
 const xml=xlsxParts([rows])['xl/worksheets/sheet1.xml'];
 assert.match(xml,/<c r="C3" t="inlineStr">/);
 assert.doesNotMatch(xml,/<c r="B3"/);
 assert.match(xml,/<c r="B4" t="inlineStr"><is><t xml:space="preserve">00342/);
});
test('an inconsistent column alignment falls back to compact extraction',()=>{
 const rows=tableRows([
 item('A',20,100,10),item('B',100,100,10),
 item('C',40,80,10),item('D',150,80,10),
 item('E',150,60,10)
 ]);
 assert.deepEqual(rows,[['A','B'],['C','D'],['E']]);
});
