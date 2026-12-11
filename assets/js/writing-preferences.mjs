import {localPdfLocales} from './local-pdf-locales.mjs';
import {writingInternational} from './writing-international.mjs';
// Shared preferences, without reading or storing any document content.
const root=document.documentElement;
function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
const media=matchMedia('(prefers-color-scheme: dark)');
let theme=read('docmivo.theme','system');if(!['system','light','dark'].includes(theme))theme='system';
const languageControl=document.getElementById('writing-language'),themeControl=document.getElementById('writing-theme');
const localized=Boolean(languageControl);
const dict={
"Table mode supports simple regular left-to-right tables, including a single clearly separated table with text above or below. Ambiguous pages retain original text order; review all cells.":"يدعم وضع الجداول جداول بسيطة منتظمة من اليسار إلى اليمين، بما في ذلك جدول واحد منفصل بوضوح مع نص أعلاه أو أسفله. تحتفظ الصفحات الملتبسة بترتيب النص الأصلي؛ راجع كل الخلايا.",

"Editable tables (experimental)":"جداول قابلة للتحرير (تجريبي)",
"Table mode is for pages consisting of simple regular horizontal left-to-right tables. Other pages retain original text order; review all cells.":"وضع الجداول مخصص للصفحات التي تتكون من جداول بسيطة منتظمة أفقية من اليسار إلى اليمين. تحتفظ الصفحات الأخرى بترتيب النص الأصلي؛ راجع جميع الخلايا.",
"Pages converted to editable tables: ":"الصفحات المحولة إلى جداول قابلة للتحرير: ",
"Other pages retain text-only output. Review the cells.":"تظل الصفحات الأخرى نصية فقط. راجع الخلايا.",

"Text export does not include images or other visual elements.":"تصدير النص لا يتضمن الصور أو العناصر البصرية الأخرى.",
"Raster images detected on pages: ":"تم اكتشاف صور نقطية في الصفحات: ",
"Image inspection incomplete on pages: ":"لم يكتمل فحص الصور في الصفحات: ",

"Hybrid: images plus editable appendix":"هجين: صور مع ملحق نص قابل للتحرير",
"Hybrid mode adds a separate editable text appendix after the page images. Scanned pages need OCR for editable text.":"يضيف الوضع الهجين ملحقًا نصيًا منفصلًا قابلًا للتحرير بعد صور الصفحات. تحتاج الصفحات الممسوحة إلى OCR لتحرير النص.",
"Editable text appendix":"ملحق النص القابل للتحرير",
"PDF page: ":"صفحة PDF: ",
"No selectable text on this page.":"لا يوجد نص قابل للتحديد في هذه الصفحة.",
"Hybrid editable text exceeds its supported limit.":"يتجاوز النص القابل للتحرير في الوضع الهجين الحد المدعوم.",
"Hybrid export ready. Some pages need OCR; unsupported layouts retained original order.":"التصدير الهجين جاهز. بعض الصفحات تحتاج OCR؛ احتفظت التخطيطات غير المدعومة بترتيبها الأصلي.",
"Hybrid export ready. Some pages need OCR for editable text.":"التصدير الهجين جاهز. بعض الصفحات تحتاج OCR لتحرير النص.",
"Hybrid export ready. Unsupported layouts retained original order.":"التصدير الهجين جاهز. احتفظت التخطيطات غير المدعومة بترتيبها الأصلي.",
"Hybrid export ready. Page images precede editable text.":"التصدير الهجين جاهز. صور الصفحات تسبق النص القابل للتحرير.",

"Word export mode":"وضع تصدير Word",
"Editable text (default)":"نص قابل للتحرير (افتراضي)",
"Visual pages (images only)":"صفحات مرئية (صور فقط)",
"Visual mode fits page images to Word pages, including scans, up to 20 pages and 24 MB of images. Text is not editable.":"يلائم الوضع المرئي صور الصفحات مع صفحات Word، بما فيها المستندات الممسوحة، حتى 20 صفحة و24 ميجابايت من الصور. النص غير قابل للتحرير.",
"Rendering PDF pages locally…":"يتم رسم صفحات PDF محليًا…",
"Image-only Word document. Pages: ":"مستند Word من صور فقط. الصفحات: ",
"Visual export ready. Text is not editable. Review all pages.":"التصدير المرئي جاهز. النص غير قابل للتحرير. راجع كل الصفحات.",
"Visual mode supports up to 20 pages.":"يدعم الوضع المرئي حتى 20 صفحة.",
"Visual export exceeds 24 MB of page images.":"يتجاوز التصدير المرئي 24 ميجابايت من صور الصفحات.",
"Invalid rendered page image.":"صورة الصفحة الناتجة غير صالحة.",
"Invalid PDF page dimensions.":"أبعاد صفحة PDF غير صالحة.",

"Reading order (experimental)":"ترتيب القراءة (تجريبي)",
"Original PDF order":"ترتيب PDF الأصلي",
"Top to bottom, left to right":"من أعلى لأسفل، ومن اليسار لليمين",
"Two columns: left then right":"عمودان: الأيسر ثم الأيمن",
"Choose a layout only for horizontal left-to-right text. Unsupported pages retain original order. Review the result.":"اختر تخطيطًا للنص الأفقي من اليسار لليمين فقط. تحتفظ الصفحات غير المدعومة بترتيبها الأصلي. راجع النتيجة.",
"Some pages need OCR; unsupported layouts retained original order. Review the output.":"بعض الصفحات تحتاج OCR؛ احتفظت التخطيطات غير المدعومة بالترتيب الأصلي. راجع الناتج.",
"Unsupported layouts retained original order. Review the output.":"احتفظت التخطيطات غير المدعومة بالترتيب الأصلي. راجع الناتج.",

 'Word Counter':'عداد الكلمات','Readability Checker':'مؤشرات قابلية القراءة','Text Similarity Checker':'مقارنة تشابه النصوص','Citation Generator':'إنشاء مسودة مرجع',
 'PDF to Excel (approximate rows)':'تحويل PDF إلى Excel (صفوف تقريبية)','PDF to Word (text only)':'تحويل PDF إلى Word (النص فقط)','PDF to Markdown':'تحويل PDF إلى Markdown',
 'Count words, characters, sentences and paragraphs in pasted text. Reading time assumes 200 words per minute.':'احسب الكلمات والحروف والجمل والفقرات. تقدير وقت القراءة على أساس ٢٠٠ كلمة في الدقيقة.',
 'Review sentence length and paragraph counts in any language. These are descriptive metrics, not a validated readability grade.':'راجع طول الجمل وعدد الفقرات. هذه مؤشرات وصفية وليست درجة قراءة معتمدة.',
 'Compare two supplied texts using shared five-word phrases. This is not an internet plagiarism search or proof of misconduct.':'قارن نصين باستخدام العبارات المشتركة المكونة من خمس كلمات. لا يبحث ذلك على الإنترنت ولا يثبت الانتحال.',
 'Format a draft reference for a simple web or publication source using supplied metadata. Verify details and style requirements manually.':'نسّق مسودة مرجع باستخدام البيانات المدخلة. راجع تفاصيل المصدر ومتطلبات نمط التوثيق يدويًا.',
 'Export selectable text to an editable XLSX using approximate horizontal spacing and rows. Review columns; scans require OCR. All cells are text.':'صدّر النص القابل للتحديد إلى XLSX قابل للتحرير بصفوف وأعمدة تقريبية. راجع الأعمدة؛ الملفات الممسوحة تحتاج OCR. كل الخلايا نصية.',
 'Export selectable PDF text to an editable DOCX. This beta does not preserve tables, images or the original layout. Scanned files require OCR.':'صدّر النص القابل للتحديد إلى DOCX قابل للتحرير. لا تحفظ النسخة التجريبية الجداول والصور والتنسيق الأصلي. الملفات الممسوحة تحتاج OCR.',
 'Convert selectable PDF text to page-separated Markdown locally. Does not reconstruct tables, images or original headings; scanned documents require OCR.':'حوّل النص القابل للتحديد إلى Markdown مقسم حسب الصفحات محليًا. لا يعيد بناء الجداول والصور والعناوين الأصلية؛ الملفات الممسوحة تحتاج OCR.',
 'Beta • Local processing • No account required.':'نسخة تجريبية • معالجة محلية • لا يتطلب حسابًا.',
 'Inputs are processed in your browser; this page does not submit them to a server.':'تُعالج المدخلات داخل متصفحك ولا تُرسلها هذه الصفحة إلى خادم.',
 'Your text':'النص','Reference text':'النص المرجعي','Select PDF (15 MB, 100 pages maximum)':'اختر PDF (حتى ١٥ ميجابايت و١٠٠ صفحة)',
 'Author (formatted as required)':'المؤلف (بالتنسيق المطلوب)','Title':'العنوان','Publication year':'سنة النشر','Publisher or website':'الناشر أو الموقع','Source URL':'رابط المصدر','Draft style':'نمط المسودة',
 'APA-like':'مشابه لـ APA','MLA-like':'مشابه لـ MLA','More beta tools':'المزيد من الأدوات التجريبية',
 'Enter text first.':'أدخل نصًا أولًا.','Maximum 100,000 characters per input.':'الحد الأقصى ١٠٠ ألف حرف لكل مدخل.',
 'Both texts must contain at least five words.':'يجب أن يحتوي كل نص على خمس كلمات على الأقل.',
 'Title is required.':'العنوان مطلوب.','Enter a four-digit publication year.':'أدخل سنة نشر من أربعة أرقام.','Enter a valid HTTP(S) URL.':'أدخل رابط HTTP(S) صالحًا.',
 'Choose a PDF up to 15 MB.':'اختر ملف PDF حتى ١٥ ميجابايت.','The beta supports up to 100 pages.':'تدعم النسخة التجريبية حتى ١٠٠ صفحة.',
 'Extracting text locally…':'جارٍ استخراج النص محليًا…','Extracting editable text locally…':'جارٍ استخراج النص القابل للتحرير محليًا…','Extracting approximate rows and columns locally…':'جارٍ استخراج الصفوف والأعمدة التقريبية محليًا…',
 'Word export engine unavailable. Reload the page.':'محرك تصدير Word غير متاح. أعد تحميل الصفحة.','Excel export engine unavailable.':'محرك تصدير Excel غير متاح.',
 'Some pages contain no selectable text. Run OCR for those pages and review the output.':'بعض الصفحات لا تحتوي على نص قابل للتحديد. استخدم OCR لهذه الصفحات وراجع الناتج.',
 'Done. Review the output before use.':'تم. راجع الناتج قبل الاستخدام.','Processing failed.':'تعذرت المعالجة.','Copy unavailable. Select the result manually.':'النسخ غير متاح. حدد الناتج وانسخه يدويًا.',
 'Words: ':'الكلمات: ','Characters (trimmed): ':'الحروف (بعد إزالة المسافات الطرفية): ','Sentences (estimated): ':'الجمل (تقديريًا): ','Paragraphs: ':'الفقرات: ','Reading time (at 200 words/min): ':'وقت القراءة (٢٠٠ كلمة/دقيقة): ',' min':' دقيقة','Average words per sentence: ':'متوسط كلمات الجملة: ',
 'These descriptive metrics do not measure writing quality or AI authorship.':'هذه المؤشرات الوصفية لا تقيس جودة الكتابة أو هوية مؤلف النص.',
 'Source phrase overlap: ':'تداخل عبارات النص: ','Jaccard overlap: ':'تشابه جاكارد: ','Shared unique five-word phrases: ':'العبارات الخماسية الفريدة المشتركة: ',' of ':' من ',' source phrases':' عبارة مصدرية','Examples (up to 30):':'أمثلة (حتى ٣٠):',
 'Only the two supplied texts were compared. No web/database search. Overlap is not proof of plagiarism.':'تمت مقارنة النصين المدخلين فقط. لا يوجد بحث على الإنترنت أو في قواعد البيانات. التشابه ليس دليلًا على الانتحال.',
 'Draft citation only; verify against the source and the required style guide.':'مسودة مرجع فقط؛ راجع المصدر ودليل نمط التوثيق المطلوب.',
 'Try local writing and document utilities during beta testing.':'جرّب أدوات الكتابة والمستندات خلال المرحلة التجريبية.',
 'Plagiarism Checker (Wikipedia beta)':'فحص المصادر (ويكيبيديا فقط، تجريبي)','Check sampled phrases against a limited public source corpus.':'افحص عينة عبارات مقابل مجموعة محدودة من المصادر العامة.',
 'PDF utilities':'أدوات PDF','AI tools — limited beta':'أدوات الذكاء الاصطناعي — نسخة تجريبية محدودة','Visual PDF Comparison':'مقارنة PDF بصريًا','Compare two rendered pages and download a difference image.':'قارن صفحتين بصريًا ونزّل صورة الاختلافات.',
 'Import text from PDF, DOCX or TXT (optional)':'استيراد نص من PDF أو DOCX أو TXT (اختياري)',
 'Import text':'استيراد النص','Privacy policy':'سياسة الخصوصية',
 'Files are read locally; scanned PDFs need OCR. DOCX import extracts main body text only. Import does not send text to AI.':'تُقرأ الملفات محليًا؛ تحتاج ملفات PDF الممسوحة إلى OCR. يُستخرج متن مستند DOCX فقط. لا يرسل الاستيراد النص إلى الذكاء الاصطناعي.',
 'Replace the current text with imported text?':'هل تريد استبدال النص الحالي بالنص المستورد؟',
 'Reading the file locally…':'جارٍ قراءة الملف محليًا…','Text imported locally. Review it before submitting.':'تم استيراد النص محليًا. راجعه قبل الإرسال.',
 'Choose a PDF, DOCX or TXT file up to 10 MB.':'اختر ملف PDF أو DOCX أو TXT حتى ١٠ ميجابايت.',
 'PDF import supports up to 50 pages.':'يدعم الاستيراد حتى ٥٠ صفحة.',
 'Imported text is too long. Choose a shorter document.':'النص المستورد طويل جدًا. اختر مستندًا أقصر.',
 'Choose a PDF, DOCX or UTF-8 TXT file.':'اختر ملف PDF أو DOCX أو TXT بترميز UTF-8.',
 'Invalid or unsupported DOCX file.':'ملف DOCX غير صالح أو غير مدعوم.',
 'No selectable text found. Run OCR first.':'لم يتم العثور على نص قابل للتحديد. استخدم OCR أولًا.',
 'Import failed.':'تعذر الاستيراد.',
 'Writing & PDF beta':'أدوات الكتابة وPDF التجريبية','Writing & PDF Suite':'مجموعة أدوات الكتابة وPDF',
 'AI Humanizer':'تحسين الأسلوب الطبيعي','Grammar Checker':'التدقيق اللغوي','Paraphrasing Tool':'إعادة الصياغة','Text Summarizer':'تلخيص النص','Text Expander':'توسيع النص','Text Shortener':'اختصار النص','AI Translator':'الترجمة بالذكاء الاصطناعي',
 'Improve natural wording and clarity without changing facts.':'حسّن الصياغة والوضوح دون تغيير الحقائق.',
 'Correct spelling, grammar and punctuation.':'صحّح الإملاء والقواعد وعلامات الترقيم.',
 'Rewrite text while retaining the original meaning.':'أعد صياغة النص مع الحفاظ على المعنى الأصلي.',
 'Summarize the supplied text.':'لخّص النص المدخل.',
 'Develop explanations without inventing facts.':'وسّع الشرح دون اختلاق حقائق.',
 'Reduce wording while retaining key information.':'اختصر النص مع الاحتفاظ بالمعلومات الأساسية.',
 'Translate text into a selected target language.':'ترجم النص إلى اللغة المختارة.',
 'AI beta • Limited daily availability.':'ذكاء اصطناعي تجريبي • استخدام يومي محدود.',
 'Submitted text is sent to Cloudflare only after explicit consent.':'يُرسل النص إلى Cloudflare بعد موافقتك الصريحة فقط.',
 'Your text (up to 3,000 characters)':'النص (حتى ٣٠٠٠ حرف)',
 'Style':'الأسلوب','Target language':'لغة الترجمة','Run':'ابدأ','Copy':'نسخ','Download':'تنزيل','Result':'النتيجة',
 'I consent to sending the supplied text to Cloudflare Workers AI. Avoid sensitive information.':'أوافق على إرسال النص إلى Cloudflare Workers AI. تجنب إدخال المعلومات الحساسة.',
 'natural':'طبيعي','academic':'أكاديمي','professional':'مهني','casual':'غير رسمي','formal':'رسمي',
 'English':'الإنجليزية','Arabic':'العربية','French':'الفرنسية','German':'الألمانية','Spanish':'الإسبانية',
 'Theme':'المظهر','Interface language':'لغة الواجهة','System':'النظام','Light':'فاتح','Dark':'داكن',
 'Checking service availability…':'جارٍ التحقق من توفر الخدمة…','AI service available.':'خدمة الذكاء الاصطناعي متاحة.',
 'AI service is not enabled yet. No text will be sent.':'الخدمة غير متاحة حاليًا. لن يُرسل النص.',
 'Enter 1–3,000 characters.':'أدخل من حرف واحد إلى ٣٠٠٠ حرف.',
 'Confirm consent before submitting.':'أكّد موافقتك قبل الإرسال.','Processing…':'جارٍ المعالجة…',
 'Review the output for factual accuracy.':'راجع النتيجة للتأكد من صحة المعلومات.',
 'Copied.':'تم النسخ.','Select the result manually.':'حدد النتيجة وانسخها يدويًا.',
 'Daily usage limit reached.':'تم بلوغ حد الاستخدام اليومي.','AI provider temporarily unavailable.':'خدمة الذكاء الاصطناعي غير متاحة مؤقتًا.',
 'Incomplete AI result. Try a shorter input.':'النتيجة غير مكتملة. جرّب نصًا أقصر.',
 'Writing AI is not enabled.':'الخدمة غير متاحة حاليًا.','Usage budget unavailable.':'تعذّر التحقق من ميزانية الاستخدام.',
 'Client verification unavailable.':'تعذّر التحقق من العميل.','No valid result returned.':'لم تُرجع الخدمة نتيجة صالحة.','Request failed.':'تعذّر تنفيذ الطلب.',
 'Request timed out. Check your connection and try later.':'انتهت مهلة الطلب. تحقق من الاتصال وحاول لاحقًا.'
};
const supported=['en','ar','fr','es'];
let lang=localized?read('docmivo.language','en'):'en';if(!supported.includes(lang))lang='en';
const original=new Map();
const shellWords={Tools:['الأدوات','Outils','Herramientas'],Guides:['الأدلة','Guides','Guías'],Account:['الحساب','Compte','Cuenta'],Pricing:['الأسعار','Tarifs','Precios'],About:['عن الموقع','À propos','Acerca de'],Privacy:['الخصوصية','Confidentialité','Privacidad'],Contact:['تواصل معنا','Contact','Contacto']};
const shellNodes=[...document.querySelectorAll('.dm-global-links a,.dm-global-footer a')].map(el=>[el,el.textContent]);
const themeToggle=document.getElementById('writing-theme-toggle');
function translate(s){const local=localPdfLocales.get(s);if(local&&lang!=='en')return local[['ar','fr','es'].indexOf(lang)]||s;return lang==='ar'?(Object.hasOwn(dict,s)?dict[s]:s):lang==='fr'||lang==='es'?(writingInternational.get(s)?.[lang==='fr'?0:1]||s):s}
export function writingMessage(s){return translate(s)}
function setLanguage(next,persist){
 lang=supported.includes(next)?next:'en';if(persist)save('docmivo.language',lang);
 root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
 for(const [node,source] of original)node.nodeValue=source.replace(source.trim(),translate(source.trim()));
 if(languageControl)languageControl.value=lang;
 for(const [el,source] of shellNodes){el.textContent=lang==='en'?source:shellWords[source]?.[['ar','fr','es'].indexOf(lang)]||source;}
 if(languageControl)languageControl.setAttribute('aria-label',translate('Interface language'));
 applyTheme();
 document.dispatchEvent(new CustomEvent('writing:languagechange'));
}
function applyTheme(){root.dataset.theme=theme==='system'?(media.matches?'dark':'light'):theme;root.dataset.themePreference=theme;if(themeControl)themeControl.value=theme;if(themeToggle){themeToggle.textContent=theme==='system'?'◐':root.dataset.theme==='dark'?'☀':'☾';themeToggle.setAttribute('aria-label',translate('Theme')+': '+translate(theme==='system'?'System':theme==='dark'?'Dark':'Light'));themeToggle.title=themeToggle.getAttribute('aria-label');themeToggle.setAttribute('aria-pressed',String(root.dataset.theme==='dark'));}}
if(themeControl){themeControl.addEventListener('change',()=>{theme=themeControl.value;save('docmivo.theme',theme);applyTheme()});}
if(themeToggle)themeToggle.addEventListener('click',()=>{themeControl.value=theme==='system'?'dark':theme==='dark'?'light':'system';themeControl.dispatchEvent(new Event('change'));});
media.addEventListener('change',()=>{if(theme==='system')applyTheme()});applyTheme();
if(localized){
 // Snapshot only static known text; never traverse entered text, results or dynamic statuses.
 const walker=document.createTreeWalker(document.querySelector('.writing-wrap'),NodeFilter.SHOW_TEXT);
 let node;while((node=walker.nextNode())){if(!node.parentElement.closest('textarea,pre,#status,#result,#import-status,#writing-language')&&(Object.hasOwn(dict,node.nodeValue.trim())||writingInternational.has(node.nodeValue.trim())||localPdfLocales.has(node.nodeValue.trim())))original.set(node,node.nodeValue);}
 languageControl.addEventListener('change',()=>setLanguage(languageControl.value,true));setLanguage(lang,false);
}
window.DocMivoLocaleReady?.();
