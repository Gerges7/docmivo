"""Loopback-only ingress lab. No Docker imports, execution or socket authority."""
from collections import deque
import os, socket, threading, time
from server import Server, Rejected
from local_protocol import FORMATS, MAX_INPUT, MAX_OUTPUT, REQUEST, RESPONSE, send, receive, remaining, peer_uid

class RateLimit:
    def __init__(self,limit=6,window=60,clock=time.monotonic):
        if type(limit) is not int or not 1<=limit<=6 or not 0<window<=60:raise ValueError('Invalid rate limit')
        self.limit=limit;self.window=window;self.clock=clock;self.times=deque();self.lock=threading.Lock()
    def __call__(self):
        with self.lock:
            now=self.clock()
            while self.times and now-self.times[0]>=self.window:self.times.popleft()
            if len(self.times)>=self.limit:return False
            self.times.append(now);return True

class SchedulerClient:
    def __init__(self,path,scheduler_uid):
        self.path=path;self.scheduler_uid=scheduler_uid
    def __call__(self,data,kind):
        if kind not in FORMATS or not 4<=len(data)<=MAX_INPUT:raise Rejected(422,'invalid_office_archive')
        deadline=time.monotonic()+40
        try:
            with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as sock:
                sock.settimeout(remaining(deadline));sock.connect(self.path)
                if peer_uid(sock)!=self.scheduler_uid:raise Rejected(503,'scheduler_unavailable')
                send(sock,REQUEST.pack(FORMATS[kind],len(data)),deadline)
                send(sock,data,deadline)
                status,n=RESPONSE.unpack(receive(sock,RESPONSE.size,deadline))
                if status!=200:
                    if n:raise Rejected(502,'invalid_scheduler_response')
                    if status in (422,503,504):raise Rejected(status,'conversion_rejected' if status==422 else 'scheduler_unavailable' if status==503 else 'conversion_timeout')
                    raise Rejected(502,'invalid_scheduler_response')
                if not 5<=n<=MAX_OUTPUT:raise Rejected(502,'invalid_scheduler_response')
                pdf=receive(sock,n,deadline)
                if not pdf.startswith(b'%PDF-'):raise Rejected(502,'invalid_scheduler_response')
                return pdf
        except Rejected:raise
        except TimeoutError:raise Rejected(504,'conversion_timeout') from None
        except (OSError,EOFError):raise Rejected(503,'scheduler_unavailable') from None

def main():
    if os.getuid()==0:raise SystemExit('Run ingress as non-root')
    client=SchedulerClient(os.environ['OFFICE_SCHEDULER_SOCKET'],int(os.environ['OFFICE_SCHEDULER_UID']))
    # Same raw binary contract as the unregistered Cloudflare adapter.
    Server(('127.0.0.1',int(os.environ.get('PORT','8788'))),os.environ['OFFICE_CONVERTER_SECRET'],converter=client,admit=RateLimit()).serve_forever()
if __name__=='__main__':main()
