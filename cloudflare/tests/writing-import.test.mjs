import test from 'node:test';
import assert from 'node:assert/strict';
import {extractWritingText} from '../../assets/js/writing-import.mjs';
test('local UTF-8 text import preserves Arabic and rejects oversized or empty inputs',async()=>{
 assert.equal(await extractWritingText(new File(['مرحبا بالعالم'],'sample.txt'),3000),'مرحبا بالعالم');
 await assert.rejects(extractWritingText(new File(['abcdef'],'sample.txt'),5),/too long/);
 await assert.rejects(extractWritingText(new File([' '],'sample.txt'),3000),/No selectable/);
 await assert.rejects(extractWritingText(new File(['text'],'sample.exe'),3000),/PDF, DOCX or UTF-8 TXT/);
});
import JSZip from 'jszip';
import {documentXml} from '../../assets/js/writing-docx.mjs';
test('bounded DOCX ZIP reader accepts stored and deflated document XML only',async()=>{
 const xml='<document>مرحبا</document>';
 for(const compression of ['STORE','DEFLATE']){const z=new JSZip();z.file('word/document.xml',xml);z.file('word/media/ignored.bin','unrelated');const bytes=await z.generateAsync({type:'uint8array',compression});assert.equal(await documentXml(bytes),xml);}
 const z=new JSZip();z.file('word/document.xml','x'.repeat(1024*1024+1));await assert.rejects(documentXml(await z.generateAsync({type:'uint8array',compression:'DEFLATE'})),/Invalid or unsupported/);
 await assert.rejects(documentXml(new Uint8Array([1,2,3])),/Invalid or unsupported/);
});