// Local text extraction; never uploads selected files.
export async function extractWritingText(file,maxChars=3000){
 if(!file||!Number.isSafeInteger(maxChars)||maxChars<1||maxChars>12000||file.size>10*1024*1024)throw Error('Choose a PDF, DOCX or TXT file up to 10 MB.');
 const name=file.name.toLowerCase();
 let text='';
 if(name.endsWith('.txt')){
  text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()).replace(/^\uFEFF/,'');
 }else if(name.endsWith('.pdf')){
  const pdfjs=await import('./vendor/pdfjs.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/assets/js/vendor/pdfjs-worker.mjs';
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
  try{
   const doc=await task.promise;if(doc.numPages>50)throw Error('PDF import supports up to 50 pages.');
   const pages=[];let size=0;
   for(let n=1;n<=doc.numPages;n++){
    const page=await doc.getPage(n);
    try{const content=await page.getTextContent();const part=content.items.map(i=>typeof i.str==='string'?i.str+(i.hasEOL?'\n':' '):'').join('').trim();size+=part.length+2;if(size>maxChars+2)throw Error('Imported text is too long. Choose a shorter document.');pages.push(part)}
    finally{page.cleanup()}
   }
   text=pages.join('\n\n');
  }finally{await task.destroy()}
 }else if(name.endsWith('.docx')){
  const {docxText}=await import('./writing-docx.mjs');text=await docxText(new Uint8Array(await file.arrayBuffer()),maxChars);
 }else throw Error('Choose a PDF, DOCX or UTF-8 TXT file.');
 text=text.trim();
 if(!text)throw Error('No selectable text found. Run OCR first.');
 if(text.length>maxChars)throw Error('Imported text is too long. Choose a shorter document.');
 return text;
}
