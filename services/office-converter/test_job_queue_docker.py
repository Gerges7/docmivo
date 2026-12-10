"""Actual queued native Office conversions using independently isolated Docker jobs."""
import unittest, tempfile, subprocess
from pathlib import Path
from job_queue import OfficeJobQueue
from test_job_queue import wait_for
from test_disposable_runner import fixture
from disposable_runner import docker

class QueueDockerTests(unittest.TestCase):
    def test_six_documents_through_bounded_queue(self):
        cases=[(kind,f'QUEUE UNIQUE {i:03d} END') for i,kind in enumerate(('docx','xlsx','pptx','docx','xlsx','pptx'))]
        with OfficeJobQueue(workers=2,capacity=6,queue_ttl=60,result_ttl=120) as q:
            keys=[q.submit(kind,fixture(kind,marker)) for kind,marker in cases]
            wait_for(lambda:q.snapshot()['ready']+q.snapshot()['failed']==len(keys),timeout=100)
            self.assertEqual(q.snapshot()['failed'],0)
            with tempfile.TemporaryDirectory() as t:
                for i,key in enumerate(keys):
                    pdf=q.take(key);p=Path(t)/f'{i}.pdf';p.write_bytes(pdf)
                    text=subprocess.check_output(['pdftotext',str(p),'-'],text=True,timeout=15)
                    self.assertIn(cases[i][1],text)
                    self.assertFalse(any(marker in text for j,(_,marker) in enumerate(cases) if j!=i))
            self.assertEqual(q.snapshot()['ready'],0)
            self.assertTrue(q.snapshot()['available'])
        self.assertEqual(docker(['ps','-aq','--filter','label=docmivo.office.lab=true']).stdout.strip(),b'')
if __name__=='__main__':unittest.main(verbosity=2)
