import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {replaceFaqStructuredData} from './faq-schema.mjs';

export const METADATA_PAGE_FAQS=Object.freeze([
 ['ما حقول البيانات الوصفية التي تزيلها الأداة؟','تزيل ستة حقول قياسية فقط: Title وAuthor وSubject وKeywords وCreator وProducer. تحقق من الخصائص بعد التنزيل باستخدام أداة معلومات PDF.'],
 ['هل تحذف الأداة الأسماء أو التعليقات أو المرفقات من داخل PDF؟','لا. تنظف الحقول الستة المذكورة فقط؛ لا تمحو النص الظاهر أو الصور أو التعليقات أو الروابط أو المرفقات أو حقول النماذج. هذه ليست عملية Redaction ولا تضمن إزالة كل البيانات المخفية.'],
 ['هل يمكن إزالة البيانات الوصفية من عدة ملفات دفعة واحدة؟','نعم. اختر حتى 20 ملف PDF بإجمالي لا يتجاوز 100 MiB. تحصل على PDF واحد عند اختيار ملف واحد، أو ZIP يحتوي ملفات منفصلة عند اختيار عدة ملفات.'],
 ['هل تظل التوقيعات الرقمية صالحة بعد إزالة البيانات الوصفية؟','لا يمكن ضمان ذلك. إعادة حفظ PDF قد تؤثر في التوقيع الرقمي أو بعض خصائص المستند؛ احتفظ بالملف الأصلي وتحقق من الناتج قبل مشاركته.']
]);

const TITLE='إزالة البيانات الوصفية من PDF مجانًا | DocMivo';
const DESCRIPTION='احذف حقول Title وAuthor وSubject وKeywords وCreator وProducer من PDF أو حتى 20 ملفًا محليًا. لا تحذف النص الظاهر أو المرفقات، وليست بديلًا عن Redaction.';
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const escapeRegExp=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

function replaceTitle(html){
 const matches=html.match(/<title\b[^>]*>[\s\S]*?<\/title>/gi)||[];
 if(matches.length!==1)throw new Error('Metadata page must have exactly one title');
 return html.replace(matches[0],'<title>'+escapeHtml(TITLE)+'</title>');
}
function replaceMeta(html,attribute,key,value){
 const keyPattern=new RegExp('\\b'+attribute+'\\s*=\\s*["\\\']'+escapeRegExp(key)+'["\\\']','i');
 let count=0;
 const output=html.replace(/<meta\b[^>]*>/gi,tag=>{
  if(!keyPattern.test(tag))return tag;
  count++;
  if(!/\bcontent\s*=\s*["'][^"']*["']/i.test(tag))throw new Error('Metadata tag has no content: '+attribute+'='+key);
  return tag.replace(/\bcontent\s*=\s*(["'])[^"']*\1/i,'content="'+escapeHtml(value)+'"');
 });
 if(count!==1)throw new Error('Expected exactly one meta '+attribute+'='+key+', found '+count);
 return output;
}
function updateWebApplicationSchema(html){
 let count=0;
 const output=html.replace(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi,(block,source)=>{
  let data;try{data=JSON.parse(source.trim())}catch{return block}
  let changed=false;
  const update=item=>{
   if(!item||typeof item!=='object')return;
   if(item['@type']==='WebApplication'){
    item.name=TITLE;
    item.description='احذف ستة حقول قياسية محددة من خصائص PDF؛ لا تعد الأداة Redaction كاملًا.';
    count++;changed=true;
   }
  };
  if(Array.isArray(data))data.forEach(update);else update(data);
  return changed?'<script type="application/ld+json">'+JSON.stringify(data)+'</script>':block;
 });
 if(count!==1)throw new Error('Expected exactly one WebApplication JSON-LD object, found '+count);
 return output;
}
function replaceVisibleFaq(html){
 const pattern=/<section\b[^>]*class=["']content-block faq["'][^>]*>[\s\S]*?<\/section>/gi;
 const matches=[...html.matchAll(pattern)];
 if(matches.length!==1)throw new Error('Expected exactly one visible metadata FAQ section, found '+matches.length);
 const body=METADATA_PAGE_FAQS.map(([question,answer],index)=>
  '<details'+(index===0?' open':'')+'><summary>'+escapeHtml(question)+'</summary><p>'+escapeHtml(answer)+'</p></details>'
 ).join('');
 const section='<section class="content-block faq dm-metadata-search-intent"><h2>أسئلة شائعة حول إزالة البيانات الوصفية</h2>'+body+'</section>';
 return html.replace(pattern,section);
}

export function improveMetadataPage(html){
 let output=String(html);
 if(output.includes('dm-metadata-search-intent'))throw new Error('Metadata page quality patch already applied');
 if(!output.includes('<h1>إزالة البيانات الوصفية</h1>'))throw new Error('Unexpected metadata tool heading');
 if(!output.includes('href="https://getdocmivo.com/tools/remove-metadata"'))throw new Error('Unexpected metadata tool canonical');
 output=replaceTitle(output);
 output=replaceMeta(output,'name','description',DESCRIPTION);
 output=replaceMeta(output,'property','og:title',TITLE);
 output=replaceMeta(output,'property','og:description',DESCRIPTION);
 output=replaceMeta(output,'name','twitter:title',TITLE);
 output=replaceMeta(output,'name','twitter:description',DESCRIPTION);
 output=updateWebApplicationSchema(output);
 output=replaceVisibleFaq(output);
 output=replaceFaqStructuredData(output,METADATA_PAGE_FAQS,'remove-metadata');
 return output;
}

export function applyMetadataPageQuality(dist){
 const file=path.join(dist,'tools','remove-metadata','index.html');
 if(!fs.existsSync(file))throw new Error('Missing remove-metadata page: '+file);
 const before=fs.readFileSync(file,'utf8');
 const after=improveMetadataPage(before);
 fs.writeFileSync(file,after);
 console.log('Metadata page SEO: Arabic search-intent title, precise description and four tool-specific visible/schema FAQs applied.');
 return {page:'/tools/remove-metadata',faqCount:METADATA_PAGE_FAQS.length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const here=path.dirname(fileURLToPath(import.meta.url));
 applyMetadataPageQuality(path.resolve(here,'../dist'));
}
