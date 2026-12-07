import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dist=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
export const tools=[
 ['word-counter','Word Counter','Count words, characters, sentences and paragraphs in pasted text. Reading time assumes 200 words per minute.'],
 ['readability-checker','Readability Checker','Review sentence length and paragraph counts in any language. These are descriptive metrics, not a validated readability grade.'],
 ['text-similarity','Text Similarity Checker','Compare two supplied texts using shared five-word phrases. This is not an internet plagiarism search or proof of misconduct.'],
 ['citation-generator','Citation Generator','Format a draft reference for a simple web or publication source using supplied metadata. Verify details and style requirements manually.'],
 ['pdf-to-excel','PDF to Excel (approximate rows)','Export selectable text to an editable XLSX using approximate horizontal spacing and rows. Review columns; scans require OCR. All cells are text.'],
 ['pdf-to-word','PDF to Word (text only)','Export selectable PDF text to an editable DOCX. This beta does not preserve tables, images or the original layout. Scanned files require OCR.'],
 ['pdf-to-markdown','PDF to Markdown','Convert selectable PDF text to page-separated Markdown locally. Does not reconstruct tables, images or original headings; scanned documents require OCR.']
];
const field=(id,label,content)=>'<label for="'+id+'">'+label+'</label>'+content;
const textarea=id=>'<textarea id="'+id+'" maxlength="100000" dir="auto"></textarea>';
function controls(slug){
 if(['pdf-to-markdown','pdf-to-word','pdf-to-excel'].includes(slug))return field('file','Select PDF (15 MB, 100 pages maximum)','<input id="file" type="file" accept=".pdf,application/pdf">');
 if(slug==='citation-generator')return [['author','Author (formatted as required)'],['title','Title'],['year','Publication year'],['publisher','Publisher or website'],['url','Source URL']].map(([id,label])=>field(id,label,'<input id="'+id+'" maxlength="500" dir="auto">')).join('')+field('style','Draft style','<select id="style"><option value="apa">APA-like</option><option value="mla">MLA-like</option></select>');
 return field('source','Your text',textarea('source'))+(slug==='text-similarity'?field('reference','Reference text',textarea('reference')):'');
}
function page(slug,title,description,body,mode=''){
 return '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>'+title+' | DocMivo</title><meta name="description" content="'+description+'"><link rel="canonical" href="https://getdocmivo.com/tools/'+slug+'"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/writing-suite.css"><link rel="icon" href="/favicon.svg"></head><body data-writing-mode="'+mode+'"><main class="writing-wrap"><nav aria-label="Breadcrumb"><a href="/">DocMivo</a> / <a href="/tools/writing-suite">Writing &amp; PDF beta</a></nav><h1>'+title+'</h1><p>'+description+'</p><p><strong>Beta • Local processing • No account required.</strong> Inputs are processed in your browser; this page does not submit them to a server.</p>'+body+'</main>'+(mode?'<script type="module" src="/assets/js/writing-suite.mjs"></script>':'')+'</body></html>';
}
export const aiTools=[
 ['ai-humanizer','AI Humanizer','humanize','Improve natural wording and clarity without changing facts.'],
 ['grammar-checker','Grammar Checker','grammar','Correct spelling, grammar and punctuation.'],
 ['paraphrasing-tool','Paraphrasing Tool','paraphrase','Rewrite text while retaining the original meaning.'],
 ['text-summarizer','Text Summarizer','summarize','Summarize the supplied text.'],
 ['text-expander','Text Expander','expand','Develop explanations without inventing facts.'],
 ['text-shortener','Text Shortener','shorten','Reduce wording while retaining key information.'],
 ['ai-translator','AI Translator','translate','Translate text into a selected target language.']
];
function aiPage(slug,title,task,description){
 const body=field('source','Your text (up to 3,000 characters)','<textarea id="source" maxlength="3000" dir="auto"></textarea>')+
 field('style','Style','<select id="style"><option>natural</option><option>academic</option><option>professional</option><option>casual</option><option>formal</option></select>')+
 (task==='translate'?field('language','Target language','<select id="language"><option>English</option><option>Arabic</option><option>French</option><option>German</option><option>Spanish</option></select>'):'')+
 '<label><input id="consent" type="checkbox"> I consent to sending the supplied text to Cloudflare Workers AI. Avoid sensitive information.</label><button id="run" class="btn btn-primary" disabled>Run</button><button id="copy" class="btn btn-ghost" disabled>Copy</button><p id="status" role="status">Checking service availability…</p><h2>Result</h2><pre id="result" dir="auto"></pre>';
 return page(slug,title,description,body).replace('data-writing-mode=""','data-ai-task="'+task+'"').replace('<strong>Beta • Local processing • No account required.</strong> Inputs are processed in your browser; this page does not submit them to a server.','<strong>AI beta • Provider activation required.</strong> Submitted text is sent to Cloudflare only after explicit consent.').replace('</body>','<script type="module" src="/assets/js/writing-ai.mjs"></script></body>');
}
export const localPdfTools=[
 ['pdf-forms-builder','PDF Forms Builder (beta)','Add actual editable text fields and checkboxes to unrotated PDF pages. Coordinates are measured in points from the top-left. Existing form fields are preserved.','<label for="file">PDF</label><input id="file" type="file" accept=".pdf,application/pdf"><label for="fields">One field per line: type,name,page,x,y,width,height</label><textarea id="fields" placeholder="text,full_name,1,30,80,200,25&#10;checkbox,agree,1,30,130,20,20"></textarea><p>Types: text or checkbox. Page numbers start at 1. One point is 1/72 inch. Use unique English field names; rotated pages are unsupported.</p>'],
 ['scan-to-pdf','Scan to PDF (image capture)','Take a photo using a supported mobile camera picker or choose existing photos and combine them into a local A4 PDF. Rotation applies to all photos; perspective correction is not implemented.','<label for="images">Select photos</label><input id="images" type="file" accept="image/jpeg,image/png,image/webp" multiple><label for="camera">Take a photo (optional, supported mobile devices)</label><input id="camera" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"><label for="rotation">Rotate all pages</label><select id="rotation"><option value="0">None</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select>'],
 ['pdf-workflow-builder','PDF Workflow Builder','Run up to three ordered operations locally on one PDF. Metadata clearing only changes common document information fields.','<label for="file">PDF</label><input id="file" type="file" accept=".pdf,application/pdf">'+[1,2,3].map(n=>'<label for="step'+n+'">Operation '+n+'</label><select class="workflow-step" id="step'+n+'"><option value="">Skip</option><option value="rotate90">Rotate 90°</option><option value="rotate180">Rotate 180°</option><option value="reverse">Reverse pages</option><option value="remove-metadata">Clear common metadata</option></select>').join('')],
 ['redact-pdf','Redact PDF (raster beta)','Black out selected regions and rebuild all pages as images, removing original text and document objects. Review all marks: no automatic detection, selectable text or vector preservation.','<label for="file">PDF (30 pages maximum)</label><input id="file" type="file" accept=".pdf,application/pdf"><button class="btn" id="load">Load and preview</button><label for="page">Page</label><input type="number" id="page" min="1" value="1"><canvas id="preview" width="1" height="1" style="max-width:100%;height:auto;touch-action:none;border:1px solid gray"></canvas><label for="regions">Regions (page,x,y,width,height, percentages; drag on preview or edit)</label><textarea id="regions"></textarea><label><input type="checkbox" id="confirm"> I reviewed all affected pages and understand that output is image-only.</label>']
];
export function buildWritingSuite(output=dist){
 const plagiarism=path.join(output,'tools/plagiarism-checker');fs.mkdirSync(plagiarism,{recursive:true});
 const sourceBody='<label for="source">Text (16–1,000 words)</label><textarea id="source" maxlength="12000" dir="auto"></textarea><label for="language">Wikipedia edition</label><select id="language"><option value="en">English</option><option value="ar">Arabic</option></select><h2>Excerpts to be sent</h2><pre id="samples" dir="auto"></pre><label><input type="checkbox" id="consent"> I consent to sending these excerpts directly to Wikipedia for search. Do not submit confidential text.</label><button id="run" class="btn btn-primary">Check sources</button><button id="download" class="btn btn-ghost" disabled>Download report</button><p id="status" role="status"></p><h2>Verified results</h2><div id="result" dir="auto"></div>';
 const sourcePage=page('plagiarism-checker','Plagiarism Checker (Wikipedia scope)','Check up to three sampled eight-word phrases against retrieved Wikipedia article text. No search of the wider web, academic databases or student submissions. No overall plagiarism percentage.',sourceBody).replace('<strong>Beta • Local processing • No account required.</strong> Inputs are processed in your browser; this page does not submit them to a server.','<strong>Limited beta • No account required.</strong> Selected excerpts are sent to Wikipedia only with consent; a missing match does not establish originality.').replace('</body>','<script type="module" src="/assets/js/plagiarism-ui.mjs"></script></body>');
 fs.writeFileSync(path.join(plagiarism,'index.html'),sourcePage);
 for(const [slug,title,desc,controls] of localPdfTools){
  const dir=path.join(output,'tools',slug);fs.mkdirSync(dir,{recursive:true});
  const html=page(slug,title,desc,controls+'<button class="btn btn-primary" id="run" '+(slug==='redact-pdf'?'disabled':'')+'>Create PDF</button><p role="status" id="status"></p>').replace('data-writing-mode=""','data-pdf-mode="'+slug+'"').replace('</head>','<script src="/assets/js/vendor/pdf-lib.min.js" defer></script></head>').replace('</body>','<script type="module" src="/assets/js/local-pdf-suite.mjs"></script></body>');
  fs.writeFileSync(path.join(dir,'index.html'),html);
 }
 for(const [slug,title,task,desc] of aiTools){
  const dir=path.join(output,'tools',slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),aiPage(slug,title,task,desc));
 }
 for(const [slug,title,desc] of tools){
  const dir=path.join(output,'tools',slug);fs.mkdirSync(dir,{recursive:true});
  const body=controls(slug)+'<div><button class="btn btn-primary" id="run">Run</button><button class="btn btn-ghost" id="copy" disabled>Copy</button><button class="btn btn-ghost" id="download" disabled>Download</button></div><p id="status" role="status" aria-live="polite"></p><h2>Result</h2><pre id="result" dir="auto" tabindex="0"></pre><p><a href="/tools/writing-suite">More beta tools</a></p>';
  fs.writeFileSync(path.join(dir,'index.html'),page(slug,title,desc,body,slug).replace('</head>',(['pdf-to-word','pdf-to-excel'].includes(slug)?'<script src="/assets/js/vendor/jszip.min.js" defer></script>':'')+'</head>'));
 }
 const hub=path.join(output,'tools/writing-suite');fs.mkdirSync(hub,{recursive:true});
 fs.writeFileSync(path.join(hub,'index.html'),page('writing-suite','Writing &amp; PDF Suite','Try local writing and document utilities during beta testing.','<div class="writing-grid">'+tools.map(([slug,title,desc])=>'<article class="writing-card"><h2><a href="/tools/'+slug+'">'+title+'</a></h2><p>'+desc+'</p></article>').join('')+'<article class="writing-card"><h2><a href="/tools/plagiarism-checker">Plagiarism Checker (Wikipedia beta)</a></h2><p>Check sampled phrases against a limited public source corpus.</p></article></div><h2>PDF utilities</h2><div class="writing-grid">'+localPdfTools.map(([slug,title,desc])=>'<article class="writing-card"><h3><a href="/tools/'+slug+'">'+title+'</a></h3><p>'+desc+'</p></article>').join('')+'</div><h2>AI tools — activation pending</h2><div class="writing-grid">'+aiTools.map(([slug,title,task,desc])=>'<article class="writing-card"><h3><a href="/tools/'+slug+'">'+title+'</a></h3><p>'+desc+'</p></article>').join('')+'</div>'));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildWritingSuite();
