import test from 'node:test';
import assert from 'node:assert/strict';
import {tableRows,xlsxParts} from '../../assets/js/pdf-office-core.mjs';
const item=(str,x,y,width=25)=>({str,transform:[12,0,0,12,x,y],width,height:12});
const first=[item('Item',40,780),item('Quantity',215,780),item('Price',390,780),item('Pencil',40,744),item('2.50',390,744),item('Notebook',40,708),item('3',215,708),item('10.00',390,708)];
const second=[item('Code',40,600),item('Amount',300,600),item('00123',40,564),item('1250.75',300,564)];
test('separate corroborated table blocks retain sparse cells and independent column anchors',()=>{
 const rows=tableRows([...first,...second]);
 assert.deepEqual(rows,[['Item','Quantity','Price'],['Pencil','','2.50'],['Notebook','3','10.00'],['Code','Amount'],['00123','1250.75']]);
 const xml=xlsxParts([rows])['xl/worksheets/sheet1.xml'];
 assert.match(xml,/<c r="C2" t="inlineStr">/);assert.doesNotMatch(xml,/<c r="B2"/);
 assert.match(xml,/<c r="B5" t="inlineStr"><is><t xml:space="preserve">1250.75/);
});
test('a large gap does not authorize a single uncorroborated row',()=>{
 assert.deepEqual(tableRows([...first, item('Unrelated',90,500),item('Other',270,500)]),[['Item','Quantity','Price'],['Pencil','2.50'],['Notebook','3','10.00'],['Unrelated','Other']]);
});
test('adjacent incompatible grids keep the compact fallback',()=>{
 const close=second.map(e=>({...e,transform:[12,0,0,12,e.transform[4],e.transform[5]+72]}));
 assert.deepEqual(tableRows([...first,...close]),[['Item','Quantity','Price'],['Pencil','2.50'],['Notebook','3','10.00'],['Code','Amount'],['00123','1250.75']]);
});
