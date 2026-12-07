import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dist=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
export const tools=[
 ['word-counter','Word Counter','Count words, characters, sentences and paragraphs in pasted text. Reading time assumes 200 words per minute.'],
 ['readability-checker','Readability Checker','Review sentence length and paragraph counts in any language. These are descriptive metrics, not a validated readability grade.'],
 ['text-similarity','Text Similarity Checker','Compare two supplied texts using shared five-word phrases. This is not an internet plagiarism search or proof of misconduct.'],
 ['citation-generator','Citation Generator','Format a draft reference for a simple web or publication source using supplied metadata. Verify details and style requirements manually.'],
 ['pdf-to-word','PDF to Word (text only)','Export selectable PDF text to an editable DOCX. This beta does not preserve tables, images or the original layout. Scanned files require OCR.'],
 ['pdf-to-markdown','PDF to Markdown','Convert selectable PDF text to page-separated Markdown locally. Does not reconstruct tables, images or original headings; scanned documents require OCR.']
];
const field=(id,label,content)=>'<label for="'+id+'">'+label+'</label>'+content;
const textarea=id=>'<textarea id="'+id+'" maxlength="100000" dir="auto"></textarea>';
function controls(slug){
 if(['pdf-to-markdown','pdf-to-word'].includes(slug))return field('file','Select PDF (15 MB, 100 pages maximum)','<input id="file" type="file" accept=".pdf,application/pdf">');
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
export function buildWritingSuite(output=dist){
 for(const [slug,title,task,desc] of aiTools){
  const dir=path.join(output,'tools',slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),aiPage(slug,title,task,desc));
 }
 for(const [slug,title,desc] of tools){
  const dir=path.join(output,'tools',slug);fs.mkdirSync(dir,{recursive:true});
  const body=controls(slug)+'<div><button class="btn btn-primary" id="run">Run</button><button class="btn btn-ghost" id="copy" disabled>Copy</button><button class="btn btn-ghost" id="download" disabled>Download</button></div><p id="status" role="status" aria-live="polite"></p><h2>Result</h2><pre id="result" dir="auto" tabindex="0"></pre><p><a href="/tools/writing-suite">More beta tools</a></p>';
  fs.writeFileSync(path.join(dir,'index.html'),page(slug,title,desc,body,slug).replace('</head>',(slug==='pdf-to-word'?'<script src="/assets/js/vendor/jszip.min.js" defer></script>':'')+'</head>'));
 }
 const hub=path.join(output,'tools/writing-suite');fs.mkdirSync(hub,{recursive:true});
 fs.writeFileSync(path.join(hub,'index.html'),page('writing-suite','Writing &amp; PDF Suite','Try local writing and document utilities during beta testing.','<div class="writing-grid">'+tools.map(([slug,title,desc])=>'<article class="writing-card"><h2><a href="/tools/'+slug+'">'+title+'</a></h2><p>'+desc+'</p></article>').join('')+'</div><h2>AI tools — activation pending</h2><div class="writing-grid">'+aiTools.map(([slug,title,task,desc])=>'<article class="writing-card"><h3><a href="/tools/'+slug+'">'+title+'</a></h3><p>'+desc+'</p></article>').join('')+'</div>'));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildWritingSuite();
