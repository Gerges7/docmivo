export function comparePixels(a,b,threshold=20){
 if(a.length!==b.length||a.length%4||!a.length)throw Error('Equal RGBA buffers required.');
 if(!Number.isFinite(threshold)||threshold<0||threshold>255)throw Error('Invalid threshold.');
 let changed=0;const output=new Uint8ClampedArray(a.length);
 for(let i=0;i<a.length;i+=4){
  const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
  if(diff>threshold){changed++;output[i]=220;output[i+1]=30;output[i+2]=40;}else{const gray=Math.round((a[i]+a[i+1]+a[i+2])/3);output[i]=output[i+1]=output[i+2]=Math.round(gray*.35+255*.65);}
  output[i+3]=255;
 }
 return {changed,total:a.length/4,percent:changed/(a.length/4)*100,output};
}
