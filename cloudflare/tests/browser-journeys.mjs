import {chromium} from 'playwright';
import {PDFDocument, StandardFonts} from 'pdf-lib';
import JSZip from 'jszip';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {referenceCases,referenceFixtures,fixtureManifest} from './pdf-reference-fixtures.mjs';

const BASE=process.env.DOCMIVO_BASE||'http://127.0.0.1:8787';
const DIST=path.resolve('dist');
const OUT=path.resolve('qa-artifacts');
fs.mkdirSync(OUT,{recursive:true});
let passed=0,failed=0;
const browser=await chromium.launch({headless:true,...(process.env.DOCMIVO_BROWSER_CHANNEL?{channel:process.env.DOCMIVO_BROWSER_CHANNEL}:{})});
const context=await browser.newContext({acceptDownloads:true,viewport:{width:1280,height:800}});
const AD_NETWORK=/google-analytics\.com|googletagmanager\.com|googlesyndication\.com|doubleclick\.net|bauval\.org|highperformanceformat\.com|topcreativeformat\.com|resources\.infolinks\.com|contextual\.media\.net|monetag\.com/i;
await context.route(AD_NETWORK,r=>r.abort());
async function check(name,fn){
 try{await fn();passed++;console.log('PASS '+name);}
 catch(error){failed++;console.error('FAIL '+name+': '+(error.stack||error));}
}
async function chooseSharedTheme(p,id,target){
 const toggle=p.locator(id+'-toggle');
 for(let i=0;i<3;i++){
  if(await p.locator('html').getAttribute('data-theme-preference')===target)return;
  await toggle.click();
 }
 assert.equal(await p.locator('html').getAttribute('data-theme-preference'),target);
}
async function pageAt(route,width=1280){
 const page=await context.newPage();
 await page.setViewportSize({width,height:800});
 const response=await page.goto(BASE+route,{waitUntil:'domcontentloaded',timeout:45000});
 assert.equal(response?.status(),200,'HTTP status for '+route);
 return page;
}
async function localWorkspaceAt(route){
 const page=await pageAt(route);
 if(await page.locator('.dm-isolated-image-frame').count()){
  const src=await page.locator('.dm-isolated-image-frame').getAttribute('src');
  assert.equal(src,route.replace('/tools/','/isolated-tools/'));
  const response=await page.goto(BASE+src,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  assert.match(response.headers()['content-security-policy']||'',/connect-src 'none'/);
 }
 return page;
}
async function makePdf(widths){
 const doc=await PDFDocument.create();
 const font=await doc.embedFont(StandardFonts.Helvetica);
 widths.forEach((width,i)=>{
  const p=doc.addPage([width,420]);
  p.drawText('DOCMIVO PAGE '+(i+1),{x:30,y:350,size:24,font});
 });
 return Buffer.from(await doc.save());
}
async function toolDownload(route,files,field,value){
 const isolatedPdf=['/tools/merge-pdf','/tools/extract-pages','/tools/delete-pages','/tools/rotate-pdf','/tools/reorder-pages','/tools/split-pdf'].includes(route);
 const p=isolatedPdf?await localWorkspaceAt(route):await pageAt(route);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.waitForFunction(({isolatedPdf,split})=>!!window.PDFLib&&(isolatedPdf?(!split||!!window.JSZip):!!window.pdfjsLib&&!!window.JSZip),{isolatedPdf,split:route==='/tools/split-pdf'},{timeout:30000});
  await p.locator('#fileInput').setInputFiles(files);
  if(field){const e=p.locator(field);if(await e.evaluate(n=>n.tagName)==='SELECT')await e.selectOption(value);else await e.fill(value);}
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#runTool').click()]);
  const data=fs.readFileSync(await download.path());
  assert.ok(data.byteLength>20,'Downloaded file unexpectedly empty');
  assert.deepEqual(errors,[]);
  return {data,name:download.suggestedFilename()};
 }finally{await p.close();}
}
await check('Arabic tools directory is reachable and lists the public tool catalog',async()=>{
 const p=await pageAt('/tools');
 try{
  await p.waitForSelector('.dm-language');
  assert.equal(await p.locator('.dm-language').count(),1);
  await p.locator('.dm-language').selectOption('ar');
  await p.waitForFunction(()=>document.documentElement.lang==='ar');
  assert.match(await p.locator('h1').textContent(),/كل أدوات DocMivo/);
  assert.equal(await p.locator('.tool-card').count(),18);
  assert.ok(await p.locator('a[href="/tools/merge-pdf"]').count()>=1);
  await p.locator('.dm-language').selectOption('fr');
  await p.waitForFunction(()=>document.documentElement.lang==='fr');
  assert.equal(await p.locator('h1').textContent(),'Tous les outils DocMivo');
  assert.match(await p.locator('.tool-card').first().locator('p').textContent(),/Réduisez la taille du PDF/);
  await p.locator('.dm-language').selectOption('es');
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.equal(await p.locator('h1').textContent(),'Todas las herramientas de DocMivo');
  assert.match(await p.locator('.tool-card').first().locator('p').textContent(),/Reduce el tamaño del PDF/);
  await p.locator('.dm-language').selectOption('en');
  await p.waitForURL('**/en/tools',{waitUntil:'domcontentloaded',timeout:15000});
  await p.waitForFunction(()=>document.documentElement.lang==='en');
  assert.match(await p.locator('h1').textContent(),/Free PDF tools/);
  await p.locator('.dm-language').selectOption('fr');
  await p.waitForURL('**/tools?lang=fr',{waitUntil:'domcontentloaded',timeout:15000});
  await p.waitForFunction(()=>document.documentElement.lang==='fr');
  assert.equal(await p.locator('h1').textContent(),'Tous les outils DocMivo');
  await p.locator('.dm-language').selectOption('ar');
  await p.waitForFunction(()=>document.documentElement.lang==='ar'&&!new URL(location.href).searchParams.has('lang'));
  assert.match(await p.locator('h1').textContent(),/كل أدوات DocMivo/);
  await p.evaluate(()=>localStorage.removeItem('docmivo.language'));
 }finally{await p.close()}
});
// Cross-engine benchmark: inspect actual downloaded bytes with PDF.js, not the PDF-lib writer.
const pdfReferenceManifest=fixtureManifest();
const referenceInputs=new Map(referenceFixtures().map(f=>[f.id,f]));
const benchmarkResults=[];
for(const c of referenceCases){
 await check('V20 PDF reference '+c.id,async()=>{
  const start=Date.now(),row={id:c.id,slug:c.slug,inputHashes:c.inputs.map(id=>referenceInputs.get(id).sha256),passed:false};
  try{
   const files=c.inputs.map(id=>{const f=referenceInputs.get(id);return {name:f.filename,mimeType:'application/pdf',buffer:f.bytes}});
   const {data,name}=await toolDownload('/tools/'+c.slug,files,c.field,c.value);
   let outputs=[data];
   if(c.slug==='split-pdf'){
    const zip=await JSZip.loadAsync(data,{checkCRC32:true});
    const names=Object.keys(zip.files).filter(n=>!zip.files[n].dir);
    assert.deepEqual(names,c.outputs.map((_,i)=>'part-'+(i+1)+'.pdf'));
    outputs=await Promise.all(names.map(n=>zip.file(n).async('nodebuffer')));
   }
   assert.equal(outputs.length,c.outputs.length);
   row.outputName=name;row.outputHashes=outputs.map(b=>createHash('sha256').update(b).digest('hex'));
   const inspector=await pageAt('/tools/pdf-to-word');
   try{
    row.observed=[];
    for(const [i,bytes] of outputs.entries()){
     const actual=await inspector.evaluate(async b=>{
      const pdfjs=await import('/assets/js/vendor/pdfjs.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
      const task=pdfjs.getDocument({data:new Uint8Array(b)});
      try{
       const doc=await task.promise,out=[];
       for(let n=1;n<=doc.numPages;n++){
        const page=await doc.getPage(n);
        const text=(await page.getTextContent()).items.map(x=>x.str||'').join(' ').replace(/\s+/g,' ').trim();
        const [x1,y1,x2,y2]=page.view;
        out.push({width:x2-x1,height:y2-y1,rotation:page.rotate,text});
       }
       return out;
      }finally{await task.destroy()}
     },[...bytes]);
     row.observed.push(actual);
     assert.equal(actual.length,c.outputs[i].length,c.id+' page count');
     for(const [j,wanted] of c.outputs[i].entries()){
      const got=actual[j];
      assert.deepEqual([got.width,got.height,got.rotation],[wanted.width,wanted.height,wanted.rotation],c.id+' page geometry');
      assert.ok(got.text.includes(wanted.label),c.id+' page identity/text mismatch');
      assert.equal((got.text.match(/BENCH (?:ALPHA|BRAVO|CHARLIE|DELTA) \d+/g)||[]).length,1,c.id+' unexpected page content');
     }
    }
   }finally{await inspector.close()}
   row.passed=true;
  }catch(e){row.error=String(e);throw e}
  finally{row.elapsedMs=Date.now()-start;benchmarkResults.push(row);}
 });
}
fs.writeFileSync(path.join(OUT,'pdf-reference-benchmark.json'),JSON.stringify({schema:1,manifest:pdfReferenceManifest,results:benchmarkResults},null,2)+'\n');

await check('Local word counter Arabic localization preserves results when switching language',async()=>{
 const p=await pageAt('/tools/word-counter',390);
 try{await p.locator('#writing-language').selectOption('ar');await p.locator('#source').fill('السَّلَامُ عَلَيْكُمْ');await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('result').textContent.includes('الكلمات: 2'));
 assert.equal(await p.locator('html').getAttribute('dir'),'rtl');await p.locator('#writing-language').selectOption('en');assert.match(await p.locator('#result').textContent(),/Words: 2/);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Writing suite beta local text and PDF outputs',async()=>{
 const p=await pageAt('/tools/word-counter',390);
 try{await p.locator('#source').fill('Hello world. مرحبا بالعالم!');await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('result').textContent.includes('Words: 4'));}finally{await p.close()}
 const q=await pageAt('/tools/text-similarity');try{await q.locator('#source').fill('one two three four five six');await q.locator('#reference').fill('one two three four five other');await q.locator('#run').click();await q.waitForFunction(()=>document.getElementById('result').textContent.includes('Source phrase overlap: 50%'));}finally{await q.close()}
 const m=await pageAt('/tools/pdf-to-markdown');try{await m.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400])});await m.locator('#run').click();await m.waitForFunction(()=>document.getElementById('result').textContent.includes('DOCMIVO PAGE 2'),{},{timeout:30000});}finally{await m.close()}
});
await check('PDF to Word downloads editable DOCX with source text',async()=>{
 const p=await pageAt('/tools/pdf-to-word',390);
 try{
  await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400])});
  await p.locator('#run').click();
  await p.waitForFunction(()=>!document.getElementById('download').disabled);
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  assert.equal(d.suggestedFilename(),'pdf-to-word.docx');
  const zip=await JSZip.loadAsync(fs.readFileSync(await d.path()));
  const xml=await zip.file('word/document.xml').async('string');
  assert.match(xml,/DOCMIVO PAGE 1/);assert.match(xml,/DOCMIVO PAGE 2/);
 }finally{await p.close()}
});
await check('PDF to Excel produces valid XLSX with actual text',async()=>{
 const p=await pageAt('/tools/pdf-to-excel');
 try{await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400])});await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);assert.equal(d.suggestedFilename(),'pdf-to-excel.xlsx');const zip=await JSZip.loadAsync(fs.readFileSync(await d.path()));assert.match(await zip.file('xl/worksheets/sheet2.xml').async('string'),/DOCMIVO PAGE 2/);}finally{await p.close()}
});
await (await import('./office-quality-benchmark.mjs')).runOfficeBenchmark({check,pageAt,OUT});
await check('V20 local PDF tools offer four languages without modifying instructions',async()=>{
 const routes=[['pdf-editor','Éditeur PDF','Editor PDF'],['pdf-forms-builder','Créateur de formulaires','Creador de formularios'],['scan-to-pdf','Numérisation vers PDF','Escanear a PDF'],['pdf-workflow-builder','Créateur de flux PDF','Creador de flujos PDF'],['redact-pdf','Caviardage PDF','Censura PDF']];
 for(const [slug,fr,es] of routes){
  const p=await pageAt('/tools/'+slug,390);
  try{
   for(const [lang,title,button] of [['fr',fr,'Créer le PDF'],['es',es,'Crear PDF']]){
    await p.locator('#writing-language').selectOption(lang);
    assert.ok((await p.locator('h1').textContent()).startsWith(title));
    assert.equal(await p.locator('#run').textContent(),button);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   }
   if(slug==='pdf-editor'){
    await p.locator('#edits').fill('text,1,30,80,200,14,KEEP THIS');
    await p.locator('#writing-language').selectOption('ar');
    assert.equal(await p.locator('#edits').inputValue(),'text,1,30,80,200,14,KEEP THIS');
    assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('V20 local PDF errors follow locale and retain entered instructions',async()=>{
 const p=await pageAt('/tools/pdf-workflow-builder',390);
 try{
  await p.locator('#writing-language').selectOption('fr');
  await p.locator('#run').click();
  await p.waitForFunction(()=>document.getElementById('status').textContent==='Choisissez un PDF de 20 Mo maximum.');
  await p.locator('#writing-language').selectOption('es');
  assert.equal(await p.locator('#status').textContent(),'Elige un PDF de hasta 20 MB.');
  await p.locator('#file').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400])});
  await p.locator('#step1').selectOption('select-pages');
  await p.locator('#step1-pages').fill('3');
  await p.locator('#run').click();
  await p.waitForFunction(()=>document.getElementById('status').textContent==='Selección de páginas fuera de rango.');
  await p.locator('#writing-language').selectOption('ar');
  assert.equal(await p.locator('#status').textContent(),'اختيار الصفحات خارج النطاق.');
  assert.equal(await p.locator('#step1-pages').inputValue(),'3');
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('V20 workflow selects intermediate pages and rejects invalid plans without download',async()=>{
 const p=await pageAt('/tools/pdf-workflow-builder');
 try{
  await p.locator('#file').setInputFiles({name:'workflow.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400,500,600])});
  await p.locator('#step1').selectOption('reverse');await p.locator('#step2').selectOption('select-pages');
  await p.locator('#step2-pages').fill('3,1');await p.locator('#step3').selectOption('rotate270');
  const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);
  const output=await PDFDocument.load(fs.readFileSync(await d.path()),{updateMetadata:false});
  assert.deepEqual(output.getPages().map(pg=>pg.getWidth()),[400,600]);
  assert.deepEqual(output.getPages().map(pg=>pg.getRotation().angle),[270,270]);
  await p.waitForFunction(()=>!document.getElementById('run').disabled);
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#step1').selectOption('select-pages');await p.locator('#step1-pages').fill('1');await p.locator('#step2-pages').fill('2');
  await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('status').textContent.includes('out of range'));
  assert.equal(downloads,0);
 }finally{await p.close()}
});
await check('Workflow applies ordered PDF transformations',async()=>{
 const p=await pageAt('/tools/pdf-workflow-builder');
 try{await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300,400])});await p.locator('#step1').selectOption('reverse');await p.locator('#step2').selectOption('rotate90');
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);const doc=await PDFDocument.load(fs.readFileSync(await d.path()));assert.equal(doc.getPage(0).getWidth(),400);assert.equal(doc.getPage(0).getRotation().angle,90);}finally{await p.close()}
});
await check('Scan photo to A4 PDF locally',async()=>{
 const p=await pageAt('/tools/scan-to-pdf');
 try{const image=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=80;c.height=100;c.getContext('2d').fillRect(0,0,80,100);return c.toDataURL('image/png').split(',')[1]});await p.locator('#images').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')});const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);const doc=await PDFDocument.load(fs.readFileSync(await d.path()));assert.equal(doc.getPageCount(),1);assert.ok(Math.abs(doc.getPage(0).getWidth()-595.28)<.01)}finally{await p.close()}
});
await check('Redaction rebuilds PDF with raster-only pages',async()=>{
 const p=await pageAt('/tools/redact-pdf');
 try{await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300])});await p.locator('#load').click();await p.waitForFunction(()=>!document.getElementById('run').disabled);
 await p.locator('#regions').fill('1,0,0,100,100');await p.locator('#preview-marks').click();await p.waitForFunction(()=>document.getElementById('status').textContent.includes('Marks updated.'));await p.locator('#confirm').check();const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);const bytes=fs.readFileSync(await d.path());const doc=await PDFDocument.load(bytes);assert.equal(doc.getPageCount(),1);assert.ok(!bytes.includes(Buffer.from('DOCMIVO PAGE 1')));
 const extracted=await p.evaluate(async b=>{const pdfjs=await import('/assets/js/vendor/pdfjs.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';const task=pdfjs.getDocument({data:new Uint8Array(b)});try{const d=await task.promise,p=await d.getPage(1),v=p.getViewport({scale:1}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvas:c,canvasContext:c.getContext('2d'),viewport:v}).promise;return {text:(await p.getTextContent()).items.length,pixel:[...c.getContext('2d').getImageData(30,30,1,1).data]};}finally{await task.destroy()}},[...bytes]);assert.equal(extracted.text,0);assert.deepEqual(extracted.pixel,[0,0,0,255]);
 }finally{await p.close()}
});
await check('V20 comparison and source tools localize statuses without changing source data',async()=>{
 const p=await pageAt('/tools/pdf-visual-compare',390);
 try{
  await p.locator('#writing-language').selectOption('fr');
  assert.equal(await p.locator('#run').textContent(),'Comparer');
  await p.locator('#run').click();
  await p.waitForFunction(()=>document.getElementById('status').textContent==='Choisissez les deux PDF, 15 Mo maximum chacun.');
  await p.locator('#writing-language').selectOption('es');
  assert.equal(await p.locator('#status').textContent(),'Elige ambos PDF, hasta 15 MB cada uno.');
  assert.equal(await p.locator('#download').isDisabled(),true);
  await p.goto(BASE+'/tools/plagiarism-checker',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='es'&&!document.documentElement.dataset.localePending);
  const source='One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen';
  await p.route('https://en.wikipedia.org/w/api.php?*',async r=>{const u=new URL(r.request().url());await r.fulfill({json:u.searchParams.get('list')?{query:{search:[{pageid:42}]}}:{query:{pages:[{pageid:42,title:'Verified article',extract:source}]}},headers:{'access-control-allow-origin':'*'}})});
  await p.locator('#source').fill(source);await p.locator('#language').selectOption('en');
  await p.locator('#run').click();
  assert.equal(await p.locator('#status').textContent(),'Se requiere consentimiento antes de enviar fragmentos.');
  await p.locator('#consent').check();await p.locator('#run').click();
  await p.locator('#result a').first().waitFor();
  await p.locator('#writing-language').selectOption('fr');
  assert.match(await p.locator('#result').textContent(),/Aucun score global/);
  assert.equal(await p.locator('#source').inputValue(),source);
  assert.equal(await p.locator('#language').inputValue(),'en');
  assert.equal(await p.locator('#result a').first().getAttribute('href'),'https://en.wikipedia.org/?curid=42');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Plagiarism checker requires consent and verifies article text',async()=>{
 const p=await pageAt('/tools/plagiarism-checker');let calls=0;
 try{await p.route('https://en.wikipedia.org/w/api.php?*',async r=>{calls++;const u=new URL(r.request().url());const body=u.searchParams.get('list')?{query:{search:[{pageid:42}]}}:{query:{pages:[{pageid:42,title:'Verified article',extract:'One two three four five six seven eight.'}]}};
 await r.fulfill({json:body,headers:{'access-control-allow-origin':'*'}})});
 await p.locator('#source').fill('One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen');
 await p.locator('#run').click();assert.equal(calls,0);
 await p.locator('#consent').check();await p.locator('#run').click();await p.locator('#result a').waitFor();assert.equal(await p.locator('#result a').count(),1);assert.equal(await p.locator('#result a').getAttribute('href'),'https://en.wikipedia.org/?curid=42');assert.ok(calls>0);
 }finally{await p.close()}
});
await check('PDF Forms Builder creates actual AcroForm fields',async()=>{
 const p=await pageAt('/tools/pdf-forms-builder');
 try{await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300])});await p.locator('#fields').fill('text,full_name,1,30,80,200,25\ncheckbox,agree,1,30,130,20,20');
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);const doc=await PDFDocument.load(fs.readFileSync(await d.path()));const form=doc.getForm();assert.deepEqual(form.getFields().map(f=>f.getName()).sort(),['agree','full_name']);form.getTextField('full_name').setText('Test name');form.getCheckBox('agree').check();const reopened=await PDFDocument.load(await doc.save());assert.equal(reopened.getForm().getTextField('full_name').getText(),'Test name');assert.equal(reopened.getForm().getCheckBox('agree').isChecked(),true);
 }finally{await p.close()}
});
await check('PDF editor adds actual extractable text to the PDF',async()=>{
 const p=await pageAt('/tools/pdf-editor');try{await p.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:await makePdf([300])});await p.locator('#edits').fill('text,1,30,80,200,14,REVIEW NOTE\nbox,1,30,120,200,40');
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#run').click()]);const bytes=fs.readFileSync(await d.path());
 const extracted=await p.evaluate(async b=>{const pdfjs=await import('/assets/js/vendor/pdfjs.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';const t=pdfjs.getDocument({data:new Uint8Array(b)});try{const d=await t.promise,p=await d.getPage(1);return (await p.getTextContent()).items.map(i=>i.str).join(' ')}finally{await t.destroy()}},[...bytes]);assert.match(extracted,/REVIEW NOTE/);assert.match(extracted,/DOCMIVO PAGE 1/);
 }finally{await p.close()}
});
await check('Visual comparison finds real rendered pixel differences',async()=>{
 const p=await pageAt('/tools/pdf-visual-compare');try{const a=await makePdf([300]);const doc=await PDFDocument.load(a);doc.getPage(0).drawRectangle({x:10,y:20,width:100,height:100});const b=Buffer.from(await doc.save());await p.locator('#first').setInputFiles({name:'a.pdf',mimeType:'application/pdf',buffer:a});await p.locator('#second').setInputFiles({name:'b.pdf',mimeType:'application/pdf',buffer:b});await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);assert.ok(JSON.parse(await p.locator('#result').textContent()).changedPixels>0);const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);assert.equal(d.suggestedFilename(),'pdf-visual-difference.png');
 }finally{await p.close()}
});
await check('V20 writing and Office language preferences include French and Spanish',async()=>{
 const p=await pageAt('/tools/word-counter',390);
 try{
  await p.locator('#source').fill('User text: hello world');
  for(const [lang,title,button,words] of [['fr','Compteur de mots','Exécuter','Mots :'],['es','Contador de palabras','Ejecutar','Palabras:']]){
   await p.locator('#writing-language').selectOption(lang);
   assert.equal(await p.locator('h1').textContent(),title);
   assert.equal(await p.locator('#run').textContent(),button);
   assert.equal(await p.locator('#source').inputValue(),'User text: hello world');
   await p.locator('#run').click();
   await p.waitForFunction(prefix=>document.getElementById('result').textContent.includes(prefix),words);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  }
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='es'&&!document.documentElement.dataset.localePending);
  assert.equal(await p.locator('h1').textContent(),'Contador de palabras');
  await p.goto(BASE+'/tools/pdf-to-word',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='es'&&!document.documentElement.dataset.localePending);
  assert.equal(await p.locator('h1').textContent(),'PDF a Word (solo texto)');
  await p.goto(BASE+'/tools/ai-translator',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='es'&&!document.documentElement.dataset.localePending);
  assert.equal(await p.locator('h1').textContent(),'Traductor IA');
  await p.locator('#language').selectOption('French');
  await p.locator('#source').fill('Keep this text unchanged.');
  await p.locator('#writing-language').selectOption('fr');
  assert.equal(await p.locator('#language').inputValue(),'French');
  assert.equal(await p.locator('#source').inputValue(),'Keep this text unchanged.');
  assert.match(await p.locator('label[for="language"]').textContent(),/Langue cible/);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Writing preview homepage link, mobile theme and Arabic AI controls',async()=>{
 const home=await pageAt('/');try{assert.equal(await home.locator('#writing-preview a[href="/tools/writing-suite"]').count(),1)}finally{await home.close()}
 const p=await pageAt('/tools/ai-translator',390);
 try{
  await p.locator('#writing-language').selectOption('ar');assert.equal(await p.locator('html').getAttribute('dir'),'rtl');assert.equal(await p.locator('h1').textContent(),'الترجمة بالذكاء الاصطناعي');
  await p.locator('#language').selectOption('Arabic');assert.equal(await p.locator('#language').inputValue(),'Arabic');await p.locator('#style').selectOption('academic');assert.equal(await p.locator('#style').inputValue(),'academic');
  await chooseSharedTheme(p,'#writing-theme','dark');assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dir==='rtl'&&document.documentElement.dataset.theme==='dark');
  await p.locator('#writing-language').selectOption('en');await chooseSharedTheme(p,'#writing-theme','system');
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.language');localStorage.removeItem('docmivo.theme')});await p.close()}
});
await check('AI text file import reads PDF, TXT and DOCX locally and resets consent',async()=>{
 const p=await context.newPage();let posts=0;
 try{
  await p.route('**/api/writing-ai',async r=>{if(r.request().method()==='POST')posts++;await r.fulfill({json:{ok:true,configured:true}})});
  await p.goto(BASE+'/tools/ai-humanizer',{waitUntil:'domcontentloaded'});
  await p.locator('#consent').check();await p.locator('#writing-file').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:await makePdf([300])});
  await p.locator('#writing-import').click();await p.waitForFunction(()=>document.getElementById('source').value.includes('DOCMIVO PAGE 1'));
  assert.equal(await p.locator('#consent').isChecked(),false);assert.equal(posts,0);
  await p.locator('#source').fill('');await p.locator('#writing-file').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('مرحبا بالعالم')});
  await p.locator('#writing-import').click();await p.waitForFunction(()=>document.getElementById('source').value==='مرحبا بالعالم');assert.equal(posts,0);
  const zip=new JSZip();zip.file('word/document.xml','<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>English &amp; Arabic</w:t></w:r></w:p><w:p><w:r><w:t>مرحبا بالعالم</w:t></w:r></w:p><w:p><w:del><w:r><w:t>DELETED</w:t></w:r></w:del></w:p></w:body></w:document>');
  await p.locator('#source').fill('');await p.locator('#writing-file').setInputFiles({name:'sample.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'})});
  await p.locator('#writing-import').click();await p.waitForFunction(()=>document.getElementById('source').value==='English & Arabic\nمرحبا بالعالم');assert.equal(posts,0);assert.equal(await p.locator('#consent').isChecked(),false);
 }finally{await p.close()}
});
await check('Writing AI availability matches deployment environment without live inference',async()=>{
 const p=await pageAt('/tools/ai-humanizer'),expected=new URL(BASE).hostname==='getdocmivo.com';
 try{
  const response=await p.request.get(BASE+'/api/writing-ai');assert.equal(response.status(),200);const health=await response.json();assert.equal(health.configured,expected);
  await p.waitForFunction(expected=>document.getElementById('status').textContent.includes(expected?'AI service available.':'not enabled'),expected);
  assert.equal(await p.locator('#run').isDisabled(),!expected);
 }finally{await p.close()}
});
await check('All seven writing AI workflows enforce consent and display provider results (mocked)',async()=>{
 const cases=[['ai-humanizer','humanize'],['grammar-checker','grammar'],['paraphrasing-tool','paraphrase'],['text-summarizer','summarize'],['text-expander','expand'],['text-shortener','shorten'],['ai-translator','translate']];
 for(const [slug,task] of cases){
  const p=await context.newPage();let posts=0,body=null;
  try{
   await p.route('**/api/writing-ai',async r=>{if(r.request().method()==='POST'){posts++;body=r.request().postDataJSON();await r.fulfill({json:{ok:true,result:'Synthetic edited output.'}})}else await r.fulfill({json:{ok:true,configured:true}})});
   await p.goto(BASE+'/tools/'+slug,{waitUntil:'domcontentloaded'});
   await p.locator('#source').fill('Synthetic input for a browser test.');
   await p.waitForFunction(()=>!document.getElementById('run').disabled);
   await p.locator('#run').click();assert.equal(posts,0);assert.match(await p.locator('#status').textContent(),/Confirm consent/);
   await p.locator('#consent').check();if(task==='translate')await p.locator('#language').selectOption('Arabic');
   await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('result').textContent==='Synthetic edited output.');
   assert.equal(posts,1);assert.equal(body.task,task);assert.equal(body.consent,true);if(task==='translate')assert.equal(body.language,'Arabic');
   assert.equal(await p.locator('#copy').isDisabled(),false);
  }finally{await p.close()}
 }
});
await check('Adsterra admin quick setup prepares approved units without automatically saving or enabling global ads',async()=>{
 const {defaultConfig,getActivePlacements}=await import('../src/monetization.mjs');
 const p=await context.newPage();const cfg=defaultConfig();let saved=null;
 try{
  await p.route('**/api/monetization/admin/config',async route=>{
   if(route.request().method()==='POST')saved=route.request().postDataJSON();
   await route.fulfill({json:{ok:true,storageConfigured:true,config:saved||cfg}});
  });
  await p.route('**/api/monetization/admin/status',route=>route.fulfill({json:{ok:true,storageConfigured:true,adsterraApiConfigured:false}}));
  await p.route('**/api/monetization/config?*',route=>route.fulfill({json:{ok:true,enabled:getActivePlacements(saved||cfg,new URL(route.request().url()).searchParams.get('path')).length>0}}));
  await p.goto(BASE+'/admin/monetization',{waitUntil:'domcontentloaded'});
  await p.locator('#admin-token').fill('synthetic-test-token');
  await p.locator('#connect').click();
  await p.locator('#home-desktop-code').waitFor({state:'visible'});
  await p.locator('#adsterra-preset').click();
  assert.equal(saved,null);assert.equal(await p.locator('#global-enabled').isChecked(),false);
  for(const key of ['home','guidesHub','guideArticle']){
   assert.equal(await p.locator('#'+key+'-enabled').isChecked(),true);
   assert.equal(await p.locator('#'+key+'-mobile-placement-id').inputValue(),'32677168');
  }
  await p.locator('#provider-enabled').check();await p.locator('#provider-approved').check();await p.locator('#global-enabled').check();
  await p.locator('#save').click();
  await p.waitForFunction(()=>document.getElementById('save-message').textContent.includes('3/3'));
  for(const url of ['/','/guides','/guides/merge-pdf-guide']){
   const units=getActivePlacements(saved,url);assert.equal(units.length,1);
   assert.equal(units[0].desktopZone.width,728);assert.equal(units[0].mobileZone.width,320);
  }
  assert.equal(getActivePlacements(saved,'/tools/merge-pdf').length,1);assert.deepEqual(getActivePlacements(saved,'/tools/compress-pdf'),[]);
 }finally{await p.close();}
});
await check('V20 international submission checklist links to same-language upload guide',async()=>{
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 try{
  const p=await ctx.newPage();
  for(const [lang,prefix,title] of [['en','','Check a PDF'],['ar','/ar','راجع ملف PDF'],['fr','/fr','Vérifier un PDF'],['es','/es','Revisar un PDF']]){
   const route=prefix+'/guides/pdf-submission-checklist';
   assert.equal((await p.goto(BASE+route)).status(),200);
   assert.equal(await p.locator('html').getAttribute('lang'),lang);
   assert.ok((await p.locator('h1').textContent()).startsWith(title));
   assert.equal(await p.locator('link[rel="canonical"]').getAttribute('href'),'https://getdocmivo.com'+route);
   assert.equal(await p.locator('link[rel="alternate"][hreflang]').count(),5);
   assert.equal(await p.locator('article a[href="'+prefix+'/guides/pdf-upload-size-limit"]').count(),1);
   assert.equal(await p.locator('article a[download]').count(),2);
  }
 }finally{await ctx.close()}
});
await check('V20 international guide URLs serve localized HTML without JavaScript',async()=>{
 const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 try{
  const p=await ctx.newPage();
  for(const [lang,prefix,title] of [['en','','Fit a PDF'],['ar','/ar','تجهيز ملف PDF'],['fr','/fr','Adapter un PDF'],['es','/es','Ajustar un PDF']]){
   const route=prefix+'/guides/pdf-upload-size-limit';
   const response=await p.goto(BASE+route);
   assert.equal(response.status(),200,route);
   assert.equal(await p.locator('html').getAttribute('lang'),lang);
   assert.ok((await p.locator('h1').textContent()).startsWith(title));
   assert.equal(await p.locator('link[rel="canonical"]').getAttribute('href'),'https://getdocmivo.com'+route);
   assert.equal(await p.locator('link[rel="alternate"][hreflang]').count(),5);
   assert.equal(await p.locator('link[rel="alternate"][hreflang="fr"]').getAttribute('href'),'https://getdocmivo.com/fr/guides/pdf-upload-size-limit');
  }
 }finally{await ctx.close()}
});
await check('Worker health and publicly advertised service',async()=>{
 const response=await context.request.get(BASE+'/api/health');
 assert.equal(response.status(),200);
 const j=await response.json();
 assert.equal(j.service,'docmivo-cloudflare');
 assert.equal(j.ok,true);
});
await check('V20 multilingual catalog aliases and Escape reset preserve featured ordering',async()=>{
 const p=await pageAt('/',390);
 try{
  await p.locator('#dmResults').waitFor({state:'visible'});
  const search=p.locator('#toolSearch');
  for(const [q,slug] of [['تصغير حجم بي دي اف','compress-pdf'],['réduire taille','compress-pdf'],['تجميع بي دي اف','merge-pdf'],['تغيير مقاس صورة','image-resize']]){
   await search.fill(q);
   await p.locator('[data-tool="'+slug+'"]').waitFor({state:'visible'});
  }
  await search.press('Escape');
  assert.equal(await search.inputValue(),'');
  assert.deepEqual(await p.locator('[data-catalog-group="organize"] [data-tool]:visible').evaluateAll(els=>els.map(e=>e.dataset.tool)),['compress-pdf','extract-pages','merge-pdf']);
 }finally{await p.close()}
});
await check('V20 local workspace persists favorites and opt-in recent tool visits',async()=>{
 const p=await pageAt('/',390);
 try{
  await p.evaluate(()=>localStorage.removeItem('docmivo.workspace.v1'));await p.reload({waitUntil:'domcontentloaded'});
  await p.locator('.dm-local-workspace summary').click();
  assert.equal(await p.locator('#dmRememberTools').isChecked(),false);
  await p.locator('#dmFavoriteSelect').selectOption('compress-pdf');
  await p.locator('#dmFavoriteAdd').click();
  await p.locator('#dmFavorites a[href="/tools/compress-pdf"]').waitFor({state:'visible'});
  await p.locator('#dmRememberTools').check();
  await p.goto(BASE+'/tools/compress-pdf',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('docmivo.workspace.v1')).recent.includes('compress-pdf'));
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await p.locator('.dm-local-workspace summary').click();
  await p.locator('#dmRecentTools a[href="/tools/compress-pdf"]').waitFor({state:'visible'});
  await p.locator('.dm-language').selectOption('en');
  await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('docmivo.workspace.v1')).favorites),['compress-pdf']);
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#dmFavorites a')?.textContent==='Compress PDF');
  await p.locator('.dm-local-workspace summary').click();
  await p.locator('#dmClearRecent').click();
  assert.equal(await p.locator('#dmRecentTools a').count(),0);
  await p.locator('#dmRememberTools').uncheck();
  await p.locator('#dmFavorites button').click();
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('docmivo.workspace.v1'))),{favorites:[],recent:[],remember:false});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.workspace.v1');localStorage.removeItem('docmivo.language')});await p.close()}
});
await check('Homepage, search, and mobile navigation without horizontal overflow',async()=>{
 const p=await pageAt('/',390);
 try{
  await p.locator('#toolSearch').fill('QR');
  await p.locator('#dmResults').waitFor({state:'visible'});
  await p.waitForFunction(()=>[...document.querySelectorAll('#dmToolGrid [data-tool]:not([hidden])')].some(c=>c.dataset.tool==='qr-code'));
  assert.equal(await p.locator('#dmToolGrid [data-tool="qr-code"]:visible').count(),1);
  assert.equal(await p.locator('#dmToolGrid [data-tool="merge-pdf"]:visible').count(),0);
  await p.locator('#toolSearch').fill('humanizer');await p.waitForFunction(()=>!document.querySelector('[data-tool="ai-humanizer"]').hidden);
  assert.equal(await p.locator('#dmToolGrid [data-tool]:visible').count(),1);
  await p.locator('#toolSearch').fill('');await p.locator('.chip[data-cat="ai"]').click();assert.equal(await p.locator('[data-catalog-group="ai"] [data-tool]:visible').count(),7);
  await p.locator('.chip[data-cat="all"]').click();assert.equal(await p.locator('[data-catalog-group="ai"] [data-tool]:visible').count(),3);
  await p.locator('[data-catalog-group="ai"] .dm-group-more').click();assert.equal(await p.locator('[data-catalog-group="ai"] [data-tool]:visible').count(),7);
  assert.equal(await p.locator('[data-tool="ai-detector"]').count(),0);assert.equal(await p.locator('[data-tool="word-to-pdf"]').count(),0);
  const catalogIds=await p.locator('#dmToolGrid [data-tool]').evaluateAll(els=>els.map(x=>x.dataset.tool));assert.equal(new Set(catalogIds).size,catalogIds.length);
  assert.equal(await p.locator('[data-catalog-group]').count(),7);
  await p.locator('#toolSearch').fill('no-result-zzzzz');
  await p.locator('#dmNoResults').waitFor({state:'visible'});
  await p.locator('.menu-btn').click();
  assert.equal(await p.locator('.menu-btn').getAttribute('aria-expanded'),'true');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('.menu-btn').getAttribute('aria-expanded'),'false');
  const dims=await p.evaluate(()=>({vw:window.innerWidth,sw:document.documentElement.scrollWidth}));
  assert.ok(dims.sw<=dims.vw+2,'Horizontal overflow '+JSON.stringify(dims));
  await p.locator('#toolSearch').fill('');
  await p.screenshot({path:path.join(OUT,'home-mobile.png'),fullPage:true});
 }finally{await p.close();}
});
// Wait for top-document hit testing and the compositor after scrolling past an
// out-of-process sandboxed frame. Still dispatch a physical mouse click, never
// a DOM click, force click, or a call to the consent controller.
async function clickPrivacyControl(p,selector){
 const control=p.locator(selector);
 await control.scrollIntoViewIfNeeded();
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await p.screenshot({animations:'disabled'});
 const hit=await control.evaluate(el=>{
  const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  return {x,y,valid:el.contains(document.elementFromPoint(x,y)),target:document.elementFromPoint(x,y)?.tagName};
 });
 assert.equal(hit.valid,true,'Privacy control must receive pointer at its center: '+JSON.stringify(hit));
 await p.mouse.click(hit.x,hit.y);
}
await check('Consent defaults to denied and can be reopened without blocking PDF tools',async()=>{
 const p=await pageAt('/',390);
 try{
  const banner=p.locator('.dm-consent-banner');
  await banner.waitFor({state:'visible'});
  const defaults=await p.evaluate(()=>window.dataLayer.map(x=>Array.from(x)));
  assert.ok(defaults.some(x=>x[0]==='consent'&&x[1]==='default'&&x[2]?.analytics_storage==='denied'&&x[2]?.ad_storage==='denied'));
  assert.equal(await p.locator('#dm-consent-ads').isVisible(),false,'Optional checkboxes are not shown on first layer');
  assert.ok(await p.locator('[data-consent-all]').isVisible());
  assert.ok(await p.locator('[data-consent-reject]').isVisible());
  await p.locator('[data-consent-customize]').click();
  assert.ok(await p.locator('#dm-consent-ads').isVisible());
  assert.equal(await p.locator('#dm-consent-ads').isChecked(),false);
  assert.equal(await p.locator('#dm-consent-analytics').isChecked(),false);
  await p.locator('[data-consent-back]').click();
  assert.equal(await p.locator('#dm-consent-ads').isVisible(),false);
  await p.locator('[data-consent-reject]').click();
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('docmivo:consent:v1')||'null')?.ads===false);
  const expectedConsentHash=JSON.parse(fs.readFileSync(path.join(DIST,'assets/docmivo-release.json'),'utf8')).assets['/assets/js/consent-manager.js'];
  const consentResponse=p.waitForResponse(r=>new URL(r.url()).pathname==='/assets/js/consent-manager.js',{timeout:30000});
  await p.goto(BASE+'/tools/merge-pdf',{waitUntil:'domcontentloaded'});
  const loadedConsent=await consentResponse;
  assert.equal(loadedConsent.status(),200,'Browser consent script HTTP status');
  assert.equal(new URL(loadedConsent.url()).searchParams.get('release'),expectedConsentHash,'Browser loaded an unpinned or stale consent script URL');
  assert.equal(createHash('sha256').update(await loadedConsent.body()).digest('hex'),expectedConsentHash,'Browser received stale consent script bytes');
  assert.equal(await p.locator('.dm-consent-banner').count(),0,'Consent banner should not cover interactive tool pages');
  assert.equal(await p.locator('script[src*="adsbygoogle.js"]').count(),0);
  assert.equal(await p.locator('script[src*="highperformanceformat.com"]').count(),0);
  await p.waitForFunction(()=>document.documentElement.dataset.consentReady==='true');
  await p.evaluate(()=>{
   window.__qaConsentClicks=[];
   for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','focusin']){
    window.addEventListener(type,e=>{if(window.__qaConsentClicks.length<30)window.__qaConsentClicks.push({type,tag:e.target?.tagName,id:e.target?.id,control:!!e.target?.closest?.('#privacy-settings-link'),x:e.clientX,y:e.clientY,scrollY:window.scrollY});},true);
   }
  });
  assert.ok((await p.locator('#privacy-settings-link').boundingBox()).height>=44,'Privacy control must have a stable 44px touch target');
  await clickPrivacyControl(p,'#privacy-settings-link');
  try{
   await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  }catch(error){
   const state=await p.evaluate(()=>{
    const link=document.getElementById('privacy-settings-link'),box=document.querySelector('.dm-consent-banner');
    return {path:location.pathname,hash:location.hash,clicks:window.__qaConsentClicks||[],script:document.querySelector('script[src*="consent-manager.js"]')?.getAttribute('src'),ready:document.documentElement.dataset.consentReady,linkCount:document.querySelectorAll('#privacy-settings-link').length,
     linkHref:link?.getAttribute('href'),rect:link?.getBoundingClientRect().toJSON(),scrollY:window.scrollY,scrollBehavior:getComputedStyle(document.documentElement).scrollBehavior,viewport:{width:innerWidth,height:innerHeight},activeTag:document.activeElement?.tagName,activeId:document.activeElement?.id,bannerCount:document.querySelectorAll('.dm-consent-banner').length,
     bannerHidden:box?.hidden,bannerDisplay:box?getComputedStyle(box).display:null,
     bannerVisibility:box?getComputedStyle(box).visibility:null,controller:typeof window.DocMivoConsent?.openSettings};
   });
   console.error('CONSENT REOPEN DIAGNOSTIC '+JSON.stringify(state));
   await p.screenshot({path:path.join(OUT,'consent-reopen-failure.png'),fullPage:true});
   throw error;
  }
  // A locale or footer refresh can replace the anchor after initial load.
  // Test a real pointer click on the replacement, not a direct API invocation.
  await p.locator('[data-consent-reject]').click();
  await p.locator('#privacy-settings-link').evaluate(el=>el.replaceWith(el.cloneNode(true)));
  await clickPrivacyControl(p,'#privacy-settings-link');
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  await p.locator('[data-consent-reject]').click();
  await p.evaluate(()=>{location.hash='privacy-settings';});
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  await p.locator('[data-consent-reject]').click();
  assert.equal(new URL(p.url()).hash,'');
  await p.locator('#privacy-settings-link').focus();
  await p.keyboard.press('Enter');
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  await p.locator('[data-consent-reject]').click();
  // Exercise the actual advertising shell even when local ad configuration is disabled.
  await p.goto(BASE+'/ad-tool-shells/merge-pdf',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.dataset.consentReady==='true');
  await p.frameLocator('iframe.dm-isolated-image-frame').locator('body[data-merge-ready=true]').waitFor({state:'attached'});
  assert.equal(await p.locator('iframe.dm-isolated-image-frame').getAttribute('sandbox'),'allow-scripts allow-forms allow-downloads');
  assert.equal(await p.locator('.dm-consent-banner').count(),0);
  await clickPrivacyControl(p,'[data-dm-privacy-shortcut]');
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  await p.locator('[data-consent-reject]').click();
  await clickPrivacyControl(p,'#privacy-settings-link');
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  await p.locator('[data-consent-reject]').click();
 }finally{await p.close();}
});
await check('Analytics library loads only with explicit analytics consent and stops after withdrawal',async()=>{
 const isolated=await browser.newContext({viewport:{width:1280,height:800}});
 let requests=0;
 await isolated.route(AD_NETWORK,r=>r.abort());
 await isolated.route('**/gtag/js?*',route=>{requests++;return route.fulfill({contentType:'application/javascript',body:'// analytics stub for consent test'});});
 const p=await isolated.newPage();
 try{
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await p.locator('.dm-consent-banner').waitFor({state:'visible'});
  assert.equal(await p.locator('script[src*="googletagmanager.com/gtag/js"]').count(),0);
  assert.equal(requests,0);
  await p.locator('[data-consent-customize]').click();
  await p.locator('#dm-consent-analytics').check();
  await p.locator('#dm-consent-ads').uncheck();
  await p.locator('[data-consent-save]').click();
  await p.waitForFunction(()=>!!document.querySelector('script[data-docmivo-analytics]'));
  await p.waitForFunction(()=>window.docmivoAnalyticsAllowed===true);
  assert.equal(await p.locator('script[data-docmivo-analytics]').count(),1);
  await p.locator('#privacy-settings-link').click();
  await p.locator('[data-consent-reject]').click();
  await p.waitForLoadState('domcontentloaded');
  await p.waitForFunction(()=>window.docmivoAnalyticsAllowed===false&&!document.querySelector('script[data-docmivo-analytics]'));
  assert.equal(await p.locator('script[src*="googletagmanager.com/gtag/js"]').count(),0);
 }finally{await isolated.close();}
});
await check('PDF workflow guide offers useful interactive checklists on mobile',async()=>{
 const p=await pageAt('/guides/pdf-workflows',390);
 try{
  assert.match(await p.title(),/اختيار أداة PDF/);
  assert.equal(await p.locator('.wf-item').count(),6);
  assert.equal(await p.locator('.wf-steps input[type="checkbox"]').count(),24);
  assert.equal(await p.locator('input[type="file"]').count(),0);
  const first=p.locator('#too-large .wf-steps input[type="checkbox"]').first();
  await first.check();
  assert.match(await p.locator('#too-large .wf-progress').innerText(),/1 من 4/);
  assert.match((await p.locator('#wrong-order .wf-progress').textContent())||'',/0 من 4/);
  assert.equal(await p.locator('link[rel="canonical"]').getAttribute('href'), 'https://getdocmivo.com/guides/pdf-workflows');
  const size=await p.evaluate(()=>({viewport:window.innerWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(size.scroll<=size.viewport+2,'Workflows mobile overflow '+JSON.stringify(size));
  await p.locator('.wf-item#privacy summary').click();
  assert.ok(await p.locator('#privacy .wf-body').isVisible());
 } finally {await p.close();}
});

await check('QR generates a nonblank image and downloadable PNG/SVG',async()=>{
 const p=await localWorkspaceAt('/tools/qr-code');
 try{
  await p.locator('#qrUrl').fill('https://getdocmivo.com/');
  await p.locator('#qrGenerate').click();
  await p.waitForFunction(()=>!document.getElementById('qrDownloadPng').disabled,{timeout:12000});
  const hasInk=await p.locator('#qrCanvas').evaluate(c=>{
    const ctx=c.getContext('2d'),data=ctx.getImageData(0,0,c.width,c.height).data;
    let dark=0;for(let i=0;i<data.length;i+=4)if(data[i]<100&&data[i+1]<100&&data[i+2]<100)dark++;
    return dark>100;
  });
  assert.ok(hasInk,'QR canvas empty');
  const [png]=await Promise.all([p.waitForEvent('download'),p.locator('#qrDownloadPng').click()]);
  const b=fs.readFileSync(await png.path());
  assert.equal(b.subarray(1,4).toString(),'PNG');
  const [svg]=await Promise.all([p.waitForEvent('download'),p.locator('#qrDownloadSvg').click()]);
  assert.match(fs.readFileSync(await svg.path(),'utf8'),/<svg\b/);
  await p.screenshot({path:path.join(OUT,'qr-desktop.png'),fullPage:true});
 }finally{await p.close();}
});
await check('Published practice documents open and merge into the promised four pages',async()=>{
 const p=await pageAt('/tools/merge-pdf');
 try{
  const links=p.locator('[data-practice-samples] a[download]');
  assert.equal(await links.count(),2);
  const files=[];
  for(let i=0;i<2;i++){
   const href=await links.nth(i).getAttribute('href');
   const response=await context.request.get(BASE+href);
   assert.equal(response.status(),200);
   const buffer=await response.body();
   const sample=await PDFDocument.load(buffer);
   assert.equal(sample.getPageCount(),i===0?1:3);
   files.push({name:href.split('/').pop(),mimeType:'application/pdf',buffer});
  }
  const {data}=await toolDownload('/tools/merge-pdf',files);
  const merged=await PDFDocument.load(data);
  assert.equal(merged.getPageCount(),4);
  assert.equal(merged.getPage(2).getWidth(),842);
  assert.equal(merged.getPage(2).getHeight(),595);
 }finally{await p.close();}
});
await check('Merge PDF preserves page order, count and dimensions',async()=>{
 const a=await makePdf([330]),b=await makePdf([510]);
 const {data}=await toolDownload('/tools/merge-pdf',[
  {name:'alpha.pdf',mimeType:'application/pdf',buffer:a},
  {name:'beta.pdf',mimeType:'application/pdf',buffer:b}]);
 const doc=await PDFDocument.load(data);
 assert.equal(doc.getPageCount(),2);
 assert.equal(Math.round(doc.getPage(0).getWidth()),330);
 assert.equal(Math.round(doc.getPage(1).getWidth()),510);
});
await check('Smart workflow merges, selects pages in requested order, rotates and clears metadata',async()=>{
 const p=await localWorkspaceAt('/tools/merge-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([
   {name:'first.pdf',mimeType:'application/pdf',buffer:await makePdf([330,510])},
   {name:'second.pdf',mimeType:'application/pdf',buffer:await makePdf([650])}]);
  await p.locator('#dm-workflow-options summary').click();
  await p.locator('#dm-workflow-pages').fill('3,1');
  await p.locator('#dm-workflow-rotate').selectOption('90');
  await p.locator('#dm-workflow-metadata').check();
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#runTool').click()]);
  assert.equal(download.suggestedFilename(),'pdf-workflow.pdf');
  const doc=await PDFDocument.load(fs.readFileSync(await download.path()),{updateMetadata:false});
  assert.equal(doc.getPageCount(),2);
  assert.deepEqual(doc.getPages().map(page=>page.getWidth()),[650,330]);
  assert.deepEqual(doc.getPages().map(page=>page.getRotation().angle),[90,90]);
  assert.equal(doc.getTitle()||'','');assert.equal(doc.getAuthor()||'','');assert.equal(doc.getProducer()||'','');
  for(const invalid of ['1,1','4','2-1','1,,2']){
   await p.locator('#dm-workflow-pages').fill(invalid);
   await p.locator('#runTool').click();
   await p.locator('#status.err').waitFor({state:'visible',timeout:30000});
  }
 }finally{await p.close();}
});
await check('Split PDF produces two correct PDF entries in ZIP',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/split-pdf',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#pageRanges','1;2');
 const zip=await JSZip.loadAsync(data);
 const names=Object.keys(zip.files).filter(n=>n.endsWith('.pdf')).sort();
 assert.deepEqual(names,['part-1.pdf','part-2.pdf']);
 const a=await PDFDocument.load(await zip.file('part-1.pdf').async('uint8array'));
 const b=await PDFDocument.load(await zip.file('part-2.pdf').async('uint8array'));
 assert.equal(a.getPageCount(),1);assert.equal(b.getPageCount(),1);
 assert.equal(Math.round(a.getPage(0).getWidth()),330);
 assert.equal(Math.round(b.getPage(0).getWidth()),510);
});
await check('Reorder PDF changes page sequence without losing pages',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/reorder-pages',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#pageOrder','2,1');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),2);
 assert.equal(Math.round(d.getPage(0).getWidth()),510);
 assert.equal(Math.round(d.getPage(1).getWidth()),330);
});

