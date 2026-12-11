import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

function extractMergeWorkspace(html){
 const start=html.indexOf('<div class="workspace">');
 if(start<0)throw Error('Missing merge workspace');
 const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;
 let level=0,end=0,m;
 while((m=tags.exec(html))){
  level+=m[0].startsWith('</')?-1:1;
  if(level===0){end=tags.lastIndex;break;}
 }
 if(!end)throw Error('Unbalanced workspace');
 const workspace=html.slice(start,end);
 for(const id of ['fileInput','dropzone','fileList','controls','runTool','status','dm-workflow-pages','dm-workflow-rotate','dm-workflow-metadata']){
  if(!workspace.includes('id="'+id+'"'))throw Error('Missing merge workspace control '+id);
 }
 if(/<script\b|<iframe\b|<form\b|\bon\w+\s*=/i.test(workspace))throw Error('Unexpected executable content in merge workspace');
 return {start,end,workspace};
}
export function makeMergeWorkspace(html){
 const {workspace}=extractMergeWorkspace(html);
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>دمج PDF — مساحة معزولة | DocMivo</title><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><script src="/assets/js/isolated-theme.js"></script><style>body{margin:0;padding:12px}.workspace{margin:0;max-width:100%}.file-row .name{overflow-wrap:anywhere}</style></head><body><h1>دمج PDF محليًا</h1><p>الحد في مساحة المعالجة المعزولة: 20 ملفًا، و100 MiB إجمالًا، و5000 صفحة. لا يتطلب رفع الملفات إلى خادم.</p>'+workspace+'<script src="/assets/js/vendor/pdf-lib.min.js"></script><script src="/assets/js/isolated-pdf-merge.js"></script></body></html>';
}
export function makeMergeAdShell(html){
 const {start,end}=extractMergeWorkspace(html);
 const frame='<section aria-label="مساحة معالجة PDF المعزولة"><p>تتم معالجة الملفات في إطار مستقل. الحد 20 ملفًا و100 MiB إجمالًا و5000 صفحة. <a href="/isolated-tools/merge-pdf">افتح مساحة المعالجة بدون إعلانات</a>. تغيير موافقة الإعلانات أثناء العمل قد يعيد تحميل الصفحة؛ احفظ النتيجة أولًا.</p><iframe title="دمج PDF — معالجة محلية" src="/isolated-tools/merge-pdf" sandbox="allow-scripts allow-forms allow-downloads" referrerpolicy="no-referrer" class="dm-isolated-image-frame" style="display:block;width:100%;height:800px;border:0"></iframe></section><style>@media(max-width:760px){.dm-isolated-image-frame{height:1100px!important}}</style>';
 let shell=html.slice(0,start)+frame+html.slice(end);
 shell=shell.replace(/<script\b[^>]*src=["'][^"']*(?:pdf-lib(?:\.min)?|pdf(?:\.min)?|jszip(?:\.min)?|tool-engine\.v14|ads\.v14)\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi,'');
 if(/id="fileInput"|id="runTool"|id="dm-workflow-pages"|tool-engine\.v14\.js/.test(shell))throw Error('Merge controls or engine leaked into ad shell');
 const marker='</main>';
 if(!shell.includes(marker)||!shell.includes('</body>'))throw Error('Merge editorial content boundary missing');
 const banner='<div class="dm-ad-slot" data-ad-placement="isolatedTool" aria-label="مساحة إعلانية" style="margin:40px auto 24px"></div>';
 return shell.replace(marker,banner+marker).replace('</body>','<script defer src="/assets/js/monetization.js?v=4"></script></body>');
}
export function buildMergeWorkspace(dist,packageRoot=path.resolve('node_modules/pdf-lib')){
 const source=fs.readFileSync(path.join(dist,'tools/merge-pdf/index.html'),'utf8');
 const html=makeMergeWorkspace(source);
 const library=path.join(packageRoot,'dist/pdf-lib.min.js');
 const license=['LICENSE.md','LICENSE','LICENSE.txt'].map(p=>path.join(packageRoot,p)).find(p=>fs.existsSync(p));
 if(!fs.existsSync(library)||!license)throw Error('Pinned pdf-lib distribution or license missing');
 const vendor=path.join(dist,'assets/js/vendor');
 fs.mkdirSync(vendor,{recursive:true});
 fs.copyFileSync(library,path.join(vendor,'pdf-lib.min.js'));
 fs.copyFileSync(license,path.join(vendor,'LICENSE-PDF-LIB.txt'));
 fs.mkdirSync(path.join(dist,'isolated-tools'),{recursive:true});
 fs.writeFileSync(path.join(dist,'isolated-tools/merge-pdf.html'),html);
 fs.mkdirSync(path.join(dist,'ad-tool-shells'),{recursive:true});
 fs.writeFileSync(path.join(dist,'ad-tool-shells/merge-pdf.html'),makeMergeAdShell(source));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildMergeWorkspace(path.resolve('dist'));
