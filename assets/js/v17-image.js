(function(){
  'use strict';
  const $=id=>document.getElementById(id), mode=document.body.dataset.imageMode;
  const math=window.DocMivoImageMath, accepted=['image/jpeg','image/png','image/webp'];
  if(!math || !['resize','compress'].includes(mode))return;
  let source=null,sourceFile=null,objectUrl=null,originalWidth=0,originalHeight=0,busy=false,generation=0;
  function put(id,s){const el=$(id);if(window.DocMivoImageLocale)window.DocMivoImageLocale.put(el,s);else el.textContent=s;}
  function say(s,bad=false){put('imageStatus',s);$('imageStatus').className='v17-status '+(bad?'v17-error':'');}
  function human(s){return s>1024*1024?(s/1048576).toFixed(2)+' MB':(s/1024).toFixed(1)+' KB';}
  function cleanup(){if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}}
  function allowed(file){return accepted.includes(file.type) && file.size <= 20*1048576;}
  function download(blob,filename){const link=URL.createObjectURL(blob),a=document.createElement('a');a.href=link;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(link),3000);}
  async function load(file,current){
    if(!allowed(file))throw new Error('اختر JPG أو PNG أو WebP بحجم لا يتجاوز 20MB.');
    const url=URL.createObjectURL(file);
    const img=new Image();img.decoding='async';img.src=url;
    try{await img.decode();math.assertPixels(img.naturalWidth,img.naturalHeight);}catch(error){URL.revokeObjectURL(url);throw error;}
    if(current!==generation){URL.revokeObjectURL(url);return;}
    cleanup();objectUrl=url;
    math.assertPixels(img.naturalWidth,img.naturalHeight);
    source=img;sourceFile=file;originalWidth=img.naturalWidth;originalHeight=img.naturalHeight;
    $('imagePreview').src=objectUrl;$('imagePreview').hidden=false;
    put('originalStats',`الأصل: ${originalWidth} × ${originalHeight} • ${human(file.size)}`);
    if(mode==='resize'){$('imgWidth').value=originalWidth;$('imgHeight').value=originalHeight;}
    say('تم تحميل الصورة محليًا. يمكنك ضبط الخيارات ثم تنزيل الناتج.');
  }
  $('imageInput').addEventListener('change',async e=>{
    const current=++generation;source=null;sourceFile=null;cleanup();$('imagePreview').removeAttribute('src');$('imagePreview').hidden=true;
    put('originalStats','لم يتم اختيار صورة بعد');$('imageRun').disabled=true;
    const file=e.target.files[0];
    if(!file){say('اختر صورة للبدء.');return;}
    say('جارٍ قراءة الصورة…');
    try{await load(file,current);}catch(ex){if(current===generation)say(ex.message,true);}
    finally{if(current===generation)$('imageRun').disabled=busy||!source;}
  });
  $('imageRun').disabled=true;
  if(mode==='resize'){
    $('imgWidth').addEventListener('input',()=>{if(source && $('lockAspect').checked){try{$('imgHeight').value=math.lockedHeight(originalWidth,originalHeight,$('imgWidth').value);}catch{}}});
    $('imgHeight').addEventListener('input',()=>{if(source && $('lockAspect').checked){try{$('imgWidth').value=math.lockedWidth(originalWidth,originalHeight,$('imgHeight').value);}catch{}}});
  }
  $('imageForm').addEventListener('submit',async e=>{
    e.preventDefault();if(busy)return;
    if(!source){say('اختر صورة أولًا.',true);return;}
    const current=generation,inputImage=source,inputFile=sourceFile;
    busy=true;$('imageRun').disabled=true;
    let canvas=null;
    try{
      const mime=$('imgFormat').value;
      if(!accepted.includes(mime))throw new Error('الصيغة المطلوبة غير مدعومة.');
      const dims=mode==='resize'?math.assertPixels($('imgWidth').value,$('imgHeight').value):math.assertPixels(originalWidth,originalHeight);
      canvas=document.createElement('canvas');canvas.width=dims.width;canvas.height=dims.height;
      const ctx=canvas.getContext('2d');if(!ctx)throw new Error('المتصفح لا يدعم Canvas.');
      if(mime==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,dims.width,dims.height);}
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(inputImage,0,0,dims.width,dims.height);
      const quality=Number($('imgQuality').value)/100;
      if(!Number.isFinite(quality)||quality<.2||quality>1)throw new Error('الجودة يجب أن تكون بين 20 و100%.');
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('تعذر تصدير الصورة.')),mime,quality));
      if(current!==generation||sourceFile!==inputFile)return;
      if(!blob.size)throw new Error('الصورة الناتجة فارغة.');
      if(blob.type!==mime)throw new Error('المتصفح لا يدعم تصدير الصيغة المختارة. اختر JPG أو PNG.');
      const extension={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[mime];
      download(blob,`docmivo-${mode}-${dims.width}x${dims.height}.${extension}`);
      const previous=inputFile.size,pct=Math.round((1-blob.size/previous)*100);
      say(`النتيجة: ${dims.width} × ${dims.height} • ${human(blob.size)}. ${pct>=0?`توفير ${pct}% من حجم الملف`:`الملف أكبر بنسبة ${-pct}%؛ جرّب جودة أقل أو صيغة مختلفة`}.`);
    }catch(err){if(current===generation)say(err.message||'تعذر معالجة الصورة.',true);}
    finally{if(canvas){canvas.width=0;canvas.height=0;}busy=false;$('imageRun').disabled=!source;}
  });
  $('imgFormat').addEventListener('change',()=>{const png=$('imgFormat').value==='image/png';$('imgQuality').disabled=png;put('qualityHint',png?'PNG يحفظ الصورة دون فقد؛ شريط الجودة لا يؤثر عليه.':'جودة أقل تعني غالبًا حجمًا أصغر ولكن تفاصيل أقل.');});
  window.addEventListener('pagehide',cleanup);
})();
