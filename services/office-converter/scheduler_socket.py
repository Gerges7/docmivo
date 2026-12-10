"""Trusted scheduler process. Only this process may have Docker authority."""
import os, socket, socketserver, stat, threading, time
from pathlib import Path
from local_protocol import REQUEST, RESPONSE, REVERSE, MAX_INPUT, MAX_OUTPUT, receive, send, peer_uid
from job_queue import OfficeJobQueue, QueueError

class SchedulerHandler(socketserver.BaseRequestHandler):
    def handle(self):
        sock=self.request;key=None
        try:
            if peer_uid(sock)!=self.server.allowed_uid:return
            deadline=time.monotonic()+10
            kind,size=REQUEST.unpack(receive(sock,REQUEST.size,deadline))
            if kind not in REVERSE or not 4<=size<=MAX_INPUT:
                self.reply(422);return
            data=receive(sock,size,deadline)
            try:key=self.server.queue.submit(REVERSE[kind],data)
            except QueueError as e:
                self.reply(503 if str(e) in ('queue_full','queue_unavailable') else 422);return
            del data
            # The ingress has a shorter overall deadline than the standalone
            # scheduler's worst-case job lifetime. Unread running results expire.
            deadline=time.monotonic()+35
            while time.monotonic()<deadline:
                status=self.server.queue.status(key)
                if status in ('ready','failed'):
                    try:pdf=self.server.queue.take(key)
                    except QueueError:self.reply(422);return
                    key=None;self.reply(200,pdf);return
                if status=='missing':self.reply(503);return
                time.sleep(.05)
            self.reply(504)
        except (OSError,EOFError,TimeoutError):pass
        finally:
            if key is not None:self.server.queue.cancel(key)
    def reply(self,status,data=b''):
        if len(data)>MAX_OUTPUT:status=502;data=b''
        deadline=time.monotonic()+5
        send(self.request,RESPONSE.pack(status,len(data)),deadline)
        if data:send(self.request,data,deadline)

class SchedulerServer(socketserver.ThreadingUnixStreamServer):
    daemon_threads=False
    request_queue_size=4
    def __init__(self,path,allowed_uid,allowed_gid,queue):
        path=Path(path);parent=path.parent
        info=parent.lstat()
        if not stat.S_ISDIR(info.st_mode) or info.st_uid!=os.getuid() or info.st_mode&0o027 or info.st_gid!=allowed_gid:
            raise ValueError('Socket directory must be scheduler-owned, group-matched, and inaccessible to others (0750 or stricter)')
        if path.exists() or path.is_symlink():raise ValueError('Socket already exists; operator must inspect it')
        self.queue=queue;self.allowed_uid=allowed_uid
        self.slots=threading.BoundedSemaphore(4)
        super().__init__(str(path),SchedulerHandler,bind_and_activate=False)
        try:
            self.server_bind()
            os.chown(path,-1,allowed_gid);os.chmod(path,0o660)
            self.server_activate()
        except BaseException:
            super().server_close()
            if path.is_socket():path.unlink()
            raise
        self.path=path
    def process_request(self,request,address):
        if not self.slots.acquire(blocking=False):
            self.shutdown_request(request);return
        try:super().process_request(request,address)
        except BaseException:self.slots.release();raise
    def process_request_thread(self,request,address):
        try:super().process_request_thread(request,address)
        finally:self.slots.release()
    def server_close(self):
        super().server_close()
        if hasattr(self,'path') and self.path.is_socket():self.path.unlink()

def main():
    path=os.environ['OFFICE_SCHEDULER_SOCKET']
    uid=int(os.environ['OFFICE_INGRESS_UID']);gid=int(os.environ['OFFICE_INGRESS_GID'])
    if uid in (0,os.getuid()):raise SystemExit('Use a distinct, non-root ingress account')
    with OfficeJobQueue() as queue:
        with SchedulerServer(path,uid,gid,queue) as server:server.serve_forever()
if __name__=='__main__':main()
