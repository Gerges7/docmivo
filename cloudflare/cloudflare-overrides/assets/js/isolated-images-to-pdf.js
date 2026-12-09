(function(){
'use strict';
const $=id=>document.getElementById(id);
const {PDFDocument}=window.PDFLib;
const input=$('fileInput'),drop=$('dropzone'),list=$('fileList'),run=$('runTool'),controls=$('controls'),status=$('status');
let files=[],busy=false;
const MAX_FILES=100,MAX_BYTES=100*1024*1024,MAX_PIXELS=32000000;
function say(text,type=''){if(window.DocMivoRuntimeLocale){window.DocMivoRuntimeLocale.setStatus(status,text,type);return;}status.textContent=text;status.className='status show '+type;}
function button(label,action,i,disabled){const el=document.createElement('button');el.type='button';el.className='icon-btn';el.textContent=label;el.dataset.action=action;el.dataset.index=i;el.disabled=busy||disabled;return el;}
function render(){
 list.replaceChildren();
 files.forEach((f,i)=>{const row=document.createElement('div');row.className='file-row';const label=document.createElement('span');label.className='grow name';label.textContent=f.name+' — '+(f.size/1024).toFixed(1)+' KB';const actions=document.createElement('div');actions.className='row-actions';actions.append(button('↑','up',i,i===0),button('↓','down',i,i===files.length-1),button('✕','remove',i,false));row.append(label,actions);list.append(row);});
 controls.classList.toggle('show',files.length>0);input.disabled=busy;run.disabled=busy||!files.length;
}
function choose(items){
 if(busy||!items.length)return;
 const next=files.concat(Array.from(items));
 if(next.length>MAX_FILES||next.reduce((n,f)=>n+f.size,0)>MAX_BYTES){say('الحد 100 صورة و100 MiB إجمالًا.','err');return;}
 if(next.some(f=>!f.size||!/\.(?:png|jpe?g|webp)$/i.test(f.name))){say('اختر صور JPG أو PNG أو WebP غير فارغة.','err');return;}
 files=next;render();say('رتب الصور ثم ابدأ التحويل.');
}
input.addEventListener('change',()=>{choose(input.files);input.value='';});
drop.addEventListener('click',e=>{if(!busy&&!e.target.closest('label,button'))input.click();});
drop.addEventListener('keydown',e=>{if(!busy&&['Enter',' '].includes(e.key)){e.preventDefault();input.click();}});
for(const event of ['dragenter','dragover','dragleave','drop'])drop.addEventListener(event,e=>e.preventDefault());
drop.addEventListener('drop',e=>choose(e.dataTransfer.files));
list.addEventListener('click',e=>{
 if(busy)return;const b=e.target.closest('button[data-action]');if(!b)return;
 const i=Number(b.dataset.index);if(!Number.isInteger(i)||i<0||i>=files.length)return;
 if(b.dataset.action==='remove')files.splice(i,1);
 if(b.dataset.action==='up'&&i>0)[files[i-1],files[i]]=[files[i],files[i-1]];
 if(b.dataset.action==='down'&&i<files.length-1)[files[i],files[i+1]]=[files[i+1],files[i]];
 render();
});
function detectedFormat(bytes){
 const u=new Uint8Array(bytes);
 if(u.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>u[i]===v))return 'png';
 if(u.length>=3&&u[0]===255&&u[1]===216&&u[2]===255)return 'jpg';
 if(u.length>=12&&String.fromCharCode(...u.slice(0,4))==='RIFF'&&String.fromCharCode(...u.slice(8,12))==='WEBP')return 'webp';
 throw Error('محتوى الصورة لا يطابق صيغة مدعومة.');
}
async function embed(doc,f){
 const bytes=await f.arrayBuffer(),format=detectedFormat(bytes);
 if((format==='jpg'&&!/\.jpe?g$/i.test(f.name))||(format!=='jpg'&&!f.name.toLowerCase().endsWith('.'+format)))throw Error('امتداد الصورة لا يطابق محتواها: '+f.name);
 const bitmap=await createImageBitmap(new Blob([bytes],{type:format==='jpg'?'image/jpeg':'image/'+format}));
 try{
  const w=bitmap.width,h=bitmap.height;
  if(!w||!h||w>12000||h>12000||w*h>MAX_PIXELS)throw Error('أبعاد الصورة كبيرة جدًا: '+f.name);
  if(format==='png')return await doc.embedPng(bytes);
  if(format==='jpg')return await doc.embedJpg(bytes);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  try{
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('تعذر تجهيز الصورة.');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0);
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/jpeg'&&b.size?resolve(b):reject(Error('تعذر تحويل WebP.')),'image/jpeg',.92));
   return await doc.embedJpg(await blob.arrayBuffer());
  }finally{canvas.width=0;canvas.height=0;}
 }finally{bitmap.close();}
}
run.addEventListener('click',async()=>{
 if(busy||!files.length)return;
 const source=files.slice();busy=true;render();
 try{
  const doc=await PDFDocument.create(),W=595.28,H=841.89;
  for(let i=0;i<source.length;i++){
   say('تجهيز الصورة '+(i+1)+' من '+source.length+'…');
   const img=await embed(doc,source[i]);
   if(!img.width||!img.height||img.width*img.height>MAX_PIXELS)throw Error('أبعاد غير صالحة.');
   const ratio=Math.min(W/img.width,H/img.height,1),w=img.width*ratio,h=img.height*ratio;
   doc.addPage([W,H]).drawImage(img,{x:(W-w)/2,y:(H-h)/2,width:w,height:h});
  }
  const bytes=await doc.save(),check=await PDFDocument.load(bytes,{updateMetadata:false});
  if(check.getPageCount()!==source.length)throw Error('عدد الصفحات غير مطابق للصور.');
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.download='images.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  say('تم إنشاء PDF بعدد '+source.length+' صفحة.','ok');
 }catch(e){say(e.message||'تعذر تحويل الصور.','err');}
 finally{busy=false;render();}
});
render();
document.body.dataset.imagesPdfReady='true';
})();
