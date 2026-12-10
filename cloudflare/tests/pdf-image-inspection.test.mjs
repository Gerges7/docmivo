import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectPdfPageImages} from '../../assets/js/pdf-image-inspection.mjs';
const ops={paintImageXObject:85,paintImageMaskXObject:83,paintInlineImageXObject:86};
test('recognizes raster image operations without assuming a negative proves no visuals',async()=>{
 assert.equal(await inspectPdfPageImages({getOperatorList:async()=>({fnArray:[1,85,3]})},ops),'detected');
 assert.equal(await inspectPdfPageImages({getOperatorList:async()=>({fnArray:new Uint32Array([1,83])})},ops),'detected');
 assert.equal(await inspectPdfPageImages({getOperatorList:async()=>({fnArray:[1,2,3]})},ops),'not-detected');
});
test('reports incomplete inspection without suppressing text export',async()=>{
 assert.equal(await inspectPdfPageImages({getOperatorList:async()=>{throw Error('bad PDF')}},ops),'unknown');
 assert.equal(await inspectPdfPageImages({getOperatorList:async()=>({})},ops),'unknown');
 assert.equal(await inspectPdfPageImages({},{}),'unknown');
});
