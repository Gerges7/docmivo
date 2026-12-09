import * as worker from './vendor/pdfjs-worker.mjs';
import * as pdfjs from './vendor/pdfjs.mjs';
globalThis.pdfjsWorker=worker;
const $=id=>document.getElementById(id);
const input=$('fileInput'),drop=$('dropzone'),list=$('fileList'),run=$('runTool'),controls=$('controls'),status=$('status');
let file=null,busy=false;
function say(text,type=''){if(window.DocMivoRuntimeLocale){window.DocMivoRuntimeLocale.setStatus(status,text,type);return;}status.textContent=text;status.className='status show '+type;}
function render(){
 list.replaceChildren();
 if(file){const row=document.createElement('div');row.className='file-row';const name=document.createElement('span');name.className='grow name';name.textContent=file.name;row.append(name);const remove=document.createElement('button');remove.type='button';remove.className='icon-btn';remove.textContent='✕';remove.disabled=busy;remove.addEventListener('click',()=>{if(!busy){file=null;render();}});row.append(remove);list.append(row);}
 controls.classList.toggle('show',!!file);run.disabled=busy||!file;input.disabled=busy;
}
function choose(items){
 if(busy||!items.length)return;
 if(items.length!==1||!/\.pdf$/i.test(items[0].name)||!items[0].size||items[0].size>50*1024*1024){say('اختر ملف PDF واحدًا غير فارغ حتى 50 MiB.','err');return;}
 file=items[0];render();say('الملف جاهز لاستخراج النص.');
}
input.addEventListener('change',()=>{choose(input.files);input.value='';});
drop.addEventListener('click',e=>{if(!busy&&!e.target.closest('label,button'))input.click();});
drop.addEventListener('keydown',e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();input.click();}});
for(const event of ['dragenter','dragover','dragleave','drop'])drop.addEventListener(event,e=>e.preventDefault());
drop.addEventListener('drop',e=>choose(e.dataTransfer.files));
function textFromItems(items){
 let out='';
 for(const item of items){
  if(typeof item.str!=='string')continue;
  if(item.str.trim()){if(out&&!/\s$/.test(out)&&!/^\s/.test(item.str))out+=' ';out+=item.str;}
  if(item.hasEOL&&out&&!out.endsWith('\n'))out+='\n';
 }
 return out.trim();
}
run.addEventListener('click',async()=>{
 if(!file||busy)return;
 busy=true;render();say('جاري قراءة PDF محليًا…');
 let task;
 try{
  task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWorkerFetch:false,useWasm:false,disableFontFace:true,stopAtErrors:true});
  task.onPassword=()=>{void task.destroy().catch(()=>{});};
  const pdf=await task.promise;
  if(pdf.numPages<1||pdf.numPages>500)throw Error('الحد الأقصى 500 صفحة في هذه المساحة.');
  const parts=[];let found=false,total=0;
  for(let i=1;i<=pdf.numPages;i++){
   say('قراءة الصفحة '+i+' من '+pdf.numPages+'…');
   const page=await pdf.getPage(i);
   const text=textFromItems((await page.getTextContent()).items);
   page.cleanup();
   if(text)found=true;
   total+=text.length;if(total>10000000)throw Error('النص الناتج كبير جدًا؛ قسّم المستند أولًا.');
   parts.push('--- Page '+i+' ---\n'+(text||'[لا يوجد نص قابل للاستخراج في هذه الصفحة]'));
  }
  if(!found)throw Error('الملف لا يحتوي نصًا قابلًا للاستخراج. استخدم OCR PDF للصور الممسوحة.');
  const blob=new Blob([parts.join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download='extracted-text.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  say('تم استخراج النص. راجع ترتيب الأسطر والجداول.','ok');
 }catch(e){say('تعذر استخراج النص: '+(e?.message||'ملف غير مدعوم أو محمي.'),'err');}
 finally{if(task)try{await task.destroy();}catch{}busy=false;render();}
});
render();
document.body.dataset.extractReady='true';
