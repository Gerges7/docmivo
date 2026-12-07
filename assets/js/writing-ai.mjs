import {writingMessage} from './writing-preferences.mjs';
const $=id=>document.getElementById(id);
const run=$('run'),status=$('status'),result=$('result');
let enabled=false,busy=false,lastStatus='Checking service availability…';
function show(s){lastStatus=s;status.textContent=writingMessage(s)}
document.addEventListener('writing:languagechange',()=>show(lastStatus));
async function health(){
 try{const response=await fetch('/api/writing-ai',{cache:'no-store'});const data=await response.json();enabled=response.ok&&data.configured===true;}catch{enabled=false}
 run.disabled=!enabled;show(enabled?'AI service available.':'AI service is not enabled yet. No text will be sent.');
}
run.addEventListener('click',async()=>{
 if(!enabled||busy||$('source').dataset.importing==='true')return;
 const text=$('source').value;
 if(!text.trim()||[...text].length>3000){show('Enter 1–3,000 characters.');return}
 if(!$('consent').checked){show('Confirm consent before submitting.');return}
 busy=true;run.disabled=true;const inputs=[$('source'),$('style'),$('consent'),$('language'),$('writing-file'),$('writing-import')].filter(Boolean);inputs.forEach(el=>el.disabled=true);result.textContent='';$('copy').disabled=true;show('Processing…');
 try{const response=await fetch('/api/writing-ai',{method:'POST',signal:AbortSignal.timeout(90000),headers:{'Content-Type':'application/json'},body:JSON.stringify({task:document.body.dataset.aiTask,text,consent:true,style:$('style').value,language:$('language')?.value||'English'})});
 const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Request failed.');
 result.textContent=data.result;$('copy').disabled=false;show('Review the output for factual accuracy.');
 }catch(e){show(e.name==='TimeoutError'?'Request timed out. Check your connection and try later.':e.message||'Request failed.')}finally{inputs.forEach(el=>el.disabled=false);busy=false;run.disabled=!enabled}
});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.textContent);show('Copied.')}catch{show('Select the result manually.')}});
$('source').addEventListener('input',()=>{$('consent').checked=false;result.textContent='';$('copy').disabled=true;});
health();
