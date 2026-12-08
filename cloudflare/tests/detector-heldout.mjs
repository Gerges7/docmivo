// Disjoint deterministic evaluation subset, excluding every original pilot row.
export function heldOutRows(eligible, pilotSize=12, count=24){
 if(!Number.isInteger(count)||count<1||eligible.length<pilotSize+count)throw Error('Insufficient independent rows');
 const pilot=new Set(Array.from({length:pilotSize},(_,i)=>eligible[Math.floor(i*eligible.length/pilotSize)].id));
 const remaining=eligible.filter(r=>!pilot.has(r.id));
 if(new Set(remaining.map(r=>r.id)).size!==remaining.length)throw Error('Duplicate dataset IDs');
 return Array.from({length:count},(_,i)=>remaining[Math.floor(i*remaining.length/count)]);
}
export function summarizeSignals(rows, threshold=.5){
 const valid=rows.filter(r=>!r.error&&Number.isFinite(r.aiSignal));
 const human=valid.filter(r=>r.label==='human'),ai=valid.filter(r=>r.label==='ai');
 const fp=human.filter(r=>r.aiSignal>=threshold).length,fn=ai.filter(r=>r.aiSignal<threshold).length;
 return {threshold,human:human.length,ai:ai.length,failed:rows.length-valid.length,falsePositives:fp,falseNegatives:fn,falsePositiveRate:human.length?fp/human.length:null,falseNegativeRate:ai.length?fn/ai.length:null};
}