await check('Rotate all PDF pages 90 degrees',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/rotate-pdf',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#rotation','90');
 const d=await PDFDocument.load(data);assert.equal(d.getPageCount(),2);
 assert.equal(d.getPage(0).getRotation().angle,90);
 assert.equal(d.getPage(1).getRotation().angle,90);
});
await check('Delete page 2 preserves original page 1',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/delete-pages',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#pageRanges','2');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),1);assert.equal(Math.round(d.getPage(0).getWidth()),330);
});
await check('Extract page 2 preserves correct source page',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/extract-pages',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#pageRanges','2');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),1);assert.equal(Math.round(d.getPage(0).getWidth()),510);
});
await check('PDF to PNG returns actual PNGs in a ZIP',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/pdf-to-png',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#scale','1');
 const zip=await JSZip.loadAsync(data);
 const names=Object.keys(zip.files).filter(n=>n.endsWith('.png'));
 assert.equal(names.length,2);
 for(const n of names){
  const b=Buffer.from(await zip.file(n).async('uint8array'));
  assert.equal(b.subarray(1,4).toString(),'PNG');
 }
});
await check('PDF to JPG returns genuine JPEGs in a ZIP',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/pdf-to-jpg',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#scale','1');
 const zip=await JSZip.loadAsync(data);
 const names=Object.keys(zip.files).filter(n=>/\.jpe?g$/i.test(n));
 assert.equal(names.length,2);
 for(const n of names){
  const b=Buffer.from(await zip.file(n).async('uint8array'));
  assert.equal(b[0],255);assert.equal(b[1],216);assert.equal(b[2],255);
 }
});
await check('Image Resize preserves aspect ratio and PNG dimensions',async()=>{
 const p=await localWorkspaceAt('/tools/image-resize');
 try{
  const base64=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=120;c.height=60;
   const g=c.getContext('2d');g.fillStyle='#29415c';g.fillRect(0,0,120,60);
   return c.toDataURL('image/png').split(',')[1];
  });
  await p.locator('#imageInput').setInputFiles([{name:'qa.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')}]);
  await p.waitForFunction(()=>document.getElementById('imgWidth').value==='120');
  await p.locator('#imgWidth').fill('600');
  await p.waitForFunction(()=>document.getElementById('imgHeight').value==='300');
  await p.locator('#imgFormat').selectOption('image/png');
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#imageRun').click()]);
  const b=fs.readFileSync(await download.path());
  assert.equal(b.subarray(1,4).toString(),'PNG');
  assert.equal(b.readUInt32BE(16),600);assert.equal(b.readUInt32BE(20),300);
 }finally{await p.close();}
});


