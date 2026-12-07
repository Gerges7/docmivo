import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {docxParts,makeDocx} from '../../assets/js/pdf-office-core.mjs';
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
