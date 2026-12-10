import {inspectPdfPageImages} from './pdf-image-inspection.mjs';
import {makeVisualDocx,visualPageScale,VISUAL_MAX_PAGES,VISUAL_MAX_BYTES} from './pdf-visual-docx.mjs';
import {readPdfText} from './pdf-text-lines.mjs';
import {writingMessage as tr} from './writing-preferences.mjs';
import {makeDocx,makeXlsx,tableRows,wordPageTableCandidate,wordTablePreview} from './pdf-office-core.mjs';
import {stats,similarity,citation,markdownPage} from './writing-core.mjs';
const $=id=>document.getElementById(id);
const mode=document.body.dataset.writingMode;
const conversionMode=['pdf-to-word','pdf-to-markdown','pdf-to-excel'].includes(mode);
const result=$('result'),status=$('status'),run=$('run');
const value=id=>$(id)?.value||'';
function setOutput(s){result.textContent=s;$('copy').disabled=!s;$('download').disabled=!s}
let officeBytes=null,busy=false,lastStatus='',renderResult=null,fileRevision=0;
let auditResult=null;
const auditNotice=conversionMode?document.createElement('p'):null;
if(auditNotice){auditNotice.id='conversion-image-notice';auditNotice.setAttribute('role','status');auditNotice.hidden=true;status.after(auditNotice);}
function renderAudit(){if(!auditNotice)return;auditNotice.hidden=!auditResult;auditNotice.textContent=auditResult?[tr('Text export does not include images or other visual elements.'),auditResult.detected.length?tr('Raster images detected on pages: ')+auditResult.detected.join(', '):'',auditResult.unknown.length?tr('Image inspection incomplete on pages: ')+auditResult.unknown.join(', '):'',auditResult.tableSummary?tr('Pages converted to editable tables: ')+auditResult.tableSummary.count+'/'+auditResult.tableSummary.total+'. '+tr('Other pages retain text-only output. Review the cells.'):'' ].filter(Boolean).join(' '):'';}
// A new file invalidates all previews and downloadable bytes, including in-flight results.
function invalidateOutput(){fileRevision++;officeBytes=null;renderResult=null;auditResult=null;renderAudit();setOutput('');show('');}
$('file')?.addEventListener('change',invalidateOutput);
$('reading-order')?.addEventListener('change',invalidateOutput);
$('word-mode')?.addEventListener('change',()=>{invalidateOutput();$('reading-order').disabled=['visual','tables'].includes(value('word-mode'));});
function show(s){lastStatus=s;status.textContent=tr(s)}
document.addEventListener('writing:languagechange',()=>{show(lastStatus);if(renderResult)setOutput(renderResult());renderAudit();if(mode==='pdf-to-word'&&value('word-mode')==='visual')$('copy').disabled=true});
async function extractPdfPages(asTable=false,file=$('file').files[0],readingOrder='stream',includeTables=false){
 if(!file||!file.size||file.size>15*1024*1024)throw Error('Choose a PDF up to 15 MB.');
 const pdfjs=await import('./vendor/pdfjs.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
 const data=new Uint8Array(await file.arrayBuffer());
 const loading=pdfjs.getDocument({data,isEvalSupported:false});
 try{
  const doc=await loading.promise;
  if(doc.numPages>100)throw Error('The beta supports up to 100 pages.');
  const pages=[],tables=[];let hasText=false,blankPages=0,fallbackPages=0;const imageAudit={detected:[],unknown:[]};
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n), content=await page.getTextContent();
   const width=page.getViewport({scale:1,rotation:0}).width;
   const reading=readPdfText(content.items,asTable||page.rotate?'stream':readingOrder,width),text=reading.text;
   if(!asTable&&readingOrder!=='stream'&&text.trim()&&!reading.applied)fallbackPages++;
   if(text.trim())hasText=true;else blankPages++;
   pages.push(asTable?tableRows(content.items):text);
   if(includeTables)tables.push(page.rotate?null:wordPageTableCandidate(content.items));
   const imageStatus=await inspectPdfPageImages(page,pdfjs.OPS);
   if(imageStatus==='detected')imageAudit.detected.push(n);else if(imageStatus==='unknown')imageAudit.unknown.push(n);
   page.cleanup();
  }
  if(!hasText)throw Error('No selectable text found. Run OCR first.');
  return {pages,blankPages,fallbackPages,imageAudit,tables};
 }finally{await loading.destroy()}
}
async function renderVisualPages(file,revision,includeText=false,readingOrder='stream'){
 if(!file||!file.size||file.size>15*1024*1024)throw Error('Choose a PDF up to 15 MB.');
 const pdfjs=await import('./vendor/pdfjs.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
 const loading=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
 try{
  const doc=await loading.promise;
  if(doc.numPages>VISUAL_MAX_PAGES)throw Error('Visual mode supports up to 20 pages.');
  let total=0,textTotal=0;const pages=[],texts=[];let blankPages=0,fallbackPages=0;
  for(let n=1;n<=doc.numPages;n++){
   if(revision!==fileRevision)return null;
   const page=await doc.getPage(n),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:visualPageScale(base.width,base.height)});
   const canvas=document.createElement('canvas');
   try{
    canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw Error('Invalid rendered page image.');
    await page.render({canvasContext:ctx,viewport,background:'rgb(255,255,255)'}).promise;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw Error('Invalid rendered page image.');
    total+=blob.size;if(total>VISUAL_MAX_BYTES)throw Error('Visual export exceeds 24 MB of page images.');
    pages.push({width:canvas.width,height:canvas.height,bytes:new Uint8Array(await blob.arrayBuffer())});
    if(includeText){const content=await page.getTextContent(),reading=readPdfText(content.items,page.rotate?'stream':readingOrder,page.getViewport({scale:1,rotation:0}).width);const text=reading.text; if(!text.trim())blankPages++;else if(readingOrder!=='stream'&&!reading.applied)fallbackPages++;textTotal+=text.length;if(textTotal>490000)throw Error('Hybrid editable text exceeds its supported limit.');texts.push(text);}
   }finally{canvas.width=0;canvas.height=0;page.cleanup()}
  }
  return {pages,texts,blankPages,fallbackPages};
 }finally{await loading.destroy()}
}
run?.addEventListener('click',async()=>{
 if(busy)return;busy=true;run.disabled=true;show('');officeBytes=null;renderResult=null;auditResult=null;renderAudit();setOutput('');
 const revision=fileRevision,selectedFile=$('file')?.files[0];
 let nextOfficeBytes=null,nextAudit=null;
 try{
  const source=value('source'), reference=value('reference');
  if(source.length>100000||reference.length>100000)throw Error('Maximum 100,000 characters per input.');
  let output,blankPages=0,fallbackPages=0,visual=false,hybrid=false,tableMode=false;const readingOrder=value('reading-order')||'stream';
  if(mode==='word-counter'||mode==='readability-checker'){
   if(!source.trim())throw Error('Enter text first.');
   const s=stats(source);
   renderResult=()=>mode==='word-counter'?[tr('Words: ')+s.words,tr('Characters (trimmed): ')+s.characters,tr('Sentences (estimated): ')+s.sentences,tr('Paragraphs: ')+s.paragraphs,tr('Reading time (at 200 words/min): ')+s.readingMinutes+tr(' min')].join('\n'):[tr('Words: ')+s.words,tr('Sentences (estimated): ')+s.sentences,tr('Average words per sentence: ')+s.averageWordsPerSentence,tr('Paragraphs: ')+s.paragraphs,tr('Reading time (at 200 words/min): ')+s.readingMinutes+tr(' min'),tr('These descriptive metrics do not measure writing quality or AI authorship.')].join('\n');output=renderResult();
  }else if(mode==='text-similarity'){
   const s=similarity(source,reference);
   renderResult=()=>[tr('Source phrase overlap: ')+s.coverage+'%',tr('Jaccard overlap: ')+s.jaccard+'%',tr('Shared unique five-word phrases: ')+s.matched+tr(' of ')+s.sourcePhrases+tr(' source phrases'),tr('Examples (up to 30):'),...s.examples,'',tr('Only the two supplied texts were compared. No web/database search. Overlap is not proof of plagiarism.')].join('\n');output=renderResult();
  }else if(mode==='citation-generator'){
   const draft=citation({author:value('author'),title:value('title'),year:value('year'),publisher:value('publisher'),url:value('url'),style:value('style')});renderResult=()=>draft+'\n\n'+tr('Draft citation only; verify against the source and the required style guide.');output=renderResult();
  }else if(mode==='pdf-to-markdown'){show("Extracting text locally…");const extracted=await extractPdfPages(false,selectedFile,readingOrder);blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;fallbackPages=extracted.fallbackPages;output=extracted.pages.map((p,i)=>markdownPage(p,i+1)).join('\n');}
  else if(mode==='pdf-to-word'&&['visual','hybrid'].includes(value('word-mode'))){
   hybrid=value('word-mode')==='hybrid';visual=!hybrid;show('Rendering PDF pages locally…');
   if(!globalThis.JSZip)throw Error('Word export engine unavailable. Reload the page.');
   const rendered=await renderVisualPages(selectedFile,revision,hybrid,readingOrder);if(!rendered||revision!==fileRevision)return;
   const {pages,texts}=rendered;blankPages=rendered.blankPages;fallbackPages=rendered.fallbackPages;
   const appendix=hybrid?texts.map((text,i)=>(i===0?tr('Editable text appendix')+'\n':'')+tr('PDF page: ')+(i+1)+'\n'+(text.trim()?text:tr('No selectable text on this page.'))):null;
   nextOfficeBytes=await makeVisualDocx(pages,globalThis.JSZip,appendix);
   if(revision!==fileRevision)return;
   if(hybrid){renderResult=()=>texts.map((text,i)=>tr('PDF page: ')+(i+1)+'\n'+(text.trim()?text:tr('No selectable text on this page.'))).join('\n\n');}
   else renderResult=()=>tr('Image-only Word document. Pages: ')+pages.length;
   output=renderResult();
  }
  else if(mode==='pdf-to-word'){
   show("Extracting editable text locally…");
   tableMode=value('word-mode')==='tables';
   const extracted=await extractPdfPages(false,selectedFile,tableMode?'stream':readingOrder,tableMode),pages=extracted.pages;blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;fallbackPages=extracted.fallbackPages;
   if(!globalThis.JSZip)throw Error('Word export engine unavailable. Reload the page.');
   nextOfficeBytes=await makeDocx(pages,globalThis.JSZip,tableMode?extracted.tables:null);
   if(tableMode){const count=extracted.tables.filter(Boolean).length;nextAudit={...nextAudit,tableSummary:{count,total:pages.length}};output=pages.map((text,i)=>extracted.tables[i]?wordTablePreview(extracted.tables[i]):text).join('\n\n');}else output=pages.join('\n\n');
  }
  else if(mode==='pdf-to-excel'){
   show("Extracting approximate rows and columns locally…");
   const extracted=await extractPdfPages(true,selectedFile),pages=extracted.pages;blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;
   if(!globalThis.JSZip)throw Error('Excel export engine unavailable.');
   nextOfficeBytes=await makeXlsx(pages,globalThis.JSZip);output=pages.map((rows,i)=>'Page '+(i+1)+'\n'+rows.map(row=>row.join(' | ')).join('\n')).join('\n\n');
  }
  else throw Error('Unknown tool.');
  if(revision!==fileRevision)return;
  officeBytes=nextOfficeBytes;auditResult=nextAudit;renderAudit();setOutput(output);if(visual)$('copy').disabled=true;show(visual?'Visual export ready. Text is not editable. Review all pages.':hybrid&&blankPages&&fallbackPages?'Hybrid export ready. Some pages need OCR; unsupported layouts retained original order.':hybrid&&blankPages?'Hybrid export ready. Some pages need OCR for editable text.':hybrid&&fallbackPages?'Hybrid export ready. Unsupported layouts retained original order.':hybrid?'Hybrid export ready. Page images precede editable text.':blankPages&&fallbackPages?"Some pages need OCR; unsupported layouts retained original order. Review the output.":blankPages?"Some pages contain no selectable text. Run OCR for those pages and review the output.":fallbackPages?"Unsupported layouts retained original order. Review the output.":"Done. Review the output before use.");
 }catch(e){if(revision===fileRevision)show(e.message||'Processing failed.')}finally{busy=false;run.disabled=false}
});
$('copy')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.textContent);show("Copied.")}catch{show("Copy unavailable. Select the result manually.")}});
$('download')?.addEventListener('click',()=>{const markdown=mode==='pdf-to-markdown',word=mode==='pdf-to-word',excel=mode==='pdf-to-excel';if((word||excel)&&!officeBytes)return;const url=URL.createObjectURL(new Blob([(word||excel)?officeBytes:result.textContent],{type:word?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':excel?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':markdown?'text/markdown;charset=utf-8':'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=mode+(word?'.docx':excel?'.xlsx':markdown?'.md':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
