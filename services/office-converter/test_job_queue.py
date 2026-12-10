import threading,time,unittest
from job_queue import OfficeJobQueue,QueueError
from disposable_runner import JobError
SOURCE=b'PK\x03\x04synthetic'
PDF=b'%PDF-1.7\nsynthetic'
def wait_for(predicate,timeout=3):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        if predicate():return
        time.sleep(.01)
    raise AssertionError('condition did not become true')
class QueueTests(unittest.TestCase):
    def test_capacity_concurrency_and_single_use(self):
        release=threading.Event();lock=threading.Lock();active=0;peak=0
        def runner(kind,data):
            nonlocal active,peak
            with lock:active+=1;peak=max(peak,active)
            try:
                if not release.wait(3):raise RuntimeError('test timeout')
                return PDF+data
            finally:
                with lock:active-=1
        q=OfficeJobQueue(workers=2,capacity=3,runner=runner)
        try:
            keys=[q.submit('docx',SOURCE+bytes([i])) for i in range(3)]
            wait_for(lambda:q.snapshot()['running']==2)
            self.assertEqual(q.snapshot()['queued'],1)
            with self.assertRaisesRegex(QueueError,'queue_full'):q.submit('docx',SOURCE)
            self.assertFalse(q.cancel(keys[0]))
            release.set();wait_for(lambda:q.snapshot()['ready']==3)
            # Unread results still reserve admission slots.
            with self.assertRaisesRegex(QueueError,'queue_full'):q.submit('docx',SOURCE)
            for i,key in enumerate(keys):
                self.assertEqual(q.take(key),PDF+SOURCE+bytes([i]))
                with self.assertRaisesRegex(QueueError,'job_missing'):q.take(key)
            self.assertEqual(peak,2)
            self.assertEqual(q.snapshot()['ready'],0)
        finally:release.set();q.close()
    def test_pending_expiry_cancel_and_result_expiry(self):
        release=threading.Event();calls=[]
        def runner(kind,data):
            calls.append(data)
            if not release.wait(3):raise RuntimeError('test timeout')
            return PDF
        q=OfficeJobQueue(workers=1,capacity=4,queue_ttl=.25,result_ttl=.2,runner=runner)
        try:
            running=q.submit('docx',SOURCE+b'a')
            wait_for(lambda:q.status(running)=='running')
            cancelled=q.submit('docx',SOURCE+b'b');expired=q.submit('docx',SOURCE+b'c')
            self.assertTrue(q.cancel(cancelled));self.assertEqual(q.status(cancelled),'missing')
            wait_for(lambda:q.status(expired)=='missing')
            release.set();wait_for(lambda:q.status(running)=='ready')
            wait_for(lambda:q.status(running)=='missing')
            self.assertEqual(calls,[SOURCE+b'a'])
            self.assertEqual(q.snapshot()['queued'],0)
        finally:release.set();q.close()
    def test_fatal_cleanup_fault_stops_admission(self):
        release=threading.Event()
        def runner(kind,data):
            release.wait(3)
            raise JobError('container_cleanup_failed')
        q=OfficeJobQueue(workers=1,capacity=3,runner=runner)
        try:
            a=q.submit('docx',SOURCE);wait_for(lambda:q.status(a)=='running')
            b=q.submit('docx',SOURCE);release.set()
            wait_for(lambda:not q.snapshot()['available'])
            self.assertEqual(q.status(b),'missing')
            with self.assertRaisesRegex(QueueError,'conversion_failed'):q.take(a)
            with self.assertRaisesRegex(QueueError,'queue_unavailable'):q.submit('docx',SOURCE)
        finally:release.set();q.close()
    def test_rejection_does_not_fault_queue(self):
        def runner(kind,data):
            if data.endswith(b'x'):raise JobError('conversion_rejected')
            return PDF
        with OfficeJobQueue(workers=1,runner=runner) as q:
            a=q.submit('docx',SOURCE+b'x');wait_for(lambda:q.status(a)=='failed')
            with self.assertRaisesRegex(QueueError,'conversion_failed'):q.take(a)
            self.assertTrue(q.snapshot()['available'])
            b=q.submit('xlsx',SOURCE);wait_for(lambda:q.status(b)=='ready');self.assertEqual(q.take(b),PDF)
    def test_invalid_output_and_validation(self):
        with OfficeJobQueue(workers=1,runner=lambda *args:b'<html>not a pdf') as q:
            with self.assertRaisesRegex(QueueError,'unsupported_format'):q.submit('pdf',SOURCE)
            with self.assertRaisesRegex(QueueError,'invalid_office_archive'):q.submit('docx',b'bad')
            a=q.submit('docx',SOURCE);wait_for(lambda:q.status(a)=='failed')
            with self.assertRaisesRegex(QueueError,'invalid_output'):q.take(a)
        with self.assertRaisesRegex(QueueError,'queue_unavailable'):q.submit('docx',SOURCE)
    def test_close_discards_queued_and_unread_jobs(self):
        with OfficeJobQueue(workers=1,runner=lambda *args:PDF) as q:
            a=q.submit('docx',SOURCE);wait_for(lambda:q.status(a)=='ready')
        self.assertEqual(q.status(a),'missing')
        self.assertFalse(q.snapshot()['available'])
if __name__=='__main__':unittest.main(verbosity=2)
