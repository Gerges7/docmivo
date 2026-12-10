"""Run against the actual locally built Docker image; synthetic documents only."""
import concurrent.futures, io, subprocess, tempfile, unittest
from pathlib import Path
from docx import Document
from openpyxl import Workbook
from pptx import Presentation
from pptx.util import Inches
from disposable_runner import run_job, JobError, docker

def fixture(kind,marker):
    b=io.BytesIO()
    if kind=='docx':
        d=Document();d.add_paragraph(marker);d.save(b)
    elif kind=='xlsx':
        w=Workbook();w.active['A1']=marker;w.active.column_dimensions['A'].width=40;w.save(b)
    else:
        p=Presentation();s=p.slides.add_slide(p.slide_layouts[6]);s.shapes.add_textbox(Inches(1),Inches(1),Inches(8),Inches(1)).text=marker;p.save(b)
    return b.getvalue()

class DisposableTests(unittest.TestCase):
    def tearDown(self):
        result=docker(['ps','-aq','--filter','label=docmivo.office.lab=true'])
        self.assertEqual(result.returncode,0)
        self.assertEqual(result.stdout.strip(),b'', 'Disposable job containers remain')
    def assert_marker(self,pdf,marker):
        with tempfile.TemporaryDirectory() as t:
            p=Path(t)/'result.pdf';p.write_bytes(pdf)
            text=subprocess.check_output(['pdftotext',str(p),'-'],text=True,timeout=15)
            self.assertIn(marker,text)
            return text
    def test_native_formats(self):
        for kind in ('docx','xlsx','pptx'):
            with self.subTest(kind=kind):
                marker='DISPOSABLE '+kind.upper()+' 0042'
                self.assert_marker(run_job(kind,fixture(kind,marker)),marker)
    def test_two_independent_jobs(self):
        markers=['INDEPENDENT ALPHA 001','INDEPENDENT BETA 002']
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            outputs=list(pool.map(lambda m:run_job('docx',fixture('docx',m)),markers))
        for i,pdf in enumerate(outputs):
            self.assertNotIn(markers[1-i],self.assert_marker(pdf,markers[i]))
    def test_bad_archive_and_format(self):
        with self.assertRaises(JobError):run_job('docx',b'PK\x03\x04invalid')
        with self.assertRaises(JobError):run_job('xlsx',fixture('docx','WRONG FORMAT'))
        with self.assertRaises(JobError):run_job('pdf',b'PK\x03\x04invalid')
    def test_deadline_cleanup(self):
        with self.assertRaisesRegex(JobError,'conversion_timeout'):
            run_job('docx',fixture('docx','TIMEOUT'),timeout=.01)
if __name__=='__main__':unittest.main(verbosity=2)
