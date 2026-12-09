import {writingMessage as tr} from './writing-preferences.mjs';
import {localPdfLocales} from './local-pdf-locales.mjs';
import {planWorkflow} from './pdf-workflow-core.mjs';
const $=id=>document.getElementById(id);
const status=$('status'),run=$('run'),mode=document.body.dataset.pdfMode;
let lastStatus='';
function show(message){lastStatus=message;status.textContent=tr(message)}
function showError(error,fallback){const message=error?.message;show(localPdfLocales.has(message)?message:fallback)}
document.addEventListener('writing:languagechange',()=>show(lastStatus));
const MB=1024*1024;
let current=null;
function download(bytes,name){
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function inputPdf(){
 const f=$('file').files[0];if(!f||f.size>20*MB)throw Error('Choose a PDF up to 20 MB.');return new Uint8Array(await f.arrayBuffer());
}
function canvasBlob(canvas,type='image/png',quality=.9){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Image encoding failed.')),type,quality))}
async function scan(){
 const files=[...$('images').files,...$('camera').files];if(!files.length||files.length>20||files.some(f=>f.size>12*MB)||files.reduce((s,f)=>s+f.size,0)>60*MB)throw Error('Choose up to 20 images (12 MB each, 60 MB total).');
 const doc=await PDFLib.PDFDocument.create();
 for(const file of files){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('Use JPEG, PNG or WebP images.');
  const bitmap=await createImageBitmap(file);try{
   const canvas=document.createElement('canvas'),ratio=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));
   const w=Math.max(1,Math.round(bitmap.width*ratio)),h=Math.max(1,Math.round(bitmap.height*ratio)),angle=Number($('rotation').value);
   canvas.width=angle%180?h:w;canvas.height=angle%180?w:h;const ctx=canvas.getContext('2d');
   ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle*Math.PI/180);ctx.drawImage(bitmap,-w/2,-h/2,w,h);
   const jpg=await doc.embedJpg(await (await canvasBlob(canvas,'image/jpeg')).arrayBuffer());const page=doc.addPage([595.28,841.89]);const scale=Math.min(555.28/jpg.width,801.89/jpg.height);page.drawImage(jpg,{x:(595.28-jpg.width*scale)/2,y:(841.89-jpg.height*scale)/2,width:jpg.width*scale,height:jpg.height*scale});canvas.width=canvas.height=1;
  }finally{bitmap.close()}
 }
 return doc.save();
}
async function editPdf(){
 const doc=await PDFLib.PDFDocument.load(await inputPdf());if(doc.getPageCount()>100)throw Error('Maximum 100 pages.');
 const rows=$('edits').value.trim().split(/\n+/).filter(Boolean);if(!rows.length||rows.length>40)throw Error('Add 1–40 edit instructions.');
 const font=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
 for(const row of rows){
  const [type,nn,xx,yy,ww,hh,...rest]=row.split(',').map(v=>v.trim());const n=Number(nn),x=Number(xx),top=Number(yy),w=Number(ww),h=Number(hh);
  if(!['text','box','image'].includes(type)||!Number.isInteger(n)||n<1||n>doc.getPageCount()||[x,top,w,h].some(v=>!Number.isFinite(v))||x<0||top<0||w<1||h<1)throw Error('Invalid edit instruction.');
  const p=doc.getPage(n-1),size=p.getSize();if(p.getRotation().angle%360!==0||x+w>size.width||top+h>size.height)throw Error('Edit must fit an unrotated page.');
  if(type==='text'){const text=rest.join(',');if(!text||text.length>250)throw Error('Enter 1–250 characters.');const fsize=Math.min(h,36);if(font.widthOfTextAtSize(text,fsize)>w)throw Error('Text does not fit. Increase width or reduce height.');p.drawText(text,{x,y:size.height-top-fsize,size:fsize,font,color:PDFLib.rgb(0,0,0)});}
  else if(type==='box'){p.drawRectangle({x,y:size.height-top-h,width:w,height:h,borderColor:PDFLib.rgb(.1,.2,.8),borderWidth:1.5});}
  else{
   const image=$('overlayImage').files[0];if(!image||image.size>8*MB||!['image/png','image/jpeg'].includes(image.type))throw Error('Select a PNG or JPEG overlay up to 8 MB.');
   const bytes=await image.arrayBuffer(),embedded=await (image.type==='image/png'?doc.embedPng(bytes):doc.embedJpg(bytes));const scale=Math.min(w/embedded.width,h/embedded.height);p.drawImage(embedded,{x,y:size.height-top-embedded.height*scale,width:embedded.width*scale,height:embedded.height*scale});
  }
 }
 return doc.save();
}
async function formBuilder(){
 const doc=await PDFLib.PDFDocument.load(await inputPdf()),form=doc.getForm();
 if(doc.getPageCount()>100)throw Error('Maximum 100 pages.');
 if(form.hasXFA())throw Error('XFA forms are unsupported.');
 const input=$('fields').value.trim().split(/\n+/).filter(Boolean);
 if(!input.length||input.length>30)throw Error('Add 1–30 field definitions.');
 const existing=new Set(form.getFields().map(f=>f.getName()));
 for(const line of input){
  const [type,name,pageNo,xx,yy,ww,hh,...extra]=line.split(',').map(v=>v.trim());
  if(extra.length||!['text','checkbox'].includes(type)||!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(name||'')||existing.has(name))throw Error('Invalid or duplicate field.');
  const n=Number(pageNo),x=Number(xx),top=Number(yy),width=Number(ww),height=Number(hh);
  if(!Number.isInteger(n)||n<1||n>doc.getPageCount()||[x,top,width,height].some(v=>!Number.isFinite(v))||x<0||top<0||width<4||height<4)throw Error('Invalid field coordinates.');
  const p=doc.getPage(n-1),size=p.getSize();
  if(p.getRotation().angle%360!==0||x+width>size.width||top+height>size.height)throw Error('Fields must fit an unrotated page.');
  const field=type==='text'?form.createTextField(name):form.createCheckBox(name);
  field.addToPage(p,{x,y:size.height-top-height,width,height,borderWidth:1});existing.add(name);
 }
 form.updateFieldAppearances();return doc.save();
}
async function workflow(){
 const steps=[...document.querySelectorAll('.workflow-step')].map(s=>({operation:s.value,pages:$(s.id+'-pages')?.value||''})).filter(s=>s.operation);
 const bytes=await inputPdf(),doc=await PDFLib.PDFDocument.load(bytes,{updateMetadata:false});
 const {plan}=planWorkflow(steps,doc.getPageCount());
 // Validate all steps before changing the document. Page removal can orphan form
 // widgets or named destinations, so do not offer it on interactive PDFs.
 if(plan.some(s=>s.operation==='select-pages')){
  if(doc.catalog.get(PDFLib.PDFName.of('AcroForm'))||doc.catalog.get(PDFLib.PDFName.of('Outlines'))||doc.catalog.get(PDFLib.PDFName.of('Names'))||doc.catalog.get(PDFLib.PDFName.of('Dests'))||doc.getPages().some(p=>p.node.Annots()?.size()>0))throw Error('Page selection in this workflow does not support interactive PDFs.');
 }
 for(const step of plan){
  const operation=step.operation;
  if(operation==='reverse'||operation==='select-pages'){
   const pages=doc.getPages(),ordered=operation==='reverse'?[...pages].reverse():step.indices.map(i=>pages[i]);
   for(let i=pages.length-1;i>=0;i--)doc.removePage(i);
   for(const page of ordered)doc.addPage(page);
  }else if(operation.startsWith('rotate')){for(const p of doc.getPages())p.setRotation(PDFLib.degrees((p.getRotation().angle+Number(operation.slice(6)))%360))}
  else if(operation==='remove-metadata'){doc.setTitle('');doc.setAuthor('');doc.setSubject('');doc.setKeywords([]);doc.setCreator('');doc.setProducer('');}
 }
 return doc.save();
}
if(mode==='pdf-workflow-builder'){
 for(const select of document.querySelectorAll('.workflow-step')){
  const box=$(select.id+'-range');
  const sync=()=>{box.hidden=select.value!=='select-pages'};
  select.addEventListener('change',sync);sync();
 }
}
async function loadRedact(){
 if(current)await current.destroy();current=null;const bytes=await inputPdf();
 const lib=await import('./vendor/pdfjs.mjs');lib.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
 const loading=lib.getDocument({data:bytes,isEvalSupported:false});try{const doc=await loading.promise;if(doc.numPages>30)throw Error('Maximum 30 pages for raster redaction.');current=loading;$('page').max=doc.numPages;$('page').value='1';$('regions').value='';$('confirm').checked=false;await preview();}catch(e){current=null;await loading.destroy();throw e}
}
function regions(){
 const lines=$('regions').value.trim().split(/\n+/).filter(Boolean);if(!lines.length||lines.length>100)throw Error('Add 1–100 redaction regions.');
 return lines.map(line=>{const parts=line.split(',').map(Number);if(parts.length!==5||parts.some(v=>!Number.isFinite(v)))throw Error('Use page,x,y,width,height in percent.');const [page,x,y,w,h]=parts;if(!Number.isInteger(page)||page<1||page>Number($('page').max)||x<0||y<0||w<=0||h<=0||x+w>100.001||y+h>100.001)throw Error('Invalid redaction region.');return {page,x,y,w,h}});
}
function paint(ctx,c,r){ctx.fillStyle='#000000';const left=Math.floor(r.x*c.width/100),top=Math.floor(r.y*c.height/100),right=Math.ceil((r.x+r.w)*c.width/100),bottom=Math.ceil((r.y+r.h)*c.height/100);ctx.fillRect(left,top,right-left,bottom-top)}
async function render(doc,n,c,scale){
 const p=await doc.getPage(n),v=p.getViewport({scale});if(v.width*v.height>12000000)throw Error('Page too large to render.');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);const ctx=c.getContext('2d',{alpha:false});await p.render({canvasContext:ctx,canvas:c,viewport:v,background:'white'}).promise;return {p,v,ctx}
}
async function preview(){if(!current)throw Error('Load a PDF first.');const doc=await current.promise,n=Number($('page').value),c=$('preview');if(!Number.isInteger(n)||n<1||n>doc.numPages)throw Error('Invalid page.');const {ctx,p}=await render(doc,n,c,1);try{if($('regions').value.trim())for(const r of regions())if(r.page===n)paint(ctx,c,r);previewedRegions=$('regions').value;}finally{p.cleanup()}}
let start=null, busy=false, previewedRegions=null;
async function exclusive(action){if(busy)return;busy=true;run.disabled=true;const inputs=[...document.querySelectorAll('input,select,textarea,#load,#preview-marks')];inputs.forEach(c=>c.disabled=true);try{await action()}catch(e){showError(e,'Preview failed.')}finally{inputs.forEach(c=>c.disabled=false);busy=false;run.disabled=mode==='redact-pdf'&&!current}}

