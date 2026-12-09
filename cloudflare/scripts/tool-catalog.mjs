// Final build pass: one catalog, one entry per tool, explicit beta status.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pausedTools} from './cloudflare-only-cleanup.mjs';
const groups=[
 ['organize','ترتيب وضغط PDF','Organize & compress PDF','رتّب الصفحات وادمج الملفات وقلّل حجمها.','Organize pages, combine files and reduce file size.','organize-pdf'],
 ['convert','تحويل الملفات واستخراج النص','Convert & extract text','تحويل الصور والمستندات والنصوص، واستخراج المحتوى.','Convert documents and images or extract text.','convert-files'],
 ['edit','تحرير وتوقيع PDF','Edit & sign PDF','أضف النصوص والتوقيع والصور والأرقام والنماذج.','Add annotations, signatures, images, page numbers and forms.','edit-pdf'],
 ['security','الخصوصية وفحص PDF','PDF privacy & inspection','راجع البيانات الوصفية والنماذج والاختلافات.','Inspect metadata, forms and document differences.','pdf-privacy'],
 ['images','الصور ورموز QR','Images & QR codes','تغيير الأبعاد والضغط وإنشاء رموز QR.','Resize or compress images and generate QR codes.','v17-new-tools'],
 ['writing','أدوات الكتابة','Writing tools','عدّ الكلمات وقارن النصوص وأنشئ مسودة مرجع.','Count words, compare texts and draft citations.','writing-preview'],
 ['ai','الكتابة بالذكاء الاصطناعي','AI writing','تحسين الصياغة والتلخيص والترجمة؛ استخدام تجريبي محدود.','Rewrite, summarize and translate; limited beta usage.','writing-ai-tools']
];
// Editorial fallback, informed by GA4 page views (Nov 10–Dec 7, 2026)
// and Search Console impressions (Nov 8–Dec 5). New beta pages have no
// comparable analytics history; do not label these rankings as measured usage.
// Keep this list stable across sessions; no extra tracking or requests.
export const featuredTools=Object.freeze({
 organize:['compress-pdf','extract-pages','merge-pdf'],
 convert:['extract-text','ocr-pdf','images-to-pdf'],
 edit:['add-text-pdf','add-image-pdf','sign-pdf'],
 security:['remove-metadata','compare-pdf','pdf-info'],
 images:['image-resize','image-compress','qr-code'],
 writing:['word-counter','text-similarity','citation-generator'],
 ai:['ai-humanizer','grammar-checker','paraphrasing-tool']
});
function featuredRank(group,slug){const i=featuredTools[group]?.indexOf(slug)??-1;return i<0?Infinity:i}
const groupFor={organize:'organize',optimize:'organize',convert:'convert',text:'convert',edit:'edit',security:'security'};
const extra=[
 ['images','qr-code','إنشاء QR','QR Code Generator','رموز ثابتة للروابط والنصوص وWi-Fi.','Create static QR codes.','▦',false],
 ['images','image-resize','تغيير أبعاد الصور','Image Resizer','اضبط العرض والارتفاع مع الحفاظ على النسبة.','Resize images with aspect ratio control.','↔',false],
 ['images','image-compress','ضغط وتحويل الصور','Image Compressor','قلّل الحجم أو غيّر صيغة الصورة.','Compress images or change format.','◈',false],
 ['writing','word-counter','عداد الكلمات','Word Counter','الكلمات والحروف والجمل والفقرات.','Count words, characters and paragraphs.','Aa',true],
 ['writing','text-similarity','مقارنة النصوص','Text Similarity','قارن العبارات المشتركة في نصين فقط.','Compare two supplied texts.','≈',true],
 ['writing','readability-checker','مؤشرات قابلية القراءة','Readability Checker','إحصاءات وصفية لطول الجمل والفقرات.','Descriptive sentence and paragraph statistics.','¶',true],
 ['writing','citation-generator','إنشاء مسودة مرجع','Citation Generator','نسّق بيانات المصدر المدخلة.','Format a draft citation.','❝',true],
 ['writing','plagiarism-checker','فحص المصادر — ويكيبيديا فقط','Plagiarism Checker — Wikipedia only','تحقق من ثلاث عبارات مختارة؛ ليس بحثًا شاملًا.','Verify up to three phrases; not a comprehensive search.','⌕',true],
 ['convert','pdf-to-word','PDF إلى Word — نص فقط','PDF to Word — text only','استخرج النص القابل للتحديد إلى DOCX.','Export selectable text to DOCX.','W',true],
 ['convert','pdf-to-excel','PDF إلى Excel — تقريبي','PDF to Excel — approximate','صفوف نصية تقريبية؛ راجع الناتج.','Approximate text rows; review the result.','X',true],
 ['convert','pdf-to-markdown','PDF إلى Markdown','PDF to Markdown','استخرج النص دون استعادة التنسيق الأصلي.','Extract text without reconstructing layout.','M↓',true],
 ['convert','scan-to-pdf','صور ممسوحة إلى PDF','Scan to PDF','اجمع الصور في PDF محليًا؛ بدون تصحيح منظور.','Combine photos locally; no perspective correction.','▣',true],
 ['edit','pdf-editor','محرر PDF — إضافات','PDF Editor — annotations','أضف نصًا أو صورة أو إطارًا دون تعديل النص الأصلي.','Add content; does not edit original text.','✎',true],
 ['edit','pdf-forms-builder','إنشاء نماذج PDF','PDF Forms Builder','أضف حقول نص ومربعات اختيار.','Add text fields and checkboxes.','☑',true],
 ['organize','pdf-workflow-builder','سير عمل PDF','PDF Workflow Builder','نفّذ حتى ثلاث عمليات مرتبة محليًا.','Run up to three ordered local operations.','⇄',true],
 ['security','redact-pdf','حجب محتوى PDF — صور','Redact PDF — raster output','احجب مناطق مختارة وأعد بناء الصفحات كصور.','Redact selected regions; raster output.','■',true],
 ['security','pdf-visual-compare','مقارنة PDF بصريًا — صفحة','Visual PDF Comparison — one page','قارن صفحتين متساويتي الأبعاد.','Compare two equal-size pages.','◫',true],
 ['ai','ai-humanizer','تحسين الأسلوب الطبيعي','AI Humanizer','حسّن وضوح النص مع الحفاظ على المعنى.','Improve wording while preserving meaning.','✦',true],
 ['ai','grammar-checker','التدقيق اللغوي','Grammar Checker','صحّح الإملاء والقواعد وعلامات الترقيم.','Correct grammar and spelling.','✓',true],
 ['ai','paraphrasing-tool','إعادة الصياغة','Paraphrasing Tool','أعد الصياغة دون تغيير المعنى.','Rewrite while preserving meaning.','↻',true],
 ['ai','text-summarizer','تلخيص النص','Text Summarizer','اختصر الأفكار الأساسية.','Summarize key ideas.','≡',true],
 ['ai','text-expander','توسيع النص','Text Expander','وسّع الشرح دون اختلاق حقائق.','Expand explanations without inventing facts.','+',true],
 ['ai','text-shortener','اختصار النص','Text Shortener','قلّل الكلمات مع الحفاظ على المعلومات.','Shorten while preserving information.','−',true],
 ['ai','ai-translator','الترجمة الذكية','AI Translator','ترجم النص إلى اللغة المحددة.','Translate into a selected language.','文',true]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const section=(html,id)=>{const re=new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/section>','i');const match=html.match(re);if(!match)throw Error('Catalog section missing: '+id);return match[0]};
export function catalogHome(html){
 if(html.includes('data-catalog="1"'))throw Error('Catalog already installed');
 const original=section(html,'tools'),legacyImages=section(html,'v17-new-tools'),preview=section(html,'writing-preview');
 const banned=new Set([...pausedTools,'ai-detector']),entries=new Map(),available=new Set(groups.map(g=>g[0]));
 for(const match of original.matchAll(/<a\b[^>]*class="tool-card"[^>]*>[\s\S]*?<\/a>/g)){
  const card=match[0],slug=card.match(/href="\/tools\/([a-z0-9-]+)"/)?.[1],old=card.match(/data-cat="([^"]+)"/)?.[1],cat=groupFor[old];
  if(!slug||!cat||banned.has(slug)||entries.has(slug))throw Error('Invalid catalog card: '+slug);
  entries.set(slug,{cat,slug,card:card.replace(/data-cat="[^"]+"/,'data-cat="'+cat+'"').replace('class="tool-card"','class="tool-card dm-catalog-card"').replace('href="/tools/'+slug+'"','data-tool="'+slug+'" href="/tools/'+slug+'"')});
 }
 if(entries.size<30)throw Error('Unexpected legacy catalog size');
 for(const [cat,slug,ar,en,desc,enDesc,icon,beta] of extra){
  if(entries.has(slug)||banned.has(slug)||!available.has(cat))throw Error('Invalid extra tool '+slug);
  entries.set(slug,{cat,slug,card:'<a class="tool-card dm-catalog-card" data-cat="'+cat+'" data-tool="'+slug+'" data-search="'+esc(en+' '+enDesc)+'" href="/tools/'+slug+'"><div class="tool-icon" aria-hidden="true">'+esc(icon)+'</div><h3 data-catalog-en="'+esc(en)+'">'+esc(ar)+'</h3><p data-catalog-en="'+esc(enDesc)+'">'+esc(desc)+'</p>'+(beta?'<div class="tool-meta"><span class="badge dm-catalog-beta" data-catalog-en="Beta">تجريبي</span></div>':'')+'</a>'});
 }
 const buttons='<button type="button" class="chip active" data-cat="all" aria-pressed="true" data-catalog-en="All tools">كل الأدوات</button>'+groups.map(([id,ar,en])=>'<button type="button" class="chip" data-cat="'+id+'" aria-pressed="false" data-catalog-en="'+esc(en)+'">'+esc(ar)+'</button>').join('');
 const blocks=groups.map(([id,ar,en,desc,enDesc,anchor])=>{
  const cards=[...entries.values()].filter(e=>e.cat===id).sort((a,b)=>featuredRank(id,a.slug)-featuredRank(id,b.slug));
  return '<section class="dm-catalog-group" data-catalog-group="'+id+'" id="'+anchor+'"><div class="dm-catalog-heading"><div><h3 data-catalog-en="'+esc(en)+'">'+esc(ar)+'</h3><p data-catalog-en="'+esc(enDesc)+'">'+esc(desc)+'</p></div><span class="dm-group-count" data-count="'+cards.length+'">'+cards.length+'</span></div><div class="dm-catalog-grid">'+cards.map(e=>e.card).join('')+'</div><div class="dm-catalog-group-actions">'+(id==='writing'?'<a class="dm-catalog-suite" href="/tools/writing-suite" data-catalog-en="Writing &amp; PDF beta overview">دليل المجموعة التجريبية</a>':'')+'<button class="btn btn-ghost dm-group-more" type="button" aria-expanded="false" hidden>عرض باقي الأدوات</button></div></section>';
 }).join('');
 const out='<section class="section dm-catalog" id="tools"><div class="container"><div class="section-head"><h2 data-catalog-en="Find the right tool">اختر الأداة المناسبة</h2><p data-catalog-en="Browse by task or search all available tools. Beta tools have explicit limits.">تصفح حسب المهمة أو ابحث في جميع الأدوات المتاحة. الأدوات التجريبية موضح بها حدود الاستخدام.</p><div class="searchbar"><span aria-hidden="true">⌕</span><input type="search" id="toolSearch" aria-label="البحث في الأدوات" placeholder="ابحث عن أي أداة: دمج، Word، ترجمة، QR…"></div></div><div class="categories dm-catalog-categories" aria-label="تصنيفات الأدوات">'+buttons+'</div><p id="dmResults" class="dm-results" role="status" aria-live="polite"></p><div id="dmToolGrid" data-catalog="1">'+blocks+'</div><div class="dm-tools-actions"><button id="dmShowAll" class="btn btn-ghost" type="button" aria-controls="dmToolGrid" aria-expanded="false" hidden>عرض كل الأدوات</button><p id="dmNoResults" hidden>لا توجد نتائج. جرّب كلمة أقصر.</p></div></div></section>';
 return {html:html.replace(original,out).replace(legacyImages,'').replace(preview,'').replace('أدوات PDF والصور وQR <span style="color:#635bff">في مكان واحد</span>','أدوات المستندات والصور والكتابة <span style="color:#635bff">في مكان واحد</span>').replace('ادمج ملفات PDF واضغطها ونظّم صفحاتها، أو جهّز الصور ورموز QR بسهولة من المتصفح.','أنجز مهام PDF والصور ورموز QR والكتابة، مع أدوات محلية وأدوات ذكاء اصطناعي تجريبية.').replace('</head>','<link rel="stylesheet" href="/assets/css/tool-catalog.css"></head>').replace('</body>','<script type="module" src="/assets/js/tool-catalog.mjs"></script></body>'),slugs:[...entries.keys()]};
}
export function buildCatalog(dist){
 const file=path.join(dist,'index.html'),site=path.join(dist,'assets/js/site.v14.js');
 const {html,slugs}=catalogHome(fs.readFileSync(file,'utf8'));
 const toolPages=slugs.map(slug=>{
  const page=path.join(dist,'tools',slug,'index.html');
  if(!fs.existsSync(page))throw Error('Catalog route missing: '+slug);
  const source=fs.readFileSync(page,'utf8');
  if(!source.includes('</body>')||source.includes('local-workspace-visit.mjs'))throw Error('Unexpected workspace visit hook: '+slug);
  return [page,source.replace('</body>','<script type="module" src="/assets/js/local-workspace-visit.mjs"></script></body>')];
 });
 let js=fs.readFileSync(site,'utf8');
 const marker=" const search=document.querySelector('#toolSearch');";
 if(!js.includes(marker))throw Error('Legacy search anchor missing');
 // Shared branding/mobile menu already runs; only the homepage replaces its old filter.
 js=js.replace(marker," if(document.getElementById('dmToolGrid')?.dataset.catalog==='1')return;\n"+marker);
 for(const [page,content] of toolPages)fs.writeFileSync(page,content);
 fs.writeFileSync(file,html);fs.writeFileSync(site,js);
 console.log('Unified catalog: '+slugs.length+' unique tools; '+groups.length+' functional categories.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildCatalog(path.resolve('dist'));
