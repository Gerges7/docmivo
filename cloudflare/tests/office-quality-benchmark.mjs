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
 {id:'excel-right-aligned-numbers',slug:'pdf-to-excel',rightAligned:[1,2],pages:[[['Item','Quantity','Price'],['Pencil','1','2.50'],['Notebook','','10000.75'],['Folder','00342','8.00']]]}
];
async function makeInput(c){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 doc.setCreationDate(new Date('2020-01-01T00:00:00Z'));doc.setModificationDate(new Date('2020-01-01T00:00:00Z'));
 for(const rows of c.pages){
  const p=doc.addPage([595,842]);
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
   const row={id:c.id,slug:c.slug,status:'unmeasured',diagnostic:!!c.diagnostic},start=Date.now();let p;
   try{
    const bytes=await makeInput(c);row.inputSha256=hash(bytes);
    p=await pageAt('/tools/'+c.slug);
    await p.locator('#file').setInputFiles({name:c.id+'.pdf',mimeType:'application/pdf',buffer:bytes});
    await p.locator('#run').click();
    await p.waitForFunction(()=>!document.getElementById('download').disabled,{},{timeout:30000});
    const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#download').click()]);
    assert.equal(dl.suggestedFilename(),c.slug==='pdf-to-word'?'pdf-to-word.docx':'pdf-to-excel.xlsx');
    const output=fs.readFileSync(await dl.path());row.outputSha256=hash(output);
    const actual=await readOffice(p,output,c.slug,c.pages);
    const expected=c.slug==='pdf-to-word'?c.pages.map(rows=>rows.map(r=>r.join(' '))):c.pages.map(rows=>rows.map((r,i)=>r.map((v,j)=>({address:String.fromCharCode(65+j)+(i+1),type:'inlineStr',value:v})).filter(cell=>cell.value!=='')));
    row.expected=expected;row.observed=actual;
    const equal=c.slug==='pdf-to-word'?JSON.stringify(actual.map(a=>a.map(normalize)))===JSON.stringify(expected.map(a=>a.map(normalize))):JSON.stringify(actual)===JSON.stringify(expected);
    row.status=equal?'pass':'fidelity-mismatch';
    if(!c.diagnostic)assert.ok(equal,c.id+' content mismatch: '+JSON.stringify(actual));
    // Verify that a newly selected input cannot download a previous document.
    await p.locator('#file').setInputFiles({name:'replacement.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')});
    assert.equal(await p.locator('#download').isDisabled(),true);
    assert.equal(await p.locator('#result').textContent(),'');
   }catch(e){row.status='execution-error';row.error=String(e);throw e}
   finally{row.elapsedMs=Date.now()-start;if(p)await p.close();results.push(row)}
  });
 }
 fs.writeFileSync(path.join(OUT,'office-quality-benchmark.json'),JSON.stringify({schema:1,scope:'selectable text only; no layout reconstruction or scanned table recognition; all Excel cells are strings',results},null,2)+'\n');
 console.log('OFFICE BENCHMARK '+JSON.stringify(results.map(r=>({id:r.id,status:r.status,error:r.error}))));
}
