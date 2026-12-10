// Preserve PDF.js content order; infer missing line boundaries only for
// ordinary horizontal text. This is not a layout or reading-order reconstructor.
function horizontal(item){
 const t=item?.transform;
 if(!Array.isArray(t)||t.length<6||!t.every(Number.isFinite)||t[0]<=0||t[3]<=0||Math.abs(t[1])>.01||Math.abs(t[2])>.01)return null;
 return {x:t[4],y:t[5],height:Math.max(2,Math.abs(item.height||t[3])),width:Number(item.width)||0};
}
export function extractTextLines(items){
 let out='',previous=null;
 for(const item of items){
  if(typeof item?.str!=='string')continue;
  const text=item.str;
  if(text){
   if(out&&!/\s$/u.test(out)&&!/^\s/u.test(text)){
    const a=horizontal(previous),b=horizontal(item);
    // A new baseline is evidence of a new line, not a new paragraph.
    // Leave vertical/rotated/unknown geometry in content-stream order.
    if(a&&b&&Math.abs(a.y-b.y)>Math.max(2,Math.min(a.height,b.height)*.55))out+='\n';
    else out+=' ';
   }
   out+=text;
   previous=item;
  }
  if(item.hasEOL){if(!out.endsWith('\n'))out+='\n';previous=null;}
 }
 return out;
}

// Explicit opt-in for ordinary horizontal, left-to-right layouts. Preserve all
// content-stream text on unsupported or ambiguous geometry. No layout guessing.
export function readPdfText(items,mode='stream',pageWidth=0){
 const original=extractTextLines(items);
 if(mode==='stream')return {text:original,applied:false};
 if(!['top-down','columns-ltr'].includes(mode))throw Error('Unknown reading order.');
 const entries=[];
 for(const [index,item] of items.entries()){
  if(typeof item?.str!=='string'||!item.str.trim())continue;
  const g=horizontal(item);
  if(!g||g.width<=0||item.dir==='rtl'||/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(item.str))return {text:original,applied:false};
  entries.push({...g,text:item.str.trim(),index});
 }
 if(!entries.length)return {text:original,applied:false};
 const sorted=entries.slice().sort((a,b)=>b.y-a.y||a.x-b.x||a.index-b.index);
 const lines=[];
 for(const e of sorted){
  const last=lines.at(-1);
  if(last&&Math.abs(last.y-e.y)<=Math.max(2,Math.min(last.height,e.height)*.35))last.items.push(e);
  else lines.push({y:e.y,height:e.height,items:[e]});
 }
 const lineText=line=>line.items.slice().sort((a,b)=>a.x-b.x||a.index-b.index).map(e=>e.text).join(' ');
 if(mode==='top-down')return {text:lines.map(lineText).join('\n'),applied:true};
 if(!Number.isFinite(pageWidth)||pageWidth<100)return {text:original,applied:false};
 const mid=pageWidth/2,gutter=Math.max(8,pageWidth*.025);
 const classified=lines.map(line=>{
  const left=[],right=[],cross=[];
  for(const e of line.items){
   if(e.x+e.width<=mid-gutter)left.push(e);
   else if(e.x>=mid+gutter)right.push(e);
   else cross.push(e);
  }
  return {...line,left,right,cross};
 });
 const paired=classified.map((l,i)=>l.left.length&&l.right.length&&!l.cross.length?i:-1).filter(i=>i>=0);
 if(paired.length<2)return {text:original,applied:false};
 const first=paired[0],last=paired.at(-1),body=classified.slice(first,last+1);
 // Only permit unambiguous paired body rows; unpaired edge rows remain in
 // top-down order as heading/footer. Reject any cross-gutter body content.
 if(body.some(l=>l.cross.length||!l.left.length||!l.right.length))return {text:original,applied:false};
 if(classified.slice(0,first).concat(classified.slice(last+1)).some(l=>l.left.length&&l.right.length))return {text:original,applied:false};
 const side=key=>body.map(l=>lineText({items:l[key]}));
 return {text:[...classified.slice(0,first).map(lineText),...side('left'),...side('right'),...classified.slice(last+1).map(lineText)].join('\n'),applied:true};
}
