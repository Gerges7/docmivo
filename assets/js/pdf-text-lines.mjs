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
