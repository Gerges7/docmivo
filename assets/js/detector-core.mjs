export const MODEL='onnx-community/tmr-ai-text-detector-ONNX';
export const REVISION='b9aa251e5bcda7e429fcc936767d921435945b60';
export function validateText(text){
 const s=String(text).trim(),words=s.match(/[\p{L}\p{N}]+/gu)||[];
 if(words.length<60||words.length>300||s.length>2400)throw Error('Use 60–300 English words and no more than 2,400 characters.');
 const letters=s.match(/\p{L}/gu)||[];
 if(!letters.length||letters.filter(l=>/\p{Script=Latin}/u.test(l)).length/letters.length<.95)throw Error('This experimental model supports English only. Latin letters alone do not establish the language.');
 return s;
}
export function detectorSignal(outputs){
 if(!Array.isArray(outputs)||outputs.length!==2)throw Error('Unexpected classifier output.');
 if(outputs.some(o=>!o||typeof o.label!=='string'||typeof o.score!=='number'))throw Error('Unexpected classifier labels or scores.');
 const labels=new Map(outputs.map(o=>[o.label.toLowerCase(),o.score]));
 if(!labels.has('ai')||!labels.has('human')||[...labels.values()].some(v=>!Number.isFinite(v)||v<0||v>1)||Math.abs(labels.get('ai')+labels.get('human')-1)>.02)throw Error('Unexpected classifier labels or scores.');
 const score=labels.get('ai');
 return {aiSignal:score,humanSignal:labels.get('human'),interpretation:'Uncalibrated model output. No authorship verdict.'};
}