if(mode==='redact-pdf'){
 const c=$('preview');
 $('load').addEventListener('click',()=>exclusive(async()=>{run.disabled=true;await loadRedact();show('Drag across text to mark it. Review every affected page.');}));
 $('page').addEventListener('change',()=>exclusive(preview));
 $('regions').addEventListener('input',()=>{$('confirm').checked=false;show('Regions changed. Preview marks before confirming.')});
 $('preview-marks').addEventListener('click',()=>exclusive(async()=>{await preview();show('Marks updated. Review every affected page.')}));
 const point=e=>{const r=c.getBoundingClientRect();return {x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))}};
 c.addEventListener('pointerdown',e=>{if(!current||run.disabled||busy)return;start=point(e);c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointerup',async e=>{if(!start||busy)return;const end=point(e),x=Math.min(start.x,end.x),y=Math.min(start.y,end.y),w=Math.abs(end.x-start.x),h=Math.abs(end.y-start.y);start=null;if(w<.2||h<.2)return;$('confirm').checked=false;$('regions').value+='\n'+[Number($('page').value),x,y,w,h].map(v=>v.toFixed(4)).join(',');await exclusive(preview)});
 $('file').addEventListener('change',()=>exclusive(async()=>{if(current)await current.destroy();current=null;previewedRegions=null;c.width=c.height=1;$('regions').value='';$('confirm').checked=false;}));
}
async function redact(){
 if(!current)throw Error('Load PDF first.');if(previewedRegions!==$('regions').value)throw Error('Preview the changed marks before exporting.');if(!$('confirm').checked)throw Error('Confirm you reviewed all marked regions.');
 const marks=regions(),doc=await current.promise,out=await PDFLib.PDFDocument.create();
 for(let n=1;n<=doc.numPages;n++){
  const c=document.createElement('canvas'),{p,v,ctx}=await render(doc,n,c,2);
  try{for(const r of marks)if(r.page===n)paint(ctx,c,r);
   // A new PDF receives only the painted pixels, never original page objects, text, annotations or attachments.
   const png=await out.embedPng(await (await canvasBlob(c)).arrayBuffer()),page=out.addPage([v.width/2,v.height/2]);
   page.drawImage(png,{x:0,y:0,width:v.width/2,height:v.height/2});
  }finally{p.cleanup();c.width=c.height=1}
 }
 return out.save();
}
run.addEventListener('click',async()=>{if(busy)return;busy=true;const controls=[...document.querySelectorAll('input,select,textarea,#load,#preview-marks')];controls.forEach(c=>c.disabled=true);run.disabled=true;show('Processing locally…');try{
 const bytes=await (mode==='scan-to-pdf'?scan():mode==='pdf-workflow-builder'?workflow():mode==='pdf-forms-builder'?formBuilder():mode==='pdf-editor'?editPdf():redact());
 const verified=await PDFLib.PDFDocument.load(bytes);if(!verified.getPageCount())throw Error('Empty output.');download(bytes,mode+'.pdf');show('Downloaded. Review the new PDF.');
}catch(e){showError(e,'PDF processing error. Check the file and try again.')}finally{controls.forEach(c=>c.disabled=false);busy=false;run.disabled=mode==='redact-pdf'&&!current}});
