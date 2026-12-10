import io, json, tempfile, threading, http.client, zipfile, unittest, time, subprocess
from pathlib import Path
from docx import Document
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches
from server import Server, MAX_INPUT, MAX_EXPANDED, validate, Rejected, execute
from unittest.mock import patch
SECRET='local-test-secret-not-for-deployment-123456'
def make(kind):
    b=io.BytesIO()
    if kind=='docx':
        d=Document();d.add_paragraph('DOCMIVO WORD 00042');d.save(b)
    elif kind=='xlsx':
        w=Workbook();w.active['A1']='DOCMIVO EXCEL 00042';w.save(b)
    else:
        p=Presentation();s=p.slides.add_slide(p.slide_layouts[6]);s.shapes.add_textbox(Inches(1),Inches(1),Inches(7),Inches(1)).text='DOCMIVO SLIDE 00042';p.save(b)
    return b.getvalue()
def modify(data,name,value):
    out=io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(data)) as z,zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as dst:
        for f in z.infolist():
            if f.filename!=name:dst.writestr(f,z.read(f))
        dst.writestr(name,value)
    return out.getvalue()
class ServiceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=Server(('127.0.0.1',0),SECRET);cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start();cls.docs={k:make(k) for k in ('docx','xlsx','pptx')}
    @classmethod
    def tearDownClass(cls):cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def request(self,kind='docx',data=None,headers=None,path=None):
        c=http.client.HTTPConnection('127.0.0.1',self.server.server_port,timeout=45)
        h={'Authorization':'Bearer '+SECRET,'Content-Type':'application/octet-stream'};h.update(headers or {})
        try:
            c.request('POST',path or '/v1/convert/'+kind,self.docs[kind] if data is None else data,h);r=c.getresponse();return r.status,r.read(),dict(r.getheaders())
        finally:c.close()
    def test_three_real_outputs(self):
        for k,marker in [('docx','WORD'),('xlsx','EXCEL'),('pptx','SLIDE')]:
            with self.subTest(k=k):
                status,pdf,h=self.request(k);self.assertEqual(status,200,pdf);self.assertEqual(h['Content-Type'],'application/pdf');self.assertEqual(h['Cache-Control'],'no-store')
                with tempfile.TemporaryDirectory() as t:
                    p=Path(t)/'output.pdf';p.write_bytes(pdf);text=subprocess.check_output(['pdftotext',str(p),'-'],text=True);self.assertIn('DOCMIVO '+marker+' 00042',text)
    def test_auth(self):self.assertEqual(self.request(headers={'Authorization':'Bearer invalid'})[0],401)
    def test_wrong_format(self):self.assertEqual(self.request('docx',self.docs['xlsx'])[0],422)
    def test_invalid_zip(self):self.assertEqual(self.request(data=b'not a zip')[0],422)
    def test_traversal(self):self.assertEqual(self.request(data=modify(self.docs['docx'],'../escape.xml',b'<x/>'))[0],422)
    def test_external(self):
        rel=b'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="x" Type="hyperlink" Target="https://example.invalid" TargetMode="External"/></Relationships>'
        self.assertEqual(self.request(data=modify(self.docs['docx'],'word/_rels/document.xml.rels',rel))[0],422)
    def test_macro(self):self.assertEqual(self.request(data=modify(self.docs['docx'],'word/vbaProject.bin',b'bad'))[0],422)
    def test_dtd(self):self.assertEqual(self.request(data=modify(self.docs['docx'],'word/other.xml',b'<!DOCTYPE x [<!ENTITY a "bad">]><x>&a;</x>'))[0],422)
    def test_archive_expansion(self):self.assertEqual(self.request(data=modify(self.docs['docx'],'word/big.xml',b'A'*(2*1024*1024)))[0],413)
    def test_content_length_limit(self):self.assertEqual(self.request(data=b'',headers={'Content-Length':str(MAX_INPUT+1)})[0],413)
    def test_media_type(self):self.assertEqual(self.request(headers={'Content-Type':'text/plain'})[0],415)
    def test_timeout_kills_process(self):
        import os,sys
        with self.assertRaises(Rejected) as ctx: execute([sys.executable,'-c','import time;time.sleep(10)'],os.environ.copy(),time.monotonic()+.2)
        self.assertEqual(ctx.exception.code,504)
    def test_transfer_encoding(self):self.assertEqual(self.request(headers={'Transfer-Encoding':'chunked'})[0],400)
    def test_no_slots(self):
        self.server.slots.acquire();self.server.slots.acquire()
        try:self.assertEqual(self.request(data=b'')[0],503)
        finally:self.server.slots.release();self.server.slots.release()
if __name__=='__main__':unittest.main(verbosity=2)
