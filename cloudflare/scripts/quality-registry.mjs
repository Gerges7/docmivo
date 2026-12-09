// V20.0 internal registry: inventory the final built site rather than stale source pages.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pausedTools} from './cloudflare-only-cleanup.mjs';

export const capabilityNotes=Object.freeze({
 'compress-pdf':{priority:'P0',processing:'local',limitation:'Text-preserving mode may not reduce size; raster mode can lose searchable text and interactivity.',benchmark:'size ratio, text retention, page geometry, visual quality'},
 'merge-pdf':{priority:'P0',processing:'local',limitation:'Verify retained PDF features independently of page order.',benchmark:'page count, page order, dimensions, text and annotations'},
 'split-pdf':{priority:'P0',processing:'local',limitation:'Isolated workspace limits input to 100 MiB and 5000 pages; output limits apply.',benchmark:'ranges, ordered pages, ZIP integrity, invalid ranges'},
 'extract-pages':{priority:'P0',processing:'local',limitation:'PDF page copy; document-level features require separate verification.',benchmark:'order, count, geometry, invalid range'},
 'delete-pages':{priority:'P0',processing:'local',limitation:'Deleting all pages must fail.',benchmark:'remaining pages, reject all-page deletion'},
 'reorder-pages':{priority:'P0',processing:'local',limitation:'Every page must occur exactly once.',benchmark:'permutation, reject duplicates and omissions'},
 'rotate-pdf':{priority:'P0',processing:'local',limitation:'90, 180 or 270 degree rotation.',benchmark:'angle, geometry, page count'},
 'pdf-to-word':{priority:'P0',processing:'local',limitation:'Selectable text only; does not preserve original layout, images or tables.',benchmark:'text fidelity, Arabic reading order, layout loss disclosure'},
 'pdf-to-excel':{priority:'P0',processing:'local',limitation:'Approximate text rows; all cells are text.',benchmark:'cell exact match, row and column boundaries, numeric type fidelity'},
 'word-to-pdf':{priority:'P0',processing:'unavailable',limitation:'Processing backend not enabled.',benchmark:'fonts, layout, tables, page count, Arabic RTL'},
 'ocr-pdf':{priority:'P0',processing:'local',limitation:'Extracts text to TXT; not searchable PDF creation.',benchmark:'CER and WER by language and scan quality'},
 'searchable-ocr-pdf':{priority:'P0',processing:'unavailable',limitation:'Searchable PDF backend not enabled.',benchmark:'text-layer accuracy, geometry, visual preservation'},
 'redact-pdf':{priority:'P1',processing:'local',limitation:'Raster output; loses original text layer.',benchmark:'no recoverable redacted content or source attachments'},
 'pdf-editor':{priority:'P1',processing:'local',limitation:'Adds annotations; does not edit original text.',benchmark:'element placement, extractable text, page geometry'},
 'pdf-visual-compare':{priority:'P1',processing:'local',limitation:'One equal-size page comparison.',benchmark:'known pixel differences, unchanged files, size mismatch'},
 'pdf-workflow-builder':{priority:'P1',processing:'local',limitation:'Up to three ordered operations.',benchmark:'step ordering, intermediate failure, output validity'},
 'plagiarism-checker':{priority:'P2',processing:'network',limitation:'Wikipedia only; not a comprehensive plagiarism search.',benchmark:'query limit, source attribution, network disclosure'},
 'qr-code':{priority:'P1',processing:'local',limitation:'Static QR code; scanability depends on settings.',benchmark:'decode round trip, contrast, quiet zone, PNG and SVG'},
 'image-compress':{priority:'P1',processing:'local',limitation:'Output size and quality depend on image format and settings.',benchmark:'actual MIME, dimensions, size ratio, transparency'},
 'image-resize':{priority:'P1',processing:'local',limitation:'Image dimension and memory limits apply.',benchmark:'dimensions, aspect ratio, transparency'}
});
const paused=new Set(pausedTools);
const attr=(tag,key)=>tag.match(new RegExp('(?:^|\\s)'+key+'=["\\\']([^"\\\']*)["\\\']','i'))?.[1]??null;
function noindex(html){
 return (html.match(/<meta\\b[^>]*>/gi)||[]).some(t=>['robots','googlebot'].includes((attr(t,'name')||'').toLowerCase())&&/\\bnoindex\\b/i.test(attr(t,'content')||''));
}
export function catalogEntries(home){
 const entries=new Map();
 for(const match of home.matchAll(/<a\\b[^>]*>[\\s\\S]*?<\\/a>/gi)){
  const card=match[0],tag=card.slice(0,card.indexOf('>')+1),slug=attr(tag,'data-tool');
  if(!slug)continue;
  if(!/^[a-z0-9-]+$/.test(slug)||attr(tag,'href')!=='/tools/'+slug||entries.has(slug))throw Error('Invalid or duplicate catalog entry: '+slug);
  const category=attr(tag,'data-cat');if(!category)throw Error('Missing category: '+slug);
  entries.set(slug,{category,beta:/\\bdm-catalog-beta\\b/.test(card)});
 }
 if(!entries.size)throw Error('Final catalog missing');
 return entries;
}
export function buildQualityRegistry(dist){
 const entries=catalogEntries(fs.readFileSync(path.join(dist,'index.html'),'utf8'));
 const root=path.join(dist,'tools');
 const slugs=fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isDirectory()&&fs.existsSync(path.join(root,e.name,'index.html'))).map(e=>e.name).sort();
 for(const slug of entries.keys())if(!slugs.includes(slug))throw Error('Catalog points to missing tool: '+slug);
 for(const slug of paused)if(!slugs.includes(slug))throw Error('Missing paused route: '+slug);
 const tools=slugs.map(slug=>{
  const html=fs.readFileSync(path.join(root,slug,'index.html'),'utf8'),card=entries.get(slug),isPaused=paused.has(slug),indexable=!noindex(html);
  if(isPaused&&(card||indexable))throw Error('Paused tool exposed or indexable: '+slug);
  const note=capabilityNotes[slug]||{};
  return {slug,route:'/tools/'+slug,category:card?.category??null,status:isPaused?'paused':card?(card.beta?'beta':'listed'):'unlisted',indexable,priority:note.priority??'unassigned',processing:isPaused?'unavailable':note.processing??'unverified',limitation:note.limitation??'Requires individual capability audit.',benchmark:note.benchmark??'Requires tool-specific acceptance criteria.',certification:'not-certified'};
 });
 const counts={total:tools.length,listed:tools.filter(t=>t.status==='listed').length,beta:tools.filter(t=>t.status==='beta').length,paused:tools.filter(t=>t.status==='paused').length,unlisted:tools.filter(t=>t.status==='unlisted').length};
 const report={schema:1,counts,tools};
 fs.writeFileSync(path.join(path.dirname(dist),'quality-registry.json'),JSON.stringify(report,null,2)+'\\n');
 console.log('V20 quality inventory: '+JSON.stringify(counts)+'; certification requires benchmark evidence.');
 return report;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildQualityRegistry(path.resolve('dist'));