await check('Images to PDF generates A4 pages from two input PNG images',async()=>{
 const p=await pageAt('/tools/images-to-pdf');
 try{
  const png=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=80;c.height=40;
   const g=c.getContext('2d');g.fillStyle='#4455aa';g.fillRect(0,0,80,40);
   return c.toDataURL('image/png').split(',')[1];
  });
  const bytes=Buffer.from(png,'base64');
  await p.locator('#fileInput').setInputFiles([
   {name:'one.png',mimeType:'image/png',buffer:bytes},
   {name:'two.png',mimeType:'image/png',buffer:bytes}
  ]);
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:25000}),p.locator('#runTool').click()]);
  const doc=await PDFDocument.load(fs.readFileSync(await dl.path()));
  assert.equal(doc.getPageCount(),2);
  assert.ok(Math.abs(doc.getPage(0).getWidth()-595.28)<2);
  assert.ok(Math.abs(doc.getPage(0).getHeight()-841.89)<2);
 }finally{await p.close();}
});
await check('PDF to WebP ZIP contains genuine WebP bitstreams',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/pdf-to-webp',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}],'#scale','1');
 const zip=await JSZip.loadAsync(data);
 const names=Object.keys(zip.files).filter(n=>n.endsWith('.webp'));
 assert.equal(names.length,2);
 for(const name of names){
  const bytes=Buffer.from(await zip.file(name).async('uint8array'));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 }
});
await check('Extract Text outputs text from all source pages',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/extract-text',[{name:'two.pdf',mimeType:'application/pdf',buffer:input}]);
 const txt=data.toString('utf8');
 assert.match(txt,/DOCMIVO\s+PAGE\s+1/);
 assert.match(txt,/DOCMIVO\s+PAGE\s+2/);
});
await check('Page Numbers puts sequential labels in source PDF',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/page-numbers');
 try{
  await p.locator('#fileInput').setInputFiles([{name:'two.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#startNumber').fill('7');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:25000}),p.locator('#runTool').click()]);
  const output=fs.readFileSync(await dl.path());
  assert.equal((await PDFDocument.load(output)).getPageCount(),2);
  const text=await p.evaluate(async(src)=>{
    const bytes=Uint8Array.from(src);
    const doc=await pdfjsLib.getDocument({data:bytes}).promise;
    const out=[];for(let i=1;i<=doc.numPages;i++){
      const pg=await doc.getPage(i);
      const words=(await pg.getTextContent()).items.map(x=>x.str);
      out.push(words);
    }
    return out;
  },Array.from(output));
  assert.ok(text[0].some(x=>x.trim()==='7'),'Missing page number 7');
  assert.ok(text[1].some(x=>x.trim()==='8'),'Missing page number 8');
 }finally{await p.close();}
});
await check('Image Compress produces correctly labelled actual JPEG',async()=>{
 const p=await localWorkspaceAt('/tools/image-compress');
 try{
  const source=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=120;c.height=60;
   c.getContext('2d').fillRect(0,0,120,60);
   return c.toDataURL('image/png').split(',')[1];
  });
  await p.locator('#imageInput').setInputFiles([{name:'input.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')}]);
  await p.locator('#imgFormat').selectOption('image/jpeg');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:25000}),p.locator('#imageRun').click()]);
  const data=fs.readFileSync(await dl.path());
  assert.equal(data[0],255);assert.equal(data[1],216);assert.equal(data[2],255);
  assert.match(dl.suggestedFilename(),/\.jpe?g$/i);
 }finally{await p.close();}
});

