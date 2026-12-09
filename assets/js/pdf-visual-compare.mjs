import {writingMessage as tr} from './writing-preferences.mjs';
import {localPdfLocales} from './local-pdf-locales.mjs';
import {comparePixels} from './pdf-visual-core.mjs';
const $=id=>document.getElementById(id);const run=$('run'),status=$('status');
const maxBytes=15*1024*1024;
let report=null,lastStatus='';
function show(message){lastStatus=message;status.textContent=tr(message)}
document.addEventListener('writing:languagechange',()=>show(lastStatus));
function clear(){report=null;$('result').textContent='';$('download').disabled=true;for(const id of ['before','after','diff']){$(id).width=$(id).height=1}}
for(const id of ['first','second','page','threshold'])$(id).addEventListener('input',clear);
async function fileBytes(id){const f=$(id).files[0];if(!f||f.size>maxBytes)throw Error('Choose both PDFs, up to 15 MB each.');return new Uint8Array(await f.arrayBuffer())}
async function render(doc,pageNo,canvas){
 if(pageNo>doc.numPages)return null;
 const page=await doc.getPage(pageNo),initial=page.getViewport({scale:1}),scale=Math.min(1.5,1500/Math.max(initial.width,initial.height)),v=page.getViewport({scale});canvas.width=Math.max(1,Math.ceil(v.width));canvas.height=Math.max(1,Math.ceil(v.height));
 await page.render({canvas,canvasContext:canvas.getContext('2d',{alpha:false}),viewport:v,background:'white'}).promise;page.cleanup();return {width:initial.width,height:initial.height};
}
function pixels(canvas,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.drawImage(canvas,0,0);return ctx.getImageData(0,0,w,h).data}
run.addEventListener('click',async()=>{
 clear();run.disabled=true;const controls=[...document.querySelectorAll('input,select')];controls.forEach(c=>c.disabled=true);const tasks=[];show('Rendering locally…');
 try{
  const page=Number($('page').value),threshold=Number($('threshold').value);
  if(!Number.isInteger(page)||page<1||page>100)throw Error('Use page numbers 1–100.');
  const lib=await import('./vendor/pdfjs.mjs');lib.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
  for(const id of ['first','second'])tasks.push(lib.getDocument({data:await fileBytes(id),isEvalSupported:false}));
  const [a,b]=await Promise.all(tasks.map(t=>t.promise));
  const ar=await render(a,page,$('before')),br=await render(b,page,$('after'));
  if(!ar||!br)throw Error('The selected page is missing from one document.');
  if(Math.abs(ar.width-br.width)>.1||Math.abs(ar.height-br.height)>.1)throw Error('Page dimensions differ; align dimensions before a pixel comparison.');
  const w=$('before').width,h=$('before').height;
  const result=comparePixels(pixels($('before'),w,h),pixels($('after'),w,h),threshold);
  const d=$('diff');d.width=w;d.height=h;d.getContext('2d').putImageData(new ImageData(result.output,w,h),0,0);
  report={page,threshold,pageCountA:a.numPages,pageCountB:b.numPages,changedPixels:result.changed,totalPixels:result.total,changedPercent:Number(result.percent.toFixed(3))};
  $('result').textContent=JSON.stringify(report,null,2);$('download').disabled=false;show('Red pixels represent differences above the threshold. This is visual comparison, not proof of text equivalence.');
 }catch(e){show(localPdfLocales.has(e?.message)?e.message:'Comparison failed.')}finally{await Promise.allSettled(tasks.map(t=>t.destroy()));controls.forEach(c=>c.disabled=false);run.disabled=false;}
});
$('download').addEventListener('click',()=>{if(!report)return;$('diff').toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pdf-visual-difference.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')});
