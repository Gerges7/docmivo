import {wordParagraph} from './pdf-office-core.mjs';
// Image-only DOCX. Each PDF page is rasterized locally and fitted to a Word
// page with the corresponding orientation. Does not reconstruct editable text.
export const VISUAL_MAX_PAGES=20,VISUAL_MAX_BYTES=24*1024*1024;
const head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main',r='http://schemas.openxmlformats.org/officeDocument/2006/relationships',rel='http://schemas.openxmlformats.org/package/2006/relationships';
export function visualPageScale(width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error('Invalid PDF page dimensions.');
 const scale=Math.min(2,1800/Math.max(width,height),Math.sqrt(2500000/(width*height)));
 if(scale<.05)throw Error('Invalid PDF page dimensions.');
 return scale;
}
export function visualDocxParts(pages,appendix=null){
 if(!Array.isArray(pages)||!pages.length||pages.length>VISUAL_MAX_PAGES)throw Error('Visual mode supports up to 20 pages.');
 if(appendix!==null&&(!Array.isArray(appendix)||appendix.length!==pages.length||appendix.some(p=>typeof p!=='string')||appendix.reduce((sum,p)=>sum+p.length,0)>500000))throw Error('Hybrid editable text exceeds its supported limit.');
 let total=0;
 const parts={},relationships=[],body=[];
 const section=(landscape,next)=>'<w:sectPr>'+(next?'<w:type w:val="nextPage"/>':'')+'<w:pgSz w:w="'+(landscape?16838:11906)+'" w:h="'+(landscape?11906:16838)+'"'+(landscape?' w:orient="landscape"':'')+'/><w:pgMar w:top="360" w:right="360" w:bottom="360" w:left="360" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
 pages.forEach((page,i)=>{
  const {bytes,width,height}=page;
  if(!(bytes instanceof Uint8Array)||bytes.length<24||![137,80,78,71,13,10,26,10].every((v,j)=>bytes[j]===v)||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>2600000)throw Error('Invalid rendered page image.');
  const png=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(png.getUint32(16)!==width||png.getUint32(20)!==height)throw Error('Invalid rendered page image.');
  total+=bytes.length;if(total>VISUAL_MAX_BYTES)throw Error('Visual export exceeds 24 MB of page images.');
  const n=i+1,landscape=width>height;
  const fit=Math.min(((landscape?16838:11906)-720)*635/width,((landscape?11906:16838)-1100)*635/height);
  const cx=Math.floor(width*fit),cy=Math.floor(height*fit),name='page-'+n+'.png';
  parts['word/media/'+name]=bytes;
  relationships.push('<Relationship Id="rId'+n+'" Type="'+r+'/image" Target="media/'+name+'"/>');
  const hasNext=i<pages.length-1||appendix!==null;
  const sect=section(landscape,hasNext);
  const drawing='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+n+'" name="PDF page '+n+'"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+n+'" name="'+name+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId'+n+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/>'+(hasNext?sect:'')+'</w:pPr>'+drawing+'</w:p>');
  if(!hasNext)body.push(sect);
 });
 if(appendix!==null){
  appendix.forEach((text,i)=>{if(i)body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');body.push(...text.split(/\r\n?|\n/).map(wordParagraph));});
  body.push(section(false,false));
 }
 parts['[Content_Types].xml']=head+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
 parts['_rels/.rels']=head+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+r+'/officeDocument" Target="word/document.xml"/></Relationships>';
 parts['word/_rels/document.xml.rels']=head+'<Relationships xmlns="'+rel+'">'+relationships.join('')+'</Relationships>';
 parts['word/document.xml']=head+'<w:document xmlns:w="'+w+'" xmlns:r="'+r+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+body.join('')+'</w:body></w:document>';
 return parts;
}
export async function makeVisualDocx(pages,Zip,appendix=null){
 const zip=new Zip();for(const [name,data] of Object.entries(visualDocxParts(pages,appendix)))zip.file(name,data);
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
