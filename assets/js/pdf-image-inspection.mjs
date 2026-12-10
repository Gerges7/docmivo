// Detect raster-image drawing operations, not arbitrary vector artwork, tables,
// or visual fidelity. A negative result is never a proof of image-free content.
const imageOperationNames=['paintImageXObject','paintInlineImageXObject','paintInlineImageXObjectGroup','paintImageXObjectRepeat','paintImageMaskXObject','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat','paintSolidColorImageMask','paintJpegXObject'];
export async function inspectPdfPageImages(page,ops){
 const ids=new Set(imageOperationNames.map(name=>ops?.[name]).filter(Number.isInteger));
 if(!ids.size)return 'unknown';
 try{
  const list=await page.getOperatorList();
  if(!Array.isArray(list?.fnArray)&&!ArrayBuffer.isView(list?.fnArray))return 'unknown';
  return list.fnArray.some(fn=>ids.has(fn))?'detected':'not-detected';
 }catch{return 'unknown'}
}
