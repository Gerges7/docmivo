// Limited public-source lookup. Never infer originality or misconduct from absence of matches.
function tokens(s){return String(s).normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670]/gu,'').match(/[\p{L}\p{N}]+/gu)||[]}
export function samples(text){
 const words=String(text).normalize('NFKC').match(/[\p{L}\p{M}\p{N}]+/gu)||[];
 if(words.length<16||words.length>1000)throw Error('Use 16–1,000 words.');
 const positions=[0,Math.floor((words.length-8)/2),words.length-8];
 return [...new Set(positions.map(p=>words.slice(p,p+8).join(' ')))];
}
export function exactMatch(source,phrase){
 const a=tokens(source),b=tokens(phrase);if(!b.length||a.length<b.length)return false;
 for(let i=0;i<=a.length-b.length;i++)if(b.every((w,j)=>a[i+j]===w))return true;
 return false;
}
async function jsonFetch(url,fetcher){
 const response=await fetcher(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Source request failed ('+response.status+').');
 const data=await response.json();if(data.error)throw Error('Source API reported an error.');return data;
}
export async function lookup(text,language,fetcher=fetch){
 if(!['en','ar'].includes(language))throw Error('Unsupported language.');
 const phrases=samples(text),matches=[],results=[],seen=new Map();
 const attempted=new Set();
 const host='https://'+language+'.wikipedia.org';
 const api=params=>host+'/w/api.php?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...params});
 for(const phrase of phrases){
  let candidates=[],successful=0,failed=0;
  try{
   const data=await jsonFetch(api({list:'search',srsearch:'"'+phrase+'"',srlimit:'3',srnamespace:'0'}),fetcher);
   if(!Array.isArray(data.query?.search))throw Error('Unexpected search result.');
   candidates=data.query.search.slice(0,3);
   const candidateIds=new Set();candidates=candidates.filter(c=>{if(candidateIds.has(c.pageid))return false;candidateIds.add(c.pageid);return true});
  }catch{results.push({phrase,status:'search failed',checked:0,failed:1});continue}
  for(const candidate of candidates){
   const id=candidate.pageid;if(!Number.isSafeInteger(id)||id<=0){failed++;continue}
   try{
    let page=seen.get(id);
    if(!page){attempted.add(id);const data=await jsonFetch(api({prop:'extracts',pageids:String(id),explaintext:'1'}),fetcher);page=data.query?.pages?.[0];if(page?.pageid!==id||typeof page.extract!=='string'||!page.extract.trim())throw Error('No article extract.');seen.set(id,page)}
    successful++;
    if(exactMatch(page.extract,phrase))matches.push({phrase,title:String(page.title||'Wikipedia article'),url:host+'/?curid='+id,pageId:id});
   }catch{failed++}
  }
  results.push({phrase,status:failed?'partial':candidates.length?'checked':'no search results',checked:successful,failed});
 }
 return {phrases,results,matches,verifiedPages:seen.size,scope:language+' Wikipedia',coverage:{sampledPhrases:phrases.length,matchedPhrases:new Set(matches.map(m=>m.phrase)).size,fullyCheckedPhrases:results.filter(r=>r.status==='checked').length,withoutCandidates:results.filter(r=>r.status==='no search results').length,incompletePhrases:results.filter(r=>r.failed>0).length,attemptedPages:attempted.size},sources:[...new Map(matches.map(m=>[m.pageId,{title:m.title,url:m.url,pageId:m.pageId}])).values()]};
}
