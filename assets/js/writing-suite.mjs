import {stats,similarity,citation,markdownPage} from './writing-core.mjs';
const $=id=>document.getElementById(id);
const mode=document.body.dataset.writingMode;
const result=$('result'),status=$('status'),run=$('run');
const value=id=>$(id)?.value||'';
function setOutput(s){result.textContent=s;$('copy').disabled=!s;$('download').disabled=!s}
async function pdfMarkdown(){
 const file=$('file').files[0];
 if(!file||file.size>15*1024*1024)throw Error('Choose a PDF up to 15 MB.');
 const pdfjs=await import('./vendor/pdfjs.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
 const data=new Uint8Array(await file.arrayBuffer());
 const loading=pdfjs.getDocument({data,isEvalSupported:false});
 try{
  const doc=await loading.promise;
  if(doc.numPages>100)throw Error('The beta supports up to 100 pages.');
  const pages=[];let hasText=false;
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n), content=await page.getTextContent();
   const text=content.items.map(i=>typeof i.str==='string'?i.str+(i.hasEOL?'\n':' '):'').join('');
   if(text.trim())hasText=true;
   pages.push(markdownPage(text,n));page.cleanup();
  }
  if(!hasText)throw Error('No selectable text found. Run OCR first.');
  return pages.join('\n');
 }finally{await loading.destroy()}
}
run?.addEventListener('click',async()=>{
 run.disabled=true;status.textContent='';setOutput('');
 try{
  const source=value('source'), reference=value('reference');
  if(source.length>100000||reference.length>100000)throw Error('Maximum 100,000 characters per input.');
  let output;
  if(mode==='word-counter'||mode==='readability-checker'){
   if(!source.trim())throw Error('Enter text first.');
   const s=stats(source);
   output=mode==='word-counter'?['Words: '+s.words,'Characters (trimmed): '+s.characters,'Sentences (estimated): '+s.sentences,'Paragraphs: '+s.paragraphs,'Reading time (at 200 words/min): '+s.readingMinutes+' min'].join('\n'):['Words: '+s.words,'Sentences (estimated): '+s.sentences,'Average words per sentence: '+s.averageWordsPerSentence,'Paragraphs: '+s.paragraphs,'Reading time (at 200 words/min): '+s.readingMinutes+' min','These descriptive metrics do not measure writing quality or AI authorship.'].join('\n');
  }else if(mode==='text-similarity'){
   const s=similarity(source,reference);
   output=['Source phrase overlap: '+s.coverage+'%','Jaccard overlap: '+s.jaccard+'%','Shared unique five-word phrases: '+s.matched+' of '+s.sourcePhrases+' source phrases','Examples (up to 30):',...s.examples,'','Only the two supplied texts were compared. No web/database search. Overlap is not proof of plagiarism.'].join('\n');
  }else if(mode==='citation-generator'){
   output=citation({author:value('author'),title:value('title'),year:value('year'),publisher:value('publisher'),url:value('url'),style:value('style')})+'\n\nDraft citation only; verify against the source and the required style guide.';
  }else if(mode==='pdf-to-markdown'){status.textContent='Extracting text locally…';output=await pdfMarkdown();}
  else throw Error('Unknown tool.');
  setOutput(output);status.textContent='Done. Review the output before use.';
 }catch(e){status.textContent=e.message||'Processing failed.'}finally{run.disabled=false}
});
$('copy')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.textContent);status.textContent='Copied.'}catch{status.textContent='Copy unavailable. Select the result manually.'}});
$('download')?.addEventListener('click',()=>{const markdown=mode==='pdf-to-markdown',url=URL.createObjectURL(new Blob([result.textContent],{type:markdown?'text/markdown;charset=utf-8':'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=mode+(markdown?'.md':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
