// Local-only writing utilities. No network or hidden scores.
export function words(text){
  return String(text).normalize('NFKC').match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu)||[];
}
export function stats(text){
  const s=String(text).trim(), w=words(s);
  const sentences=s.split(/[.!?؟。！？]+(?:\s*|$)/u).filter(x=>words(x).length).length;
  const paragraphs=s?s.split(/\n\s*\n/u).filter(x=>x.trim()).length:0;
  return {words:w.length,characters:[...s].length,sentences,paragraphs,averageWordsPerSentence:sentences?Math.round(10*w.length/sentences)/10:0,readingMinutes:Math.ceil(w.length/200)};
}
function normalized(text){return words(text.toLowerCase()).map(w=>w.replace(/\p{M}/gu,'').replace(/\u0640/gu,''))}
function shingles(w,n){const result=new Set();for(let i=0;i+n<=w.length;i++)result.add(w.slice(i,i+n).join(' '));return result}
export function similarity(source,reference){
  const a=normalized(source),b=normalized(reference);
  if(a.length<5||b.length<5)throw Error('Both texts must contain at least five words.');
  const x=shingles(a,5),y=shingles(b,5),matched=[...x].filter(v=>y.has(v));
  return {matched:matched.length,sourcePhrases:x.size,referencePhrases:y.size,coverage:Math.round(1000*matched.length/x.size)/10,jaccard:Math.round(1000*matched.length/(x.size+y.size-matched.length))/10,examples:matched.slice(0,30)};
}
export function citation({author,title,year,publisher,url,style}){
  const a=author.trim(),t=title.trim(),y=year.trim(),p=publisher.trim(),u=url.trim();
  if(!t)throw Error('Title is required.');
  if(y&&!/^\d{4}$/.test(y))throw Error('Enter a four-digit publication year.');
  if(u){let parsed;try{parsed=new URL(u)}catch{throw Error('Enter a valid HTTP(S) URL.')}if(!['http:','https:'].includes(parsed.protocol))throw Error('Enter a valid HTTP(S) URL.');}
  if(style==='mla')return [a,t+(p?'':'') ,p,y||'n.d.',u].filter(Boolean).map((v,i,arr)=>i===arr.length-1?v:v.replace(/[.,]$/,'')+'.').join(' ');
  return [a?a.replace(/\.$/,'')+'.':'', '('+(y||'n.d.')+').',t.replace(/\.$/,'')+'.',p?p.replace(/\.$/,'')+'.':'',u].filter(Boolean).join(' ');
}
export function markdownPage(text,index){
 const safe=String(text).replace(/\r\n?/g,'\n').split('\n').map(l=>l.replace(/[\\\x60*_{}\[\]<>#+!|]/g,'\\$&')).join('\n').trim();
 return '## Page '+index+'\n\n'+(safe||'_(No extractable text on this page.)_')+'\n';
}
