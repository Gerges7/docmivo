import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Original synthetic sample documents; never derived from uploaded user files.
export const SAMPLE_FILES={
 'practice-cover.pdf':[{width:595,height:842,label:'COVER - PAGE 1'}],
 'practice-report.pdf':[{width:595,height:842,label:'REPORT - PAGE 1'},{width:842,height:595,label:'REPORT - PAGE 2 LANDSCAPE'},{width:595,height:842,label:'REPORT - PAGE 3'}]
};
export function createPracticePdf(pages){
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
 const ids=[];
 for(const page of pages){
  if(!Number.isInteger(page.width)||!Number.isInteger(page.height)||!/^[A-Z0-9 -]+$/.test(page.label))throw Error('Invalid practice page');
  const pageId=objects.length+1,streamId=pageId+1;
  ids.push(pageId+' 0 R');
  const stream='BT /F1 24 Tf 40 '+(page.height-65)+' Td ('+page.label+') Tj /F1 13 Tf 0 -35 Td (DocMivo practice document - synthetic example.) Tj ET\n';
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+page.width+' '+page.height+'] /Resources << /Font << /F1 3 0 R >> >> /Contents '+streamId+' 0 R >>');
  objects.push('<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'endstream');
 }
 objects[1]='<< /Type /Pages /Kids ['+ids.join(' ')+'] /Count '+pages.length+' >>';
 let pdf='%PDF-1.4\n';const offsets=[0];
 objects.forEach((obj,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
 const xref=Buffer.byteLength(pdf);
 pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('');
 pdf+='trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return Buffer.from(pdf,'ascii');
}
const tasks={
 'merge-pdf':{files:['practice-cover.pdf','practice-report.pdf'],text:'ادمج الغلاف أولًا ثم التقرير. النتيجة المتوقعة: أربع صفحات، والثالثة أفقية.'},
 'split-pdf':{files:['practice-report.pdf'],text:'استخدم النطاق 1;2-3. النتيجة المتوقعة: ملف بصفحة واحدة وملف بصفحتين داخل ZIP.'},
 'rotate-pdf':{files:['practice-report.pdf'],text:'دوّر المستند 90 درجة. النتيجة المتوقعة: تدوير الصفحات الثلاث كلها مع بقاء ترتيبها وعددها.'},
 'extract-pages':{files:['practice-report.pdf'],text:'استخرج الصفحة 2 فقط. النتيجة المتوقعة: صفحة أفقية واحدة تحتوي REPORT - PAGE 2 LANDSCAPE.'},
 'pdf-info':{files:['practice-report.pdf'],text:'افحص معلومات المستند. النتيجة المتوقعة: ثلاث صفحات؛ راجع عدد الصفحات والحجم والحقول الوصفية المعروضة.'},
 'extract-text':{files:['practice-report.pdf'],text:'استخرج النص ثم تحقق من وجود REPORT - PAGE 1 وREPORT - PAGE 2 LANDSCAPE وREPORT - PAGE 3.'}
};
export function applyPracticeSamples(dist){
 const target=path.join(dist,'assets','samples');fs.mkdirSync(target,{recursive:true});
 for(const [name,pages] of Object.entries(SAMPLE_FILES))fs.writeFileSync(path.join(target,name),createPracticePdf(pages));
 for(const [slug,task] of Object.entries(tasks)){
  const file=path.join(dist,'tools',slug,'index.html');let html=fs.readFileSync(file,'utf8');
  if(html.includes('data-practice-samples'))continue;
  const marker=html.indexOf('</main>');
  if(marker<0)throw Error('Missing main end: '+slug);
  const links=task.files.map(name=>'<a class="btn btn-ghost" href="/assets/samples/'+name+'" download="'+name+'" dir="ltr">'+name+'</a>').join(' ');
  const section='<section class="container content-block" data-practice-samples><h2>جرّب الأداة باستخدام ملفات تدريبية</h2><p>نماذج مجانية أنشأها DocMivo خصيصًا للتدريب، ولا تحتوي بيانات شخصية. نزّل الملفات ثم اخترها في الأداة.</p><div class="related-tools">'+links+'</div><p><strong>طريقة التحقق:</strong> '+task.text+'</p></section>';
  html=html.slice(0,marker)+section+html.slice(marker);
  fs.writeFileSync(file,html);
 }
 console.log('Practice samples: '+Object.keys(SAMPLE_FILES).length+' PDFs, '+Object.keys(tasks).length+' tool pages.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))applyPracticeSamples(path.resolve('dist'));
