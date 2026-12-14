import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const sha=value=>createHash('sha256').update(value).digest('hex');
export const trackedAssets=['assets/css/global-shell.css','assets/css/qr-color-picker.css','assets/css/styles.css','assets/css/experience.css','assets/css/v17-tools.css','assets/js/commercial-theme.js','assets/js/isolated-theme.js','assets/js/theme-bootstrap.js','assets/js/image-qr-runtime-locales.js','assets/js/isolated-runtime-locales.js','assets/js/locale-boot.js','assets/css/locale-boot.css','assets/js/site-static-locales.js','assets/js/site-localization.js','assets/js/experience.js','assets/js/home-locales.mjs','assets/css/tool-catalog.css','assets/js/tool-catalog.mjs','assets/js/catalog-search-core.mjs','assets/js/local-workspace-core.mjs','assets/js/account-workspace-ui.mjs','assets/js/sandbox-billing-ui.mjs','assets/js/local-workspace-ui.mjs','assets/js/local-workspace-visit.mjs','assets/js/site.v14.js','assets/js/writing-docx.mjs','assets/js/writing-import.mjs','assets/js/writing-import-ui.mjs','assets/js/writing-preferences.mjs','assets/js/writing-international.mjs','assets/js/local-pdf-locales.mjs','assets/css/writing-suite.css','assets/js/writing-suite.mjs','assets/js/writing-core.mjs','assets/js/writing-ai.mjs','assets/js/pdf-office-core.mjs','assets/js/pdf-text-lines.mjs','assets/js/pdf-visual-docx.mjs','assets/js/pdf-image-inspection.mjs','assets/js/local-pdf-suite.mjs','assets/js/pdf-workflow-core.mjs','assets/js/plagiarism-core.mjs','assets/js/plagiarism-ui.mjs','assets/js/pdf-visual-core.mjs','assets/js/pdf-visual-compare.mjs','assets/js/detector-core.mjs','assets/js/detector-ui.mjs','assets/js/detector-worker.mjs','assets/js/isolated-pdf-merge.js','assets/js/isolated-pdf-pages.js','assets/js/vendor/pdf-lib.min.js','assets/js/vendor/jszip.min.js','assets/js/monetization.js','assets/js/consent-manager.js','assets/js/v17-image.js','assets/js/v17-qr.js','assets/js/isolated-extract-text.mjs','assets/js/vendor/pdfjs.mjs','assets/js/vendor/pdfjs-worker.mjs','assets/js/isolated-images-to-pdf.js'];
export function releaseMarker(html){
 const tags=html.match(/<meta\b[^>]*>/gi)||[];
 const found=tags.filter(t=>/\bname\s*=\s*["']docmivo-release["']/i.test(t));
 if(found.length!==1)return null;
 return found[0].match(/\bcontent\s*=\s*["']([a-f0-9]{64})["']/i)?.[1]||null;
}
export function stampHtml(html){
 if(releaseMarker(html)||!/<\/head>/i.test(html))throw Error('Unexpected release marker or missing head');
 const hash=sha(html);
 return {hash,html:html.replace(/<\/head>/i,'<meta name="docmivo-release" content="'+hash+'"></head>')};
}
// Pin the exact consent script used by browsers, not only the separately probed asset.
export function pinConsentScript(html,hash){
 if(!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid consent asset hash');
 return html.replace(/(<script\b[^>]*\bsrc=["'])([^"']*\/consent-manager\.js)(?:\?[^"']*)?(["'])/gi,(_all,prefix,src,quote)=>prefix+src+'?release='+hash+quote);
}
const localeAssetAttributes={
 'assets/js/site-static-locales.js':'src',
 'assets/js/site-localization.js':'src',
 'assets/js/locale-boot.js':'src',
 'assets/js/experience.js':'src',
 'assets/css/locale-boot.css':'href'
};
export function pinLocaleAssetUrls(html,hashes){
 for(const [asset,attribute] of Object.entries(localeAssetAttributes)){
  const hash=hashes[asset];
  if(!/^[a-f0-9]{64}$/.test(hash||''))throw Error('Invalid locale asset hash: '+asset);
  const filename=asset.slice(asset.lastIndexOf('/')+1).replace(/[.*+?^${}()|[\\]\\\\]/g,'\\function pinConsentTree(dir,hash){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()){if(entry.name!=='assets')pinConsentTree(file,hash);}
  else if(entry.isFile()&&entry.name.endsWith('.html')){
   const before=fs.readFileSync(file,'utf8'),after=pinConsentScript(before,hash);
   if(after!==before)fs.writeFileSync(file,after);
  }
 }
}
export function stampRelease(dist){
 pinConsentTree(dist,sha(fs.readFileSync(path.join(dist,'assets/js/consent-manager.js'))));');
  const tag=attribute==='href'?'link':'script';
  const re=new RegExp('(<'+tag+'\\\\b[^>]*\\\\b'+attribute+'=["\\'][^"\\']*\\\\/'+filename+')(?:\\\\?[^"\\']*)?(["\\'])','gi');
  html=html.replace(re,(_all,prefix,quote)=>prefix+'?release='+hash+quote);
 }
 return html;
}
function pinReleaseAssetsTree(dir,hashes){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()){if(entry.name!=='assets')pinReleaseAssetsTree(file,hashes);}
  else if(entry.isFile()&&entry.name.endsWith('.html')){
   const before=fs.readFileSync(file,'utf8');
   const after=pinLocaleAssetUrls(pinConsentScript(before,hashes['assets/js/consent-manager.js']),hashes);
   if(after!==before)fs.writeFileSync(file,after);
  }
 }
}
export function stampRelease(dist){
 const hashes={'assets/js/consent-manager.js':sha(fs.readFileSync(path.join(dist,'assets/js/consent-manager.js')))};
 for(const asset of Object.keys(localeAssetAttributes))hashes[asset]=sha(fs.readFileSync(path.join(dist,asset)));
 pinReleaseAssetsTree(dist,hashes);
 const pages={},assets={};
 const home=path.join(dist,'index.html'),homeStamp=stampHtml(fs.readFileSync(home,'utf8'));pages['/']=homeStamp.hash;fs.writeFileSync(home,homeStamp.html);
 for(const dir of ['isolated-tools','ad-tool-shells']){
  const folder=path.join(dist,dir);
  for(const name of fs.readdirSync(folder).filter(n=>n.endsWith('.html')).sort()){
   const file=path.join(folder,name),stamped=stampHtml(fs.readFileSync(file,'utf8'));
   pages['/'+dir+'/'+name.slice(0,-5)]=stamped.hash;
   fs.writeFileSync(file,stamped.html);
  }
 }
 for(const slug of ['writing-suite','word-counter','readability-checker','text-similarity','citation-generator','pdf-to-markdown','pdf-to-word','pdf-to-excel','scan-to-pdf','redact-pdf','pdf-workflow-builder','pdf-editor','pdf-forms-builder','pdf-visual-compare','plagiarism-checker','ai-detector','ai-humanizer','grammar-checker','paraphrasing-tool','text-summarizer','text-expander','text-shortener','ai-translator']){
  const file=path.join(dist,'tools',slug,'index.html'),stamped=stampHtml(fs.readFileSync(file,'utf8'));
  pages['/tools/'+slug]=stamped.hash;fs.writeFileSync(file,stamped.html);
 }
 // International guide pages and visual assets must participate in deployment identity.
 for(const slug of ['pdf-upload-size-limit','pdf-submission-checklist']){
  for(const lang of ['en','ar','fr','es']){
   const route=(lang==='en'?'':'/'+lang)+'/guides/'+slug;
   const file=path.join(dist,route.slice(1)+'.html'),stamped=stampHtml(fs.readFileSync(file,'utf8'));
   pages[route]=stamped.hash;fs.writeFileSync(file,stamped.html);
  }
 }
 for(const file of trackedAssets)assets['/'+file]=sha(fs.readFileSync(path.join(dist,file)));
 const manifest={schema:1,pages,assets};
 manifest.release=sha(JSON.stringify(manifest));
 fs.writeFileSync(path.join(dist,'assets/docmivo-release.json'),JSON.stringify(manifest)+'\n');
 console.log('DocMivo generated release '+manifest.release+' ('+Object.keys(pages).length+' tracked HTML pages)');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))stampRelease(path.resolve('dist'));