await check('Image tools reject stale processing results and recover after invalid input',async()=>{
 const p=await localWorkspaceAt('/tools/image-compress');
 try{
  const source=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=160;c.height=80;c.getContext('2d').fillRect(0,0,160,80);
   return c.toDataURL('image/png').split(',')[1];
  });
  const good={name:'valid.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')};
  await p.locator('#imageInput').setInputFiles([good]);
  await p.waitForFunction(()=>!document.getElementById('imageRun').disabled);
  await p.evaluate(()=>{
   const native=HTMLCanvasElement.prototype.toBlob;
   HTMLCanvasElement.prototype.toBlob=function(cb,...args){return native.call(this,b=>{window.qaPendingBlob=()=>cb(b);},...args);};
   window.qaRestoreBlob=()=>{HTMLCanvasElement.prototype.toBlob=native;};
  });
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#imageRun').click();
  await p.waitForFunction(()=>typeof window.qaPendingBlob==='function');
  await p.locator('#imageInput').setInputFiles([{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('not an image')}]);
  await p.locator('#imageStatus.v17-error').waitFor({state:'visible'});
  await p.evaluate(()=>{window.qaPendingBlob();window.qaRestoreBlob();});
  await p.waitForFunction(()=>document.getElementById('imageRun').disabled&&document.getElementById('imagePreview').hidden);
  assert.equal(downloads,0);
  assert.match(await p.locator('#originalStats').innerText(),/لم يتم اختيار صورة/);
  await p.locator('#imageInput').setInputFiles([good]);
  await p.waitForFunction(()=>!document.getElementById('imageRun').disabled);
  await p.locator('#imgFormat').selectOption('image/webp');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:25000}),p.locator('#imageRun').click()]);
  const data=fs.readFileSync(await dl.path());
  assert.equal(data.subarray(0,4).toString(),'RIFF');assert.equal(data.subarray(8,12).toString(),'WEBP');
  const dims=await p.evaluate(async b64=>{const image=new Image();image.src='data:image/webp;base64,'+b64;await image.decode();return [image.naturalWidth,image.naturalHeight];},data.toString('base64'));
  assert.deepEqual(dims,[160,80]);
 }finally{await p.close();}
});
await check('Isolated image ad shell denies parent access, blocks workspace network and downloads genuine PNG',async()=>{
 const isolated=await browser.newContext({acceptDownloads:true,viewport:{width:1280,height:900}});
 const p=await isolated.newPage();
 let adRequests=0,networkRequests=0;
 try{
  await isolated.route(AD_NETWORK,r=>r.abort());
  await isolated.route(BASE+'/tools/image-resize',async route=>{
   const shell=await route.fetch({url:BASE+'/ad-tool-shells/image-resize'});
   assert.equal(shell.status(),200);
   const body=(await shell.text()).replace('<body','<body data-ads-enabled="true"');
   await route.fulfill({response:shell,body});
  });
  await isolated.route('**/api/monetization/config?*',route=>route.fulfill({json:{ok:true,enabled:true,activeProvider:'adsterra',requireConsent:true,placements:[{id:'isolatedTool',provider:'adsterra',desktop:true,mobile:true,desktopZone:{key:'0123456789abcdef0123456789abcdef',scriptUrl:'https://bauval.org/22/0123456789abcdef0123456789abcdef',width:728,height:90},mobileZone:{key:'fedcba9876543210fedcba9876543210',scriptUrl:'https://bauval.org/22/fedcba9876543210fedcba9876543210',width:320,height:50}}]}}));
  await isolated.route('https://bauval.org/**',route=>{adRequests++;return route.fulfill({contentType:'application/javascript',body:'window.qaAdLoaded=true;'});});
  await isolated.route('**/qa-private-probe',route=>{networkRequests++;return route.fulfill({body:'unexpected'});});
  await p.goto(BASE+'/tools/image-resize',{waitUntil:'domcontentloaded'});
  const frame=p.frameLocator('.dm-isolated-image-frame');
  assert.equal(await p.locator('#imageInput').count(),0);
  await frame.locator('#imageInput').waitFor({state:'visible'});
  assert.equal(adRequests,0);
  const bytes=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=160;c.height=80;c.getContext('2d').fillRect(0,0,160,80);return c.toDataURL('image/png').split(',')[1];});
  await frame.locator('#imageInput').setInputFiles([{name:'private-input.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')}]);
  await frame.locator('#imageRun').waitFor({state:'visible'});
  await p.locator('[data-consent-customize]').click();
  await p.locator('#dm-consent-ads').check();
  await p.locator('[data-consent-save]').click();
  await p.waitForFunction(()=>window.qaAdLoaded===true);
  assert.equal(adRequests,1);
  const inaccessible=await p.evaluate(()=>{try{void document.querySelector('iframe.dm-isolated-image-frame').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}});
  assert.equal(inaccessible,true);
  const denied=await frame.locator('body').evaluate(async()=>{try{await fetch('/qa-private-probe');return false;}catch{return true;}});
  assert.equal(denied,true);assert.equal(networkRequests,0);
  await frame.locator('#imgWidth').fill('80');
  await frame.locator('#imgFormat').selectOption('image/png');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#imageRun').click()]);
  const png=fs.readFileSync(await dl.path());
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),80);assert.equal(png.readUInt32BE(20),40);
 }finally{await isolated.close();}
});
await check('Isolated QR workspace protects Wi-Fi input and downloads PNG and SVG',async()=>{
 const p=await context.newPage();
 try{
  await p.goto(BASE+'/ad-tool-shells/qr-code',{waitUntil:'domcontentloaded'});
  const frame=p.frameLocator('.dm-isolated-image-frame');
  await frame.locator('#qrMode').waitFor({state:'visible'});
  assert.equal(await p.locator('#wifiPassword').count(),0);
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe.dm-isolated-image-frame').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
  await frame.locator('#qrMode').selectOption('wifi');
  await frame.locator('#wifiSsid').fill('DocMivo QA synthetic');
  await frame.locator('#wifiPassword').fill('synthetic-password-123');
  await frame.locator('#qrGenerate').click();
  await frame.locator('#qrDownloadPng').waitFor({state:'visible'});
  const [png]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#qrDownloadPng').click()]);
  const bytes=fs.readFileSync(await png.path());
  assert.equal(bytes.subarray(1,4).toString(),'PNG');
  assert.ok(bytes.length>100);
  const [svg]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#qrDownloadSvg').click()]);
  assert.match(fs.readFileSync(await svg.path(),'utf8'),/<svg\b/);
  assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
 }finally{await p.close();}
});
await check('Isolated PDF merge rejects parent inspection and produces ordered rotated real PDF',async()=>{
 const p=await context.newPage();
 try{
  await p.goto(BASE+'/ad-tool-shells/merge-pdf',{waitUntil:'domcontentloaded'});
  assert.equal(await p.locator('#fileInput').count(),0);
  assert.equal(await p.locator('[data-ad-placement="isolatedTool"]').count(),1);
  const frame=p.frameLocator('iframe');
  await frame.locator('body[data-merge-ready=true]').waitFor({state:'attached'});
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
  const first=await makePdf([320,420]),second=await makePdf([620]);
  await frame.locator('#fileInput').setInputFiles([{name:'one.pdf',mimeType:'application/pdf',buffer:first},{name:'two.pdf',mimeType:'application/pdf',buffer:second}]);
  await frame.locator('#controls.show').waitFor({state:'visible'});
  const options=frame.locator('#dm-workflow-options');
  await options.waitFor({state:'visible'});
  if(await options.getAttribute('open')===null)await options.locator('summary').click();
  await frame.locator('#dm-workflow-pages').fill('3,1');
  await frame.locator('#dm-workflow-rotate').selectOption('90');
  await frame.locator('#dm-workflow-metadata').check();
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
  assert.equal(dl.suggestedFilename(),'pdf-workflow.pdf');
  const doc=await PDFDocument.load(fs.readFileSync(await dl.path()),{updateMetadata:false});
  assert.deepEqual(doc.getPages().map(x=>[x.getWidth(),x.getRotation().angle]),[[620,90],[320,90]]);
  assert.equal(doc.getAuthor()||'','');assert.equal(doc.getProducer()||'','');
  assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
 }finally{await p.close();}
});
await check('Four isolated PDF page tools verify page order, rotation and invalid selections',async()=>{
 const source=await makePdf([320,420,620]);
 const cases=[
  ['extract-pages','#pageRanges','3,1','extracted-pages.pdf',[620,320],0,'4'],
  ['delete-pages','#pageRanges','2','cleaned.pdf',[320,620],0,'1-3'],
  ['reorder-pages','#pageOrder','3,1,2','reordered.pdf',[620,320,420],0,'1,1,2'],
  ['rotate-pdf','#rotation','90','rotated.pdf',[320,420,620],90,null]
 ];
 for(const [slug,field,value,filename,widths,angle,invalid] of cases){
  const p=await context.newPage();
  try{
   await p.goto(BASE+'/ad-tool-shells/'+slug,{waitUntil:'domcontentloaded'});
   assert.equal(await p.locator('#fileInput').count(),0);
   assert.equal(await p.locator('[data-ad-placement="isolatedTool"]').count(),1);
   const frame=p.frameLocator('iframe');
   await frame.locator('#fileInput').waitFor({state:'attached'});
   // Wait for the isolated workspace bootstrap before dispatching the file change.
   // The input exists before its listeners are ready on slower production loads.
   await frame.locator('#runTool:disabled').waitFor({state:'attached'});
   assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
   await frame.locator('#fileInput').setInputFiles([{name:'synthetic.pdf',mimeType:'application/pdf',buffer:source}]);
   const option=frame.locator(field);
   await option.waitFor({state:'visible'});
   if(slug==='rotate-pdf')await option.selectOption(value);else await option.fill(value);
   const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
   assert.equal(dl.suggestedFilename(),filename);
   const doc=await PDFDocument.load(fs.readFileSync(await dl.path()),{updateMetadata:false});
   assert.deepEqual(doc.getPages().map(page=>page.getWidth()),widths);
   assert.deepEqual(doc.getPages().map(page=>page.getRotation().angle),widths.map(()=>angle));
   // Download starts before the async handler reaches its final UI state.
   // Synchronize with the completed operation, not with the download event alone.
   await frame.locator('#status.ok').waitFor({state:'visible'});
   await frame.locator('#runTool:enabled').waitFor({state:'visible'});
   if(invalid){
    let invalidDownloads=0;p.on('download',()=>invalidDownloads++);
    await option.fill(invalid);
    assert.equal(await option.inputValue(),invalid,slug+' invalid selection must reach the control');
    await frame.locator('#runTool').click();
    try{
     await frame.locator('#status.err').waitFor({state:'visible'});
     await frame.locator('#runTool:enabled').waitFor({state:'visible'});
    }catch(error){
     throw new Error(slug+' failed to reject '+invalid+'; status='+await frame.locator('#status').textContent(),{cause:error});
    }
    assert.equal(invalidDownloads,0,slug+' must not download invalid output');
   }
   assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
  }finally{await p.close();}
 }
});
await check('Isolated Split PDF downloads verified parts and rejects invalid groups',async()=>{
 const p=await context.newPage();
 try{
  await p.goto(BASE+'/ad-tool-shells/split-pdf',{waitUntil:'domcontentloaded'});
  assert.equal(await p.locator('#fileInput').count(),0);
  assert.equal(await p.locator('[data-ad-placement="isolatedTool"]').count(),1);
  const frame=p.frameLocator('iframe');
  await frame.locator('#fileInput').waitFor({state:'attached'});
  // The outer page's DOMContentLoaded does not mean the sandboxed frame's
  // scripts have initialized. Wait for its initial disabled state before
  // dispatching the file input change event, otherwise the test can race
  // the isolated workspace bootstrap and leave its controls hidden.
  await frame.locator('#runTool:disabled').waitFor({state:'attached'});
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
  await frame.locator('#fileInput').setInputFiles([{name:'synthetic.pdf',mimeType:'application/pdf',buffer:await makePdf([320,420,620])}]);
  await frame.locator('#pageRanges').fill('3,1;2');
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
  assert.equal(download.suggestedFilename(),'split-pdf.zip');
  const archive=await JSZip.loadAsync(fs.readFileSync(await download.path()));
  assert.deepEqual(Object.keys(archive.files).sort(),['part-1.pdf','part-2.pdf']);
  for(const [name,widths] of [['part-1.pdf',[620,320]],['part-2.pdf',[420]]]){
   const doc=await PDFDocument.load(await archive.file(name).async('uint8array'));
   assert.deepEqual(doc.getPages().map(x=>x.getWidth()),widths);
  }
  for(const bad of ['1;;2','4','3-1']){
   await frame.locator('#pageRanges').fill(bad);await frame.locator('#runTool').click();
   await frame.locator('#status.err').waitFor({state:'visible'});
  }
  await frame.locator('#pageRanges').fill('');
  const [all]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
  assert.equal(Object.keys((await JSZip.loadAsync(fs.readFileSync(await all.path()))).files).length,3);
  assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
 }finally{await p.close();}
});
await check('Isolated modern PDF.js extracts real text and refuses an empty result without external requests',async()=>{
 const p=await context.newPage();
 const external=[];
 const errors=[];
 p.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(BASE+'/'))external.push(req.url());});
 p.on('pageerror',err=>errors.push(err.message));
 try{
  await p.route(BASE+'/qa-text-isolation',route=>route.fulfill({contentType:'text/html',body:'<html><body><iframe style="width:100%;height:900px" sandbox="allow-scripts allow-forms allow-downloads" src="/isolated-tools/extract-text"></iframe></body></html>'}));
  await p.goto(BASE+'/qa-text-isolation',{waitUntil:'domcontentloaded'});
  const frame=p.frameLocator('iframe');
  await frame.locator('body[data-extract-ready=true]').waitFor({state:'attached',timeout:30000});
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
  await frame.locator('#fileInput').setInputFiles([{name:'synthetic.pdf',mimeType:'application/pdf',buffer:await makePdf([320,420])}]);
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
  assert.equal(download.suggestedFilename(),'extracted-text.txt');
  const output=fs.readFileSync(await download.path(),'utf8');
  assert.match(output,/--- Page 1 ---\s+DOCMIVO PAGE 1/);
  assert.match(output,/--- Page 2 ---\s+DOCMIVO PAGE 2/);
  const blank=await PDFDocument.create();blank.addPage([320,420]);
  let unwanted=0;p.on('download',()=>unwanted++);
  await frame.locator('#fileInput').setInputFiles([{name:'blank.pdf',mimeType:'application/pdf',buffer:Buffer.from(await blank.save())}]);
  await frame.locator('#runTool').click();
  await frame.locator('#status.err').waitFor({state:'visible',timeout:30000});
  assert.match(await frame.locator('#status').innerText(),/OCR/);
  assert.equal(unwanted,0);
  assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
  assert.deepEqual(external,[]);
  assert.deepEqual(errors,[]);
 }finally{await p.close();}
});
await check('Isolated Images to PDF validates image formats and exports real A4 pages',async()=>{
 const p=await context.newPage();
 try{
  await p.route(BASE+'/qa-image-pdf-isolation',route=>route.fulfill({contentType:'text/html',body:'<html><body><iframe style="width:100%;height:1000px" sandbox="allow-scripts allow-forms allow-downloads" src="/isolated-tools/images-to-pdf"></iframe></body></html>'}));
  await p.goto(BASE+'/qa-image-pdf-isolation',{waitUntil:'domcontentloaded'});
  const frame=p.frameLocator('iframe');await frame.locator('body[data-images-pdf-ready=true]').waitFor({state:'attached'});
  await frame.locator('#fileInput').waitFor({state:'attached'});
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false;}catch(e){return e.name==='SecurityError';}}),true);
  const fixtures=await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=80;canvas.height=40;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#c23';ctx.fillRect(0,0,80,40);
   return ['image/png','image/jpeg','image/webp'].map(type=>canvas.toDataURL(type).split(',')[1]);
  });
  const types=['png','jpeg','webp'];
  await frame.locator('#fileInput').setInputFiles(fixtures.map((base64,i)=>({name:'image-'+i+'.'+types[i],mimeType:'image/'+types[i],buffer:Buffer.from(base64,'base64')})));
  await frame.locator('#fileList .file-row').nth(2).waitFor({state:'attached'});
  assert.equal(await frame.locator('#fileList .file-row').count(),3);
  await frame.locator('button[data-action=down][data-index="0"]').click();
  assert.match(await frame.locator('#fileList .name').first().innerText(),/image-1\.jpeg/);
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),frame.locator('#runTool').click()]);
  assert.equal(download.suggestedFilename(),'images.pdf');
  const doc=await PDFDocument.load(fs.readFileSync(await download.path()));
  assert.equal(doc.getPageCount(),3);
  for(const page of doc.getPages()){assert.ok(Math.abs(page.getWidth()-595.28)<.02);assert.ok(Math.abs(page.getHeight()-841.89)<.02);}
  await frame.locator('#fileInput').setInputFiles([{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('invalid')}]);
  await frame.locator('#runTool').click();await frame.locator('#status.err').waitFor({state:'visible'});
  assert.equal(await frame.locator('body').evaluate(async()=>{try{await fetch('/api/health');return false;}catch{return true;}}),true);
 }finally{await p.close();}
});
await check('Paused converter page is explicitly unavailable and noindex',async()=>{
 const p=await pageAt('/tools/word-to-pdf');
 try{
  assert.match(await p.locator('h1').innerText(),/غير متاحة|نعمل على تجهيز/);
  assert.equal(await p.locator('input[type=file]').count(),0);
  assert.match(await p.locator('meta[name=robots]').getAttribute('content'),/noindex/);
 }finally{await p.close();}
});
await check('All published tool routes render usable or intentionally paused pages',async()=>{
 const dir=path.join(DIST,'tools');
 const slugs=fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isDirectory()&&fs.existsSync(path.join(dir,x.name,'index.html'))).map(x=>x.name);
 assert.ok(slugs.length>=60,'Expected complete tool inventory');
 const p=await context.newPage();const failures=[];
 try{
  for(const slug of slugs){
   try{
    const response=await p.goto(BASE+'/tools/'+slug,{waitUntil:'domcontentloaded',timeout:25000});
    if(response.status()!==200)throw Error('HTTP '+response.status());
    const h=await p.locator('h1').count();
    if(h!==1)throw Error('H1 count '+h);
   }catch(error){failures.push(slug+': '+error.message);}
  }
  assert.deepEqual(failures,[]);
  console.log('QA inspected '+slugs.length+' tool routes');
 }finally{await p.close();}
});

await check('Reverse Pages preserves all source pages in reverse order',async()=>{
 const input=await makePdf([330,510,650]);
 const {data}=await toolDownload('/tools/reverse-pages',[{name:'three.pdf',mimeType:'application/pdf',buffer:input}]);
 const doc=await PDFDocument.load(data);
 assert.equal(doc.getPageCount(),3);
 assert.deepEqual(doc.getPages().map(p=>Math.round(p.getWidth())),[650,510,330]);
});
await check('Duplicate Pages repeats only the selected page',async()=>{
 const input=await makePdf([330,510,650]);
 const {data}=await toolDownload('/tools/duplicate-pages',[{name:'three.pdf',mimeType:'application/pdf',buffer:input}],'#pageRanges','2');
 const doc=await PDFDocument.load(data);
 assert.equal(doc.getPageCount(),4);
 assert.deepEqual(doc.getPages().map(p=>Math.round(p.getWidth())),[330,510,510,650]);
});
await check('Edit Metadata saves title, author and subject',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/edit-metadata');
 try {
  await p.waitForFunction(()=>!!window.PDFLib && !!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'meta.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#metaTitle').fill('DocMivo QA Metadata');
  await p.locator('#metaAuthor').fill('DocMivo Test');
  await p.locator('#metaSubject').fill('Browser regression');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#runTool').click()]);
  const result=await PDFDocument.load(fs.readFileSync(await dl.path()));
  assert.equal(result.getPageCount(),2);
  assert.equal(result.getTitle(),'DocMivo QA Metadata');
  assert.equal(result.getAuthor(),'DocMivo Test');
  assert.equal(result.getSubject(),'Browser regression');
 } finally {await p.close();}
});


await check('PDF Info displays page count and uploaded document name',async()=>{
 const input=await makePdf([330,510,650]);
 const p=await pageAt('/tools/pdf-info');
 try {
  await p.waitForFunction(()=>!!window.PDFLib && !!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'docmivo-info-check.pdf',mimeType:'application/pdf',buffer:input}]);
  assert.equal(await p.locator('meta[name="robots"]').count(),0);
  assert.match(await p.locator('main').innerText(),/لا تنشئ ملفًا جديدًا للتنزيل/);
  await p.locator('#runTool').click();
  await p.locator('#infoBox .file-row').first().waitFor({state:'visible',timeout:30000});
  const info=await p.locator('#infoBox').innerText();
  assert.match(info,/docmivo-info-check\.pdf/);
  assert.match(info,/pages\s*3/i);
 } finally {await p.close();}
});
await check('PDF health inspection reports real page geometry, rotation and metadata locally',async()=>{
 const source=await PDFDocument.create();
 source.addPage([595,842]);source.addPage([842,595]);
 source.setTitle('Inspection fixture');source.setAuthor('Synthetic author');
 const input=Buffer.from(await source.save());
 const p=await pageAt('/tools/pdf-info');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'health-fixture.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#runTool').click();
  const report=p.locator('#dm-pdf-health');
  await report.waitFor({state:'visible',timeout:30000});
  const body=await report.innerText();
  assert.match(body,/595 × 842/);
  assert.match(body,/842 × 595/);
  assert.match(body,/0°: 2/);
  assert.match(body,/title, author/);
  assert.match(body,/لا يضمن إزالة البيانات الحساسة/);
  assert.match(await p.locator('#infoBox').innerText(),/Synthetic author/);
 }finally{await p.close();}
});
await check('Remove Metadata clears document info fields but preserves pages',async()=>{
 const source=await PDFDocument.load(await makePdf([330,510]));
 source.setTitle('Private QA title');
 source.setAuthor('Private QA author');
 source.setSubject('Private QA subject');
 const data=Buffer.from(await source.save());
 const {data:output}=await toolDownload('/tools/remove-metadata',[{name:'private.pdf',mimeType:'application/pdf',buffer:data}]);
 const result=await PDFDocument.load(output);
 assert.equal(result.getPageCount(),2);
 assert.equal(result.getTitle()||'','');
 assert.equal(result.getAuthor()||'','');
 assert.equal(result.getSubject()||'','');
});

