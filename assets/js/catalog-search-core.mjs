// Local-only search: normalize spelling variants and rank within each category.
// No analytics, remote queries, or changes to the default featured ordering.
export function normalizeToolQuery(value){
 return String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
}
const aliases=Object.freeze({
 'compress-pdf':'تصغير حجم بي دي اف تقليل الحجم pdf compression reduce file size shrink pdf réduire taille comprimir reducir tamaño',
 'merge-pdf':'دمج تجميع ضم بي دي اف combine pdf join pdf assembler pdf unir pdf',
 'split-pdf':'تقسيم فصل بي دي اف separate pdf divide pdf diviser pdf separar pdf',
 'extract-pages':'استخراج صفحات قص صفحات بي دي اف extract pdf pages extraer páginas extraire pages',
 'ocr-pdf':'التعرف الضوئي مسح ضوئي سكانر نص مصور scanned pdf recognize text reconnaissance optique reconocimiento óptico',
 'extract-text':'نسخ نص استخراج كتابة copy pdf text texte copiar texto',
 'images-to-pdf':'صور الى بي دي اف jpg png to pdf photo to pdf fotos a pdf photos en pdf',
 'pdf-to-word':'بي دي اف الى وورد docx editable text convertir pdf word',
 'pdf-to-excel':'بي دي اف الى اكسل xlsx spreadsheet table جدول convertir pdf excel',
 'qr-code':'باركود كيو ار رمز الاستجابه السريعه qr barcode code qr código qr',
 'image-resize':'تغيير مقاس صوره تغيير ابعاد photo resize redimensionner imagen redimensionar',
 'image-compress':'تصغير حجم صوره image compression reduce image size compresser image comprimir imagen',
 'word-counter':'عدد الكلمات احصاء الكلمات word count compteur mots contador palabras'
});
export function makeToolSearchRecord({slug,titles=[],descriptions=[],extra=''}){
 const title=normalizeToolQuery([slug,...titles].join(' '));
 return {titles:titles.map(normalizeToolQuery).filter(Boolean),slug:normalizeToolQuery(slug),title,aliases:normalizeToolQuery(aliases[slug]||''),body:normalizeToolQuery([title,...descriptions,extra,aliases[slug]||''].join(' '))};
}
export function toolSearchScore(record,query){
 const q=normalizeToolQuery(query),terms=q.split(' ').filter(Boolean);
 if(!terms.length)return 0;
 if(!terms.every(t=>record.body.includes(t)))return -1;
 if(record.slug===q||record.titles.includes(q))return 1000;
 if(record.titles.some(t=>t.startsWith(q)))return 800;
 if(record.titles.some(t=>t.includes(q)))return 600;
 if(terms.every(t=>record.title.includes(t)))return 400;
 if(terms.every(t=>record.aliases.includes(t)))return 200;
 return 100;
}
