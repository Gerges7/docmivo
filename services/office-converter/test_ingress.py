import http.client, os, tempfile, threading, unittest, socket
from pathlib import Path
from ingress import RateLimit, SchedulerClient
from server import Server, Rejected
from job_queue import OfficeJobQueue
from scheduler_socket import SchedulerServer
from local_protocol import REQUEST, RESPONSE, receive, send
import time
SECRET='synthetic-test-secret-never-deploy-123456'
SOURCE=b'PK\x03\x04synthetic'
PDF=b'%PDF-1.7\nsynthetic'
class BoundaryTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=str(Path(self.tmp.name)/'scheduler.sock')
        self.queue=OfficeJobQueue(workers=1,runner=lambda kind,data:PDF+data)
        self.scheduler=SchedulerServer(self.path,os.getuid(),os.getgid(),self.queue)
        self.thread=threading.Thread(target=self.scheduler.serve_forever,daemon=True);self.thread.start()
        self.client=SchedulerClient(self.path,os.getuid())
        self.ingress=Server(('127.0.0.1',0),SECRET,converter=self.client,admit=RateLimit(limit=2))
        self.http_thread=threading.Thread(target=self.ingress.serve_forever,daemon=True);self.http_thread.start()
    def tearDown(self):
        self.ingress.shutdown();self.ingress.server_close();self.http_thread.join()
        self.scheduler.shutdown();self.scheduler.server_close();self.thread.join();self.queue.close()
        self.assertFalse(Path(self.path).exists());self.tmp.cleanup()
    def request(self,secret=SECRET,data=SOURCE,kind='docx'):
        c=http.client.HTTPConnection('127.0.0.1',self.ingress.server_port,timeout=45)
        try:
            c.request('POST','/v1/convert/'+kind,data,{'Authorization':'Bearer '+secret,'Content-Type':'application/octet-stream'})
            r=c.getresponse();return r.status,r.read(),dict(r.getheaders())
        finally:c.close()
    def test_http_auth_and_rate_limit_before_scheduler(self):
        self.assertEqual(self.request(secret='wrong')[0],401)
        for i in range(2):
            status,pdf,headers=self.request(data=SOURCE+bytes([i]))
            self.assertEqual(status,200);self.assertEqual(pdf,PDF+SOURCE+bytes([i]));self.assertEqual(headers['Cache-Control'],'no-store')
        self.assertEqual(self.request()[0],429)
        self.assertEqual(self.queue.snapshot()['ready'],0)
    def test_wrong_scheduler_uid(self):
        client=SchedulerClient(self.path,os.getuid()+1)
        with self.assertRaises(Rejected) as ctx:client(SOURCE,'docx')
        self.assertEqual(ctx.exception.code,503)
    def test_oversize_frame_and_rejected_source(self):
        with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as sock:
            sock.connect(self.path);deadline=time.monotonic()+2
            send(sock,REQUEST.pack(1,15*1024*1024+1),deadline)
            self.assertEqual(RESPONSE.unpack(receive(sock,RESPONSE.size,deadline)),(422,0))
        self.assertEqual(self.request(data=b'bad input')[0],422)
    def test_rate_window(self):
        clock=[0];gate=RateLimit(limit=2,window=10,clock=lambda:clock[0])
        self.assertTrue(gate());self.assertTrue(gate());self.assertFalse(gate())
        clock[0]=10;self.assertTrue(gate())
    def test_socket_refuses_insecure_directory(self):
        with tempfile.TemporaryDirectory() as d:
            os.chmod(d,0o777)
            with self.assertRaises(ValueError):SchedulerServer(str(Path(d)/'bad.sock'),os.getuid(),os.getgid(),self.queue)
    def test_scheduler_rejects_wrong_peer_uid(self):
        with tempfile.TemporaryDirectory() as d:
            p=str(Path(d)/'wrong.sock')
            with SchedulerServer(p,os.getuid()+1,os.getgid(),self.queue) as s:
                t=threading.Thread(target=s.serve_forever,daemon=True);t.start()
                try:
                    with self.assertRaises(Rejected) as ctx:SchedulerClient(p,os.getuid())(SOURCE,'docx')
                    self.assertEqual(ctx.exception.code,503)
                finally:s.shutdown();t.join()
if __name__=='__main__':unittest.main(verbosity=2)