await check('Batch metadata cleanup preserves separate PDFs and clears six standard fields',async()=>{
 const fixtures=[];
 for(const widths of [[330],[510,650]]){
  const source=await PDFDocument.load(await makePdf(widths),{updateMetadata:false});
  source.setTitle('Private title');source.setAuthor('Private author');source.setSubject('Private subject');
  source.setKeywords(['Private keyword']);source.setCreator('Private creator');source.setProducer('Private producer');
  fixtures.push({name:'private.pdf',mimeType:'application/pdf',buffer:Buffer.from(await source.save())});
 }
 const {data,name}=await toolDownload('/tools/remove-metadata',fixtures);
 assert.equal(name,'metadata-removed-batch.zip');
 const zip=await JSZip.loadAsync(data);
 const names=Object.keys(zip.files).filter(n=>!zip.files[n].dir).sort();
 assert.deepEqual(names,['metadata-removed-01.pdf','metadata-removed-02.pdf']);
 for(let i=0;i<names.length;i++){
  const doc=await PDFDocument.load(await zip.file(names[i]).async('uint8array'),{updateMetadata:false});
  assert.deepEqual(doc.getPages().map(p=>p.getWidth()),i===0?[330]:[510,650]);
  for(const value of [doc.getTitle(),doc.getAuthor(),doc.getSubject(),doc.getKeywords(),doc.getCreator(),doc.getProducer()])assert.equal(String(value||'').trim(),'');
 }
});
await check('Invalid file in a metadata batch prevents partial download',async()=>{
 const p=await pageAt('/tools/remove-metadata');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.JSZip,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([
   {name:'valid.pdf',mimeType:'application/pdf',buffer:await makePdf([330])},
   {name:'broken.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid pdf')}]);
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#runTool').click();
  await p.locator('#status.err').waitFor({state:'visible',timeout:30000});
  assert.equal(downloads,0);
 }finally{await p.close();}
});
await check('Featured homepage tools and dark theme contrast across core surfaces',async()=>{
 const p=await pageAt('/');
 try{
  await p.evaluate(()=>{localStorage.setItem('docmivo.theme','dark');localStorage.setItem('docmivo.language','ar')});
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&document.querySelector('#dmResults')?.textContent.includes('عرض'));
  const expected={organize:['compress-pdf','extract-pages','merge-pdf'],convert:['extract-text','ocr-pdf','images-to-pdf'],edit:['add-text-pdf','add-image-pdf','sign-pdf'],security:['remove-metadata','compare-pdf','pdf-info'],images:['image-resize','image-compress','qr-code'],writing:['word-counter','text-similarity','citation-generator'],ai:['ai-humanizer','grammar-checker','paraphrasing-tool']};
  for(const [group,slugs] of Object.entries(expected))assert.deepEqual(await p.locator('[data-catalog-group="'+group+'"] [data-tool]:visible').evaluateAll(els=>els.map(el=>el.dataset.tool)),slugs,group);
  const contrast=async selectors=>p.evaluate(selectors=>{
   const rgb=s=>{const m=s.match(/^rgba?\(([^)]+)\)$/);return m?m[1].split(',').map(Number):null};
   const luminance=([r,g,b])=>[r,g,b].map(v=>v/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
   return selectors.map(selector=>{
    const el=document.querySelector(selector);if(!el)return {selector,error:'missing'};
    const fg=rgb(getComputedStyle(el).color);let bg;
    for(let a=el;a;a=a.parentElement){const c=rgb(getComputedStyle(a).backgroundColor);if(c&&(c.length===3||c[3]===1)){bg=c;break}}
    if(!fg||!bg)return {selector,error:'unknown color'};
    const a=luminance(fg),b=luminance(bg);return {selector,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fg,bg};
   });
  },selectors);
  const assertContrast=async selectors=>{for(const x of await contrast(selectors))assert.ok(!x.error&&x.ratio>=4.5,JSON.stringify(x))};
  await assertContrast(['.hero h1 span','.hero .btn-primary','.mini-file span','.dm-quick-title strong','.feature p','#toolSearch','.chip.active','.chip:not(.active)','.dm-catalog-card h3','.dm-catalog-card p','.dm-catalog-card .badge','.dm-catalog-heading p','.dm-group-count','.dm-group-more','.dm-catalog-suite','#dmResults']);
  const colors=await p.evaluate(()=>['.chip.active','.chip:not(.active)'].map(s=>{const c=getComputedStyle(document.querySelector(s));return [c.backgroundColor,c.borderColor]}));assert.notDeepEqual(colors[0],colors[1]);
  await p.screenshot({path:path.join(OUT,'home-dark-contrast.png'),fullPage:true});
  await p.goto(BASE+'/privacy',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await assertContrast(['.prose h1','.prose p','.prose a:not(.btn)']);
  await p.goto(BASE+'/tools/ai-humanizer',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await assertContrast(['.writing-wrap h1','#source','#writing-theme-toggle','.writing-wrap label']);
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.theme');localStorage.removeItem('docmivo.language')});await p.close()}
});
await check('V20 homepage quick links, mobile readability and keyboard focus',async()=>{
 const p=await pageAt('/',390);
 try{
  const quick=p.locator('.dm-quick-grid a');
  assert.deepEqual(await quick.evaluateAll(els=>els.map(a=>a.getAttribute('href'))),['/tools/compress-pdf','/tools/extract-pages','/tools/merge-pdf']);
  for(const lang of ['ar','fr','es']){
   await p.locator('.dm-language').selectOption(lang);
   await p.waitForFunction(l=>document.querySelector('#tools')?.lang===l,lang);
   if(lang!=='ar')assert.doesNotMatch(await p.locator('.dm-quick-start').innerText(),/\p{Script=Arabic}/u);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  }
  const widths=await p.locator('[data-catalog-group="organize"] .dm-catalog-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns);
  assert.equal(widths.trim().split(/\s+/).length,1);
  await quick.first().focus();
  assert.equal(await p.evaluate(()=>document.activeElement===document.querySelector('.dm-quick-grid a')),true);
  await p.locator('.dm-language').selectOption('en');
  await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='en');
  assert.deepEqual(await p.locator('#tools .tool-card').evaluateAll(els=>els.map(a=>a.getAttribute('href'))),['/en/tools/extract-text','/en/tools/remove-metadata','/en/tools/reorder-pages']);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Homepage localization covers legacy and new catalog cards in four languages',async()=>{
 const p=await pageAt('/');
 try{
  const select=p.locator('.dm-language');
  await select.waitFor({state:'visible'});
  for(const [lang,title,merge,ai,feature,placeholder] of [
   ['fr','Outils de documents','Fusionner des PDF','Reformulation naturelle par IA','Confidentialité d’abord','Rechercher'],
   ['es','Herramientas de documentos','Unir PDF','Humanizador de IA','Privacidad primero','Buscar'],
   ['ar','أدوات المستندات والصور والكتابة','دمج PDF','تحسين الأسلوب الطبيعي','خصوصية أولًا','ابحث']
  ]){
   await select.selectOption(lang);
   await p.waitForFunction(v=>document.querySelector('.hero h1').textContent.includes(v),title);
   assert.equal(await p.locator('#tools').getAttribute('lang'),lang);
   assert.equal(await p.locator('main').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
   assert.equal(await p.locator('[data-tool="merge-pdf"] h3').textContent(),merge);
   assert.equal(await p.locator('[data-tool="ai-humanizer"] h3').textContent(),ai);
   assert.ok((await p.locator('.feature-grid').textContent()).includes(feature));
   assert.ok((await p.locator('#toolSearch').getAttribute('placeholder')).includes(placeholder));
   if(lang!=='ar'){
    const untranslated=await p.locator('#dmToolGrid [data-tool] h3,#dmToolGrid [data-tool] p').evaluateAll(els=>els.map(e=>e.textContent).filter(s=>/\p{Script=Arabic}/u.test(s)));
    assert.deepEqual(untranslated,[],'Untranslated catalog text in '+lang);
   }
  }
  await select.selectOption('fr');await p.locator('#toolSearch').fill('fusionner');await p.waitForFunction(()=>!document.querySelector('[data-tool="merge-pdf"]').hidden);
  assert.equal(await p.locator('[data-tool="merge-pdf"]:visible').count(),1);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.hero h1').textContent.includes('Outils de documents'));
  assert.equal(await select.inputValue(),'fr');
  await select.selectOption('en');await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('h1')?.textContent.includes('Free PDF tools'));
  assert.equal(await p.locator('main').getAttribute('lang'),'en');
  assert.deepEqual(await p.locator('#tools .tool-card').evaluateAll(els=>els.map(a=>a.getAttribute('href'))),['/en/tools/extract-text','/en/tools/remove-metadata','/en/tools/reorder-pages']);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Saved language keeps English SEO pages in English on the first paint',async()=>{
 const p=await pageAt('/');
 try{
  await p.locator('.dm-language').selectOption('en');
  await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='en'&&document.querySelector('h1')?.textContent.includes('Free PDF tools'));
  const state=await p.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,visibility:getComputedStyle(document.body).visibility,hasArabic:/\p{Script=Arabic}/u.test(document.querySelector('main')?.innerText||'')}));
  assert.deepEqual(state,{lang:'en',dir:'ltr',visibility:'visible',hasArabic:false});
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='en'&&document.querySelector('h1')?.textContent.includes('Free PDF tools'));
  await p.goto(BASE+'/tools/compress-pdf',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='en'&&!document.documentElement.dataset.localePending&&document.querySelector('h1')?.textContent==='Compress PDF');
  await p.locator('.dm-language').selectOption('ar');
  await p.waitForFunction(()=>document.documentElement.lang==='ar'&&!document.documentElement.dataset.localePending&&document.querySelector('h1')?.textContent==='ضغط PDF');
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Static translations extend beyond homepage without touching document values',async()=>{
 const p=await pageAt('/');
 try{
  await p.locator('.dm-language').selectOption('en');await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.lang==='en'&&!document.documentElement.dataset.localePending);
  await p.goto(BASE+'/tools/compress-pdf',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('#compressMode')?.selectedOptions[0]?.textContent.includes('Smart'));
  assert.equal(await p.locator('h1').textContent(),'Compress PDF');assert.equal(await p.locator('#runTool').textContent(),'Start processing');
  await p.locator('#fileInput').setInputFiles([{name:'synthetic.pdf',mimeType:'application/pdf',buffer:await makePdf([330])}]);
  await p.locator('#compressTargetKB').fill('500');await p.locator('.dm-language').selectOption('fr');
  assert.match(await p.locator('#compressMode').locator('option').first().textContent(),/Intelligent/);assert.equal(await p.locator('#compressTargetKB').inputValue(),'500');
  await p.locator('.dm-language').selectOption('es');assert.equal(await p.locator('#runTool').textContent(),'Iniciar proceso');
  await p.goto(BASE+'/tools/ocr-pdf',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#ocrStrategy')?.selectedOptions[0]?.textContent.includes('Inteligente'));
  await p.locator('.dm-language').selectOption('ar');assert.equal(await p.locator('#runTool').textContent(),'ابدأ العملية');
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('V20 PDF workspace mobile fields, long filename and semantic status contrast',async()=>{
 const p=await pageAt('/tools/compress-pdf',390);
 try{
  await p.evaluate(()=>{localStorage.setItem('docmivo.theme','dark');localStorage.setItem('docmivo.language','en')});
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark'&&!document.documentElement.dataset.localePending);
  await p.locator('#fileInput').setInputFiles([{name:'reference-'+ 'a'.repeat(150)+'.pdf',mimeType:'application/pdf',buffer:await makePdf([330,510])}]);
  await p.locator('#controls').waitFor({state:'visible'});
  const geometry=await p.evaluate(()=>({
   viewport:innerWidth,scroll:document.documentElement.scrollWidth,
   fields:[...document.querySelectorAll('.workspace .field select')].map(e=>e.getBoundingClientRect().height),
   button:document.querySelector('#runTool').getBoundingClientRect().height,
   filename:getComputedStyle(document.querySelector('.file-row .name')).whiteSpace
  }));
  assert.ok(geometry.scroll<=geometry.viewport+1,JSON.stringify(geometry));
  assert.ok(geometry.fields.length&&geometry.fields.every(h=>h>=44));assert.ok(geometry.button>=44);assert.equal(geometry.filename,'normal');
  const ratios=await p.evaluate(()=>{
   const el=document.querySelector('#status'),previous=el.className;
   const l=s=>s.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
   try{return ['show','show ok','show err'].map(state=>{el.className='status '+state;const css=getComputedStyle(el),a=l(css.color),b=l(css.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})}finally{el.className=previous}
  });
  assert.ok(ratios.every(r=>r>=4.5),JSON.stringify(ratios));
  await p.screenshot({path:path.join(OUT,'workspace-mobile-dark.png'),fullPage:true});
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.theme');localStorage.removeItem('docmivo.language')});await p.close()}
});
await check('V20 Office and writing surfaces fit narrow phones and preserve disabled download state',async()=>{
 for(const route of ['/tools/pdf-to-word','/tools/word-counter']){
  const p=await pageAt(route,360);
  try{
   await chooseSharedTheme(p,'#writing-theme','dark');
   const state=await p.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,button:document.querySelector('#run').getBoundingClientRect().height,disabled:document.querySelector('#download').disabled}));
   assert.ok(state.sw<=state.vw+1,route+' '+JSON.stringify(state));assert.ok(state.button>=44);assert.equal(state.disabled,true);
  }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.theme');localStorage.removeItem('docmivo.language')});await p.close()}
 }
});
await check('Theme preferences persist across the English landing route and all languages',async()=>{
 const p=await pageAt('/');
 try{
  const select=p.locator('.dm-language');
  await select.waitFor({state:'visible',timeout:15000});
  await select.selectOption('en');
  await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.documentElement.lang==='en'&&document.querySelector('main')?.getAttribute('lang')==='en');
  assert.equal(await p.locator('main').getAttribute('dir'),'ltr');
  assert.match(await p.locator('.dm-global-links a[href="/en/tools"]').innerText(),/Tools/);
  const theme=p.locator('.dm-theme-button');
  await theme.waitFor({state:'visible'});
  await theme.click();
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  await p.reload();
  await p.locator('.dm-language').waitFor({state:'visible',timeout:15000});
  assert.equal(await p.locator('.dm-language').inputValue(),'en');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  await p.locator('.dm-language').selectOption('fr');
  await p.waitForURL('**/?lang=fr');
  await p.waitForFunction(()=>document.documentElement.lang==='fr');
  assert.match(await p.locator('.nav-links a[href="/#tools"]').first().innerText(),/Outils/);
  await p.locator('.dm-language').selectOption('es');
  await p.waitForFunction(()=>document.documentElement.lang==='es');
  assert.match(await p.locator('.nav-links a[href="/#tools"]').first().innerText(),/Herramientas/);
 } finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.language');localStorage.removeItem('docmivo.theme')});await p.close();}
});


// Additional document integrity checks: high-value tools previously only received route smoke tests.
await check('Smart compression refuses to destroy text when size cannot be reduced',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/compress-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'searchable.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#compressMode').selectOption('auto');
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#runTool').click();
  await p.waitForFunction(()=>document.getElementById('status')?.classList.contains('err'),{timeout:20000});
  const message=await p.locator('#status').innerText();
  assert.match(message,/يحتوي نصًا قابلًا للنسخ|لم تنجح إعادة تعبئته/);
  assert.equal(downloads,0,'Must not invent an improvement or silently rasterize searchable PDF');
 }finally{await p.close();}
});
await check('V20 auto compression refuses to rasterize a textless PDF with a form widget',async()=>{
 const doc=await PDFDocument.create(),page=doc.addPage([400,500]);
 const field=doc.getForm().createCheckBox('SyntheticCheckbox');field.addToPage(page,{x:40,y:40,width:30,height:30});field.check();
 const input=Buffer.from(await doc.save());
 const p=await pageAt('/tools/compress-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'checkbox.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#compressMode').selectOption('auto');
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#runTool').click();
  await p.locator('#status.err').waitFor({state:'visible',timeout:30000});
  assert.match(await p.locator('#status').innerText(),/روابط أو نماذج أو تعليقات/);
  assert.equal(downloads,0);
 }finally{await p.close()}
});
await check('V20 text-preserving compression retains page text, geometry and metadata in a smaller PDF',async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 doc.setTitle('V20 synthetic reference');doc.setAuthor('Synthetic QA');doc.setModificationDate(new Date('2020-01-01T00:00:00Z'));
 for(let i=1;i<=20;i++){const pg=doc.addPage([400,500]);pg.drawText('REFERENCE PAGE '+i,{x:30,y:400,size:18,font})}
 const input=Buffer.from(await doc.save({useObjectStreams:false}));
 const {data,name}=await toolDownload('/tools/compress-pdf',[{name:'unpacked.pdf',mimeType:'application/pdf',buffer:input}],'#compressMode','auto');
 assert.equal(name,'compressed.pdf');assert.ok(data.length<input.length,'Must produce an actual size reduction');
 const output=await PDFDocument.load(data,{updateMetadata:false});
 assert.equal(output.getPageCount(),20);assert.equal(output.getTitle(),'V20 synthetic reference');assert.equal(output.getAuthor(),'Synthetic QA');
 assert.equal(output.getModificationDate().toISOString(),'2020-01-01T00:00:00.000Z');
 assert.ok(output.getPages().every(pg=>pg.getWidth()===400&&pg.getHeight()===500));
 const p=await pageAt('/tools/pdf-to-word');
 try{
  const read=await p.evaluate(async bytes=>{
   const pdfjs=await import('/assets/js/vendor/pdfjs.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
   const task=pdfjs.getDocument({data:new Uint8Array(bytes)});
   try{const d=await task.promise,lines=[];for(let i=1;i<=d.numPages;i++)lines.push((await (await d.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ').trim());return lines}
   finally{await task.destroy()}
  },[...data]);
  assert.deepEqual(read,Array.from({length:20},(_,i)=>'REFERENCE PAGE '+(i+1)));
 }finally{await p.close()}
 console.log('V20 COMPRESSION REFERENCE '+JSON.stringify({inputBytes:input.length,outputBytes:data.length,saving:1-data.length/input.length,pages:20}));
});
await check('Visual compression genuinely reduces image-only PDF while preserving page dimensions',async()=>{
 const p=await pageAt('/tools/compress-pdf');
 let png;
 try{
  png=Buffer.from(await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=400;canvas.height=500;
   const ctx=canvas.getContext('2d'),image=ctx.createImageData(400,500);
   let seed=20261124;
   for(let i=0;i<image.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    image.data[i]=seed&255;image.data[i+1]=(seed>>>8)&255;image.data[i+2]=(seed>>>16)&255;image.data[i+3]=255;
   }
   ctx.putImageData(image,0,0);
   return canvas.toDataURL('image/png').split(',')[1];
  }),'base64');
 }finally{await p.close();}
 const doc=await PDFDocument.create(),image=await doc.embedPng(png);
 const page=doc.addPage([400,500]);page.drawImage(image,{x:0,y:0,width:400,height:500});
 const input=Buffer.from(await doc.save());
 const {data,name}=await toolDownload('/tools/compress-pdf',[{name:'scan.pdf',mimeType:'application/pdf',buffer:input}],'#scale','1');
 assert.equal(name,'compressed.pdf');
 assert.ok(data.length<input.length,'Compressed output must be smaller for noisy scan');
 const output=await PDFDocument.load(data);
 assert.equal(output.getPageCount(),1);
 assert.ok(Math.abs(output.getPage(0).getWidth()-400)<2);
 const targetPage=await pageAt('/tools/compress-pdf');
 try{
  assert.ok(input.length>200*1024,'Fixture must exceed the requested target');
  await targetPage.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib,{timeout:30000});
  await targetPage.locator('#fileInput').setInputFiles([{name:'target-scan.pdf',mimeType:'application/pdf',buffer:input}]);
  await targetPage.locator('#compressTargetKB').fill('200');
  await targetPage.locator('#scale').selectOption('1');
  await targetPage.locator('#compressPreview').check();
  let downloads=0;targetPage.on('download',()=>downloads++);
  await targetPage.locator('#runTool').click();
  await targetPage.locator('#dm-compression-preview').waitFor({state:'visible',timeout:60000});
  assert.equal(downloads,0);
  assert.equal(await targetPage.locator('#dm-compression-canvases canvas').count(),2);
  assert.match(await targetPage.locator('#dm-compression-summary').innerText(),/الصفحة الأولى|للصفحة الأولى/);
  const [download]=await Promise.all([targetPage.waitForEvent('download',{timeout:30000}),targetPage.locator('#dm-compression-download').click()]);
  const bytes=fs.readFileSync(await download.path());
  assert.ok(bytes.length<=200*1024,'Downloaded result must meet the chosen target');
  const targetDoc=await PDFDocument.load(bytes);
  assert.equal(targetDoc.getPageCount(),1);
  assert.equal(Math.round(targetDoc.getPage(0).getWidth()),400);
  assert.equal(Math.round(targetDoc.getPage(0).getHeight()),500);
  await targetPage.locator('#fileInput').setInputFiles([{name:'new-scan.pdf',mimeType:'application/pdf',buffer:input}]);
  assert.equal(await targetPage.locator('#dm-compression-preview').isVisible(),false);
  assert.equal(await targetPage.locator('#dm-compression-canvases canvas').count(),0);
 }finally{await targetPage.close();}
});
await check('Grayscale PDF returns valid pages instead of an empty or renamed image',async()=>{
 const input=await makePdf([330,510]);
 const {data,name}=await toolDownload('/tools/grayscale-pdf',[{name:'source.pdf',mimeType:'application/pdf',buffer:input}],'#scale','1');
 assert.equal(name,'grayscale.pdf');
 assert.equal((await PDFDocument.load(data)).getPageCount(),2);
});
await check('Crop PDF sets crop boxes without deleting any pages',async()=>{
 const input=await makePdf([330,510]);
 const {data,name}=await toolDownload('/tools/crop-pdf',[{name:'source.pdf',mimeType:'application/pdf',buffer:input}]);
 assert.equal(name,'cropped.pdf');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),2);
 const box=d.getPage(0).getCropBox();
 assert.ok(box.x>0&&box.y>0&&box.width<330&&box.height<420);
});
await check('Resize PDF produces genuine A4 pages',async()=>{
 const input=await makePdf([330,510]);
 const {data}=await toolDownload('/tools/resize-pdf',[{name:'source.pdf',mimeType:'application/pdf',buffer:input}],'#pageSize','a4');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),2);
 assert.ok(Math.abs(d.getPage(0).getWidth()-595.28)<2);
 assert.ok(Math.abs(d.getPage(0).getHeight()-841.89)<2);
});
await check('Watermark PDF saves modified, openable multi-page document',async()=>{
 const input=await makePdf([330,510]);
 const {data,name}=await toolDownload('/tools/watermark-pdf',[{name:'source.pdf',mimeType:'application/pdf',buffer:input}],'#watermarkText','QA DRAFT');
 assert.equal(name,'watermarked.pdf');
 const d=await PDFDocument.load(data);
 assert.equal(d.getPageCount(),2);
 assert.ok(data.length>input.length,'No additional watermark graphic embedded');
});
await check('N-up and booklet build printable PDF page layouts',async()=>{
 const input=await makePdf([330,510,380,580]);
 for(const [route,field,value,expectedName] of [
  ['/tools/n-up-pdf','#nup','2','n-up-2.pdf'],
  ['/tools/booklet-pdf',null,null,'booklet.pdf']
 ]){
  const {data,name}=await toolDownload(route,[{name:'four.pdf',mimeType:'application/pdf',buffer:input}],field,value);
  assert.equal(name,expectedName);
  const doc=await PDFDocument.load(data);
  assert.equal(doc.getPageCount(),2,'Two sheets expected from '+route);
 }
});
await check('Mix PDF interleaves source page sequences correctly',async()=>{
 const a=await makePdf([330,380]),b=await makePdf([510,570]);
 const {data}=await toolDownload('/tools/mix-pdf',[
  {name:'alpha.pdf',mimeType:'application/pdf',buffer:a},
  {name:'beta.pdf',mimeType:'application/pdf',buffer:b}]);
 const d=await PDFDocument.load(data);
 assert.deepEqual(d.getPages().map(p=>Math.round(p.getWidth())),[330,510,380,570]);
});
await check('Bates numbering and headers/footers preserve input page counts',async()=>{
 const input=await makePdf([330,510]);
 const b=await toolDownload('/tools/bates-numbering',[{name:'sample.pdf',mimeType:'application/pdf',buffer:input}],'#prefix','QA-');
 assert.equal(b.name,'bates-numbered.pdf');
 assert.equal((await PDFDocument.load(b.data)).getPageCount(),2);
 const h=await toolDownload('/tools/headers-footers',[{name:'sample.pdf',mimeType:'application/pdf',buffer:input}],'#headerText','Page {page} of {pages}');
 assert.equal(h.name,'headers-footers.pdf');
 assert.equal((await PDFDocument.load(h.data)).getPageCount(),2);
});
await check('Form inspector exports JSON and form filler preserves a text field value',async()=>{
 const source=await PDFDocument.create();
 const page=source.addPage([380,460]);
 const field=source.getForm().createTextField('FullName');
 field.addToPage(page,{x:35,y:310,width:200,height:32});
 const input=Buffer.from(await source.save());
 const files=[{name:'form.pdf',mimeType:'application/pdf',buffer:input}];
 const inspected=await toolDownload('/tools/inspect-pdf-forms',files);
 assert.equal(inspected.name,'pdf-form-fields.json');
 const parsed=JSON.parse(inspected.data.toString('utf8'));
 assert.ok(parsed.some(x=>x.name==='FullName'));
 const filled=await toolDownload('/tools/fill-pdf-form',files,'#formData',JSON.stringify({FullName:'DocMivo QA'}));
 assert.equal(filled.name,'form-filled.pdf');
 const output=await PDFDocument.load(filled.data);
 assert.equal(output.getForm().getTextField('FullName').getText(),'DocMivo QA');
});
await check('Image signature writes an actual embedded PNG into a PDF',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/sign-pdf');
 try{
  const image=Buffer.from(await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=70;c.height=35;
   const g=c.getContext('2d');g.fillStyle='#154ca7';g.fillRect(0,0,70,35);
   return c.toDataURL('image/png').split(',')[1];
  }),'base64');
  await p.locator('#fileInput').setInputFiles([
   {name:'form.pdf',mimeType:'application/pdf',buffer:input},
   {name:'signature.png',mimeType:'image/png',buffer:image}
  ]);
  await p.locator('#targetPage').fill('2');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#runTool').click()]);
  assert.equal(dl.suggestedFilename(),'signed.pdf');
  const data=fs.readFileSync(await dl.path());
  assert.equal((await PDFDocument.load(data)).getPageCount(),2);
  assert.ok(data.length>input.length,'Signature image not embedded');
 } finally {await p.close();}
});
await check('PDF to PowerPoint produces a valid PPTX ZIP with one image slide per page',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/pdf-to-powerpoint');
 try{
  await p.waitForFunction(()=>!!window.PptxGenJS&&!!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'slides.pdf',mimeType:'application/pdf',buffer:input}]);
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:45000}),p.locator('#runTool').click()]);
  assert.match(dl.suggestedFilename(),/\.pptx$/);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()));
  const slides=Object.keys(zip.files).filter(x=>/^ppt\/slides\/slide\d+\.xml$/.test(x));
  assert.equal(slides.length,2);
 }finally{await p.close();}
});

