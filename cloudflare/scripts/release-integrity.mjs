import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const sha=value=>createHash('sha256').update(value).digest('hex');
export const trackedAssets=['assets/js/isolated-pdf-merge.js','assets/js/isolated-pdf-pages.js','assets/js/vendor/pdf-lib.min.js','assets/js/vendor/jszip.min.js','assets/js/monetization.js','assets/js/consent-manager.js','assets/js/v17-image.js','assets/js/v17-qr.js','assets/js/isolated-extract-text.mjs','assets/js/vendor/pdfjs.mjs','assets/js/vendor/pdfjs-worker.mjs','assets/js/isolated-images-to-pdf.js'];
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
export function stampRelease(dist){
 const pages={},assets={};
 for(const dir of ['isolated-tools','ad-tool-shells']){
  const folder=path.join(dist,dir);
  for(const name of fs.readdirSync(folder).filter(n=>n.endsWith('.html')).sort()){
   const file=path.join(folder,name),stamped=stampHtml(fs.readFileSync(file,'utf8'));
   pages['/'+dir+'/'+name.slice(0,-5)]=stamped.hash;
   fs.writeFileSync(file,stamped.html);
  }
 }
 for(const file of trackedAssets)assets['/'+file]=sha(fs.readFileSync(path.join(dist,file)));
 const manifest={schema:1,pages,assets};
 manifest.release=sha(JSON.stringify(manifest));
 fs.writeFileSync(path.join(dist,'assets/docmivo-release.json'),JSON.stringify(manifest)+'\n');
 console.log('DocMivo generated release '+manifest.release+' ('+Object.keys(pages).length+' isolated HTML pages)');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))stampRelease(path.resolve('dist'));
