(function(){
'use strict';
const $=id=>document.getElementById(id);
const {PDFDocument,degrees}=window.PDFLib;
const mode=document.body.dataset.pageTool;
const input=$('fileInput'),drop=$('dropzone'),list=$('fileList'),run=$('runTool'),controls=$('controls'),status=$('status');
let file=null,busy=false;
function say(message,type=''){status.textContent=message;status.className='status show '+type;}
function render(){
 list.replaceChildren();
 if(file){
  const row=document.createElement('div');row.className='file-row';
  const name=document.createElement('div');name.className='grow name';name.textContent=file.name+' — '+(file.size/1024).toFixed(1)+' KB';
  const clear=document.createElement('button');clear.type='button';clear.className='icon-btn';clear.textContent='✕';clear.setAttribute('aria-label','إزالة الملف');clear.disabled=busy;clear.addEventListener('click',()=>{if(!busy){file=null;render();say('اختر ملف PDF.');}});row.append(name,clear);list.append(row);
 }
 controls.classList.toggle('show',!!file);input.disabled=busy;run.disabled=busy||!file;
 for(const id of ['pageRanges','pageOrder','rotation'])if($(id))$(id).disabled=busy;
}
function choose(items){
 if(busy||!items.length)return;
 if(items.length!==1){say('اختر ملف PDF واحدًا.','err');return;}
 const next=items[0];
 if(!/\.pdf$/i.test(next.name)||!next.size||next.size>100*1024*1024){say('اختر PDF غير فارغ لا يتجاوز 100 MiB.','err');return;}
 file=next;render();say('حدد الإعدادات ثم ابدأ العملية.');
}
input.addEventListener('change',()=>{choose(input.files);input.value='';});
drop.addEventListener('click',e=>{if(!busy&&!e.target.closest('label,button'))input.click();});
drop.addEventListener('keydown',e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();input.click();}});
for(const event of ['dragenter','dragover','dragleave','drop'])drop.addEventListener(event,e=>e.preventDefault());
drop.addEventListener('drop',e=>choose(e.dataTransfer.files));
function selection(text,total){
 if(!text||text.length>20000)throw Error('حدد أرقام الصفحات أولًا.');
 const out=new Set();
 for(const token of text.split(',')){
  const m=/^(\d+)\s*(?:-\s*(\d*))?$/.exec(token.trim());
  if(!m)throw Error('نطاق صفحات غير صحيح.');
  const a=Number(m[1]),b=m[2]===undefined?a:m[2]?Number(m[2]):total;
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<a||b>total)throw Error('أرقام الصفحات خارج المدى أو غير مرتبة.');
  for(let i=a;i<=b;i++)out.add(i-1);
 }
 return [...out];
}
function order(text,total){
 if(text.length>40000||!/^\d+(?:\s*,\s*\d+)*$/.test(text))throw Error('اكتب ترتيب الصفحات بأرقام مفصولة بفواصل.');
 const pages=text.split(',').map(Number);
 if(pages.length!==total||new Set(pages).size!==total||pages.some(n=>!Number.isSafeInteger(n)||n<1||n>total))throw Error('يجب إدخال كل صفحة مرة واحدة بالضبط.');
 return pages.map(n=>n-1);
}
run.addEventListener('click',async()=>{
 if(!file||busy)return;
 const chosen=file,range=$('pageRanges')?.value.trim()||'',sequence=$('pageOrder')?.value.trim()||'',angle=Number($('rotation')?.value||0);
 busy=true;render();say('جاري المعالجة محليًا…');
 try{
  const src=await PDFDocument.load(await chosen.arrayBuffer(),{ignoreEncryption:false,updateMetadata:false});
  const total=src.getPageCount();if(total<1||total>5000)throw Error('الحد من صفحة واحدة إلى 5000 صفحة.');
  let result=src,indices=src.getPageIndices(),filename;
  if(mode==='rotate-pdf'){
   if(![90,180,270].includes(angle))throw Error('زاوية تدوير غير صالحة.');
   src.getPages().forEach(p=>p.setRotation(degrees((p.getRotation().angle+angle)%360)));filename='rotated.pdf';
  }else{
   if(mode==='extract-pages'){indices=selection(range,total);filename='extracted-pages.pdf';}
   else if(mode==='delete-pages'){const removed=new Set(selection(range,total));indices=indices.filter(i=>!removed.has(i));filename='cleaned.pdf';}
   else if(mode==='reorder-pages'){indices=order(sequence,total);filename='reordered.pdf';}
   else throw Error('عملية غير معروفة.');
   if(!indices.length)throw Error('لا يمكن إنشاء PDF دون صفحات.');
   result=await PDFDocument.create();(await result.copyPages(src,indices)).forEach(p=>result.addPage(p));
  }
  const bytes=await result.save(),verified=await PDFDocument.load(bytes,{ignoreEncryption:false,updateMetadata:false});
  if(verified.getPageCount()!==indices.length)throw Error('عدد صفحات الناتج غير مطابق.');
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  say('تمت العملية بنجاح. عدد الصفحات: '+indices.length,'ok');
 }catch(e){say(e.message||'تعذر معالجة الملف.','err');}
 finally{busy=false;render();}
});
render();
})();