await check('PDF compression and merge guide articles are fully localized',async()=>{
 for(const route of ['/guides/compress-pdf-guide','/guides/merge-pdf-guide']){
  const p=await pageAt(route,390);
  try{
   const article=p.locator('article.prose'),links=await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    assert.ok(!(await article.innerText()).match(/\p{Script=Arabic}/u),route+' '+lang+': '+(await article.innerText()).match(/.{0,35}[\u0600-\u06ff].{0,70}/u)?.[0]);
    assert.deepEqual(await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),links);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' '+lang);
   }
   await p.locator('.dm-language').selectOption('ar');assert.match(await article.locator('h1').textContent(),/\p{Script=Arabic}/u);
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Split PDF and images-to-PDF guide articles are fully translated',async()=>{
 for(const route of ['/guides/split-pdf-guide','/guides/images-to-pdf-guide']){
  const p=await pageAt(route,390);
  try{
   const article=p.locator('article.prose');
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    const remaining=await article.evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(/\p{Script=Arabic}/u.test(n.nodeValue))out.push(n.nodeValue);return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Short tool pages have fully mapped authored text in EN FR ES',async()=>{
 const slugs=["add-image-pdf","add-margins-pdf","add-text-pdf","bates-numbering","booklet-pdf","compare-pdf","crop-pdf","duplicate-pages","edit-metadata","fill-pdf-form","flatten-pdf","headers-footers","html-to-pdf","inspect-pdf-forms","markdown-to-pdf","mix-pdf","n-up-pdf","pdf-to-powerpoint","resize-pdf","reverse-pages","text-to-pdf"];
 for(const slug of slugs){
  const p=await pageAt('/tools/'+slug,390);
  try{
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    assert.equal(await p.locator('html').getAttribute('lang'),lang,slug);
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#infoBox,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],slug+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Image and QR ad shells and isolated workspaces translate authored content',async()=>{
 for(const slug of ['image-compress','image-resize','qr-code']){
  const p=await pageAt('/ad-tool-shells/'+slug,390);
  try{
   const frame=p.frameLocator('iframe.dm-isolated-image-frame');
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    await frame.locator('html[lang='+lang+']').waitFor({state:'attached'});
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],slug+' '+lang);
    const workspace=await frame.locator('body').innerText();
    assert.ok(!/\p{Script=Arabic}/u.test(workspace),slug+' isolated '+lang+': '+workspace);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Core PDF tool authored content is fully localized',async()=>{
 for(const route of ['/tools/compress-pdf','/tools/merge-pdf','/tools/split-pdf','/tools/grayscale-pdf','/tools/remove-blank-pages','/tools/pdf-info','/ad-tool-shells/merge-pdf','/ad-tool-shells/split-pdf']){
  const p=await pageAt(route,390);
  try{
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    await p.waitForFunction(l=>document.documentElement.lang===l&&!document.documentElement.dataset.localePending,lang);
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Text extraction and OCR authored content are localized in EN FR ES',async()=>{
 for(const route of ['/tools/extract-text','/tools/ocr-pdf']){
  const p=await pageAt(route,390);
  try{
   if(route==='/tools/extract-text'){
    const arabicContent=await p.locator('main').innerText();
    assert.match(arabicContent,/طبقة النص المخزنة داخل PDF/);
    assert.doesNotMatch(arabicContent,/تحويل مستند ممسوح ضوئيًا إلى نص/);
   }
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    await p.waitForFunction(l=>document.documentElement.lang===l&&!document.documentElement.dataset.localePending,lang);
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,#ocrReviewText,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
   if(route==='/tools/ocr-pdf'){
    const refs=await p.evaluate(()=>({
     staticLocales:document.querySelector('script[src*="site-static-locales.js"]')?.getAttribute('src'),
     localeRuntime:document.querySelector('script[src*="site-localization.js"]')?.getAttribute('src'),
     localeBoot:document.querySelector('script[src*="locale-boot.js"]')?.getAttribute('src'),
     experience:document.querySelector('script[src*="experience.js"]')?.getAttribute('src'),
     localeCss:document.querySelector('link[href*="locale-boot.css"]')?.getAttribute('href')
    }));
    for(const [asset,url] of Object.entries(refs))assert.match(url||'',/\?release=[a-f0-9]{64}$/,asset+' must be release-versioned');
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Rotate PDF and images-to-PDF authored content is fully translated',async()=>{
 for(const route of ['/tools/rotate-pdf','/ad-tool-shells/rotate-pdf','/tools/images-to-pdf']){
  const p=await pageAt(route,390);
  try{
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('PDF privacy and metadata guides and removal tool translate authored content',async()=>{
 for(const route of ['/guides/pdf-privacy-guide','/guides/metadata-pdf-guide','/tools/remove-metadata']){
  const p=await pageAt(route,390);
  try{
   const scope=p.locator(route.startsWith('/guides/')?'article.prose':'main');
   if(route==='/tools/remove-metadata')await p.waitForFunction(()=>!!window.DocMivoStaticLocale,{timeout:15000});
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    if(lang==='en'&&route==='/tools/remove-metadata')await p.waitForURL('**/en/tools/remove-metadata',{waitUntil:'domcontentloaded'});
    if(lang==='fr'&&route==='/tools/remove-metadata')await p.waitForURL('**/tools/remove-metadata?lang=fr',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(l=>document.documentElement.lang===l&&!document.documentElement.dataset.localePending&&!!window.DocMivoStaticLocale,lang);
    const remaining=await scope.evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('PDF image export guide and all three tool pages translate authored content',async()=>{
 for(const route of ['/guides/pdf-to-jpg-guide','/tools/pdf-to-jpg','/tools/pdf-to-png','/tools/pdf-to-webp']){
  const p=await pageAt(route,390);
  try{
   const scope=p.locator(route.startsWith('/guides/')?'article.prose':'main');
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    const remaining=await scope.evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Numbering, comparison, booklet and forms guides and numbering tool translate authored content',async()=>{
 for(const route of ['/guides/bates-numbering-guide','/guides/pdf-page-numbers-guide','/tools/page-numbers','/guides/compare-pdf-guide','/guides/n-up-booklet-guide','/guides/pdf-forms-guide']){
  const p=await pageAt(route,390);
  try{
   const scope=p.locator(route.startsWith('/guides/')?'article.prose':'main');
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    const remaining=await scope.evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],route+' '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Searchable OCR guide translates all authored content',async()=>{
 const p=await pageAt('/guides/searchable-ocr-guide',390);
 try{
  for(const lang of ['en','fr','es']){
   await p.locator('.dm-language').selectOption(lang);
   const remaining=await p.locator('article.prose').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,textarea,#fileList,#status,#result,.dm-language-notice,.dm-preferences')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
   assert.deepEqual(remaining,[],lang);
  }
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Guide index titles and descriptions are localized in EN FR ES',async()=>{
 const p=await pageAt('/guides',390);
 try{
  await p.locator('.dm-language').waitFor({state:'visible'});
  const links=p.locator('main a[href^="/guides/"]');
  for(const lang of ['en','fr','es']){
   await p.locator('.dm-language').selectOption(lang);
   await p.waitForFunction(l=>document.documentElement.lang===l&&!document.documentElement.dataset.localePending,lang);
   const remaining=await links.evaluateAll(els=>els.map(e=>e.innerText).filter(s=>/\p{Script=Arabic}/u.test(s)));
   assert.deepEqual(remaining,[],lang+' guide links');
  }
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('QR and image guides translate every article paragraph in EN FR ES',async()=>{
 for(const route of ['/guides/qr-code-guide','/guides/image-optimization-guide']){
  const p=await pageAt(route,390);
  try{
   await p.locator('.dm-language').waitFor({state:'visible'});
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    await p.waitForFunction(l=>document.documentElement.lang===l,lang);
    const untranslated=await p.locator('.v17-intro,.v17-content').evaluateAll(els=>els.flatMap(e=>[e.innerText]).filter(s=>/\p{Script=Arabic}/u.test(s)));
    assert.deepEqual(untranslated,[],route+' '+lang);
    assert.ok(await p.locator('[data-editorial-wave3]').count());
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' '+lang);
   }
   await p.locator('.dm-language').selectOption('ar');assert.match(await p.locator('h1').textContent(),/\p{Script=Arabic}/u);
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Isolated QR runtime validation and download follow selected language',async()=>{
 for(const [lang,expected,ok] of [['en','Enter a valid URL','QR code generated'],['fr','Saisissez une URL valide','QR code généré'],['es','Introduce una URL válida','Código QR generado']]){
  const p=await pageAt('/isolated-tools/qr-code?lang='+lang,390);
  try{
   await p.waitForFunction(l=>document.documentElement.lang===l&&!!window.DocMivoImageLocale,lang);
   const status=p.locator('#qrStatus');
   // Submit directly to exercise application validation instead of native required-field validation.
   await p.locator('#qrForm').evaluate(el=>el.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
   assert.ok((await status.innerText()).includes(expected));
   await p.locator('#qrMode').selectOption('text');
   await p.locator('[name="text"]').fill('اختبار QR 123');
   await p.locator('#qrGenerate').click();
   assert.ok((await status.innerText()).includes(ok));
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#qrDownloadPng').click()]);
   assert.ok(fs.readFileSync(await d.path()).subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
  }finally{await p.close()}
 }
});
await check('QR and image optimization guides are linked, indexable and usable on mobile',async()=>{
 const hub=await pageAt('/guides',390);
 try{
  assert.ok(await hub.locator('a[href="/guides/qr-code-guide"]').count());
  assert.ok(await hub.locator('a[href="/guides/image-optimization-guide"]').count());
 }finally{await hub.close();}
 for(const [route,marker] of [['/guides/qr-code-guide','data-editorial-wave3="qr-code"'],['/guides/image-optimization-guide','data-editorial-wave3="image-optimization"']]){
  const p=await pageAt(route,390);
  try{
   assert.ok((await p.locator('h1').innerText()).length>12);
   assert.ok(await p.locator('[data-editorial-wave3]').count());
   assert.equal(await p.locator('meta[name="robots"][content*="noindex"]').count(),0);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false,'Horizontal overflow on '+route);
  }finally{await p.close();}
 }
});

await check('Page selection tools translate authored content and isolated workspace labels',async()=>{
 for(const slug of ['delete-pages','extract-pages','reorder-pages']){
  const p=await pageAt('/ad-tool-shells/'+slug,390);
  try{
   const frame=p.frameLocator('iframe.dm-isolated-image-frame');
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    await frame.locator('html[lang='+lang+']').waitFor({state:'attached'});
    const remaining=await p.locator('main').evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(!n.parentElement.closest('script,style,pre,code,.dm-language-notice')&&/\p{Script=Arabic}/u.test(n.nodeValue.trim()))out.push(n.nodeValue.trim());return out;});
    assert.deepEqual(remaining,[],slug+' '+lang);
    assert.ok(!/\p{Script=Arabic}/u.test(await frame.locator('body').innerText()),slug+' isolated '+lang);
   }
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Sandboxed PDF workspace follows parent language without losing selected file or page range',async()=>{
 const p=await pageAt('/');
 try{
  await p.locator('.dm-language').selectOption('en');
  await p.waitForURL('**/en',{waitUntil:'domcontentloaded'});
  await p.goto(BASE+'/ad-tool-shells/extract-pages',{waitUntil:'domcontentloaded'});
  const frame=p.frameLocator('iframe.dm-isolated-image-frame');
  await frame.locator('html[lang=en]:not([data-locale-pending])').waitFor({state:'attached'});
  assert.equal(await p.evaluate(()=>{try{void document.querySelector('iframe').contentWindow.document;return false}catch(e){return e.name==='SecurityError'}}),true);
  await frame.locator('#fileInput').setInputFiles([{name:'locale-preserve.pdf',mimeType:'application/pdf',buffer:await makePdf([330,420])}]);
  await frame.locator('#pageRanges').fill('2');
  for(const [lang,ready] of [['fr','Réglez les options'],['es','Ajusta las opciones'],['en','Set the options']]){
   await p.locator('.dm-language').selectOption(lang);
   await frame.locator('html[lang='+lang+']').waitFor({state:'attached'});
   assert.equal(await frame.locator('#pageRanges').inputValue(),'2');
   assert.match(await frame.locator('#fileList').innerText(),/locale-preserve\.pdf/);
   assert.ok((await frame.locator('#status').textContent()).includes(ready));
  }
  const [d]=await Promise.all([p.waitForEvent('download'),frame.locator('#runTool').click()]);
  const pdf=await PDFDocument.load(fs.readFileSync(await d.path()));
  assert.deepEqual(pdf.getPages().map(x=>x.getWidth()),[420]);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('Isolated PDF processing status follows selected language and preserves document output',async()=>{
 for(const [lang,ready,success] of [['en','Set the options','Completed successfully. Pages: 1'],['fr','Réglez les options','Opération réussie. Pages : 1'],['es','Ajusta las opciones','Proceso completado. Páginas: 1']]){
  const p=await pageAt('/isolated-tools/extract-pages?lang='+lang);
  try{
   await p.waitForFunction(l=>document.documentElement.lang===l&&!!window.DocMivoRuntimeLocale,lang);
   const source=await makePdf([330,420]);
   await p.locator('#fileInput').setInputFiles([{name:'ملف-test.pdf',mimeType:'application/pdf',buffer:source}]);
   assert.ok((await p.locator('#status').textContent()).includes(ready));
   assert.match(await p.locator('#fileList').textContent(),/ملف-test\.pdf/);
   await p.locator('#pageRanges').fill('1');
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#runTool').click()]);
   assert.equal((await PDFDocument.load(fs.readFileSync(await d.path()))).getPageCount(),1);
   await p.waitForFunction(s=>document.getElementById('status').textContent===s,success);
  }finally{await p.close()}
 }
});
await check('OCR guide article is translated and preserves technical examples and limitations',async()=>{
 const p=await pageAt('/guides/ocr-guide',390);
 try{
  const article=p.locator('article.prose'),links=await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
  const samples=await article.locator('code').allTextContents();
  for(const lang of ['en','fr','es']){
   await p.locator('.dm-language').selectOption(lang);
   const text=await article.innerText();
   const remaining=await article.evaluate(el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())if(/\p{Script=Arabic}|؟/u.test(n.nodeValue))out.push(n.nodeValue);return out;});
   assert.deepEqual(remaining,[],lang+' untranslated text nodes');
   assert.match(text,/TXT/);
   assert.deepEqual(await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),links);
   assert.deepEqual(await article.locator('code').allTextContents(),samples);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
  await p.locator('.dm-language').selectOption('ar');
  assert.match(await article.locator('h1').textContent(),/\p{Script=Arabic}/u);
 }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
});
await check('OCR smart mode extracts embedded text from every PDF page to TXT',async()=>{
 const input=await makePdf([330,510]);
 const {data,name}=await toolDownload('/tools/ocr-pdf',[{name:'text-layer.pdf',mimeType:'application/pdf',buffer:input}],'#ocrStrategy','smart');
 assert.equal(name,'ocr-text.txt');
 const output=data.toString('utf8');
 assert.match(output,/Page 1 \(embedded text\)/);
 assert.match(output,/DOCMIVO PAGE 1/);
 assert.match(output,/Page 2 \(embedded text\)/);
 assert.match(output,/DOCMIVO PAGE 2/);
});
await check('V20 Excel sparse-grid export preserves real cell addresses',async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([595,842]);
 const expected=[['Item','Qty','Price'],['Pencil','','2.50'],['','12','3.00'],['Book','4',''],['Notebook','3','10.00']];
 expected.forEach((row,r)=>row.forEach((value,col)=>{if(value)page.drawText(value,{x:40+col*175,y:780-r*36,size:12,font})}));
 const p=await pageAt('/tools/pdf-to-excel');
 try{
  await p.locator('#file').setInputFiles({name:'sparse-grid.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
  await p.locator('#run').click();
  await p.waitForFunction(()=>!document.getElementById('download').disabled,{},{timeout:30000});
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('xl/worksheets/sheet1.xml').async('string');
  const actual=await p.evaluate(source=>{
   const d=new DOMParser().parseFromString(source,'application/xml');
   if(d.querySelector('parsererror'))throw Error('Invalid worksheet XML');
   const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
   return [...d.getElementsByTagNameNS(ns,'c')].map(c=>[c.getAttribute('r'),c.getAttribute('t'),c.getElementsByTagNameNS(ns,'t')[0]?.textContent]);
  },xml);
  assert.deepEqual(actual,expected.flatMap((row,r)=>row.flatMap((value,col)=>value?[[String.fromCharCode(65+col)+(r+1),'inlineStr',value]]:[])));
 }finally{await p.close()}
});
await check('V20 Excel independent table blocks preserve sparse cell addresses',async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([595,842]);
 for(const [text,x,y] of [['Item',40,780],['Quantity',215,780],['Price',390,780],['Pencil',40,744],['2.50',390,744],['Notebook',40,708],['3',215,708],['10.00',390,708],['Code',40,600],['Amount',300,600],['00123',40,564],['1250.75',300,564]])page.drawText(text,{x,y,font,size:12});
 const p=await pageAt('/tools/pdf-to-excel');
 try{
  await p.locator('#file').setInputFiles({name:'two-tables.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('xl/worksheets/sheet1.xml').async('string');
  const cells=await p.evaluate(source=>{
   const doc=new DOMParser().parseFromString(source,'application/xml');
   if(doc.querySelector('parsererror'))throw Error('Invalid XML');
   const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
   return [...doc.getElementsByTagNameNS(ns,'c')].map(c=>[c.getAttribute('r'),c.getElementsByTagNameNS(ns,'t')[0].textContent]);
  },xml);
  assert.deepEqual(cells,[['A1','Item'],['B1','Quantity'],['C1','Price'],['A2','Pencil'],['C2','2.50'],['A3','Notebook'],['B3','3'],['C3','10.00'],['A4','Code'],['B4','Amount'],['A5','00123'],['B5','1250.75']]);
 }finally{await p.close()}
});
await check('V20 Word serializer creates directional paragraphs and preserves mixed text in DOCX',async()=>{
 const p=await pageAt('/tools/pdf-to-word');
 try{
  await p.waitForFunction(()=>!!globalThis.JSZip);
  const expected=['Invoice رقم الفاتورة','رقم الفاتورة INV 2026','00042\t1250.75'];
  const bytes=await p.evaluate(async input=>{
   const {makeDocx}=await import('/assets/js/pdf-office-core.mjs');
   return Array.from(await makeDocx([input.slice(0,2).join('\n'),input[2]],globalThis.JSZip));
  },expected);
  const zip=await JSZip.loadAsync(Buffer.from(bytes),{checkCRC32:true});
  const xml=await zip.file('word/document.xml').async('string');
  const observed=await p.evaluate(source=>{
   const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
   const doc=new DOMParser().parseFromString(source,'application/xml');
   if(doc.querySelector('parsererror'))throw Error('Invalid DOCX XML');
   return [...doc.getElementsByTagNameNS(ns,'p')].filter(p=>p.getElementsByTagNameNS(ns,'t').length).map(p=>{
    const bidi=p.getElementsByTagNameNS(ns,'bidi')[0];
    const text=[...p.getElementsByTagNameNS(ns,'r')[0].children].map(n=>n.localName==='tab'?'\t':n.textContent).join('');
    return {text,direction:bidi.getAttributeNS(ns,'val')==='0'?'ltr':'rtl'};
   });
  },xml);
  assert.deepEqual(observed,expected.map((text,i)=>({text,direction:i===1?'rtl':'ltr'})));
 }finally{await p.close()}
});
await check('V20 editable Word tables preserve sparse cells and fallback pages',async()=>{
 const p=await pageAt('/tools/pdf-to-word');
 try{
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),first=doc.addPage([595,842]),second=doc.addPage([595,842]);
  const expected=[['Item','Quantity','Price'],['Pencil','','2.50'],['Folder','00342','8.00'],['Notebook','3','10.00']];
  first.drawText('Invoice summary',{x:40,y:835,font,size:12});
  expected.forEach((row,i)=>row.forEach((v,j)=>{if(v)first.drawText(v,{x:40+j*175,y:780-i*36,font,size:12})}));
  first.drawText('Payment due next week',{x:40,y:580,font,size:12});
  second.drawText('Original paragraph only',{x:40,y:780,font,size:12});
  await p.locator('#writing-language').selectOption('en');
  await p.locator('#file').setInputFiles({name:'table-and-text.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
  await p.locator('#word-mode').selectOption('tables');
  assert.equal(await p.locator('#reading-order').isDisabled(),true);
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);
  assert.match(await p.locator('#conversion-image-notice').textContent(),/Pages converted to editable tables: 1\/2/);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('word/document.xml').async('string');
  const actual=await p.evaluate(source=>{
   const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
   const doc=new DOMParser().parseFromString(source,'application/xml');
   if(doc.querySelector('parsererror'))throw Error('Invalid XML');
   const tables=[...doc.getElementsByTagNameNS(ns,'tbl')];
   return tables.map(t=>[...t.getElementsByTagNameNS(ns,'tr')].map(r=>[...r.getElementsByTagNameNS(ns,'tc')].map(c=>[...c.getElementsByTagNameNS(ns,'t')].map(t=>t.textContent).join(''))));
  },xml);
  assert.deepEqual(actual,[expected]);assert.match(xml,/Original paragraph only/);
  assert.ok(xml.indexOf('Invoice summary')<xml.indexOf('<w:tbl>'));assert.ok(xml.indexOf('Payment due next week')>xml.indexOf('</w:tbl>'));
  await p.locator('#word-mode').selectOption('text');assert.equal(await p.locator('#download').isDisabled(),true);
  assert.equal(await p.locator('#conversion-image-notice').isVisible(),false);
 }finally{await p.close()}
});
await check('V20 hybrid Word includes rendered pages and a separate editable appendix',async()=>{
 const p=await pageAt('/tools/pdf-to-word');
 try{
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
  const first=doc.addPage([400,600]);first.drawText('INVOICE 00042',{x:20,y:550,font,size:16});
  const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=24;const ctx=c.getContext('2d');ctx.fillStyle='#345678';ctx.fillRect(0,0,32,24);return c.toDataURL('image/png').split(',')[1]}),'base64');
  const image=await doc.embedPng(png),second=doc.addPage([600,400]);second.drawImage(image,{x:0,y:0,width:600,height:400});
  await p.locator('#writing-language').selectOption('en');
  await p.locator('#file').setInputFiles({name:'hybrid.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
  await p.locator('#word-mode').selectOption('hybrid');
  assert.equal(await p.locator('#reading-order').isDisabled(),false);
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled,{}, {timeout:45000});
  assert.match(await p.locator('#status').textContent(),/Some pages need OCR/);
  assert.match(await p.locator('#result').textContent(),/INVOICE 00042/);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('word/document.xml').async('string');
  assert.equal((xml.match(/<w:drawing>/g)||[]).length,2);
  assert.ok(zip.file('word/media/page-1.png'));assert.ok(zip.file('word/media/page-2.png'));
  assert.ok(xml.indexOf('Editable text appendix')>xml.lastIndexOf('</w:drawing>'));
  assert.match(xml,/INVOICE 00042/);assert.match(xml,/No selectable text on this page\./);
  await p.locator('#word-mode').selectOption('text');
  assert.equal(await p.locator('#download').isDisabled(),true);
 }finally{await p.close()}
});
await check('V20 visual Word exports actual page images, including rotated scans, and clears stale output',async()=>{
 const p=await pageAt('/tools/pdf-to-word');
 try{
  const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=40;c.height=30;const ctx=c.getContext('2d');ctx.fillStyle='#346789';ctx.fillRect(0,0,40,30);return c.toDataURL('image/png').split(',')[1]}),'base64');
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),im=await doc.embedPng(png);
  const first=doc.addPage([400,600]);first.drawText('VISIBLE TEXT',{x:20,y:550,font,size:16});
  const second=doc.addPage([600,400]);second.drawImage(im,{x:0,y:0,width:600,height:400});
  const bytes=Buffer.from(await doc.save());
  await p.locator('#writing-language').selectOption('en');
  await p.locator('#file').setInputFiles({name:'visual.pdf',mimeType:'application/pdf',buffer:bytes});
  assert.equal(await p.locator('#word-mode').inputValue(),'text');
  await p.locator('#word-mode').selectOption('visual');assert.equal(await p.locator('#reading-order').isDisabled(),true);
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled,{}, {timeout:45000});
  assert.match(await p.locator('#status').textContent(),/Text is not editable/);
  assert.equal(await p.locator('#copy').isDisabled(),true);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('word/document.xml').async('string'),rels=await zip.file('word/_rels/document.xml.rels').async('string');
  assert.equal((xml.match(/<w:drawing>/g)||[]).length,2);assert.match(xml,/w:orient="landscape"/);
  assert.match(rels,/media\/page-1.png/);assert.match(rels,/media\/page-2.png/);
  assert.doesNotMatch(xml,/VISIBLE TEXT/);
  const images=await Promise.all([1,2].map(n=>zip.file('word/media/page-'+n+'.png').async('base64')));
  const observed=await p.evaluate(async images=>{
   const out=[];for(const image of images){const im=new Image();im.src='data:image/png;base64,'+image;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);out.push({width:c.width,height:c.height,pixel:[...ctx.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data]});}return out;
  },images);
  assert.equal(observed[0].height>observed[0].width,true);assert.equal(observed[1].width>observed[1].height,true);
  assert.deepEqual(observed[1].pixel,[52,103,137,255]);
  await p.locator('#word-mode').selectOption('text');assert.equal(await p.locator('#download').isDisabled(),true);assert.equal(await p.locator('#reading-order').isDisabled(),false);
  const tooLong=await PDFDocument.create();for(let i=0;i<21;i++)tooLong.addPage([200,300]);
  await p.locator('#word-mode').selectOption('visual');await p.locator('#file').setInputFiles({name:'too-long.pdf',mimeType:'application/pdf',buffer:Buffer.from(await tooLong.save())});
  await p.locator('#run').click();await p.waitForFunction(()=>document.getElementById('status').textContent.includes('20 pages'));
  assert.equal(await p.locator('#download').isDisabled(),true);
 }finally{await p.close()}
});
await check('V20 Office exports report detected raster images and invalidate inspection on file change',async()=>{
 const p=await pageAt('/tools/pdf-to-word');
 try{
  const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=32;c.height=24;const ctx=c.getContext('2d');ctx.fillStyle='#345678';ctx.fillRect(0,0,32,24);return c.toDataURL('image/png').split(',')[1]}),'base64');
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),im=await doc.embedPng(png);
  for(let n=1;n<=2;n++){
   const pg=doc.addPage([595,842]);pg.drawText('PAGE '+n+' SELECTABLE TEXT',{x:40,y:780,font,size:12});
   if(n===2)pg.drawImage(im,{x:40,y:600,width:160,height:120});
  }
  const bytes=Buffer.from(await doc.save());
  await p.locator('#writing-language').selectOption('en');
  await p.locator('#file').setInputFiles({name:'image-and-text.pdf',mimeType:'application/pdf',buffer:bytes});
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);
  assert.match(await p.locator('#conversion-image-notice').textContent(),/Text export does not include images or other visual elements\./);
  assert.match(await p.locator('#conversion-image-notice').textContent(),/Raster images detected on pages: 2$/);
  await p.locator('#writing-language').selectOption('fr');
  assert.match(await p.locator('#conversion-image-notice').textContent(),/Images matricielles détectées aux pages : 2/);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
  const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
  const xml=await zip.file('word/document.xml').async('string');
  assert.match(xml,/PAGE 1 SELECTABLE TEXT/);assert.match(xml,/PAGE 2 SELECTABLE TEXT/);
  assert.equal(Object.keys(zip.files).some(n=>n.startsWith('word/media/')),false);
  await p.locator('#word-mode').selectOption('visual');
  assert.equal(await p.locator('#conversion-image-notice').isVisible(),false);
  assert.equal(await p.locator('#download').isDisabled(),true);
  await p.locator('#run').click();await p.waitForFunction(()=>!document.getElementById('download').disabled);
  assert.equal(await p.locator('#conversion-image-notice').isVisible(),false);
  assert.equal(await p.locator('#copy').isDisabled(),true);
  await p.locator('#word-mode').selectOption('text');
  await p.locator('#file').setInputFiles({name:'replacement.pdf',mimeType:'application/pdf',buffer:bytes});
  assert.equal(await p.locator('#conversion-image-notice').isVisible(),false);
  assert.equal(await p.locator('#download').isDisabled(),true);
 }finally{await p.close()}
});
await check('V20 partial PDF text extraction warns about pages without selectable text',async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 const a=doc.addPage([595,842]);a.drawText('First line',{x:40,y:780,font,size:12});a.drawText('Second line',{x:40,y:740,font,size:12});
 doc.addPage([595,842]);const b=doc.addPage([595,842]);b.drawText('Third page 00042',{x:40,y:780,font,size:12});
 const bytes=Buffer.from(await doc.save());
 for(const slug of ['pdf-to-word','pdf-to-excel','pdf-to-markdown']){
  const p=await pageAt('/tools/'+slug);
  try{
   await p.locator('#writing-language').selectOption('en');
   await p.locator('#file').setInputFiles({name:'partial.pdf',mimeType:'application/pdf',buffer:bytes});
   await p.locator('#run').click();
   await p.waitForFunction(()=>!document.getElementById('download').disabled);
   assert.match(await p.locator('#status').textContent(),/Some pages contain no selectable text/);
   assert.match(await p.locator('#result').textContent(),/Third page 00042/);
   if(slug==='pdf-to-word'){
    const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
    const zip=await JSZip.loadAsync(fs.readFileSync(await dl.path()),{checkCRC32:true});
    const xml=await zip.file('word/document.xml').async('string');
    assert.equal((xml.match(/w:type="page"/g)||[]).length,2);
    assert.match(xml,/First line/);assert.match(xml,/Second line/);
   }
  }finally{await p.close()}
 }
});
await check('OCR review allows local editing before download and clears old results on file change',async()=>{
 const input=await makePdf([330,510]);
 const p=await pageAt('/tools/ocr-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib,{timeout:30000});
  await p.locator('#fileInput').setInputFiles([{name:'review.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#ocrReviewBeforeDownload').check();
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#runTool').click();
  await p.locator('#ocrReviewPanel').waitFor({state:'visible',timeout:30000});
  assert.equal(downloads,0);
  assert.match(await p.locator('#ocrReviewText').inputValue(),/DOCMIVO PAGE 1/);
  const corrected='نص عربي بعد المراجعة — corrected 123';
  await p.locator('#ocrReviewText').fill(corrected);
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#ocrReviewDownload').click()]);
  assert.equal(fs.readFileSync(await download.path(),'utf8'),corrected);
  await p.locator('#fileInput').setInputFiles([{name:'new.pdf',mimeType:'application/pdf',buffer:input}]);
  assert.equal(await p.locator('#ocrReviewPanel').isVisible(),false);
  assert.equal(await p.locator('#ocrReviewText').inputValue(),'');
 }finally{await p.close();}
});
await check('V20 experimental OCR suggestion preserves and restores the original',async()=>{
 const p=await pageAt('/tools/ocr-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib&&!!window.Tesseract?.createWorker,{timeout:45000});
  const png=Buffer.from(await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=240;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,1200,240);
   ctx.font='bold 64px Arial, sans-serif';ctx.direction='rtl';ctx.textAlign='right';ctx.fillStyle='#000';
   ctx.fillText('رقم الفاتورة INV 2026',1160,145);return canvas.toDataURL('image/png').split(',')[1];
  }),'base64');
  const doc=await PDFDocument.create(),pg=doc.addPage([595,842]),im=await doc.embedPng(png);
  pg.drawImage(im,{x:40,y:600,width:515,height:103});
  const buffer=Buffer.from(await doc.save());
  await p.locator('#fileInput').setInputFiles([{name:'mixed.pdf',mimeType:'application/pdf',buffer}]);
  assert.equal(await p.locator('#ocrBidiDirection').inputValue(),'off');
  await p.locator('#ocrLang').selectOption('ara+eng');await p.locator('#ocrStrategy').selectOption('force');
  await p.locator('#ocrDetail').selectOption('balanced');await p.locator('#ocrLayout').selectOption('line');
  await p.locator('#ocrBidiDirection').selectOption('rtl');
  let downloads=0;p.on('download',()=>downloads++);
  await p.locator('#runTool').click();await p.locator('#ocrCandidatePanel').waitFor({state:'visible',timeout:120000});
  const original=await p.locator('#ocrReviewText').inputValue(),suggestion=await p.locator('#ocrCandidateText').inputValue();
  assert.equal(downloads,0);
  assert.equal(parseOcrOutput(suggestion)[0].text,'رقم الفاتورة INV 2026');
  assert.notEqual(original,suggestion);
  await p.locator('#ocrApplyCandidate').click();assert.equal(await p.locator('#ocrReviewText').inputValue(),suggestion);
  await p.locator('#ocrRestoreOriginal').click();assert.equal(await p.locator('#ocrReviewText').inputValue(),original);
  await p.locator('#fileInput').setInputFiles([{name:'new.pdf',mimeType:'application/pdf',buffer}]);
  assert.equal(await p.locator('#ocrCandidateText').inputValue(),'');assert.equal(await p.locator('#ocrCandidatePanel').isVisible(),false);
 }finally{await p.close()}
});
await check('OCR force mode recognizes a clear English scan and exports TXT',async()=>{
 const p=await pageAt('/tools/ocr-pdf');
 try{
  await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib&&!!window.Tesseract?.createWorker,{timeout:45000});
  const png=Buffer.from(await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=250;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1000,250);
   ctx.fillStyle='#000000';ctx.font='bold 64px Arial';ctx.fillText('DOCMIVO OCR TEST 12345',30,150);
   return canvas.toDataURL('image/png').split(',')[1];
  }),'base64');
  const doc=await PDFDocument.create(),page=doc.addPage([595,842]),image=await doc.embedPng(png);
  page.drawImage(image,{x:40,y:600,width:515,height:129});
  const input=Buffer.from(await doc.save());
  await p.locator('#fileInput').setInputFiles([{name:'scanned.pdf',mimeType:'application/pdf',buffer:input}]);
  await p.locator('#ocrLang').selectOption('eng');
  await p.locator('#ocrStrategy').selectOption('force');
  await p.locator('#ocrDetail').selectOption('fast');
  await p.locator('#ocrLayout').selectOption('line');
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:120000}),p.locator('#runTool').click()]);
  assert.equal(download.suggestedFilename(),'ocr-text.txt');
  const output=fs.readFileSync(await download.path()).toString('utf8').toUpperCase();
  assert.match(output,/DOCMIVO/);
  assert.match(output,/12345/);
 }finally{await p.close();}
});

import {scanCases,scoreTranscript,parseOcrOutput} from './ocr-quality-metrics.mjs';
import {parseTsvWords,geometryCandidate} from './ocr-bidi-diagnostics.mjs';
// V20 diagnostic OCR benchmark. Quality thresholds are not certified yet.
// Report dependency failures separately; never substitute a fabricated transcript.
await check('V20 OCR diagnostic benchmark records measured CER and WER',async()=>{
 const {createHash}=await import('node:crypto');
 const results=[];
 for(const c of scanCases){
  const row={id:c.id,language:c.language,layout:c.layout||'line',expected:c.text,fontSize:c.fontSize,status:'unmeasured'},start=Date.now();
  let p;
  try{
   p=await pageAt('/tools/ocr-pdf');
   await p.waitForFunction(()=>!!window.PDFLib&&!!window.pdfjsLib&&!!window.Tesseract?.createWorker,{timeout:45000});
   // Capture TSV from the same recognition call. This hook exists only in synthetic QA.
   await p.evaluate(()=>{
    const original=window.Tesseract.createWorker;
    window.__ocrQaTsv=null;
    window.Tesseract.createWorker=async function(...args){
     const worker=await original.apply(this,args),recognize=worker.recognize.bind(worker);
     worker.recognize=async (image,options,output,...rest)=>{
      const result=await recognize(image,options,{...output,tsv:true},...rest);
      window.__ocrQaTsv=result?.data?.tsv??null;return result;
     };
     return worker;
    };
   });
   const image=await p.evaluate(({text,fontSize,direction})=>{
    const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=240;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.font='bold '+fontSize+'px Arial, sans-serif';ctx.direction=direction;ctx.textAlign=direction==='rtl'?'right':'left';
    ctx.fillStyle='#000';ctx.fillText(text,direction==='rtl'?1160:40,145);
    return canvas.toDataURL('image/png').split(',')[1];
   },c);
   const png=Buffer.from(image,'base64'),doc=await PDFDocument.create(),page=doc.addPage([595,842]),embedded=await doc.embedPng(png);
   page.drawImage(embedded,{x:40,y:600,width:515,height:103});
   const input=Buffer.from(await doc.save());
   row.imageSha256=createHash('sha256').update(png).digest('hex');
   row.inputSha256=createHash('sha256').update(input).digest('hex');
   await p.locator('#fileInput').setInputFiles([{name:c.id+'.pdf',mimeType:'application/pdf',buffer:input}]);
   await p.locator('#ocrLang').selectOption(c.language);await p.locator('#ocrStrategy').selectOption('force');
   await p.locator('#ocrDetail').selectOption('balanced');await p.locator('#ocrLayout').selectOption(row.layout);
   const [download]=await Promise.all([p.waitForEvent('download',{timeout:120000}),p.locator('#runTool').click()]);
   assert.equal(download.suggestedFilename(),'ocr-text.txt');
   const bytes=fs.readFileSync(await download.path()),pages=parseOcrOutput(bytes.toString('utf8'));
   assert.equal(pages.length,1);assert.equal(pages[0].page,1);assert.equal(pages[0].mode,'OCR');
   row.metrics=scoreTranscript(c.text,pages[0].text);
   const tsv=await p.evaluate(()=>window.__ocrQaTsv);
   const lines=parseTsvWords(tsv);
   row.geometry={lines,candidate:geometryCandidate(lines,c.direction)};
   if(row.geometry.candidate.status==='candidate')row.geometry.metrics=scoreTranscript(c.text,row.geometry.candidate.text);
   row.direction=c.direction;
row.outputSha256=createHash('sha256').update(bytes).digest('hex');row.status='measured';
  }catch(error){row.status='execution-error';row.error=String(error);if(p)row.uiStatus=await p.locator('#status').textContent({timeout:2000}).catch(()=>null);}
  finally{row.elapsedMs=Date.now()-start;if(p)await p.close();results.push(row);}
 }
 fs.writeFileSync(path.join(OUT,'ocr-quality-benchmark.json'),JSON.stringify({schema:1,normalization:'NFC + collapsed whitespace; case, letters, punctuation, numbers and order retained',certification:'not-certified',results},null,2)+'\n');
 console.log('OCR DIAGNOSTIC '+JSON.stringify(results.map(r=>({id:r.id,status:r.status,cer:r.metrics?.cer,wer:r.metrics?.wer,geometry:r.geometry?.candidate.status,geometryCer:r.geometry?.metrics?.cer,geometryWer:r.geometry?.metrics?.wer,error:r.error}))));
 assert.equal(results.length,scanCases.length);
 const mixed=results.filter(r=>r.expected==='رقم الفاتورة INV 2026'&&r.imageSha256);
 assert.equal(new Set(mixed.map(r=>r.imageSha256)).size,mixed.length?1:0,'Bilingual configurations must use identical raster input');
 // Keep existing English OCR regression strict; diagnostic rows cannot confer certification.
});

await check('Legal, support and about articles are fully localized without changing links',async()=>{
 for(const route of ['/terms','/contact','/about','/privacy','/cookies']){
  const p=await pageAt(route,390);
  try{
   await p.locator('.dm-language').waitFor({state:'visible'});
   const article=p.locator('article.prose'),links=await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
   for(const lang of ['en','fr','es']){
    await p.locator('.dm-language').selectOption(lang);
    assert.ok(!(await article.innerText()).match(/\p{Script=Arabic}/u),route+' '+lang+': '+(await article.innerText()).match(/.{0,35}[\u0600-\u06ff].{0,70}/u)?.[0]);
    assert.deepEqual(await article.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),links);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   }
   await p.locator('.dm-language').selectOption('ar');assert.match(await article.locator('h1').textContent(),/\p{Script=Arabic}/u);
  }finally{await p.evaluate(()=>localStorage.removeItem('docmivo.language'));await p.close()}
 }
});
await check('Commercial pages preserve shared language and dark theme on mobile',async()=>{
 const p=await pageAt('/account?lang=en',390);
 try{
  await p.locator('#dm-commercial-language').waitFor({state:'visible'});
  await chooseSharedTheme(p,'#dm-commercial-theme','dark');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  await Promise.all([p.waitForURL('**/account?lang=fr'),p.locator('#dm-commercial-language').selectOption('fr')]);
  assert.equal(await p.locator('html').getAttribute('lang'),'fr');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.evaluate(()=>localStorage.getItem('docmivo.language')),'fr');
  await p.goto(BASE+'/pricing',{waitUntil:'domcontentloaded'});
  await p.waitForURL('**/pricing?lang=fr');
  await p.locator('#dm-commercial-language').waitFor({state:'visible'});
  assert.equal(await p.locator('html').getAttribute('lang'),'fr');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await Promise.all([p.waitForURL('**/pricing?lang=ar'),p.locator('#dm-commercial-language').selectOption('ar')]);
  assert.equal(await p.locator('html').getAttribute('dir'),'rtl');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.language');localStorage.removeItem('docmivo.theme');});await p.close();}
});
await check('Isolated PDF and image workspaces honor theme while retaining sandbox',async()=>{
 const p=await context.newPage();
 try{
  for(const route of ['/isolated-tools/merge-pdf','/isolated-tools/image-resize','/isolated-tools/qr-code','/isolated-tools/extract-text','/isolated-tools/images-to-pdf','/isolated-tools/split-pdf']){
   await p.emulateMedia({colorScheme:'dark'});
   const response=await p.goto(BASE+route,{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200);
   const csp=response.headers()['content-security-policy']||'';
   assert.match(csp,/sandbox allow-scripts allow-forms allow-downloads/);
   assert.match(csp,/connect-src 'none'/);assert.doesNotMatch(csp,/allow-same-origin/);
   await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(12, 19, 35)');
   if(route.includes('image-resize')||route.includes('qr-code'))assert.equal(await p.locator('.v17-panel').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(23, 34, 56)');
   await p.emulateMedia({colorScheme:'light'});
   await p.waitForFunction(()=>document.documentElement.dataset.theme==='light');
  }
 }finally{await p.close();}
});
await check('Writing tool branded header and saved theme work on mobile',async()=>{
 const p=await pageAt('/tools/word-counter',390);
 try{
  await p.locator('.writing-header .writing-brand').waitFor({state:'visible'});
  await chooseSharedTheme(p,'#writing-theme','dark');
  await p.locator('#writing-language').selectOption('ar');
  await p.reload({waitUntil:'domcontentloaded'});
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  await p.waitForFunction(()=>document.documentElement.dir==='rtl');
  assert.equal(await p.locator('.writing-brand').getAttribute('href'),'/');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('#writing-language').selectOption('en');
  assert.equal(await p.locator('html').getAttribute('dir'),'ltr');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }finally{await p.evaluate(()=>{localStorage.removeItem('docmivo.language');localStorage.removeItem('docmivo.theme');});await p.close();}
});
await check('All eight international guide routes respect saved theme and keep their language',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light'});
 await c.route(AD_NETWORK,r=>r.abort());
 await c.addInitScript(()=>{try{localStorage.setItem('docmivo.theme','dark');localStorage.setItem('docmivo.language','ar');}catch{}});
 const p=await c.newPage();
 try{
  for(const slug of ['pdf-upload-size-limit','pdf-submission-checklist'])for(const lang of ['en','ar','fr','es']){
   const route=(lang==='en'?'':'/'+lang)+'/guides/'+slug;
   const response=await p.goto(BASE+route,{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200,route);
   await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   assert.equal(await p.locator('html').getAttribute('lang'),lang,route);
   assert.equal(await p.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr',route);
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://getdocmivo.com'+route);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route);
  }
 }finally{await c.close();}
});
await check('Mobile catalog category filters stay inside viewport in all four languages and themes',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844}});
 await c.route(AD_NETWORK,r=>r.abort());
 const p=await c.newPage();
 try{
  for(const width of [320,390])for(const theme of ['light','dark'])for(const lang of ['ar','en','fr','es']){
   await p.setViewportSize({width,height:844});
   if(p.url()==='about:blank')await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
   await p.evaluate(({lang,theme})=>{localStorage.setItem('docmivo.language',lang);localStorage.setItem('docmivo.theme',theme);},{lang,theme});
   await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(({lang,theme})=>document.documentElement.lang===lang&&document.documentElement.dataset.theme===theme,{lang,theme});
   const chips=p.locator('.dm-catalog-categories .chip');
   assert.ok(await chips.count()>=7);
   const out=await chips.evaluateAll(els=>els.filter(e=>{const b=e.getBoundingClientRect();return b.left< -1||b.right>document.documentElement.clientWidth+1;}).map(e=>e.textContent));
   assert.deepEqual(out,[],width+' '+theme+' '+lang);
   const layout=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&(b.left< -1||b.right>innerWidth+1)&&s.position!=='fixed';}).slice(0,12).map(e=>({tag:e.tagName,id:e.id,classes:String(e.className).slice(0,90),left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)}))}));
   assert.ok(layout.scroll<=layout.width,width+' '+theme+' '+lang+' '+JSON.stringify(layout));
  }
 }finally{await c.close();}
});
await check('Public, account and writing pages share navigation and control geometry',async()=>{
 const c=await browser.newContext({viewport:{width:1440,height:900},colorScheme:'dark'});
 await c.route(AD_NETWORK,r=>r.abort());
 await c.addInitScript(()=>{try{localStorage.setItem('docmivo.language','en');localStorage.setItem('docmivo.theme','dark');}catch{}});
 const p=await c.newPage();
 try{
  let baseline;
  for(const route of ['/','/tools/merge-pdf','/account?lang=en','/pricing?lang=en','/tools/ai-humanizer','/tools/word-counter']){
   await p.goto(BASE+route,{waitUntil:'domcontentloaded'});
   await p.locator('.dm-global-header .dm-global-theme').waitFor({state:'visible'});
   const metric=await p.locator('.dm-global-header').evaluate(e=>({width:Math.round(e.querySelector('.dm-global-inner').getBoundingClientRect().width),links:[...e.querySelectorAll('.dm-global-links a')].map(a=>new URL(a.href).pathname+new URL(a.href).hash),themeHeight:Math.round(e.querySelector('.dm-global-theme').getBoundingClientRect().height),languageHeight:Math.round([...e.querySelectorAll('select')].find(x=>!x.hidden&&x.getBoundingClientRect().height>0).getBoundingClientRect().height)}));
   assert.equal(metric.themeHeight,44,route);
   assert.equal(metric.languageHeight,44,route);
   if(!baseline)baseline=metric;else assert.deepEqual(metric,baseline,route);
   assert.doesNotMatch(await p.locator('.dm-global-header').innerText(),/No sign-up/i);
  }
 }finally{await c.close();}
});
await check('Static guide shell preserves real language links and shared theme geometry',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light'});
 await c.route(AD_NETWORK,r=>r.abort());
 await c.addInitScript(()=>{try{if(!localStorage.getItem('docmivo.theme'))localStorage.setItem('docmivo.theme','system');}catch{}});
 const p=await c.newPage();
 try{
  await p.goto(BASE+'/guides/pdf-upload-size-limit',{waitUntil:'domcontentloaded'});
  await p.locator('#dm-guide-theme').click();
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.locator('#dm-guide-theme').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
  assert.equal(await p.locator('#dm-guide-language').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
  await Promise.all([p.waitForURL('**/fr/guides/pdf-upload-size-limit'),p.locator('#dm-guide-language').selectOption('fr')]);
  assert.equal(await p.locator('html').getAttribute('lang'),'fr');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://getdocmivo.com/fr/guides/pdf-upload-size-limit');
  assert.equal(await p.locator('footer.dm-global-footer').count(),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 }finally{await c.close();}
});
await check('Advertising admin uses global shell and working theme control without connecting',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light'});
 await c.route('**/*',r=>new URL(r.request().url()).origin===new URL(BASE).origin&&!new URL(r.request().url()).pathname.startsWith('/api/')?r.continue():r.abort());
 const p=await c.newPage();
 try{
  await p.goto(BASE+'/admin/monetization',{waitUntil:'domcontentloaded'});
  await p.locator('#dm-commercial-theme-toggle').waitFor({state:'visible'});
  await chooseSharedTheme(p,'#dm-commercial-theme','dark');
  assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
  assert.equal(await p.locator('#dm-commercial-theme-toggle').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
  assert.equal(await p.locator('#admin-token').inputValue(),'');
  assert.equal(await p.locator('.dm-global-footer').count(),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.screenshot({path:path.join(OUT,'advertising-admin-dark-mobile.png')});
 }finally{await c.close();}
});
await check('Private commercial page templates use global shell on synthetic data only',async()=>{
 const {commercialAdminPage}=await import('../src/commercial-admin-page.mjs');
 const {financePage}=await import('../src/commercial-finance-page.mjs');
 const {sandboxBillingPage}=await import('../src/sandbox-billing-page.mjs');
 const metrics={asOf:Date.UTC(2026,11,1),month:'2026-12',accounts:{total:123,newThisMonth:12,withLiveSession:8,withCloudWorkspace:3},sandbox:{checkouts:5,pendingReservations:1,activeSubscriptions:2,subscriptionStates:[{status:'active',count:2}],creditsByFeature:[{feature:'writing',operations:4,spent:4,reserved:1,released:0}]},production:{paidSubscribers:0,subscriptionRevenue:null,advertisingRevenue:null,providerCost:null,profit:null}};
 const amounts={subscriptions:10000,advertising:2500,infrastructure:1000,providers:500,other:null};
 const snapshot={month:'2026-12',currency:'USD',revision:1,amounts,history:[{revision:1,recordedAt:Date.UTC(2026,11,1),amounts}]};
 const pages=[['dashboard',lang=>commercialAdminPage(lang,metrics,new Headers())],['finance',lang=>financePage(lang,snapshot,new Headers())],['billing',lang=>sandboxBillingPage(lang,'test_synthetic',new Headers())]];
 for(const lang of ['ar','en','fr','es'])for(const theme of ['light','dark']){
  const c=await browser.newContext({viewport:{width:390,height:844},colorScheme:theme});
  await c.addInitScript(({theme,lang})=>{try{localStorage.setItem('docmivo.theme',theme);localStorage.setItem('docmivo.language',lang);}catch{}},{theme,lang});
  const fixtures=new Map();
  for(const [name,render] of pages){const response=render(lang);fixtures.set('/__qa_private/'+name,{status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});}
  // Only local fixture HTML and local assets; never contact billing or admin APIs.
  await c.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin!==new URL(BASE).origin)return r.abort();if(fixtures.has(url.pathname))return r.fulfill(fixtures.get(url.pathname));if(url.pathname.startsWith('/assets/'))return r.continue();return r.abort();});
  const p=await c.newPage();
  try{for(const [name] of pages)for(const width of [390,1440]){
   await p.setViewportSize({width,height:900});
   await p.goto(BASE+'/__qa_private/'+name,{waitUntil:'load'});
   await p.waitForFunction(()=>[...document.styleSheets].some(s=>s.href?.endsWith('/assets/css/global-shell.css')&&s.cssRules.length>0));
   await p.locator('#dm-commercial-theme-toggle').waitFor({state:'visible'});
   assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
   assert.equal(await p.locator('html').getAttribute('lang'),lang);
   assert.equal(await p.locator('#dm-commercial-theme-toggle').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
   assert.equal(await p.locator('#dm-commercial-language').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
   assert.equal(await p.locator('.dm-global-footer').count(),1);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' '+lang+' '+theme+' '+width);
   await p.screenshot({path:path.join(OUT,'private-fixture-'+name+'-'+lang+'-'+theme+'-'+width+'.png')});
  }}finally{await c.close();}
 }
});
await check('Legacy image and QR guides share site navigation and preserve tool links',async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},colorScheme:'dark'});
 await c.route(AD_NETWORK,r=>r.abort());
 await c.addInitScript(()=>{try{localStorage.setItem('docmivo.language','ar');localStorage.setItem('docmivo.theme','dark');}catch{}});
 const p=await c.newPage();
 try{
  for(const [slug,tool] of [['image-optimization-guide','image-compress'],['qr-code-guide','qr-code']]){
   await p.goto(BASE+'/guides/'+slug,{waitUntil:'domcontentloaded'});
   await p.locator('.dm-global-header .dm-global-theme').waitFor({state:'visible'});
   assert.equal(await p.locator('.dm-global-header').count(),1);
   assert.equal(await p.locator('.dm-global-footer').count(),1);
   assert.equal(await p.locator('h1').count(),1);
   assert.ok(await p.locator('main a[href="/tools/'+tool+'"]').count());
   assert.equal(await p.locator('.dm-global-header .dm-global-theme').evaluate(e=>Math.round(e.getBoundingClientRect().height)),44);
   assert.equal(await p.locator('html').getAttribute('data-theme'),'dark');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }
 }finally{await c.close();}
});
await check('Arabic tools hub follows H1 to H2 to tool-card H3 heading order',async()=>{
 const p=await pageAt('/tools',390);
 try{
  const levels=await p.locator('main h1,main h2,main h3').evaluateAll(nodes=>nodes.map(n=>n.tagName));
  assert.equal(levels[0],'H1');
  assert.equal(levels[1],'H2');
  assert.ok(levels.indexOf('H3')>1);
 }finally{await p.close()}
});
await browser.close();
console.log('BROWSER QA RESULT '+passed+' passed, '+failed+' failed');
if(failed)process.exit(1);
