import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePixels} from '../../assets/js/pdf-visual-core.mjs';
test('pixel comparison counts changes and highlights them',()=>{const a=new Uint8ClampedArray([255,255,255,255,0,0,0,255]);const b=new Uint8ClampedArray([255,255,255,255,100,0,0,255]);const r=comparePixels(a,b,20);assert.equal(r.changed,1);assert.equal(r.percent,50);assert.deepEqual([...r.output.slice(4)],[220,30,40,255]);assert.equal(comparePixels(a,a).changed,0);assert.throws(()=>comparePixels(a,b,300));});
