// Explicit, reproducible OCR accuracy metrics; never normalize away Arabic letter errors.
export function normalizeTranscript(value){
 return String(value??'').normalize('NFC').replace(/\r\n?/g,'\n').replace(/\s+/gu,' ').trim();
}
export function editDistance(reference,actual){
 let a=Array.from(reference),b=Array.from(actual);
 if(a.length<b.length)[a,b]=[b,a];
 let prev=Array.from({length:b.length+1},(_,j)=>j);
 for(let i=1;i<=a.length;i++){
  const cur=[i];
  for(let j=1;j<=b.length;j++)cur[j]=Math.min(cur[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
  prev=cur;
 }
 return prev[b.length];
}
export function scoreTranscript(expected,observed){
 const ref=normalizeTranscript(expected),got=normalizeTranscript(observed);
 if(!ref)throw Error('Reference transcript must be nonempty');
 const chars=Array.from(ref),actualChars=Array.from(got),words=ref.split(' '),actualWords=got?got.split(' '):[];
 const characterErrors=editDistance(chars,actualChars),wordErrors=editDistance(words,actualWords);
 return {reference:ref,observed:got,referenceCharacters:chars.length,referenceWords:words.length,characterErrors,wordErrors,cer:characterErrors/chars.length,wer:wordErrors/words.length,exact:ref===got};
}
// Remove only the application's authored page envelope, not lines from source text.
export function parseOcrOutput(value){
 const text=String(value).replace(/\r\n?/g,'\n'),headers=[...text.matchAll(/^--- Page (\d+) \((OCR|embedded text)\) ---[ \t]*$/gm)];
 if(!headers.length||text.slice(0,headers[0].index).trim())throw Error('Unexpected OCR page envelope');
 return headers.map((h,i)=>({page:Number(h[1]),mode:h[2],text:text.slice(h.index+h[0].length,headers[i+1]?.index??text.length).trim()}));
}
export const scanCases=Object.freeze([
 {id:'english-clear',language:'eng',direction:'ltr',text:'DOCMIVO OCR TEST 12345',fontSize:64},
 {id:'arabic-clear',language:'ara',direction:'rtl',text:'اختبار قراءة المستند 12345',fontSize:64},
 {id:'arabic-english-mixed',language:'ara+eng',direction:'rtl',text:'رقم الفاتورة INV 2026',fontSize:64},
 {id:'english-small-text',language:'eng',direction:'ltr',text:'Invoice total 1250.75 EGP',fontSize:32},
 {id:'mixed-english-first-line',language:'eng+ara',direction:'rtl',text:'رقم الفاتورة INV 2026',fontSize:64,layout:'line'},
 {id:'mixed-arabic-first-block',language:'ara+eng',direction:'rtl',text:'رقم الفاتورة INV 2026',fontSize:64,layout:'block'},
 {id:'mixed-english-first-block',language:'eng+ara',direction:'rtl',text:'رقم الفاتورة INV 2026',fontSize:64,layout:'block'},
 {id:'mixed-rtl-two-runs',language:'ara+eng',direction:'rtl',text:'رقم INV 2026 كود ABC 123',fontSize:64},
 {id:'mixed-ltr-base',language:'eng+ara',direction:'ltr',text:'Invoice رقم الفاتورة ABC 123',fontSize:64},
 {id:'mixed-punctuation',language:'ara+eng',direction:'rtl',text:'المبلغ 1250.75 EGP',fontSize:64},
 {id:'arabic-spaced',language:'ara',direction:'rtl',text:'تاريخ التقرير 2026',fontSize:64}
]);
