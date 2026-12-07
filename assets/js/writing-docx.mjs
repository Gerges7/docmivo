// Read only the main document XML from a conventional DOCX ZIP.
const MAX_XML=1024*1024;
const utf8=new TextDecoder('utf-8',{fatal:true});
const bad=()=>Error('Invalid or unsupported DOCX file.');
export async function documentXml(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),size=bytes.length;
 if(size<22)throw bad();
 let end=-1;
 for(let i=size-22;i>=Math.max(0,size-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===size){end=i;break}
 if(end<0||v.getUint16(end+4,true)||v.getUint16(end+6,true))throw bad();
 const count=v.getUint16(end+10,true),length=v.getUint32(end+12,true),start=v.getUint32(end+16,true);
 if(count!==v.getUint16(end+8,true)||count>2048||start+length!==end)throw bad();
 let pos=start,entry=null;
 for(let n=0;n<count;n++){
  if(pos+46>end||v.getUint32(pos,true)!==0x02014b50)throw bad();
  const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),compressed=v.getUint32(pos+20,true),plain=v.getUint32(pos+24,true),nameLen=v.getUint16(pos+28,true),extra=v.getUint16(pos+30,true),comment=v.getUint16(pos+32,true),offset=v.getUint32(pos+42,true);
  const next=pos+46+nameLen+extra+comment;if(next>end)throw bad();
  const name=utf8.decode(bytes.subarray(pos+46,pos+46+nameLen));
  if(name==='word/document.xml'){
   if(entry||v.getUint16(pos+34,true)||flags&1||![0,8].includes(method)||plain>MAX_XML||compressed>MAX_XML||!plain||offset+30>start)throw bad();
   entry={flags,method,compressed,plain,offset,name};
  }
  pos=next;
 }
 if(pos!==end||!entry)throw bad();
 const {flags,method,compressed,plain,offset,name}=entry;
 if(v.getUint32(offset,true)!==0x04034b50||v.getUint16(offset+6,true)!==flags||v.getUint16(offset+8,true)!==method)throw bad();
 const nameLen=v.getUint16(offset+26,true),extra=v.getUint16(offset+28,true),begin=offset+30+nameLen+extra;
 if(begin+compressed>start||utf8.decode(bytes.subarray(offset+30,offset+30+nameLen))!==name)throw bad();
 const data=bytes.subarray(begin,begin+compressed);
 if(method===0){if(data.length!==plain)throw bad();return utf8.decode(data)}
 const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 const chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_XML||total>plain){await reader.cancel();throw bad()}chunks.push(value)}}finally{reader.releaseLock()}
 if(total!==plain)throw bad();
 return utf8.decode(new Uint8Array(await new Blob(chunks).arrayBuffer()));
}
export async function docxText(bytes,maxChars){
 const xml=await documentXml(bytes);
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw bad();
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.getElementsByTagName('parsererror').length||doc.documentElement.namespaceURI!==ns||doc.documentElement.localName!=='document')throw bad();
 const body=doc.getElementsByTagNameNS(ns,'body')[0];if(!body)throw bad();
 const paragraphs=[];let length=0;
 for(const p of body.getElementsByTagNameNS(ns,'p')){
  let ancestor=p.parentElement,excluded=false;while(ancestor&&ancestor!==body){if(ancestor.namespaceURI===ns&&['del','moveFrom','txbxContent'].includes(ancestor.localName)){excluded=true;break}ancestor=ancestor.parentElement}if(excluded)continue;
  let line='';
  for(const t of p.getElementsByTagNameNS(ns,'t')){
   // Skip nested paragraphs and tracked deletions, independent of namespace prefix.
   let a=t.parentElement,skip=false;
   while(a&&a!==p){if(a.namespaceURI===ns&&['p','del','moveFrom','txbxContent'].includes(a.localName)){skip=true;break}a=a.parentElement}
   if(!skip)line+=t.textContent;
  }
  length+=line.length+(paragraphs.length?1:0);if(length>maxChars)throw Error('Imported text is too long. Choose a shorter document.');
  paragraphs.push(line);
 }
 return paragraphs.join('\n');
}
