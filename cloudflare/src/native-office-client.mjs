// Internal adapter only: deliberately not registered as a public Worker route.
// The production transport must independently isolate conversion workers.
export const MAX_NATIVE_INPUT=15*1024*1024;
export const MAX_NATIVE_OUTPUT=24*1024*1024;
const formats=new Set(['docx','xlsx','pptx']);
function base(env){
 try{
  const u=new URL(String(env.OFFICE_CONVERTER_ORIGIN||''));
  if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return '';
  return u.origin;
 }catch{return ''}
}
export function nativeOfficeReady(env={}){
 return env.OFFICE_CONVERTER_ENABLED==='true'&&env.OFFICE_CONVERTER_ISOLATION_APPROVED==='true'&&typeof env.OFFICE_CONVERTER_SECRET==='string'&&/^[!-~]{32,256}$/.test(env.OFFICE_CONVERTER_SECRET)&&Boolean(base(env));
}
const fail=(code,status)=>Object.assign(new Error(code),{status,code});
async function boundedPdf(response){
 const type=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 if(type!=='application/pdf'||!response.body)throw fail('invalid_upstream_output',502);
 const header=response.headers.get('content-length');
 const expected=header===null?null:Number(header);
 if(expected!==null&&(!/^\d+$/.test(header)||!Number.isSafeInteger(expected)||expected<5||expected>MAX_NATIVE_OUTPUT))throw fail('invalid_upstream_size',502);
 const reader=response.body.getReader();const chunks=[];let total=0;
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;if(total>MAX_NATIVE_OUTPUT)throw fail('invalid_upstream_size',502);
   chunks.push(value);
  }
 }catch(e){try{await reader.cancel()}catch{}throw e}finally{reader.releaseLock()}
 if(total<5||expected!==null&&total!==expected)throw fail('invalid_upstream_size',502);
 const result=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.byteLength}
 if(![37,80,68,70,45].every((b,i)=>result[i]===b))throw fail('invalid_upstream_output',502);
 return result;
}
export async function convertNativeOffice(kind,bytes,env,fetcher=fetch){
 if(!nativeOfficeReady(env))throw fail('native_office_disabled',503);
 if(!formats.has(kind))throw fail('unsupported_format',415);
 if(!(bytes instanceof Uint8Array)||bytes.length<4||bytes.length>MAX_NATIVE_INPUT)throw fail('input_limit',413);
 if(![80,75,3,4].every((b,i)=>bytes[i]===b))throw fail('invalid_office_archive',422);
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),50000);
 try{
  const response=await fetcher(base(env)+'/v1/convert/'+kind,{method:'POST',headers:{'Authorization':'Bearer '+env.OFFICE_CONVERTER_SECRET,'Content-Type':'application/octet-stream'},body:bytes,redirect:'manual',signal:abort.signal});
  if(response.status!==200){
   try{await response.body?.cancel()}catch{}
   if([413,415,422,503,504].includes(response.status))throw fail('office_conversion_rejected',response.status);
   throw fail('office_upstream_unavailable',502);
  }
  return await boundedPdf(response);
 }catch(e){
  if(abort.signal.aborted)throw fail('office_conversion_timeout',504);
  if(e?.code&&Number.isInteger(e.status))throw e;
  throw fail('office_upstream_unavailable',502);
 }finally{clearTimeout(timer)}
}
