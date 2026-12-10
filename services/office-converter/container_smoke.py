"""Run INSIDE the network-none, read-only, resource-capped lab container."""
import errno, http.client, io, json, os, socket, subprocess, tempfile, time, zipfile
from pathlib import Path

def fixture():
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
        z.writestr('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
        z.writestr('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>DOCMIVO OFFLINE CONTAINER 0042</w:t></w:r></w:p><w:sectPr/></w:body></w:document>')
    return b.getvalue()

def main():
    assert os.getuid()==10001
    status=Path('/proc/self/status').read_text()
    assert int(next(l.split()[1] for l in status.splitlines() if l.startswith('CapEff:')),16)==0
    assert next(l.split()[1] for l in status.splitlines() if l.startswith('NoNewPrivs:'))=='1'
    assert not any(l.split()[1]=='00000000' for l in Path('/proc/net/route').read_text().splitlines()[1:])
    with socket.socket() as s:
        s.settimeout(2)
        try:s.connect(('192.0.2.1',443))
        except OSError as e:assert e.errno in (errno.ENETUNREACH,errno.EHOSTUNREACH,errno.EACCES,errno.EPERM),repr(e)
        else:raise AssertionError('Unexpected external route')
    try:Path('/app/unexpected-write').write_text('deny')
    except OSError as e:assert e.errno in (errno.EROFS,errno.EACCES,errno.EPERM)
    else:raise AssertionError('Unexpected writable app directory')
    # Verify actual cgroup limits when running on the CI runner's cgroup v2.
    assert int(Path('/sys/fs/cgroup/memory.max').read_text().strip())<=1073741824
    assert int(Path('/sys/fs/cgroup/pids.max').read_text().strip())<=128
    quota,period=map(int,Path('/sys/fs/cgroup/cpu.max').read_text().split());assert quota<=period
    c=http.client.HTTPConnection('127.0.0.1',8788,timeout=45)
    try:
        c.request('POST','/v1/convert/docx',fixture(),{'Authorization':'Bearer '+os.environ['OFFICE_CONVERTER_SECRET'],'Content-Type':'application/octet-stream'})
        r=c.getresponse();pdf=r.read();assert r.status==200,(r.status,pdf[:300]);assert pdf.startswith(b'%PDF-')
    finally:c.close()
    with tempfile.TemporaryDirectory() as t:
        f=Path(t)/'test.pdf';f.write_bytes(pdf)
        assert 'DOCMIVO OFFLINE CONTAINER 0042' in subprocess.check_output(['pdftotext',str(f),'-'],text=True)
    assert not list(Path('/tmp').glob('office-job-*'))
    print(json.dumps({'status':'pass','uid':os.getuid(),'network':'no default IPv4 route and test-net connect denied','capabilities':'none','noNewPrivileges':True,'applicationWriteDenied':True,'memoryLimitBytes':1073741824,'pidsLimit':128,'cpuLimit':1,'conversion':'DOCX to PDF marker verified','jobLeftovers':0},indent=2))
if __name__=='__main__':main()
