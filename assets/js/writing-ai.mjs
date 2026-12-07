const $=id=>document.getElementById(id);
const run=$('run'),status=$('status'),result=$('result');
let enabled=false;
async function health(){
 try{const response=await fetch('/api/writing-ai',{cache:'no-store'});const data=await response.json();enabled=response.ok&&data.configured===true;}catch{enabled=false}
 run.disabled=!enabled;status.textContent=enabled?'AI service available.':'AI service is not enabled yet. No text will be sent.';
}
run.addEventListener('click',async()=>{
 if(!enabled)return;
 const text=$('source').value;
 if(!text.trim()||[...text].length>3000){status.textContent='Enter 1–3,000 characters.';return}
 if(!$('consent').checked){status.textContent='Confirm consent before submitting.';return}
 run.disabled=true;result.textContent='';$('copy').disabled=true;status.textContent='Processing…';
 try{const response=await fetch('/api/writing-ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:document.body.dataset.aiTask,text,consent:true,style:$('style').value,language:$('language')?.value||'English'})});
 const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Request failed.');
 result.textContent=data.result;$('copy').disabled=false;status.textContent='Review the output for factual accuracy.';
 }catch(e){status.textContent=e.message||'Request failed.'}finally{run.disabled=!enabled}
});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.textContent);status.textContent='Copied.'}catch{status.textContent='Select the result manually.'}});
health();
