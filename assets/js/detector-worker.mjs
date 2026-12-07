import {MODEL,REVISION,validateText,detectorSignal} from './detector-core.mjs';
let classifier,busy=false;
self.onmessage=async ({data})=>{
 if(busy)return;busy=true;
 try{
  const text=validateText(data.text);
  if(!classifier){
   self.postMessage({type:'progress',message:'Downloading model/runtime. Initial download exceeds 126 MB.'});
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
   env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
   classifier=await pipeline('text-classification',MODEL,{revision:REVISION,dtype:'q8',device:'wasm'});
  }
  const tokens=classifier.tokenizer(text,{truncation:false});
  if(!tokens?.input_ids?.dims||tokens.input_ids.dims.at(-1)>512)throw Error('Text exceeds the model token limit; shorten it.');
  self.postMessage({type:'progress',message:'Running experimental model on your device…'});
  const output=await classifier(text,{top_k:2,truncation:false});
  self.postMessage({type:'result',data:detectorSignal(output)});
 }catch(e){const message=['Text exceeds the model token limit; shorten it.','Unexpected classifier output.','Unexpected classifier labels or scores.'].includes(e.message)?e.message:'Model unavailable. No score generated.';self.postMessage({type:'error',message})}finally{busy=false}
};
