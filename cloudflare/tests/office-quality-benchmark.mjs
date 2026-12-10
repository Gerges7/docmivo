// Test the actual downloaded Office archive, not the preview or filename.
import {PDFDocument,StandardFonts} from 'pdf-lib';
import JSZip from 'jszip';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const normalize=s=>String(s).normalize('NFC').replace(/\s+/gu,' ').trim();

const fixtures=[
 {id:'word-two-pages',slug:'pdf-to-word',pages:[[['Invoice A-101'],['Total 1250.75 EGP']],[['Receipt B-202'],['Paid 500.00 EGP']]]},
 {id:'word-xml-characters',slug:'pdf-to-word',pages:[[['A & B < C > D'],['Quoted "item" and apostrophe \'s'],['Order 00042']]]},
 {id:'excel-simple-grid',slug:'pdf-to-excel',pages:[[['Item','Quantity','Price'],['Pencil','12','2.50'],['Notebook','3','10.00']]]},
 {id:'excel-multiple-pages',slug:'pdf-to-excel',pages:[[['Code','Amount'],['00123','1250.75']],[['Code','Amount'],['00456','500.00']]]},
 {id:'excel-missing-middle-cell',slug:'pdf-to-excel',pages:[[['Item','Quantity','Price'],['Pencil','','2.50'],['Notebook','3','10.00']]]},
 {id:'excel-right-aligned-numbers',slug:'pdf-to-excel',rightAligned:[1,2],pages:[[['Item','Quantity','Price'],['Pencil','1','2.50'],['Notebook','','10000.75'],['Folder','00342','8.00']]]},
 // Expected reading order is authored independently of PDF drawing order.
 {id:'word-two-columns-column-major',slug:'pdf-to-word',diagnostic:true,pages:[[['LEFT ONE'],['LEFT TWO'],['LEFT THREE'],['RIGHT ONE'],['RIGHT TWO'],['RIGHT THREE']]],positions:[[['LEFT ONE',40,760],['LEFT TWO',40,720],['LEFT THREE',40,680],['RIGHT ONE',330,760],['RIGHT TWO',330,720],['RIGHT THREE',330,680]]]},
 {id:'word-two-columns-row-major',slug:'pdf-to-word',diagnostic:true,pages:[[['LEFT ONE'],['LEFT TWO'],['LEFT THREE'],['RIGHT ONE'],['RIGHT TWO'],['RIGHT THREE']]],positions:[[['LEFT ONE',40,760],['RIGHT ONE',330,760],['LEFT TWO',40,720],['RIGHT TWO',330,720],['LEFT THREE',40,680],['RIGHT THREE',330,680]]]},
 {id:'word-columns-heading-footer',slug:'pdf-to-word',diagnostic:true,pages:[[['REPORT HEADING'],['LEFT ONE'],['LEFT TWO'],['RIGHT ONE'],['RIGHT TWO'],['REPORT FOOTER']]],positions:[[['REPORT HEADING',40,810],['LEFT ONE',40,760],['RIGHT ONE',330,760],['LEFT TWO',40,720],['RIGHT TWO',330,720],['REPORT FOOTER',40,620]]]},
 {id:'word-single-column-out-of-order',slug:'pdf-to-word',diagnostic:true,pages:[[['FIRST LINE'],['SECOND LINE'],['THIRD LINE']]],positions:[[['THIRD LINE',40,680],['FIRST LINE',40,760],['SECOND LINE',40,720]]]},
 {id:'excel-distinct-tables-sparse',slug:'pdf-to-excel',pages:[[['Item','Quantity','Price'],['Pencil','','2.50'],['Notebook','3','10.00'],['Code','Amount'],['00123','1250.75']]],positions:[[['Item',40,780],['Quantity',215,780],['Price',390,780],['Pencil',40,744],['2.50',390,744],['Notebook',40,708],['3',215,708],['10.00',390,708],['Code',40,600],['Amount',300,600],['00123',40,564],['1250.75',300,564]]]}

];
// Separate opt-in tests retain the default-order diagnostic baseline.
for(const [id,mode] of [['word-two-columns-row-major','columns-ltr'],['word-columns-heading-footer','columns-ltr'],['word-single-column-out-of-order','top-down']]){
 const original=fixtures.find(f=>f.id===id);if(!original)throw Error('Missing layout reference '+id);
 fixtures.push({...original,id:id+'-explicit',diagnostic:false,readingOrder:mode});
}
async function makeInput(c){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 doc.setCreationDate(new Date('2020-01-01T00:00:00Z'));doc.setModificationDate(new Date('2020-01-01T00:00:00Z'));
 for(const [index,rows] of c.pages.entries()){
  const p=doc.addPage([595,842]);
  if(c.positions){for(const [text,x,y] of c.positions[index])p.drawText(text,{x,y,size:12,font});continue;}
  rows.forEach((row,r)=>row.forEach((cell,col)=>{if(cell)p.drawText(cell,{x:c.rightAligned?.includes(col)?40+col*175+80-font.widthOfTextAtSize(cell,12):40+col*175,y:780-r*36,size:12,font})}));
 }
 return Buffer.from(await doc.save());
}
async function readOffice(p,bytes,slug,pages){
 const zip=await JSZip.loadAsync(bytes,{checkCRC32:true});
 const get=async n=>{const f=zip.file(n);assert.ok(f,'Missing OOXML part: '+n);return f.async('string')};
 const word=slug==='pdf-to-word';
 const docs=word?[await get('word/document.xml')]:await Promise.all(pages.map((_,i)=>get('xl/worksheets/sheet'+(i+1)+'.xml')));
 const types=await get('[Content_Types].xml'),rels=await get('_rels/.rels');
 assert.ok(types.includes(word?'/word/document.xml':'/xl/workbook.xml'));
 assert.ok(rels.includes(word?'word/document.xml':'xl/workbook.xml'));
 if(!word)assert.equal(Object.keys(zip.files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).length,pages.length);
 return p.evaluate(({docs,word})=>{
  const parse=xml=>{const d=new DOMParser().parseFromString(xml,'application/xml');if(d.querySelector('parsererror'))throw Error('Invalid Office XML');return d};
  const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main',x='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  if(word){
   const d=parse(docs[0]),out=[[]];
   for(const para of d.getElementsByTagNameNS(w,'p')){
    if([...para.getElementsByTagNameNS(w,'br')].some(b=>b.getAttributeNS(w,'type')==='page')){out.push([]);continue}
    const text=[...para.getElementsByTagNameNS(w,'t')].map(t=>t.textContent).join('');
    if(text.trim())out.at(-1).push(text);
   }
   return out;
  }
  return docs.map(xml=>[...parse(xml).getElementsByTagNameNS(x,'row')].map(row=>[...row.getElementsByTagNameNS(x,'c')].map(cell=>({address:cell.getAttribute('r'),type:cell.getAttribute('t'),value:[...cell.getElementsByTagNameNS(x,'t')].map(t=>t.textContent).join('')}))));
 },{docs,word});
}
export async function runOfficeBenchmark({check,pageAt,OUT}){
 const results=[];
 for(const c of fixtures){
  await check('V20 Office reference '+c.id,async()=>{
   const row={id:c.id,slug:c.slug,readingOrder:c.readingOrder||'stream',status:'unmeasured',diagnostic:!!c.diagnostic},start=Date.now();let p;
   try{
    const bytes=await makeInput(c);row.inputSha256=hash(bytes);
    p=await pageAt('/tools/'+c.slug);
    await p.locator('#file').setInputFiles({name:c.id+'.pdf',mimeType:'application/pdf',buffer:bytes});
    if(c.readingOrder)await p.locator('#reading-order').selectOption(c.readingOrder);
    await p.locator('#run').click();
    await p.waitForFunction(()=>!document.getElementById('download').disabled,{},{timeout:30000});
    const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#download').click()]);
    assert.equal(dl.suggestedFilename(),c.slug==='pdf-to-word'?'pdf-to-word.docx':'pdf-to-excel.xlsx');
    const output=fs.readFileSync(await dl.path());row.outputSha256=hash(output);
    const actual=await readOffice(p,output,c.slug,c.pages);
    const expected=c.slug==='pdf-to-word'?c.pages.map(rows=>rows.map(r=>r.join(' '))):c.pages.map(rows=>rows.map((r,i)=>r.map((v,j)=>({address:String.fromCharCode(65+j)+(i+1),type:'inlineStr',value:v})).filter(cell=>cell.value!=='')));
    row.expected=expected;row.observed=actual;
    if(c.slug==='pdf-to-word'){
     const wanted=expected.flat().map(normalize),got=actual.flat().map(normalize);
     const joined=got.join(' ');
     const markers=wanted.filter(s=>joined.includes(s));
     row.readingOrder={expectedLines:wanted.length,observedLines:got.length,completeLineMarkers:markers.length,markerOrderMatches:markers.length===wanted.length&&wanted.every((s,i)=>!i||joined.indexOf(wanted[i-1])<joined.indexOf(s))};
    }
    const equal=c.slug==='pdf-to-word'?JSON.stringify(actual.map(a=>a.map(normalize)))===JSON.stringify(expected.map(a=>a.map(normalize))):JSON.stringify(actual)===JSON.stringify(expected);
    row.status=equal?'pass':'fidelity-mismatch';
    if(!c.diagnostic)assert.ok(equal,c.id+' content mismatch: '+JSON.stringify(actual));
    // Verify that a newly selected input cannot download a previous document.
    await p.locator('#file').setInputFiles({name:'replacement.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')});
    assert.equal(await p.locator('#download').isDisabled(),true);
    assert.equal(await p.locator('#result').textContent(),'');
   }catch(e){if(row.status!=='fidelity-mismatch')row.status='execution-error';row.error=String(e);throw e}
   finally{row.elapsedMs=Date.now()-start;if(p)await p.close();results.push(row)}
  });
 }
 fs.writeFileSync(path.join(OUT,'office-quality-benchmark.json'),JSON.stringify({schema:1,scope:'selectable text only; diagnostic layout cases are measured, not quality-certified; all Excel cells are strings',results},null,2)+'\n');
 console.log('OFFICE BENCHMARK '+JSON.stringify(results.map(r=>({id:r.id,status:r.status,diagnostic:r.diagnostic,readingOrder:r.readingOrder,error:r.error}))));
}
