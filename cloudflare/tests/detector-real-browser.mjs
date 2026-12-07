// Manual/one-shot real WASM browser evaluation. No user data, no inference API.
// Public data is read from pinned revision; aggregate results only are retained.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {validateText,MODEL,REVISION} from '../../assets/js/detector-core.mjs';
const dataRevision='423b1768f0827675295fd6dc3cd255ad2f411183';
const dataset='textsightai/ai-text-detection-benchmark-2026';
const groups=[
 {name:'human_wikipedia',file:'human_wikipedia_pre2022.jsonl',label:'human'},
 {name:'human_pmc',file:'human_pmc_ccby_nonanglophone.jsonl',label:'human'},
 {name:'ai_2026',file:'ai_generated_2026-09-29.jsonl',label:'ai'}
];
const limit=24;
import {heldOutRows,summarizeSignals} from './detector-heldout.mjs';
const selections=[];
for(const group of groups){
 const url='https://huggingface.co/datasets/'+dataset+'/resolve/'+dataRevision+'/data/'+group.file;
 const response=await fetch(url,{signal:AbortSignal.timeout(60000)});assert.ok(response.ok,'Dataset download failed: '+group.name);
 const raw=await response.text();assert.ok(raw.length<10000000,'Unexpected dataset size');
 const eligible=raw.trim().split(/\r?\n/).map(line=>JSON.parse(line)).filter(row=>{if(row.label!==group.label||typeof row.id!=='string'||typeof row.text!=='string')return false;try{validateText(row.text);return true}catch{return false}});
 assert.ok(eligible.length>=limit,'Insufficient eligible rows: '+group.name);
 // Fixed evenly spaced sample, determined before inference; do not tune on it.
 const rows=heldOutRows(eligible,12,limit);
 selections.push({group:group.name,label:group.label,eligible:eligible.length,rows});
}
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext();
const page=await context.newPage();const results=[];
const BASE='http://127.0.0.1:8787';
try{
 // Test the actual delivered page and worker, without replacing classifier responses.
 const response=await page.goto(BASE+'/tools/ai-detector',{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
 const consent=page.locator('#consent'),run=page.locator('#run'),source=page.locator('#source'),result=page.locator('#result');
 await source.fill(selections[0].rows[0].text);await run.click();assert.match(await page.locator('#status').textContent(),/Consent required/);
 for(const selection of selections){
  for(const row of selection.rows){
   await source.fill(row.text.trim());await consent.check();await run.click();
   await page.waitForFunction(()=>!document.getElementById('run').disabled,undefined,{timeout:190000});
   const status=await page.locator('#status').textContent();
   const output=await result.textContent();
   const score=output.match(/Raw AI-class signal: ([0-9.]+)/);
   if(status!=='Experimental analysis complete.'||!score){results.push({group:selection.group,id:row.id,label:row.label,error:status});continue}
   assert.match(output,/No authorship verdict/);
   const value=Number(score[1]);assert.ok(Number.isFinite(value)&&value>=0&&value<=1);
   results.push({group:selection.group,id:row.id,label:row.label,aiSignal:value});
  }
 }
}finally{await browser.close()}
const groupsSummary=selections.map(s=>{
 const rows=results.filter(r=>r.group===s.group),valid=rows.filter(r=>!r.error),above=valid.filter(r=>r.aiSignal>=.5).length;
 return {group:s.group,eligible:s.eligible,selected:s.rows.length,successful:valid.length,failed:rows.length-valid.length,rawSignalAtLeastPointFive:above,descriptiveRate:valid.length?above/valid.length:null};
});
const report={model:MODEL,modelRevision:REVISION,dataset,dataRevision,license:'CC BY-SA 4.0; TextSight (2026), AI text detection: a control set that does not flatter detectors. Per-row source attribution available in original dataset.',note:'Small deterministic runtime sample, not a calibrated or representative accuracy estimate; 0.5 is descriptive only, not a deployment threshold. No user-facing verdict or score calibration.',split:'Disjoint from original 12-per-group pilot; same dataset, not external validation',metrics:summarizeSignals(results),groups:groupsSummary,results};
await writeFile('detector-real-browser-report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({groups:groupsSummary,metrics:summarizeSignals(results)},null,2));
assert.equal(results.length,groups.length*limit);
assert.ok(results.every(r=>!r.error),'One or more real browser inferences failed; see report.');
