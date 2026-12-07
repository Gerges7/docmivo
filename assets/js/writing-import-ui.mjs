import {extractWritingText} from './writing-import.mjs';
import {writingMessage} from './writing-preferences.mjs';
const $=id=>document.getElementById(id);
const file=$('writing-file'),button=$('writing-import'),source=$('source'),status=$('import-status'),run=$('run'),consent=$('consent');
if(file&&button&&source&&status&&run){
 let importing=false,last='';
 function show(message){last=message;status.textContent=writingMessage(message)}
 document.addEventListener('writing:languagechange',()=>show(last));
 button.addEventListener('click',async()=>{
  if(importing||source.disabled)return;
  if(source.value.trim()&&!window.confirm(writingMessage('Replace the current text with imported text?')))return;
  importing=true;button.disabled=true;file.disabled=true;
  // The main action refuses to run while import is in progress.
  source.dataset.importing='true';source.disabled=true;if(consent)consent.checked=false;
  show('Reading the file locally…');
  try{
   const text=await extractWritingText(file.files[0],Number(source.maxLength));
   source.value=text;source.dispatchEvent(new Event('input',{bubbles:true}));show('Text imported locally. Review it before submitting.');
  }catch(e){show(e.message||'Import failed.')}
  finally{delete source.dataset.importing;source.disabled=false;file.disabled=false;button.disabled=false;importing=false;}
 });
}
