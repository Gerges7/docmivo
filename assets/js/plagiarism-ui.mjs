import {lookup,samples} from './plagiarism-core.mjs';
const $=id=>document.getElementById(id),run=$('run'),status=$('status'),output=$('result');
let report='',busy=false;
function clear(){report='';output.replaceChildren();$('download').disabled=true}
$('source').addEventListener('input',()=>{$('consent').checked=false;clear();try{$('samples').textContent=samples($('source').value).join('\n')}catch{$('samples').textContent='Use 16–1,000 words.'}});
$('language').addEventListener('change',()=>{$('consent').checked=false;clear();status.textContent='Confirm consent for the selected Wikipedia edition.'});
run.addEventListener('click',async()=>{
 if(busy||$('source').dataset.importing==='true')return;
 clear();if(!$('consent').checked){status.textContent='Consent required before sending excerpts.';return}
 busy=true;run.disabled=true;const controls=[$('source'),$('language'),$('consent'),$('writing-file'),$('writing-import')].filter(Boolean);controls.forEach(c=>c.disabled=true);status.textContent='Searching public Wikipedia articles…';
 try{
  const data=await lookup($('source').value,$('language').value);
  const intro='Scope: '+data.scope+' only. '+data.verifiedPages+' article extracts checked. '+data.matches.length+' verified phrase/source matches. No overall plagiarism or originality score.';
  const summary=document.createElement('p');summary.textContent=intro;output.append(summary);
  const c=data.coverage;const coverage='Sampled phrases: '+c.sampledPhrases+'; phrases with verified matches: '+c.matchedPhrases+'; fully checked: '+c.fullyCheckedPhrases+'; no search candidates: '+c.withoutCandidates+'; incomplete searches: '+c.incompletePhrases+'. Unique matched articles: '+data.sources.length+'. These counts describe only the sampled searches, not the percentage of the document copied.';
  const details=document.createElement('p');details.textContent=coverage;output.append(details);
  const lines=[intro,coverage];for(const r of data.results){const p=document.createElement('p');const line=r.phrase+' — '+r.status+' ('+r.checked+' checked, '+r.failed+' failed)';p.textContent=line;output.append(p);lines.push(line)}
  for(const m of data.matches){const p=document.createElement('p'),a=document.createElement('a');a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=m.title;p.append(document.createTextNode(m.phrase+' — '),a);output.append(p);lines.push(m.phrase+' — '+m.title+' — '+m.url)}
  report=lines.join('\n');$('download').disabled=false;status.textContent=data.results.some(r=>r.failed)?'Partial search: some requests failed. Review scope and results.':'Search finished. Matches require human review.';
 }catch(e){status.textContent=e.message||'Search failed.'}finally{controls.forEach(c=>c.disabled=false);busy=false;run.disabled=false}
});
$('download').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='source-overlap-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
