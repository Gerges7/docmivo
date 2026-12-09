import {parseTsvWords,geometryCandidate} from '../tests/ocr-bidi-diagnostics.mjs';
/**
 * DocMivo V18.4: safe PDF compression and efficient, honest browser OCR.
 * Build-time patch of generated cloudflare/dist only. Never changes Vercel originals.
 * Run after build-cloudflare, cloudflare-only-cleanup, PDF page hardening and QR UI.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// These pure helpers are injected into the browser engine; keep dependency-free.
export function docmivoCompressionPolicy(mode, hasText) {
  if (mode === 'raster') return 'raster';
  if (mode === 'auto') return hasText ? 'preserve-text' : 'raster';
  throw new Error('طريقة الضغط غير معروفة.');
}
export function docmivoOcrLanguages(mode) {
  if (mode === 'ara' || mode === 'eng') return mode;
  if (mode === 'ara+eng') return ['ara', 'eng'];
  if (mode === 'eng+ara') return ['eng', 'ara'];
  throw new Error('لغة OCR غير مدعومة.');
}
export function docmivoUseTextLayer(mode, text) {
  if (mode !== 'smart' && mode !== 'force') throw new Error('وضع OCR غير صالح.');
  return mode === 'smart' && typeof text === 'string' && text.replace(/\s/g, '').length >= 8;
}

const COMPRESS_OLD_START = "} else if(slug==='compress-pdf'||slug==='grayscale-pdf'){";
const COMPRESS_OLD_END = "} else if(slug==='extract-text'){";
const OCR_OLD_START = "} else if(slug==='ocr-pdf'){";
const OCR_OLD_END = "} else if(slug==='pdf-info'){";
const SUCCESS_OLD = "if(slug!=='word-to-pdf')status('تمت العملية بنجاح. تم تجهيز الملف للتحميل.','ok');";
const SUCCESS_NEW = "if(!['word-to-pdf','compress-pdf','ocr-pdf'].includes(slug))status('تمت العملية بنجاح. تم تجهيز الملف للتحميل.','ok');";

function replaceBetween(src,start,end,newBlock,label) {
  const from=src.indexOf(start);
  if(from<0 || src.indexOf(start,from+start.length)!==-1) throw new Error(`V18.4: ${label}: expected exactly one start`);
  const to=src.indexOf(end,from+start.length);
  if(to<0) throw new Error(`V18.4: ${label}: closing branch not found`);
  return src.slice(0,from)+newBlock+'  '+src.slice(to);
}

const COMPRESS_NEW = `} else if(slug==='compress-pdf'||slug==='grayscale-pdf'){
   const compressionSource=files[0],raw=new Uint8Array(await compressionSource.arrayBuffer());
   const pdf=await pdfjsLib.getDocument({data:raw.slice()}).promise;
   const quality=Number($('#quality').value),scale=Number($('#scale').value);
   try{
    if(slug==='compress-pdf'){
     const mode=$('#compressMode')?.value||'auto';
     if(mode!=='auto'&&mode!=='raster')throw new Error('طريقة ضغط غير صالحة.');
     const targetInput=String($('#compressTargetKB')?.value||'').trim();
     const targetKB=targetInput?Number(targetInput):null;
     if(targetInput&&(!Number.isSafeInteger(targetKB)||targetKB<10||targetKB>100000))throw new Error('أدخل حجمًا مستهدفًا صحيحًا بين 10 و100000 KB.');
     const target=targetKB===null?null:targetKB*1024;
     if(target!==null&&raw.byteLength<=target){
      status('الملف الأصلي بالفعل ضمن الحجم المستهدف ('+Math.ceil(raw.byteLength/1024)+' KB). لا حاجة إلى تعديل الملف.','ok');return;
     }
     if(target!==null&&pdf.numPages>100)throw new Error('الضغط بحجم مستهدف يدعم حتى 100 صفحة في العملية الواحدة. قسّم المستند إلى أجزاء.');
     let hasText=false,hasAnnotations=false;
     if(mode==='auto'){
      status('فحص طبقات النص للحفاظ على البحث والنسخ…');
      for(let i=1;i<=pdf.numPages;i++){
       const p=await pdf.getPage(i),content=await p.getTextContent();
       if(content.items.some(x=>typeof x.str==='string'&&x.str.trim().length>0))hasText=true;
       // Image-only documents may still have links, widgets or annotations.
       // Automatic rasterization must not silently discard them.
       if((await p.getAnnotations({intent:'any'})).length>0)hasAnnotations=true;
       if(hasText&&hasAnnotations)break;
      }
      if(hasAnnotations&&!hasText)throw new Error('يحتوي الملف على روابط أو نماذج أو تعليقات. احتفظ بالأصل أو اختر الضغط بالصور صراحةً؛ قد تفقد العناصر التفاعلية.');
     }
     if(docmivoCompressionPolicy(mode,hasText)==='preserve-text'){
      status('الملف يحتوي نصًا قابلًا للبحث؛ نحاول تقليل الحجم دون تحويله إلى صور…');
      const doc=await PDFDocument.load(raw,{updateMetadata:false});
      const result=await doc.save({useObjectStreams:true});
      if(result.byteLength>=files[0].size)
       throw new Error('هذا PDF يحتوي نصًا قابلًا للنسخ ولم تنجح إعادة تعبئته في تقليل حجمه. يمكنك اختيار «ضغط بالصور» إذا كنت تقبل فقدان النص القابل للتحديد، أو الاحتفاظ بالأصل.');
      if(target!==null&&result.byteLength>target)throw new Error('لم يتحقق الحجم المستهدف مع الحفاظ على النص. أفضل نتيجة لهذه المحاولة: '+Math.ceil(result.byteLength/1024)+' KB. يمكنك تعديل الهدف أو اختيار ضغط بالصور صراحةً.');
      if(files[0]!==compressionSource)throw new Error('تغير الملف أثناء المعالجة.');
      if($('#compressPreview')?.checked===true){await showCompressionPreview(pdf,compressionSource,result,'preserve-text');status('تم تجهيز المعاينة. راجع النتيجة ثم اضغط تنزيل.','ok');return;}
      download(new Blob([result],{type:'application/pdf'}),'compressed.pdf');
      status('تم تقليل حجم PDF مع الحفاظ على طبقة النص. '+(target!==null?'تحقق الهدف: '+Math.ceil(result.byteLength/1024)+' KB. ':'')+'راجع الناتج قبل مشاركة المستند.','ok');
     }else{
      const attempts=target===null?[[quality,scale]]:[[quality,scale],[Math.min(quality,0.60),Math.min(scale,1.15)],[Math.min(quality,0.42),Math.min(scale,0.85)],[Math.min(quality,0.28),Math.min(scale,0.60)]];
      let result=null,bestSize=Infinity;
      for(let attempt=0;attempt<attempts.length;attempt++){
       const [trialQuality,trialScale]=attempts[attempt],out=await PDFDocument.create();
       for(let i=1;i<=pdf.numPages;i++){
        status('محاولة '+(attempt+1)+'/'+attempts.length+' — ضغط الصفحة '+i+' من '+pdf.numPages+'…');
        const page=await pdf.getPage(i),base=page.getViewport({scale:1});
        const safeScale=Math.min(trialScale,Math.sqrt(16000000/(base.width*base.height)));
        if(!Number.isFinite(safeScale)||safeScale<0.5)throw new Error('أبعاد الصفحة كبيرة جدًا للضغط الآمن داخل المتصفح.');
        const canvas=await renderCanvasFromPage(pdf,i,safeScale);
        try{
         const blob=await canvasBlob(canvas,'image/jpeg',trialQuality);
         const img=await out.embedJpg(await blob.arrayBuffer());
         const p=out.addPage([base.width,base.height]);
         p.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
        }finally{canvas.width=0;canvas.height=0;}
       }
       const candidate=await out.save();
       bestSize=Math.min(bestSize,candidate.byteLength);
       if(target===null||candidate.byteLength<=target){result=candidate;break;}
      }
      if(!result)throw new Error('لم يتحقق الحجم المستهدف بعد '+attempts.length+' محاولات. أصغر نتيجة: '+Math.ceil(bestSize/1024)+' KB. ارفع الهدف أو قسّم المستند؛ لم يتم تنزيل ملف غير مطابق.');
      if(result.byteLength>=files[0].size)throw new Error('الناتج ليس أصغر من الأصل. قلّل جودة JPEG أو دقة العرض، أو احتفظ بالأصل.');
      if(files[0]!==compressionSource)throw new Error('تغير الملف أثناء المعالجة.');
      if($('#compressPreview')?.checked===true){await showCompressionPreview(pdf,compressionSource,result,'raster');status('تم تجهيز المعاينة. راجع النتيجة ثم اضغط تنزيل.','ok');return;}
      download(new Blob([result],{type:'application/pdf'}),'compressed.pdf');
      const gain=Math.round((1-result.byteLength/files[0].size)*100);
      status('تم تقليل الحجم بنسبة '+gain+'%. '+(target!==null?'تحقق الهدف: '+Math.ceil(result.byteLength/1024)+' KB. ':'')+'تنبيه: الصفحات صارت صورًا، وقد تفقد النص القابل للبحث والنسخ.','ok');
     }
    }else{
     const out=await PDFDocument.create();
     for(let i=1;i<=pdf.numPages;i++){
      status('تحويل الصفحة '+i+' من '+pdf.numPages+'…');
      const page=await pdf.getPage(i),base=page.getViewport({scale:1});
      const safeScale=Math.min(scale,Math.sqrt(16000000/(base.width*base.height)));
      if(!Number.isFinite(safeScale)||safeScale<0.5)throw new Error('أبعاد الصفحة كبيرة جدًا للتحويل داخل المتصفح.');
      const canvas=await renderCanvasFromPage(pdf,i,safeScale);
      try{
       const ctx=canvas.getContext('2d'),im=ctx.getImageData(0,0,canvas.width,canvas.height),d=im.data;
       for(let p=0;p<d.length;p+=4){const g=Math.round(.299*d[p]+.587*d[p+1]+.114*d[p+2]);d[p]=d[p+1]=d[p+2]=g;}
       ctx.putImageData(im,0,0);
       const blob=await canvasBlob(canvas,'image/jpeg',quality),img=await out.embedJpg(await blob.arrayBuffer()),p=out.addPage([base.width,base.height]);
       p.drawImage(img,{x:0,y:0,width:base.width,height:base.height});
      }finally{canvas.width=0;canvas.height=0;}
     }
     download(new Blob([await out.save()],{type:'application/pdf'}),'grayscale.pdf');
    }
   }finally{try{await pdf.destroy();}catch{}}
  `;

const OCR_NEW = `} else if(slug==='ocr-pdf'){
   const sourceFile=files[0],raw=new Uint8Array(await sourceFile.arrayBuffer());
   const pdf=await pdfjsLib.getDocument({data:raw}).promise;
   const lang=docmivoOcrLanguages($('#ocrLang').value),strategy=$('#ocrStrategy')?.value||'smart';
   if(strategy!=='smart'&&strategy!=='force')throw new Error('وضع OCR غير معروف.');
   let worker=null,allText='',candidateText='',candidatePages=0,nonempty=0,readFromPdf=0,ocrPages=0,pageInProgress=0;
   const direction=$('#ocrBidiDirection')?.value,compare=['rtl','ltr'].includes(direction)&&$('#ocrLayout')?.value==='line';
   const candidatePanel=$('#ocrCandidatePanel'),candidateOutput=$('#ocrCandidateText'),applyCandidate=$('#ocrApplyCandidate'),restoreOriginal=$('#ocrRestoreOriginal');
   if(candidatePanel)candidatePanel.hidden=true;if(candidateOutput)candidateOutput.value='';if(applyCandidate)applyCandidate.onclick=null;if(restoreOriginal)restoreOriginal.onclick=null;
   const reviewPanel=$('#ocrReviewPanel'),reviewText=$('#ocrReviewText'),reviewDownload=$('#ocrReviewDownload');
   if(reviewPanel)reviewPanel.hidden=true;
   if(reviewText)reviewText.value='';
   if(reviewDownload)reviewDownload.onclick=null;
   try{
    for(let i=1;i<=pdf.numPages;i++){
     pageInProgress=i;
     status('فحص الصفحة '+i+' من '+pdf.numPages+'…');
     const page=await pdf.getPage(i);
     let embedded='';
     if(strategy==='smart'){
      const content=await page.getTextContent();
      embedded=content.items.filter(x=>typeof x.str==='string').map(x=>x.str+(x.hasEOL?'\\n':' ')).join('').trim();
     }
     if(docmivoUseTextLayer(strategy,embedded)){
      allText+='\\n\\n--- Page '+i+' (embedded text) ---\\n'+embedded;
      if(compare)candidateText+='\\n\\n--- Page '+i+' (embedded text) ---\\n'+embedded;
      nonempty++;readFromPdf++;continue;
     }
     const base=page.getViewport({scale:1});
     const ocrScale=Math.min(1.7,Math.sqrt(10000000/(base.width*base.height)));
     if(!Number.isFinite(ocrScale)||ocrScale<0.5)throw new Error('الصفحة '+i+' كبيرة جدًا لعمل OCR داخل المتصفح. قلّل حجم الصفحات أولًا.');
     if(!worker){
      if(!window.Tesseract?.createWorker)throw new Error('لم يتم تحميل مكتبة OCR. تأكد من الاتصال بالإنترنت ثم حدّث الصفحة.');
      status('تحميل محرك OCR وملفات اللغة… قد يستغرق ذلك عند أول استخدام.');
      worker=await window.Tesseract.createWorker(lang,1,{
       logger:m=>{if(m.status==='recognizing text'&&Number.isFinite(m.progress))status('OCR الصفحة '+pageInProgress+'/'+pdf.numPages+': '+Math.round(m.progress*100)+'%');}
      });
     }
     status('OCR الصفحة '+i+' من '+pdf.numPages+'…');
     const canvas=await renderCanvasFromPage(pdf,i,ocrScale);
     try{
      if($('#ocrEnhanceContrast')?.checked===true&&typeof docmivoOcrEnhancePixels==='function'){
       const ctx=canvas.getContext('2d'),pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
       if(docmivoOcrEnhancePixels(pixels.data))ctx.putImageData(pixels,0,0);
      }
      const result=compare?await worker.recognize(canvas,{}, {text:true,tsv:true}):await worker.recognize(canvas),value=String(result?.data?.text||'').trim();
      if(compare){const suggestion=geometryCandidate(parseTsvWords(result?.data?.tsv),direction);const changed=suggestion.status==='candidate'&&suggestion.text!==value;if(changed)candidatePages++;candidateText+='\\n\\n--- Page '+i+' (OCR) ---\\n'+(changed?suggestion.text:value);}
      allText+='\\n\\n--- Page '+i+' (OCR) ---\\n'+value;
      if(value)nonempty++;
      ocrPages++;
     }finally{canvas.width=0;canvas.height=0;}
    }
    if(!nonempty)throw new Error('لم يتم التعرف على نص في الملف. جرّب لغة أخرى أو ملفًا أوضح.');
    if(files[0]!==sourceFile)throw new Error('تغير الملف أثناء المعالجة. شغّل OCR على الملف الجديد.');
    if(($('#ocrReviewBeforeDownload')?.checked===true||compare)&&reviewPanel&&reviewText&&reviewDownload){
     reviewText.value=allText.trimStart();reviewPanel.hidden=false;
     if(compare&&candidatePanel&&candidateOutput&&applyCandidate&&restoreOriginal){candidatePanel.hidden=false;candidateOutput.value=candidatePages?candidateText.trimStart():'';applyCandidate.disabled=!candidatePages;applyCandidate.onclick=()=>{if(!candidatePanel.hidden&&candidatePages)reviewText.value=candidateText.trimStart();};restoreOriginal.onclick=()=>{if(!candidatePanel.hidden)reviewText.value=allText.trimStart();};}
     reviewDownload.onclick=()=>{if(reviewPanel.hidden)return;const value=reviewText.value;if(!value.trim()){status('أضف نصًا قبل التنزيل.','err');return;}download(new Blob([value],{type:'text/plain;charset=utf-8'}),'ocr-text.txt');};
    }else download(new Blob([allText.trimStart()],{type:'text/plain;charset=utf-8'}),'ocr-text.txt');
    status('تم استخراج النص من '+pdf.numPages+' صفحة ('+readFromPdf+' بنص أصلي و'+ocrPages+' باستخدام OCR). الملف الناتج TXT، ويُفضّل مراجعة الأرقام والأسماء.'+($('#ocrReviewBeforeDownload')?.checked===true?' يمكنك تعديل النص في لوحة المراجعة قبل تنزيله.':''),'ok');
   }finally{
    if(worker)try{await worker.terminate();}catch{}
    try{await pdf.destroy();}catch{}
   }
  `;

export function patchPdfEngine(source) {
  if(!source.includes('function parsePages(expr,total){'))throw new Error('V18.4: missing PDF engine anchor');
  if(source.includes('function docmivoCompressionPolicy('))throw new Error('V18.4 already patched');
  let src=replaceBetween(source,COMPRESS_OLD_START,COMPRESS_OLD_END,COMPRESS_NEW,'compression');
  src=replaceBetween(src,OCR_OLD_START,OCR_OLD_END,OCR_NEW,'OCR');
  if(src.split(SUCCESS_OLD).length!==2)throw new Error('V18.4: success status patch missing/duplicate');
  src=src.replace(SUCCESS_OLD,SUCCESS_NEW);
  return src.replace('function parsePages(expr,total){',
    [parseTsvWords.toString(),geometryCandidate.toString(),docmivoCompressionPolicy.toString(),docmivoOcrLanguages.toString(),docmivoUseTextLayer.toString(),'function parsePages(expr,total){'].join('\n'));
}

const COMPRESS_NOTICE = 'هذه الطريقة تعيد بناء الصفحات كصور لتقليل الحجم، لذلك قد لا يبقى النص قابلًا للتحديد.';
export function patchCompressPage(html) {
  if(!html.includes(COMPRESS_NOTICE)||!html.includes('id="runTool"'))throw new Error('V18.4: compress page source changed');
  if(html.includes('id="compressMode"'))throw new Error('V18.4: compress page already patched');
  const ui=`<div class="field" style="margin:12px 0"><label for="compressMode">طريقة الضغط</label><select id="compressMode"><option value="auto" selected>ذكي: احمِ النص القابل للبحث والنسخ</option><option value="raster">ضغط بصري بالصور (قد يفقد النص)</option></select><small style="display:block;margin-top:7px;line-height:1.7">في الوضع الذكي: PDF النصي يُعاد حفظه دون تحويله لصور؛ الملفات الممسوحة تُضغط بصريًا. إذا لم يصغر الحجم ستظهر رسالة صريحة بدل نتيجة مضللة.</small></div>`;
  const targetUI='<div class="field"><label for="compressTargetKB">الحجم المستهدف KB (اختياري)</label><input type="number" id="compressTargetKB" min="10" max="100000" step="1" placeholder="500"><small>اتركه فارغًا للضغط العادي. 1 KB = 1024 bytes. نجرب حتى أربع درجات ضغط بصري عند الحاجة، ولا ننزّل ملفًا يتجاوز الهدف. الوضع الذكي لا يحوّل النص إلى صور تلقائيًا؛ لا نضمن إمكانية بلوغ أي حجم.</small></div>';
  const previewToggle='<p><label><input type="checkbox" id="compressPreview"> معاينة الصفحة الأولى قبل وبعد الضغط قبل التنزيل (اختياري)</label></p>';
  const previewPanel='<section id="dm-compression-preview" class="content-block" hidden><h2>مقارنة قبل وبعد الضغط</h2><p id="dm-compression-summary"></p><div id="dm-compression-canvases" class="form-grid" style="gap:12px"></div><p>المعاينة بحدود دقة العرض على الشاشة، وليست ضمانًا لجودة كل الصفحات.</p><button type="button" id="dm-compression-download" class="btn btn-primary">تنزيل PDF الناتج</button></section>';
  return html.replace('<div class="status" id="status"></div>','<div class="status" id="status"></div>'+previewPanel).replace('<div class="notice" style="margin-top:14px">'+COMPRESS_NOTICE+'</div>',ui+targetUI+previewToggle+'<div class="notice" style="margin-top:14px">⚠️ الضغط بالصور قد يفقد النص القابل للتحديد، والعلامات والتوقيعات الرقمية قد لا تبقى صالحة بعد أي تعديل للملف. احتفظ دائمًا بالأصل.</div>');
}
export function patchOcrPage(html) {
  if(!html.includes('id="ocrLang"')||!html.includes('id="runTool"'))throw new Error('V18.4: OCR page source changed');
  if(html.includes('id="ocrStrategy"'))throw new Error('V18.4: OCR page already patched');
  const newUI='<div class="field"><label for="ocrStrategy">طريقة استخراج النص</label><select id="ocrStrategy"><option value="smart" selected>ذكي: استخدم النص الأصلي إذا وجد، وOCR للصفحات المصورة</option><option value="force">OCR بصري لكل الصفحات</option></select></div><div class="notice" style="margin-top:14px">الناتج ملف TXT نصي، وليس PDF قابلًا للبحث. المعالجة على جهازك؛ يحتاج OCR تنزيل محرك وملفات اللغة أول استخدام.</div>';
  const reviewToggle='<p><label><input type="checkbox" id="ocrReviewBeforeDownload"> مراجعة النص وتعديله قبل تنزيله (اختياري)</label></p>';
  const panel='<section id="ocrReviewPanel" class="content-block" hidden><h2>مراجعة النص المستخرج</h2><p>صحح الكلمات والأسماء والأرقام عند الحاجة. لا يُرسل النص إلى الخادم.</p><label for="ocrReviewText">النص المستخرج</label><textarea id="ocrReviewText" dir="auto" rows="12" style="width:100%;box-sizing:border-box;resize:vertical" spellcheck="false"></textarea><button id="ocrReviewDownload" type="button" class="btn btn-primary">تنزيل النص بعد المراجعة</button><div id="ocrCandidatePanel" hidden><h3>اقتراح ترتيب الكلمات</h3><p>راجع الاقتراح مقابل المستند. إذا كان الحقل فارغًا، فلا يوجد اقتراح آمن لهذه الصفحات.</p><label for="ocrCandidateText">النص المقترح</label><textarea id="ocrCandidateText" readonly dir="auto" rows="8" style="width:100%;box-sizing:border-box"></textarea><button id="ocrApplyCandidate" type="button" class="btn btn-ghost">استخدام الاقتراح بدل النص الحالي</button><button id="ocrRestoreOriginal" type="button" class="btn btn-ghost">استعادة النص الأصلي</button></div></section>';
  let result=html.replace('<div class="notice" style="margin-top:14px">أول استخدام قد يحتاج تنزيل ملفات لغة OCR إلى المتصفح، وقد تكون العملية أبطأ على الهاتف.</div>',newUI+reviewToggle+'<div class="field"><label for="ocrBidiDirection">اقتراح ترتيب الكلمات (تجريبي، لسطر واحد فقط)</label><select id="ocrBidiDirection"><option value="off">بدون اقتراح</option><option value="rtl">اتجاه السطر من اليمين إلى اليسار</option><option value="ltr">اتجاه السطر من اليسار إلى اليمين</option></select><small>يعمل مع اختيار سطر واحد فقط ويعرض اقتراحًا للمراجعة دون استبدال النص الأصلي تلقائيًا.</small></div>');
  if(result.includes('<div class="status" id="status"></div>'))result=result.replace('<div class="status" id="status"></div>','<div class="status" id="status"></div>'+panel);
  else result+=panel;
  return result;
}
export function installPdfQualityPatch(dist) {
  const files=[
    ['assets/js/tool-engine.v14.js',patchPdfEngine],
    ['tools/compress-pdf/index.html',patchCompressPage],
    ['tools/ocr-pdf/index.html',patchOcrPage]
  ];
  // Compute all changes first so a failing source assertion does not partially update dist.
  const changed=files.map(([f,patch])=>{
    const name=path.join(dist,f);
    if(!fs.existsSync(name))throw new Error('V18.4: missing build output '+f);
    const old=fs.readFileSync(name,'utf8');
    return [name,patch(old)];
  });
  for(const [p,c] of changed)fs.writeFileSync(p,c);
  console.log('DocMivo V18.4: OCR worker reused, text layers protected during compression, honest TXT output.');
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const here=path.dirname(fileURLToPath(import.meta.url));
  installPdfQualityPatch(path.join(here,'../dist'));
}
