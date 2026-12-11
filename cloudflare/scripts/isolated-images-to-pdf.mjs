import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export function makeImagesWorkspace(html){
 const start=html.indexOf('<div class="workspace">');
 if(start<0)throw Error('Missing Images to PDF workspace');
 const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;let depth=0,end=0,m;
 while((m=tags.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
 if(!end)throw Error('Unbalanced workspace');
 const workspace=html.slice(start,end).replace(/<input\b[^>]*\bid="fileInput"[^>]*>/i,tag=>/\bdisabled\b/i.test(tag)?tag:tag.replace(/>$/,' disabled>'));
 for(const id of ['fileInput','dropzone','fileList','controls','runTool','status'])if(!workspace.includes('id="'+id+'"'))throw Error('Missing '+id);
 if(/<script\b|<iframe\b|<form\b|\bon\w+\s*=/i.test(workspace))throw Error('Unexpected executable content');
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>صور إلى PDF — معالجة معزولة | DocMivo</title><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><script src="/assets/js/isolated-theme.js"></script><style>body{margin:0;padding:12px}.workspace{margin:0;max-width:100%}.file-row .name{overflow-wrap:anywhere}</style></head><body><h1>صور إلى PDF</h1><p>حتى 100 صورة و100 MiB إجمالًا. صفحة A4 لكل صورة؛ تبقى الصور محلية. شفافية WebP تُحوّل إلى خلفية بيضاء.</p>'+workspace+'<script src="/assets/js/vendor/pdf-lib.min.js"></script><script src="/assets/js/isolated-images-to-pdf.js"></script></body></html>';
}
export function buildImagesWorkspace(dist){
 if(!fs.existsSync(path.join(dist,'assets/js/vendor/pdf-lib.min.js')))throw Error('Build bundled PDF library first');
 const html=fs.readFileSync(path.join(dist,'tools/images-to-pdf/index.html'),'utf8');
 fs.writeFileSync(path.join(dist,'isolated-tools/images-to-pdf.html'),makeImagesWorkspace(html));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildImagesWorkspace(path.resolve('dist'));
