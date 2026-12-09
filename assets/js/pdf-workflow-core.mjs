// Parse page selections against the current workflow step's page count.
export function workflowPageIndices(expression,count){
 if(!Number.isSafeInteger(count)||count<1||count>100)throw Error('Maximum 100 pages.');
 const value=String(expression??'').trim();
 if(!value||value.length>1000)throw Error('Enter a valid page selection.');
 const indices=[],seen=new Set();
 for(const token of value.split(',')){
  const match=token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!match)throw Error('Enter a valid page selection.');
  const first=Number(match[1]),last=Number(match[2]??match[1]);
  if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1||last>count||first>last)throw Error('Page selection is out of range.');
  for(let n=first;n<=last;n++){
   if(seen.has(n))throw Error('Duplicate pages in selection.');
   seen.add(n);indices.push(n-1);
  }
 }
 return indices;
}
export function planWorkflow(steps,count){
 if(!Array.isArray(steps)||!steps.length||steps.length>3)throw Error('Select one to three operations.');
 if(!Number.isSafeInteger(count)||count<1||count>100)throw Error('Maximum 100 pages.');
 let pages=Array.from({length:count},(_,i)=>i),rotation=0;
 const plan=[];
 for(const step of steps){
  const operation=step.operation;
  if(operation==='select-pages'){
   const indices=workflowPageIndices(step.pages,pages.length);
   pages=indices.map(i=>pages[i]);plan.push({operation,indices});
  }else if(operation==='reverse'){pages.reverse();plan.push({operation})}
  else if(['rotate90','rotate180','rotate270'].includes(operation)){rotation=(rotation+Number(operation.slice(6)))%360;plan.push({operation})}
  else if(operation==='remove-metadata')plan.push({operation});
  else throw Error('Unknown workflow operation.');
 }
 return {plan,pages,rotation};
}
