import {inspectPdfPageImages} from './pdf-image-inspection.mjs';
import {extractTextLines} from './pdf-text-lines.mjs';
import {writingMessage as tr} from './writing-preferences.mjs';
import {makeDocx,makeXlsx,tableRows} from './pdf-office-core.mjs';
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
function renderAudit(){if(!auditNotice)return;auditNotice.hidden=!auditResult;auditNotice.textContent=auditResult?[tr('Text export does not include images or other visual elements.'),auditResult.detected.length?tr('Raster images detected on pages: ')+auditResult.detected.join(', '):'',auditResult.unknown.length?tr('Image inspection incomplete on pages: ')+auditResult.unknown.join(', '):''].filter(Boolean).join(' '):'';}
// A new file invalidates all previews and downloadable bytes, including in-flight results.
$('file')?.addEventListener('change',()=>{fileRevision++;officeBytes=null;renderResult=null;auditResult=null;renderAudit();setOutput('');show('');});
function show(s){lastStatus=s;status.textContent=tr(s)}
document.addEventListener('writing:languagechange',()=>{show(lastStatus);if(renderResult)setOutput(renderResult());renderAudit()});
async function extractPdfPages(asTable=false,file=$('file').files[0]){
 if(!file||!file.size||file.size>15*1024*1024)throw Error('Choose a PDF up to 15 MB.');
 const pdfjs=await import('./vendor/pdfjs.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
 const data=new Uint8Array(await file.arrayBuffer());
 const loading=pdfjs.getDocument({data,isEvalSupported:false});
 try{
  const doc=await loading.promise;
  if(doc.numPages>100)throw Error('The beta supports up to 100 pages.');
  const pages=[];let hasText=false,blankPages=0;const imageAudit={detected:[],unknown:[]};
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n), content=await page.getTextContent();
   const text=extractTextLines(content.items);
   if(text.trim())hasText=true;else blankPages++;
   pages.push(asTable?tableRows(content.items):text);
   const imageStatus=await inspectPdfPageImages(page,pdfjs.OPS);
   if(imageStatus==='detected')imageAudit.detected.push(n);else if(imageStatus==='unknown')imageAudit.unknown.push(n);
   page.cleanup();
  }
  if(!hasText)throw Error('No selectable text found. Run OCR first.');
  return {pages,blankPages,imageAudit};
 }finally{await loading.destroy()}
}
run?.addEventListener('click',async()=>{
 if(busy)return;busy=true;run.disabled=true;show('');officeBytes=null;renderResult=null;auditResult=null;renderAudit();setOutput('');
 const revision=fileRevision,selectedFile=$('file')?.files[0];
 let nextOfficeBytes=null,nextAudit=null;
 try{
  const source=value('source'), reference=value('reference');
  if(source.length>100000||reference.length>100000)throw Error('Maximum 100,000 characters per input.');
  let output,blankPages=0;
  if(mode==='word-counter'||mode==='readability-checker'){
   if(!source.trim())throw Error('Enter text first.');
   const s=stats(source);
   renderResult=()=>mode==='word-counter'?[tr('Words: ')+s.words,tr('Characters (trimmed): ')+s.characters,tr('Sentences (estimated): ')+s.sentences,tr('Paragraphs: ')+s.paragraphs,tr('Reading time (at 200 words/min): ')+s.readingMinutes+tr(' min')].join('\n'):[tr('Words: ')+s.words,tr('Sentences (estimated): ')+s.sentences,tr('Average words per sentence: ')+s.averageWordsPerSentence,tr('Paragraphs: ')+s.paragraphs,tr('Reading time (at 200 words/min): ')+s.readingMinutes+tr(' min'),tr('These descriptive metrics do not measure writing quality or AI authorship.')].join('\n');output=renderResult();
  }else if(mode==='text-similarity'){
   const s=similarity(source,reference);
   renderResult=()=>[tr('Source phrase overlap: ')+s.coverage+'%',tr('Jaccard overlap: ')+s.jaccard+'%',tr('Shared unique five-word phrases: ')+s.matched+tr(' of ')+s.sourcePhrases+tr(' source phrases'),tr('Examples (up to 30):'),...s.examples,'',tr('Only the two supplied texts were compared. No web/database search. Overlap is not proof of plagiarism.')].join('\n');output=renderResult();
  }else if(mode==='citation-generator'){
   const draft=citation({author:value('author'),title:value('title'),year:value('year'),publisher:value('publisher'),url:value('url'),style:value('style')});renderResult=()=>draft+'\n\n'+tr('Draft citation only; verify against the source and the required style guide.');output=renderResult();
  }else if(mode==='pdf-to-markdown'){show("Extracting text locally…");const extracted=await extractPdfPages(false,selectedFile);blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;output=extracted.pages.map((p,i)=>markdownPage(p,i+1)).join('\n');}
  else if(mode==='pdf-to-word'){
   show("Extracting editable text locally…");
   const extracted=await extractPdfPages(false,selectedFile),pages=extracted.pages;blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;
   if(!globalThis.JSZip)throw Error('Word export engine unavailable. Reload the page.');
   nextOfficeBytes=await makeDocx(pages,globalThis.JSZip);output=pages.join('\n\n');
  }
  else if(mode==='pdf-to-excel'){
   show("Extracting approximate rows and columns locally…");
   const extracted=await extractPdfPages(true,selectedFile),pages=extracted.pages;blankPages=extracted.blankPages;nextAudit=extracted.imageAudit;
   if(!globalThis.JSZip)throw Error('Excel export engine unavailable.');
   nextOfficeBytes=await makeXlsx(pages,globalThis.JSZip);output=pages.map((rows,i)=>'Page '+(i+1)+'\n'+rows.map(row=>row.join(' | ')).join('\n')).join('\n\n');
  }
  else throw Error('Unknown tool.');
  if(revision!==fileRevision)return;
  officeBytes=nextOfficeBytes;auditResult=nextAudit;renderAudit();setOutput(output);show(blankPages?"Some pages contain no selectable text. Run OCR for those pages and review the output.":"Done. Review the output before use.");
 }catch(e){if(revision===fileRevision)show(e.message||'Processing failed.')}finally{busy=false;run.disabled=false}
});
$('copy')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.textContent);show("Copied.")}catch{show("Copy unavailable. Select the result manually.")}});
$('download')?.addEventListener('click',()=>{const markdown=mode==='pdf-to-markdown',word=mode==='pdf-to-word',excel=mode==='pdf-to-excel';if((word||excel)&&!officeBytes)return;const url=URL.createObjectURL(new Blob([(word||excel)?officeBytes:result.textContent],{type:word?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':excel?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':markdown?'text/markdown;charset=utf-8':'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=mode+(word?'.docx':excel?'.xlsx':markdown?'.md':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
