import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeToolQuery,makeToolSearchRecord,toolSearchScore} from '../../assets/js/catalog-search-core.mjs';
const merge=makeToolSearchRecord({slug:'merge-pdf',titles:['دمج PDF','Merge PDF','Fusionner PDF','Unir PDF'],descriptions:['Combine files']});
const compress=makeToolSearchRecord({slug:'compress-pdf',titles:['ضغط PDF','Compress PDF','Compresser PDF','Comprimir PDF'],descriptions:['Reduce PDF file size']});
const image=makeToolSearchRecord({slug:'image-resize',titles:['تغيير أبعاد الصور','Image Resizer','Redimensionner une image','Redimensionar imagen']});
test('search folds Arabic accents, tatweel and Latin diacritics',()=>{
 assert.equal(normalizeToolQuery('تَغْيِير أَبْعَـاد'),'تغيير ابعاد');
 assert.equal(normalizeToolQuery('Réduire TAILLE'),'reduire taille');
 assert.equal(normalizeToolQuery('IMAGE_resize'),'image resize');
 assert.equal(normalizeToolQuery('صورة'),'صوره');
});
test('aliases improve Arabic and international discovery',()=>{
 for(const q of ['تصغير حجم بي دي اف','shrink pdf','réduire taille','reducir tamaño'])assert.ok(toolSearchScore(compress,q)>=0,q);
 assert.ok(toolSearchScore(merge,'تجميع بي دي اف')>=0);
 assert.ok(toolSearchScore(image,'تغيير مقاس صورة')>=0);
 assert.equal(toolSearchScore(image,'no-result-zzzzz'),-1);
});
test('exact title ranks higher than a description match',()=>{
 const related=makeToolSearchRecord({slug:'other',titles:['Other'],descriptions:['Merge PDF']});
 assert.ok(toolSearchScore(merge,'merge PDF')>toolSearchScore(related,'merge PDF'));
 assert.ok(toolSearchScore(compress,'ضغط PDF')>toolSearchScore(merge,'ضغط PDF'));
 assert.equal(toolSearchScore(compress,''),0);
});
