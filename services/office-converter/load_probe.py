"""Bounded synthetic loopback load probe; not a production capacity estimate."""
import argparse, concurrent.futures, http.client, io, json, os, secrets, statistics, subprocess, sys, tempfile, threading, time
from pathlib import Path
import psutil
from docx import Document
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches

def fixture(kind, marker):
    b=io.BytesIO()
    if kind=='docx':
        d=Document();d.add_paragraph(marker);d.save(b)
    elif kind=='xlsx':
        w=Workbook();w.active['A1']=marker;w.active.column_dimensions['A'].width=40;w.save(b)
    else:
        p=Presentation();s=p.slides.add_slide(p.slide_layouts[6]);s.shapes.add_textbox(Inches(1),Inches(1),Inches(7),Inches(1)).text=marker;p.save(b)
    return b.getvalue()

def main():
    p=argparse.ArgumentParser();p.add_argument('--report',type=Path,required=True);args=p.parse_args()
    results=[];samples=[];stop=threading.Event();secret=secrets.token_hex(32)
    with tempfile.TemporaryDirectory(prefix='office-load-') as t:
        root=Path(t);jobs=root/'jobs';jobs.mkdir()
        env={**os.environ,'TMPDIR':str(jobs),'OFFICE_CONVERTER_SECRET':secret}
        script='import os;from server import Server;s=Server(("127.0.0.1",0),os.environ["OFFICE_CONVERTER_SECRET"]);print(s.server_port,flush=True);s.serve_forever()'
        process=subprocess.Popen([sys.executable,'-c',script],cwd=Path(__file__).parent,env=env,stdout=subprocess.PIPE,text=True,stderr=subprocess.DEVNULL)
        try:
            port=int(process.stdout.readline().strip());parent=psutil.Process(process.pid)
            def sample():
                while not stop.is_set():
                    total=0
                    try: procs=[parent,*parent.children(recursive=True)]
                    except psutil.Error: break
                    for proc in procs:
                        try:total+=proc.memory_info().rss
                        except psutil.Error:pass
                    samples.append(total);stop.wait(.025)
            thread=threading.Thread(target=sample,daemon=True);thread.start()
            def job(i,kind,marker,data,barrier):
                barrier.wait(timeout=10);start=time.monotonic();row={'id':i,'kind':kind,'status':'error'}
                conn=http.client.HTTPConnection('127.0.0.1',port,timeout=45)
                try:
                    conn.request('POST','/v1/convert/'+kind,data,{'Authorization':'Bearer '+secret,'Content-Type':'application/octet-stream'});response=conn.getresponse();pdf=response.read();row['httpStatus']=response.status
                    if response.status!=200 or not pdf.startswith(b'%PDF-'):raise ValueError('Conversion failed')
                    out=root/f'check-{i}.pdf';out.write_bytes(pdf)
                    text=subprocess.check_output(['pdftotext',str(out),'-'],text=True,timeout=15)
                    row['markerMatch']=marker in text and not any(f'LOAD CASE {j:03d} UNIQUE' in text for j in range(12) if j!=i)
                    row['status']='pass' if row['markerMatch'] else 'mismatch';row['outputBytes']=len(pdf)
                except Exception as exc:row['error']=str(exc)
                finally:conn.close();row['elapsedMs']=round((time.monotonic()-start)*1000)
                return row
            start=time.monotonic()
            with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
                for i in range(0,12,2):
                    barrier=threading.Barrier(2);futures=[]
                    for j in (i,i+1):
                        kind=('docx','xlsx','pptx')[j%3];marker=f'LOAD CASE {j:03d} UNIQUE'
                        futures.append(pool.submit(job,j,kind,marker,fixture(kind,marker),barrier))
                    results.extend(f.result() for f in futures)
            elapsed=round((time.monotonic()-start)*1000)
            deadline=time.monotonic()+3
            while list(jobs.iterdir()) and time.monotonic()<deadline:time.sleep(.05)
            leftovers=len(list(jobs.iterdir()))
        finally:
            stop.set()
            if 'thread' in locals():thread.join(timeout=1)
            process.terminate();process.wait(timeout=10)
    values=sorted(r['elapsedMs'] for r in results)
    report={'schema':1,'scope':'12 synthetic small Office files, six pairs, loopback, two simultaneous requests; sampled summed RSS includes shared pages; no cgroup or container enforcement measured','requests':len(results),'passed':sum(r['status']=='pass' for r in results),'elapsedMs':elapsed,'medianMs':statistics.median(values),'maxMs':max(values),'peakSummedProcessRssBytes':max(samples,default=0),'temporaryJobEntriesAfter':leftovers,'results':results}
    args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
    return 0 if report['passed']==len(results)==12 and leftovers==0 else 1
if __name__=='__main__':raise SystemExit(main())
