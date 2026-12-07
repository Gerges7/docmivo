// Shared preferences, without reading or storing any document content.
const root=document.documentElement;
function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
const media=matchMedia('(prefers-color-scheme: dark)');
let theme=read('docmivo.theme','system');if(!['system','light','dark'].includes(theme))theme='system';
const languageControl=document.getElementById('writing-language'),themeControl=document.getElementById('writing-theme');
const ai=Boolean(document.body.dataset.aiTask);
const dict={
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
let lang=ai&&read('docmivo.language','en')==='ar'?'ar':'en';
const original=new Map();
function translate(s){return lang==='ar'?(dict[s]||s):s}
export function writingMessage(s){return translate(s)}
function setLanguage(next,persist){
 lang=next==='ar'?'ar':'en';if(persist)save('docmivo.language',lang);
 root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
 for(const [node,source] of original)node.nodeValue=source.replace(source.trim(),translate(source.trim()));
 if(languageControl)languageControl.value=lang;
 document.dispatchEvent(new CustomEvent('writing:languagechange'));
}
function applyTheme(){root.dataset.theme=theme==='system'?(media.matches?'dark':'light'):theme;root.dataset.themePreference=theme;if(themeControl)themeControl.value=theme}
if(themeControl){themeControl.addEventListener('change',()=>{theme=themeControl.value;save('docmivo.theme',theme);applyTheme()});}
media.addEventListener('change',()=>{if(theme==='system')applyTheme()});applyTheme();
if(ai&&languageControl){
 // Snapshot only static known text; never traverse entered text, results or dynamic statuses.
 const walker=document.createTreeWalker(document.querySelector('.writing-wrap'),NodeFilter.SHOW_TEXT);
 let node;while((node=walker.nextNode())){if(!node.parentElement.closest('textarea,pre,#status,#result,#import-status')&&Object.hasOwn(dict,node.nodeValue.trim()))original.set(node,node.nodeValue);}
 languageControl.addEventListener('change',()=>setLanguage(languageControl.value,true));setLanguage(lang,false);
}
