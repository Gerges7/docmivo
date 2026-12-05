import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const PAGE_TOOLS={
 'extract-pages':['استخراج صفحات PDF','pageRanges'],
 'rotate-pdf':['تدوير PDF','rotation'],
 'delete-pages':['حذف صفحات PDF','pageRanges'],
 'reorder-pages':['ترتيب صفحات PDF','pageOrder']
};
export function makePageWorkspace(html,slug){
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
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+' — معالجة معزولة | DocMivo</title><link rel="stylesheet" href="/assets/css/styles.css"><style>body{margin:0;padding:12px}.workspace{margin:0;max-width:100%}.file-row .name{overflow-wrap:anywhere}</style></head><body data-page-tool="'+slug+'"><h1>'+title+'</h1><p>ملف PDF واحد، حتى 100 MiB و5000 صفحة. المعالجة محلية ولا تتطلب رفع الملف.</p>'+workspace+'<script src="/assets/js/vendor/pdf-lib.min.js"></script><script src="/assets/js/isolated-pdf-pages.js"></script></body></html>';
}
export function buildPageWorkspaces(dist){
 if(!fs.existsSync(path.join(dist,'assets/js/vendor/pdf-lib.min.js')))throw Error('Local PDF library must be built first');
 fs.mkdirSync(path.join(dist,'isolated-tools'),{recursive:true});
 for(const slug of Object.keys(PAGE_TOOLS)){
  const html=fs.readFileSync(path.join(dist,'tools',slug,'index.html'),'utf8');
  fs.writeFileSync(path.join(dist,'isolated-tools',slug+'.html'),makePageWorkspace(html,slug));
 }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildPageWorkspaces(path.resolve('dist'));
