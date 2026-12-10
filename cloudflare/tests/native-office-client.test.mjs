import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeOfficeReady,convertNativeOffice,MAX_NATIVE_OUTPUT} from '../src/native-office-client.mjs';
const env={OFFICE_CONVERTER_ENABLED:'true',OFFICE_CONVERTER_ISOLATION_APPROVED:'true',OFFICE_CONVERTER_ORIGIN:'https://office.example.test',OFFICE_CONVERTER_SECRET:'a'.repeat(48)};
const input=new Uint8Array([80,75,3,4,1]);
const pdf=new TextEncoder().encode('%PDF-1.7\nsynthetic');
const response=(body=pdf,headers={})=>new Response(body,{headers:{'content-type':'application/pdf',...headers}});
test('fails closed without both flags and a valid origin and secret',async()=>{
 for(const e of [{},{...env,OFFICE_CONVERTER_ISOLATION_APPROVED:'false'},{...env,OFFICE_CONVERTER_ENABLED:'false'},{...env,OFFICE_CONVERTER_ORIGIN:'http://office.example.test'},{...env,OFFICE_CONVERTER_ORIGIN:'https://user:pass@office.example.test/'},{...env,OFFICE_CONVERTER_ORIGIN:'https://office.example.test/path'},{...env,OFFICE_CONVERTER_SECRET:'short'}]){
  assert.equal(nativeOfficeReady(e),false);
  await assert.rejects(convertNativeOffice('docx',input,e,()=>{throw Error('must not send')}),{code:'native_office_disabled'});
 }
});
test('sends only fixed format path, raw bytes, server secret and no redirects',async()=>{
 assert.equal(nativeOfficeReady(env),true);
 for(const kind of ['docx','xlsx','pptx']){
  const out=await convertNativeOffice(kind,input,env,async(url,req)=>{
   assert.equal(url,'https://office.example.test/v1/convert/'+kind);
   assert.equal(req.redirect,'manual');assert.equal(req.headers.Authorization,'Bearer '+env.OFFICE_CONVERTER_SECRET);
   assert.deepEqual(req.body,input);assert.equal(req.headers['Content-Type'],'application/octet-stream');
   return response();
  });
  assert.deepEqual(out,pdf);
 }
 await assert.rejects(convertNativeOffice('../docx',input,env),{code:'unsupported_format'});
 await assert.rejects(convertNativeOffice('docx',new Uint8Array(5),env),{code:'invalid_office_archive'});
});
test('rejects redirects, non-PDF responses, invalid sizes and magic',async()=>{
 for(const [resp,code] of [
  [new Response('',{status:302,headers:{Location:'https://other.example.test'}}),'office_upstream_unavailable'],
  [response(pdf,{'content-type':'text/html'}),'invalid_upstream_output'],
  [response(pdf,{'content-length':String(MAX_NATIVE_OUTPUT+1)}),'invalid_upstream_size'],
  [response(pdf,{'content-length':'6'}),'invalid_upstream_size'],
  [response(new Uint8Array([1,2,3,4,5])),'invalid_upstream_output']]){
  await assert.rejects(convertNativeOffice('docx',input,env,async()=>resp),{code});
 }
});
test('enforces streamed output cap without trusting header',async()=>{
 const stream=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(MAX_NATIVE_OUTPUT+1));controller.close()}});
 await assert.rejects(convertNativeOffice('docx',input,env,async()=>response(stream)),{code:'invalid_upstream_size'});
});
