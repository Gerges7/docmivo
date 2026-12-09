import {writingMessage as tr} from './writing-preferences.mjs';
import {localPdfLocales} from './local-pdf-locales.mjs';
import {lookup,samples} from './plagiarism-core.mjs';
const $=id=>document.getElementById(id),run=$('run'),status=$('status'),output=$('result');
let report='',busy=false,lastStatus='',lastData=null,invalidSample=false;
function show(message){lastStatus=message;status.textContent=tr(message)}
const choose=(en,ar,fr,es)=>({en,ar,fr,es}[document.documentElement.lang]||en);
function render(data){
 output.replaceChildren();
 const edition=data.scope.startsWith('ar ')?choose('Arabic Wikipedia','ويكيبيديا العربية','Wikipédia arabe','Wikipedia en árabe'):choose('English Wikipedia','ويكيبيديا الإنجليزية','Wikipédia anglaise','Wikipedia en inglés');
 const intro=choose(
 'Scope: '+edition+' only. '+data.verifiedPages+' article extracts checked. '+data.matches.length+' verified phrase/source matches. No overall plagiarism or originality score.',
 'النطاق: '+edition+' فقط. مقتطفات مقالات تم فحصها: '+data.verifiedPages+'. تطابقات عبارات ومصادر مؤكدة: '+data.matches.length+'. لا توجد درجة انتحال أو أصالة إجمالية.',
 'Portée : '+edition+' uniquement. Extraits vérifiés : '+data.verifiedPages+'. Correspondances confirmées : '+data.matches.length+'. Aucun score global de plagiat ou d’originalité.',
 'Alcance: solo '+edition+'. Extractos comprobados: '+data.verifiedPages+'. Coincidencias verificadas: '+data.matches.length+'. Sin puntuación global de plagio u originalidad.');
 const c=data.coverage;
 const fields=[
 [choose('Sampled phrases','العبارات المأخوذة كعينة','Extraits échantillonnés','Frases muestreadas'),c.sampledPhrases],
 [choose('Phrases with verified matches','عبارات ذات تطابق مؤكد','Extraits avec correspondance','Frases con coincidencias verificadas'),c.matchedPhrases],
 [choose('Fully checked','تم فحصها بالكامل','Vérifiés intégralement','Comprobadas por completo'),c.fullyCheckedPhrases],
 [choose('No search candidates','لا توجد نتائج مرشحة','Aucun résultat candidat','Sin resultados candidatos'),c.withoutCandidates],
 [choose('Incomplete searches','عمليات بحث غير مكتملة','Recherches incomplètes','Búsquedas incompletas'),c.incompletePhrases],
 [choose('Unique matched articles','المقالات المطابقة الفريدة','Articles distincts correspondants','Artículos coincidentes únicos'),data.sources.length]];
 const coverage=fields.map(([name,value])=>name+': '+value).join('; ')+'. '+choose('These counts describe only the sampled searches, not the percentage of the document copied.','هذه الأعداد تخص عمليات بحث العينة فقط، وليست نسبة النص المنسوخ من المستند.','Ces nombres décrivent uniquement les recherches échantillonnées, pas le pourcentage copié du document.','Estos recuentos describen solo las búsquedas de la muestra, no el porcentaje copiado del documento.');
 const lines=[intro,coverage];for(const line of lines){const p=document.createElement('p');p.textContent=line;output.append(p)}
 for(const r of data.results){
  const states={'search failed':choose('search failed','فشل البحث','échec de recherche','búsqueda fallida'),partial:choose('partial','جزئي','partiel','parcial'),checked:choose('checked','تم الفحص','vérifié','comprobado'),'no search results':choose('no search results','لا توجد نتائج بحث','aucun résultat','sin resultados')};
  const line=r.phrase+' — '+states[r.status]+' ('+r.checked+' '+choose('checked','تم فحصها','vérifiés','comprobados')+', '+r.failed+' '+choose('failed','فشلت','échoués','fallidos')+')';
  const p=document.createElement('p');p.textContent=line;output.append(p);lines.push(line);
 }
 for(const m of data.matches){const p=document.createElement('p'),a=document.createElement('a');a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=m.title;p.append(document.createTextNode(m.phrase+' — '),a);output.append(p);lines.push(m.phrase+' — '+m.title+' — '+m.url)}
 report=lines.join('\n');$('download').disabled=false;
}
document.addEventListener('writing:languagechange',()=>{show(lastStatus);if(invalidSample)$('samples').textContent=tr('Use 16–1,000 words.');if(lastData)render(lastData)});
function clear(){lastData=null;report='';output.replaceChildren();$('download').disabled=true}
$('source').addEventListener('input',()=>{$('consent').checked=false;clear();try{invalidSample=false;$('samples').textContent=samples($('source').value).join('\n')}catch{invalidSample=true;$('samples').textContent=tr('Use 16–1,000 words.')}});
$('language').addEventListener('change',()=>{$('consent').checked=false;clear();show('Confirm consent for the selected Wikipedia edition.')});
run.addEventListener('click',async()=>{
 if(busy||$('source').dataset.importing==='true')return;
 clear();if(!$('consent').checked){show('Consent required before sending excerpts.');return}
 busy=true;run.disabled=true;const controls=[$('source'),$('language'),$('consent'),$('writing-file'),$('writing-import')].filter(Boolean);controls.forEach(c=>c.disabled=true);show('Searching public Wikipedia articles…');
 try{
  const data=await lookup($('source').value,$('language').value);
  lastData=data;render(data);show(data.results.some(r=>r.failed)?'Partial search: some requests failed. Review scope and results.':'Search finished. Matches require human review.');
 }catch(e){show(localPdfLocales.has(e?.message)?e.message:'Search failed.')}finally{controls.forEach(c=>c.disabled=false);busy=false;run.disabled=false}
});
$('download').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='source-overlap-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
