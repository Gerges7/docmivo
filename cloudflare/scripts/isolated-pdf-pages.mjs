import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const PAGE_TOOLS={
 'extract-pages':['استخراج صفحات PDF','pageRanges'],
 'rotate-pdf':['تدوير PDF','rotation'],
 'delete-pages':['حذف صفحات PDF','pageRanges'],
 'reorder-pages':['ترتيب صفحات PDF','pageOrder'],
 'split-pdf':['تقسيم PDF','pageRanges']
};
function extractPageWorkspace(html,slug){
 const config=PAGE_TOOLS[slug];if(!config||!Object.hasOwn(PAGE_TOOLS,slug))throw Error('Unknown page tool');
 const [title,field]=config;
 const start=html.indexOf('<div class="workspace">');
 if(start<0)throw Error('Missing workspace '+slug);
 const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;
 let depth=0,end=0,m;
 while((m=tags.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
 if(!end)throw Error('Unbalanced workspace '+slug);
 const workspace=html.slice(start,end);
 for(const id of ['fileInput','dropzone','fileList','controls','runTool','status',field])if(!workspace.includes('id="'+id+'"'))throw Error('Missing '+slug+' control '+id);
 if(/<script\b|<iframe\b|<form\b|\bon\w+\s*=/i.test(workspace))throw Error('Unexpected executable content');
 return {start,end,workspace,title};
}
export function makePageWorkspace(html,slug){
 const {workspace,title}=extractPageWorkspace(html,slug);
 const split=slug==='split-pdf';
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+' — معالجة معزولة | DocMivo</title><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><script src="/assets/js/isolated-theme.js"></script><style>body{margin:0;padding:12px}.workspace{margin:0;max-width:100%}.file-row .name{overflow-wrap:anywhere}</style></head><body data-page-tool="'+slug+'"><h1>'+title+'</h1><p>ملف PDF واحد، حتى 100 MiB و5000 صفحة. المعالجة محلية ولا تتطلب رفع الملف.</p>'+(split?'<p>حتى 500 ملف ناتج و5000 صفحة منسوخة إجمالًا و250 MiB قبل ضغط ZIP. اترك النطاق فارغًا لتقسيم كل صفحة ضمن هذه الحدود.</p>':'')+workspace+'<script src="/assets/js/vendor/pdf-lib.min.js"></script>'+(split?'<script src="/assets/js/vendor/jszip.min.js"></script>':'')+'<script src="/assets/js/isolated-pdf-pages.js"></script></body></html>';
}
export function makePageAdShell(html,slug){
 const {start,end,title}=extractPageWorkspace(html,slug);
 const frame='<section aria-label="مساحة معالجة PDF المعزولة"><p>ملف PDF واحد حتى 100 MiB و5000 صفحة. <a href="/isolated-tools/'+slug+'">افتح مساحة المعالجة بدون إعلانات</a>. احفظ النتيجة قبل تغيير إعدادات الخصوصية لأن الصفحة قد تُعاد تحميلها. '+(slug==='split-pdf'?'الحد 500 ملف ناتج و5000 صفحة منسوخة و250 MiB قبل ضغط ZIP.':'')+'</p><iframe title="'+title+' — معالجة محلية" src="/isolated-tools/'+slug+'" sandbox="allow-scripts allow-forms allow-downloads" referrerpolicy="no-referrer" class="dm-isolated-image-frame" style="display:block;width:100%;height:680px;border:0"></iframe></section><style>@media(max-width:760px){.dm-isolated-image-frame{height:900px!important}}</style>';
 let shell=html.slice(0,start)+frame+html.slice(end);
 shell=shell.replace(/<script\b[^>]*src=["'][^"']*(?:pdf-lib(?:\.min)?|pdf(?:\.min)?|jszip(?:\.min)?|tool-engine\.v14|ads\.v14)\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi,'');
 if(/id="fileInput"|id="runTool"|tool-engine\.v14\.js/.test(shell))throw Error('Processing leaked into shell '+slug);
 if(!shell.includes('</main>')||!shell.includes('</body>'))throw Error('Missing editorial boundary '+slug);
 const banner='<div class="dm-ad-slot" data-ad-placement="isolatedTool" aria-label="مساحة إعلانية" style="margin:40px auto 24px"></div>';
 return shell.replace('</main>',banner+'</main>').replace('</body>','<script defer src="/assets/js/monetization.js?v=4"></script></body>');
}
export function buildPageWorkspaces(dist){
 if(!fs.existsSync(path.join(dist,'assets/js/vendor/pdf-lib.min.js')))throw Error('Local PDF library must be built first');
 const jszipRoot=path.resolve('node_modules/jszip');
 const library=path.join(jszipRoot,'dist/jszip.min.js');
 const license=['LICENSE.markdown','LICENSE.md','LICENSE','LICENSE.txt'].map(name=>path.join(jszipRoot,name)).find(name=>fs.existsSync(name));
 if(!fs.existsSync(library)||!license)throw Error('Pinned JSZip distribution or license missing');
 const vendor=path.join(dist,'assets/js/vendor');
 fs.copyFileSync(library,path.join(vendor,'jszip.min.js'));
 fs.copyFileSync(license,path.join(vendor,'LICENSE-JSZIP.txt'));
 fs.mkdirSync(path.join(dist,'isolated-tools'),{recursive:true});
 fs.mkdirSync(path.join(dist,'ad-tool-shells'),{recursive:true});
 for(const slug of Object.keys(PAGE_TOOLS)){
  const html=fs.readFileSync(path.join(dist,'tools',slug,'index.html'),'utf8');
  fs.writeFileSync(path.join(dist,'isolated-tools',slug+'.html'),makePageWorkspace(html,slug));
  fs.writeFileSync(path.join(dist,'ad-tool-shells',slug+'.html'),makePageAdShell(html,slug));
 }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildPageWorkspaces(path.resolve('dist'));
