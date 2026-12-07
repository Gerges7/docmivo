import test from 'node:test';
import assert from 'node:assert/strict';
import {extractWritingText} from '../../assets/js/writing-import.mjs';
test('local UTF-8 text import preserves Arabic and rejects oversized or empty inputs',async()=>{
 assert.equal(await extractWritingText(new File(['مرحبا بالعالم'],'sample.txt'),3000),'مرحبا بالعالم');
 await assert.rejects(extractWritingText(new File(['abcdef'],'sample.txt'),5),/too long/);
 await assert.rejects(extractWritingText(new File([' '],'sample.txt'),3000),/No selectable/);
 await assert.rejects(extractWritingText(new File(['text'],'sample.docx'),3000),/PDF or UTF-8 TXT/);
});