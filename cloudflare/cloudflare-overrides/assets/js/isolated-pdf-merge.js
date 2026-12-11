(function(){
'use strict';
const $=id=>document.getElementById(id);
const input=$('fileInput'),drop=$('dropzone'),list=$('fileList'),run=$('runTool'),controls=$('controls'),status=$('status');
if(!input||!drop||!list||!run||!controls||!status)return;
const {PDFDocument,degrees}=window.PDFLib;
const maxBytes=100*1024*1024,maxFiles=20,maxPages=5000;
let files=[],busy=false;
function say(message,type=''){if(window.DocMivoRuntimeLocale){window.DocMivoRuntimeLocale.setStatus(status,message,type);return;}status.textContent=message;status.className='status show '+type;}
function rowButton(label,action,index){const el=document.createElement('button');el.type='button';el.className='icon-btn';el.textContent=label;el.dataset.action=action;el.dataset.index=String(index);el.disabled=busy||(action==='up'&&index===0)||(action==='down'&&index===files.length-1);return el;}
function render(){
 list.replaceChildren();
 files.forEach((file,index)=>{
  const row=document.createElement('div');row.className='file-row';
  const name=document.createElement('div');name.className='grow name';name.textContent=file.name+' — '+(file.size/1024).toFixed(1)+' KB';
  const actions=document.createElement('div');actions.className='row-actions';
  actions.append(rowButton('↑','up',index),rowButton('↓','down',index),rowButton('✕','remove',index));row.append(name,actions);list.append(row);
 });
 controls.classList.toggle('show',files.length>0);
 run.disabled=busy||!files.length;input.disabled=busy;
 for(const id of ['dm-workflow-pages','dm-workflow-rotate','dm-workflow-metadata'])$(id).disabled=busy;
}
function add(items){
 if(busy)return;
 const incoming=Array.from(items);
 if(!incoming.length)return;
 if(incoming.some(f=>!/\.pdf$/i.test(f.name)||!f.size)){say('اختر ملفات PDF غير فارغة فقط.','err');return;}
 const next=files.concat(incoming);
 if(next.length>maxFiles||next.reduce((sum,f)=>sum+f.size,0)>maxBytes){say('الحد في مساحة المعالجة المعزولة 20 ملفًا و100 MiB إجمالًا.','err');return;}
 files=next;render();say('راجع ترتيب الملفات قبل بدء العملية.');
}
input.addEventListener('change',()=>{add(input.files);input.value='';});
drop.addEventListener('click',e=>{if(!busy&&!e.target.closest('label,button'))input.click();});
drop.addEventListener('keydown',e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();input.click();}});
for(const event of ['dragenter','dragover','dragleave','drop'])drop.addEventListener(event,e=>e.preventDefault());
drop.addEventListener('drop',e=>add(e.dataTransfer.files));
list.addEventListener('click',e=>{
 if(busy)return;
 const btn=e.target.closest('button[data-action]');if(!btn)return;
 const n=Number(btn.dataset.index);if(!Number.isInteger(n)||n<0||n>=files.length)return;
 if(btn.dataset.action==='remove')files.splice(n,1);
 if(btn.dataset.action==='up'&&n>0)[files[n-1],files[n]]=[files[n],files[n-1]];
 if(btn.dataset.action==='down'&&n<files.length-1)[files[n+1],files[n]]=[files[n],files[n+1]];
 render();
});
function parsePages(expression,total){
 if(!expression)return Array.from({length:total},(_,i)=>i);
 if(expression.length>20000)throw Error('اختيار الصفحات طويل جدًا.');
 const out=[],seen=new Set();
 for(const part of expression.split(',')){
  const m=/^(\d+)(?:\s*-\s*(\d+))?$/.exec(part.trim());
  if(!m)throw Error('اكتب نطاقات صحيحة مثل 1,3-5.');
  const start=Number(m[1]),end=Number(m[2]||m[1]);
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<1||end<start||end>total)throw Error('نطاق الصفحات خارج حدود المستند.');
  for(let n=start;n<=end;n++){if(seen.has(n))throw Error('لا تكرر الصفحات في مسار المعالجة.');seen.add(n);out.push(n-1);}
 }
 return out;
}
run.addEventListener('click',async()=>{
 if(busy||!files.length)return;
 const selected=files.slice(),expr=$('dm-workflow-pages').value.trim(),angle=Number($('dm-workflow-rotate').value),clean=$('dm-workflow-metadata').checked,workflow=!!(expr||angle||clean);
 if(selected.length<2&&!workflow){say('اختر ملفين على الأقل أو استخدم أحد خيارات المعالجة الإضافية.','err');return;}
 busy=true;render();say('جاري المعالجة محليًا…');
 try{
  if(![0,90,180,270].includes(angle))throw Error('زاوية التدوير غير صالحة.');
  const merged=await PDFDocument.create();let total=0;
  for(const file of selected){
   const src=await PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:false,updateMetadata:false});
   total+=src.getPageCount();if(total>maxPages)throw Error('الحد 5000 صفحة في مساحة المعالجة المعزولة.');
   (await merged.copyPages(src,src.getPageIndices())).forEach(p=>merged.addPage(p));
  }
  if(!total)throw Error('المستند لا يحتوي صفحات.');
  const indices=parsePages(expr,total);let result=merged;
  if(expr){result=await PDFDocument.create();(await result.copyPages(merged,indices)).forEach(p=>result.addPage(p));}
  if(angle)result.getPages().forEach(p=>p.setRotation(degrees((p.getRotation().angle+angle)%360)));
  if(clean){result.setTitle('');result.setAuthor('');result.setSubject('');result.setKeywords([]);result.setCreator('');result.setProducer('');}
  const bytes=await result.save(),verified=await PDFDocument.load(bytes,{ignoreEncryption:false,updateMetadata:false});
  if(verified.getPageCount()!==indices.length)throw Error('عدد صفحات الناتج لا يطابق الاختيار.');
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),a=document.createElement('a');
  a.href=url;a.download=workflow?'pdf-workflow.pdf':'merged.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  say('تمت العملية بنجاح. عدد الصفحات: '+indices.length,'ok');
 }catch(e){say(e.message||'تعذر معالجة PDF.','err');}
 finally{busy=false;render();}
});
render();
document.body.dataset.mergeReady='true';
})();