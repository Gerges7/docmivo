"""Private native OOXML-to-PDF lab service. Not a security sandbox."""
import hmac, io, json, os, re, shutil, signal, socket, stat, subprocess, tempfile, threading, time, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from defusedxml import ElementTree as ET

MIB=1024*1024
MAX_INPUT=15*MIB; MAX_EXPANDED=60*MIB; MAX_OUTPUT=24*MIB
MAX_MEMBERS=1500; MAX_PAGES=100; TIMEOUT=30; SLOTS=2
FORMATS={'docx':('word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml','writer_pdf_Export'), 'xlsx':('xl/workbook.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml','calc_pdf_Export'), 'pptx':('ppt/presentation.xml','application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml','impress_pdf_Export')}
CT='{http://schemas.openxmlformats.org/package/2006/content-types}'
REL='{http://schemas.openxmlformats.org/package/2006/relationships}'
class Rejected(Exception):
    def __init__(self,code,message): self.code=code; self.message=message

def validate(data,kind):
    if kind not in FORMATS: raise Rejected(415,'unsupported_format')
    if not 0<len(data)<=MAX_INPUT: raise Rejected(413,'input_limit')
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            members=z.infolist(); names=set(); total=0
            if len(members)>MAX_MEMBERS: raise Rejected(413,'archive_limit')
            for f in members:
                n=f.filename; lower=n.lower(); p=PurePosixPath(n)
                if not n or n.startswith('/') or '\\' in n or ':' in n or '..' in p.parts or '\x00' in f.orig_filename or lower in names or stat.S_ISLNK(f.external_attr>>16) or f.flag_bits&1: raise Rejected(422,'unsafe_archive')
                names.add(lower); total+=f.file_size
                if total>MAX_EXPANDED or f.file_size>MAX_EXPANDED or f.file_size>max(1024*1024,250*f.compress_size): raise Rejected(413,'archive_limit')
                if any(x in lower for x in ('vbaproject','vbadata','/embeddings/','/activex/','/externallinks/','/connections.xml','/macrosheets/')): raise Rejected(422,'active_content')
            main,ctype,_=FORMATS[kind]
            if not {'[content_types].xml','_rels/.rels',main.lower()}<=names: raise Rejected(422,'format_mismatch')
            types=ET.fromstring(z.read('[Content_Types].xml'),forbid_dtd=True,forbid_entities=True,forbid_external=True)
            if types.tag!=CT+'Types' or not any(e.tag==CT+'Override' and e.get('PartName')=='/'+main and e.get('ContentType')==ctype for e in types): raise Rejected(422,'format_mismatch')
            if any(any(x in e.get('ContentType','').lower() for x in ('macroenabled','vbaproject','activex','oleobject','macrosheet')) for e in types): raise Rejected(422,'active_content')
            for f in members:
                if f.is_dir(): continue
                if f.filename.lower().endswith(('.xml','.rels')):
                    root=ET.fromstring(z.read(f),forbid_dtd=True,forbid_entities=True,forbid_external=True)
                    if f.filename.lower().endswith('.rels'):
                        if root.tag!=REL+'Relationships': raise Rejected(422,'unsafe_relationship')
                        for e in root:
                            target=e.get('Target',''); typ=e.get('Type','').lower()
                            if e.get('TargetMode','').lower()=='external' or re.match(r'^(?:[a-z][a-z0-9+.-]*:|//|\\)',target,re.I) or any(x in typ for x in ('oleobject','vbaproject','attachedtemplate','externallink','activex')): raise Rejected(422,'external_or_active_content')
                else:
                    # Read all members to validate CRC and actual decompression.
                    with z.open(f) as stream:
                        while stream.read(65536): pass
    except Rejected: raise
    except Exception: raise Rejected(422,'invalid_office_archive') from None

def execute(argv,env,deadline):
    remaining=deadline-time.monotonic()
    if remaining<=0: raise Rejected(504,'conversion_timeout')
    with subprocess.Popen(argv,env=env,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,start_new_session=True) as proc:
        try: out,_=proc.communicate(timeout=remaining)
        except subprocess.TimeoutExpired:
            try: os.killpg(proc.pid,signal.SIGKILL)
            except ProcessLookupError: pass
            proc.communicate(); raise Rejected(504,'conversion_timeout') from None
        if proc.returncode: raise Rejected(422,'conversion_failed')
        return out

