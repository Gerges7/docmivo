import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const PILOT=['image-resize','image-compress','qr-code'];
export function isolateImagePage(html,slug){
 if(!PILOT.includes(slug))throw Error('Unexpected image tool');
 const start=html.indexOf('<div class="v17-grid">'),end=html.indexOf('<article class="v17-content">',start);
 if(start<0||end<0)throw Error('Image workspace template missing: '+slug);
 const workspace=html.slice(start,end).trim();
 const qr=slug==='qr-code';
 if(!workspace.includes(qr?'id="qrForm"':'id="imageInput"')||!workspace.includes(qr?'id="qrGenerate"':'id="imageRun"')||/<script\b/i.test(workspace))throw Error('Unexpected workspace');
 const mode=slug==='image-resize'?'resize':'compress';
 const label=qr?'إنشاء QR Code':mode==='resize'?'تغيير أبعاد الصور':'ضغط الصور';
 const qrScripts=['/assets/js/vendor/docmivo-qr-engine.js','/assets/js/v17-qr-core.js','/assets/js/v17-qr.js','/assets/js/qr-color-picker.js'];
 const qrCss='<link rel="stylesheet" href="/assets/css/qr-color-picker.css">';
 const child='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+label+'</title><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/experience.css"><script src="/assets/js/isolated-theme.js"></script><link rel="stylesheet" href="/assets/css/v17-tools.css">'+(qr?qrCss:'')+'<script src="/assets/js/image-qr-runtime-locales.js"></script><style>body{margin:0;padding:8px;background:transparent}.v17-grid{margin:0}.v17-preview img{max-height:340px;object-fit:contain}</style></head><body data-image-mode="'+(qr?'':mode)+'">'+workspace+(qr?qrScripts.map(src=>'<script src="'+src+'"></script>').join(''):'<script src="/assets/js/v17-image-core.js"></script><script src="/assets/js/v17-image.js"></script>')+'</body></html>';
 const frame='<section aria-label="مساحة معالجة الصور المعزولة"><p>تتم المعالجة داخل إطار مستقل لا يشارك مدخلات المستخدم مع سكربت الإعلان. يمكنك أيضًا <a href="/isolated-tools/'+slug+'">فتح مساحة المعالجة دون إعلانات</a>.</p><iframe title="'+label+' — معالجة محلية" src="/isolated-tools/'+slug+'" sandbox="allow-scripts allow-forms allow-downloads" referrerpolicy="no-referrer" style="display:block;width:100%;height:'+(qr?1000:680)+'px;border:0" class="dm-isolated-image-frame"></iframe></section><style>@media(max-width:760px){.dm-isolated-image-frame{height:'+(qr?1600:1100)+'px!important}}</style>';
 let shell=html.slice(0,start)+frame+html.slice(end);
 shell=shell.replace(/<script\b[^>]*src=["'][^"']*(?:v17-image(?:-core)?|v17-qr(?:-core)?|docmivo-qr-engine|qr-color-picker)\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi,'');
 if(/id="imageInput"|id="imageRun"|id="qrForm"|id="qrGenerate"|(?:v17-image(?:-core)?|v17-qr(?:-core)?|docmivo-qr-engine|qr-color-picker)\.js/.test(shell))throw Error('Image processing leaked into ad shell');
 const banner='<div class="dm-ad-slot" data-ad-placement="isolatedTool" aria-label="مساحة إعلانية" style="margin:40px auto 24px"></div>';
 if(!shell.includes('</article>')||!shell.includes('</body>'))throw Error('Missing ad shell editorial content');
 shell=shell.replace('</article>','</article>'+banner).replace('</body>','<script defer src="/assets/js/monetization.js?v=4"></script></body>');
 return {shell,child};
}
export function buildIsolatedImageTools(dist){
 for(const slug of PILOT){
  const source=fs.readFileSync(path.join(dist,'tools',slug,'index.html'),'utf8');
  const {shell,child}=isolateImagePage(source,slug);
  for(const [dir,html] of [['ad-tool-shells',shell],['isolated-tools',child]]){
   fs.mkdirSync(path.join(dist,dir),{recursive:true});
   fs.writeFileSync(path.join(dist,dir,slug+'.html'),html);
  }
 }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildIsolatedImageTools(path.resolve('dist'));
