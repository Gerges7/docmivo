import {validateText} from './detector-core.mjs';
const $=id=>document.getElementById(id);
let worker=null,timeout,busy=false,sequence=0;
function done(){clearTimeout(timeout);busy=false;$('run').disabled=false;$('source').disabled=false;$('consent').disabled=false;$('cancel').disabled=true}
function cancel(message){sequence++;worker?.terminate();worker=null;done();$('result').textContent='';$('status').textContent=message}
$('source').addEventListener('input',()=>{$('result').textContent='';$('consent').checked=false;$('status').textContent=''});
$('cancel').addEventListener('click',()=>cancel('Analysis cancelled.'));
$('run').addEventListener('click',()=>{
 if(busy)return;
 $('result').textContent='';
 if(!$('consent').checked){$('status').textContent='Consent required before loading external model assets.';return}
 let text;try{text=validateText($('source').value)}catch(e){$('status').textContent=e.message;return}
 busy=true;const id=++sequence;
 $('run').disabled=true;$('source').disabled=true;$('consent').disabled=true;$('cancel').disabled=false;
 try{
  if(!worker)worker=new Worker('/assets/js/detector-worker.mjs',{type:'module'});
  worker.onmessage=({data})=>{if(id!==sequence||!busy)return;if(data.type==='progress')$('status').textContent=data.message;
   else if(data.type==='result'){$('result').textContent='Raw AI-class signal: '+data.data.aiSignal.toFixed(4)+'\nRaw human-class signal: '+data.data.humanSignal.toFixed(4)+'\n'+data.data.interpretation;$('status').textContent='Experimental analysis complete.';done()}
   else if(data.type==='error')cancel(data.message)};
  worker.onerror=()=>{if(id===sequence&&busy)cancel('Model runtime failed. No score generated.')};
  timeout=setTimeout(()=>{if(id===sequence&&busy)cancel('Model initialization or inference timed out.')},180000);
  $('status').textContent='Initializing model…';worker.postMessage({text});
 }catch{cancel('Model failed to initialize. No score generated.')}
});
window.addEventListener('pagehide',()=>{worker?.terminate();worker=null;sequence++;done()});