def convert(data,kind):
    validate(data,kind)
    deadline=time.monotonic()+TIMEOUT
    with tempfile.TemporaryDirectory(prefix='office-job-') as tmp:
        root=Path(tmp); source=root/('input.'+kind); source.write_bytes(data)
        profile=root/'profile'; (profile/'user').mkdir(parents=True)
        (profile/'user'/'registrymodifications.xcu').write_text('<?xml version="1.0"?><oor:items xmlns:oor="http://openoffice.org/2001/registry"><item oor:path="/org.openoffice.Office.Common/Security/Scripting"><prop oor:name="MacroSecurityLevel" oor:op="fuse"><value>3</value></prop></item></oor:items>')
        env={'PATH':'/usr/bin:/bin','LANG':'C.UTF-8','LC_ALL':'C.UTF-8','HOME':tmp,'TMPDIR':tmp,'XDG_CACHE_HOME':tmp,'XDG_CONFIG_HOME':tmp,'SAL_USE_VCLPLUGIN':'svp'}
        lo=shutil.which('libreoffice'); limit=shutil.which('prlimit'); info=shutil.which('pdfinfo')
        if not all((lo,limit,info)): raise Rejected(503,'engine_unavailable')
        execute([limit,'--fsize='+str(MAX_OUTPUT),'--nofile=256','--cpu=30','--',lo,'-env:UserInstallation='+profile.as_uri(),'--headless','--nologo','--nodefault','--norestore','--convert-to','pdf:'+FORMATS[kind][2],'--outdir',tmp,str(source)],env,deadline)
        output=root/'input.pdf'
        if not output.is_file() or output.stat().st_size>MAX_OUTPUT: raise Rejected(422,'invalid_or_large_output')
        pdf=output.read_bytes()
        if not pdf.startswith(b'%PDF-'): raise Rejected(422,'invalid_output')
        meta=execute([info,str(output)],env,deadline); match=re.search(rb'^Pages:\s+(\d+)',meta,re.M)
        if not match or not 1<=int(match.group(1))<=MAX_PAGES: raise Rejected(422,'page_limit')
        return pdf

class Server(ThreadingHTTPServer):
    daemon_threads=True
    def __init__(self,address,secret,*,converter=convert,admit=None):
        if len(secret)<32 or not secret.isascii(): raise ValueError('Set an ASCII secret of at least 32 characters')
        self.secret=secret; self.converter=converter; self.admit=admit; self.slots=threading.BoundedSemaphore(SLOTS); super().__init__(address,Handler)
    def process_request(self,request,client_address):
        if not self.slots.acquire(blocking=False):
            try: request.settimeout(1); request.sendall(b'HTTP/1.0 503 Service Unavailable\r\nContent-Length: 0\r\nConnection: close\r\nCache-Control: no-store\r\nRetry-After: 2\r\n\r\n')
            except OSError: pass
            self.shutdown_request(request); return
        try: super().process_request(request,client_address)
        except BaseException: self.slots.release(); raise
    def process_request_thread(self,request,client_address):
        try: super().process_request_thread(request,client_address)
        finally: self.slots.release()

class Handler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.0'; server_version='DocMivoOfficeLab'; sys_version=''
    def setup(self): self.request.settimeout(10); super().setup()
    def log_message(self,*args): pass
    def send_body(self,code,data,typ):
        self.send_response(code);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Connection','close');self.end_headers();self.wfile.write(data);self.close_connection=True
    def error_json(self,code,message): self.send_body(code,json.dumps({'error':message}).encode(),'application/json')
    def do_GET(self):
        if self.path=='/health': self.send_body(200,b'{"status":"ok"}','application/json')
        else: self.error_json(404,'not_found')
    def do_POST(self):
        try:
            auth=self.headers.get_all('Authorization',[])
            if len(auth)!=1 or not hmac.compare_digest(auth[0].encode('utf-8'),('Bearer '+self.server.secret).encode()): raise Rejected(401,'unauthorized')
            kind=self.path.removeprefix('/v1/convert/')
            if self.path!='/v1/convert/'+kind or kind not in FORMATS: raise Rejected(404,'not_found')
            if self.headers.get('Transfer-Encoding') or self.headers.get('Content-Encoding'): raise Rejected(400,'unsupported_encoding')
            lengths=self.headers.get_all('Content-Length',[])
            if len(lengths)!=1 or not re.fullmatch(r'[0-9]{1,10}',lengths[0]): raise Rejected(411,'length_required')
            length=int(lengths[0])
            if not 0<length<=MAX_INPUT: raise Rejected(413,'input_limit')
            if self.headers.get('Content-Type')!='application/octet-stream': raise Rejected(415,'unsupported_media_type')
            if self.server.admit is not None and not self.server.admit(): raise Rejected(429,'rate_limit')
            data=bytearray();deadline=time.monotonic()+15
            while len(data)<length:
                remaining=deadline-time.monotonic()
                if remaining<=0: raise Rejected(408,'upload_timeout')
                self.connection.settimeout(remaining);chunk=self.rfile.read1(min(65536,length-len(data)))
                if not chunk: raise Rejected(400,'incomplete_upload')
                data.extend(chunk)
            self.connection.settimeout(10);pdf=self.server.converter(data,kind);self.send_body(200,pdf,'application/pdf')
        except Rejected as e:
            try: self.error_json(e.code,e.message)
            except OSError: pass
        except (TimeoutError,socket.timeout): self.error_json(408,'upload_timeout')
        except (BrokenPipeError,ConnectionResetError): pass
        except Exception: self.error_json(500,'internal_error')

if __name__=='__main__':
    Server(('127.0.0.1',int(os.environ.get('PORT','8788'))),os.environ.get('OFFICE_CONVERTER_SECRET','')).serve_forever()
