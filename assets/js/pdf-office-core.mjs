// Minimal editable Office Open XML export; no layout reconstruction.
const xml=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
// First strong letter determines the paragraph's base direction. Numbers,
// spaces, and punctuation do not override it. Preserve the logical input order.
export function paragraphDirection(text){
 for(const char of String(text)){
  if(!/\p{L}/u.test(char))continue;
  return /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u.test(char)?'rtl':'ltr';
 }
 return 'ltr';
}
export function wordParagraph(line){
 const direction=paragraphDirection(line);
 // A single run preserves logical Unicode ordering; do not reverse Latin,
 // Arabic, or numeric substrings. Paragraph bidi sets the base direction.
 const properties=direction==='rtl'?'<w:bidi/><w:jc w:val="right"/>':'<w:bidi w:val="0"/><w:jc w:val="left"/>';
 // Preserve tabs as OOXML tab elements, not literal tab characters in w:t.
 const content=String(line).split('\t').map((part,i)=>(i?'<w:tab/>':'')+'<w:t xml:space="preserve">'+xml(part)+'</w:t>').join('');
 return '<w:p><w:pPr>'+properties+'</w:pPr><w:r>'+content+'</w:r></w:p>';
}
export function docxParts(pages){
 if(!Array.isArray(pages)||!pages.length||pages.length>100||!pages.some(p=>String(p).trim()))throw Error('No extractable PDF text.');
 const body=pages.map((page,index)=>{
  const lines=String(page).split(/\r\n?|\n/);
  return (index?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':'')+lines.map(wordParagraph).join('');
 }).join('');
 return {
 '[Content_Types].xml':header+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 '_rels/.rels':header+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/document.xml':header+'<w:document xmlns:w="'+w+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'
 };
}
export async function makeDocx(pages,Zip){
 const zip=new Zip();for(const [name,content] of Object.entries(docxParts(pages)))zip.file(name,content);
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
}

const x='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
export function tableRows(items){
 const entries=items.filter(i=>typeof i.str==='string'&&i.str.trim()&&Array.isArray(i.transform)&&Number.isFinite(i.transform[4])&&Number.isFinite(i.transform[5])).map(i=>({text:i.str.trim(),x:i.transform[4],y:i.transform[5],width:Number(i.width)||0,height:Math.max(2,Math.abs(i.height||i.transform[3]||10))})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const rows=[];
 for(const e of entries){
  let row=rows.at(-1);if(!row||Math.abs(row.y-e.y)>Math.max(2,e.height*.35)){row={y:e.y,cells:[]};rows.push(row);}
  row.cells.push(e);
 }
 // Retain cell geometry before deciding whether the page has a credible shared grid.
 const grouped=rows.map(row=>{
  const cells=[];let end=-Infinity;
  for(const e of row.cells.sort((a,b)=>a.x-b.x)){
   if(cells.length&&e.x-end<Math.max(8,e.height*.9))cells[cells.length-1].text+=' '+e.text;
   else cells.push({text:e.text,x:e.x,right:e.x+e.width,height:e.height});
   end=Math.max(end,e.x+e.width);cells[cells.length-1].right=end;
  }
  return cells;
 });
 const compact=()=>grouped.map(row=>row.map(c=>c.text));
 const whole=alignGrid(grouped);
 if(whole)return whole;
 // Only try independent grids when there is a clear vertical separation.
 // Every proposed block must independently pass the same strict grid rules.
 // Keep row order, never invent rows or cells, and retain the existing fallback.
 if(grouped.length<4)return compact();
 const gaps=rows.slice(1).map((r,i)=>rows[i].y-r.y);
 const positive=gaps.filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
 if(!positive.length)return compact();
 const typical=positive[Math.floor((positive.length-1)/2)];
 const blocks=[];let first=0;
 for(let i=0;i<gaps.length;i++){
  const height=Math.max(2,...grouped[i].map(c=>c.height),...grouped[i+1].map(c=>c.height));
  if(gaps[i]>=Math.max(typical*2.5,height*4)){blocks.push(grouped.slice(first,i+1));first=i+1;}
 }
 blocks.push(grouped.slice(first));
 if(blocks.length<2||blocks.length>32)return compact();
 const aligned=blocks.map(alignGrid);
 if(aligned.some(a=>!a))return compact();
 return aligned.flat();
}
function alignGrid(grouped){
 if(grouped.length<2)return null;
 // Use the longest observed row as a candidate grid. Require corroboration by
 // a second complete row, distinct anchors and unambiguous alignment of every
 // cell. Otherwise keep the existing approximate per-row extraction.
 const seed=grouped.reduce((a,b)=>b.length>a.length?b:a,[]);
 if(seed.length<2||seed.length>256)return null;
 const tolerance=Math.min(12,Math.max(3,...seed.map(c=>c.height*.7)));
 if(seed.some((cell,i)=>i>0&&cell.x-seed[i-1].x<=2*tolerance))return null;
 // Each seed cell supplies a left and right anchor. Numeric columns often
 // share right edges rather than left edges. Require one consistent alignment
 // per column across at least two complete rows; never use nearest guesses.
 const full=grouped.filter(row=>row.length===seed.length);
 if(full.length<2)return null;
 const modes=seed.map((cell,i)=>{
  const left=full.every(row=>Math.abs(row[i].x-cell.x)<=tolerance);
  const right=Number.isFinite(cell.right)&&full.every(row=>Math.abs(row[i].right-cell.right)<=tolerance);
  return {left,right};
 });
 if(modes.some(m=>!m.left&&!m.right))return null;
 const aligned=[];
 for(const row of grouped){
  const result=Array(seed.length).fill('');
  let previous=-1;
  for(const cell of row){
   const matches=seed.flatMap((anchor,i)=>{
    const m=modes[i];
    return (m.left&&Math.abs(anchor.x-cell.x)<=tolerance)||(m.right&&Math.abs(anchor.right-cell.right)<=tolerance)?[i]:[];
   });
   if(matches.length!==1||matches[0]<=previous)return null;
   previous=matches[0];result[previous]=cell.text;
  }
  aligned.push(result);
 }
 return aligned;
}
function column(n){let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
export function xlsxParts(pages){
 if(!Array.isArray(pages)||!pages.length||pages.length>100||!pages.some(rows=>rows.some(row=>row.some(c=>String(c).trim()))))throw Error('No extractable text.');
 const rel='http://schemas.openxmlformats.org/package/2006/relationships',office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const types=pages.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('');
 const parts={
 '[Content_Types].xml':header+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+types+'</Types>',
 '_rels/.rels':header+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+office+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':header+'<workbook xmlns="'+x+'" xmlns:r="'+office+'"><sheets>'+pages.map((_,i)=>'<sheet name="Page '+(i+1)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>',
 'xl/_rels/workbook.xml.rels':header+'<Relationships xmlns="'+rel+'">'+pages.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+office+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>'
 };
 pages.forEach((rows,i)=>{
  parts['xl/worksheets/sheet'+(i+1)+'.xml']=header+'<worksheet xmlns="'+x+'"><sheetData>'+rows.map((row,r)=>'<row r="'+(r+1)+'">'+row.map((c,j)=>String(c)===''?'':'<c r="'+column(j)+(r+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(String(c).slice(0,32767))+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';
 });
 return parts;
}
export async function makeXlsx(pages,Zip){const zip=new Zip();for(const [name,content] of Object.entries(xlsxParts(pages)))zip.file(name,content);return zip.generateAsync({type:'uint8array',compression:'DEFLATE'})}
