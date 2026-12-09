// Experimental, offline benchmark only. Never silently repair user transcripts.
// Recover geometry evidence from Tesseract TSV; reject ambiguous tokens and layouts.
export function parseTsvWords(tsv){
 if(typeof tsv!=='string'||!tsv.trim())return [];
 const groups=new Map();
 for(const line of tsv.split(/\r?\n/).slice(1)){
  const c=line.split('\t');if(c.length<12||c[0]!=='5')continue;
  const text=c.slice(11).join('\t'),left=Number(c[6]),top=Number(c[7]),width=Number(c[8]),height=Number(c[9]),confidence=Number(c[10]);
  if(!text.trim()||![left,top,width,height,confidence].every(Number.isFinite)||width<=0||height<=0)continue;
  const key=c.slice(1,5).join(':');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({text,left,top,width,height,confidence});
 }
 return [...groups.values()];
}
export function geometryCandidate(lines,direction){
 if(lines.length!==1||!['rtl','ltr'].includes(direction))return {status:'abstained',reason:'only single-line reference fixtures'};
 const words=lines[0];
 if(words.length<2||words.length>100)return {status:'abstained',reason:'unsupported word count'};
 const tokens=words.map(w=>{
  // Only direction marks are removed; keep every recognized letter and numeral.
  const text=w.text.replace(/[\u061c\u200e\u200f]/gu,'').trim();
  const kind=/^[\p{Script=Arabic}\p{M}]+$/u.test(text)&&/\p{L}/u.test(text)?'rtl':/^[A-Za-z0-9]+$/u.test(text)?'ltr':null;
  return {...w,text,kind};
 });
 if(tokens.some(w=>!w.kind))return {status:'abstained',reason:'ambiguous punctuation or mixed-script token'};
 const visual=[...tokens].sort((a,b)=>a.left-b.left);
 if(visual.some((w,i)=>i&&w.left<visual[i-1].left+visual[i-1].width-2))return {status:'abstained',reason:'overlapping word bounds'};
 const runs=[];
 for(const word of visual){if(runs.at(-1)?.kind===word.kind)runs.at(-1).words.push(word);else runs.push({kind:word.kind,words:[word]})}
 if(direction==='rtl')runs.reverse();
 const text=runs.flatMap(r=>(r.kind==='rtl'?[...r.words].reverse():r.words).map(w=>w.text)).join(' ');
 return {status:'candidate',text};
}
