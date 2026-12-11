import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export function makeTextWorkspace(html){
 const start=html.indexOf('<div class="workspace">');
 if(start<0)throw Error('Missing Extract Text workspace');
 const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;
 let depth=0,end=0,m;
 while((m=tags.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(depth===0){end=tags.lastIndex;break;}}
 if(!end)throw Error('Unbalanced workspace');
 const workspace=html.slice(start,end);
 for(const id of ['fileInput','dropzone','fileList','controls','runTool','status'])if(!workspace.includes('id="'+id+'"'))throw Error('Missing control '+id);
 if(/<script\b|<iframe\b|<form\b|\bon\w+\s*=/i.test(workspace))throw Error('Unexpected executable content');
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>استخراج النص من PDF — معالجة معزولة | DocMivo</title><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><script src="/assets/js/isolated-theme.js"></script><style>body{margin:0;padding:12px}.workspace{margin:0;max-width:100%}.file-row .name{overflow-wrap:anywhere}</style></head><body><h1>استخراج النص من PDF</h1><p>المعالجة محلية. الحد 50 MiB و500 صفحة. هذه الأداة لا تنفذ OCR؛ قد يتأثر استخراج النص في بعض المستندات التي تحتاج خرائط خطوط إضافية.</p>'+workspace+'<script type="module" src="/assets/js/isolated-extract-text.mjs" crossorigin="anonymous"></script></body></html>';
}
export function buildTextWorkspace(dist,root=path.resolve('node_modules/pdfjs-dist')){
 const vendor=path.join(dist,'assets/js/vendor');
 fs.mkdirSync(vendor,{recursive:true});
 for(const [source,target] of [['legacy/build/pdf.min.mjs','pdfjs.mjs'],['legacy/build/pdf.worker.min.mjs','pdfjs-worker.mjs'],['LICENSE','LICENSE-PDFJS.txt']]){
  fs.copyFileSync(path.join(root,source),path.join(vendor,target));
 }
 const html=fs.readFileSync(path.join(dist,'tools/extract-text/index.html'),'utf8');
 fs.writeFileSync(path.join(dist,'isolated-tools/extract-text.html'),makeTextWorkspace(html));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildTextWorkspace(path.resolve('dist'));
