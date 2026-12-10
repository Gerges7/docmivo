"""Trusted, single-process, memory-bounded laboratory scheduler.

No HTTP listener, persistence, retries, Docker socket sharing or public API.
Only an operator-side process may instantiate this queue.
"""
from collections import deque
from dataclasses import dataclass, field
import threading
import time
import uuid
from disposable_runner import run_job, JobError, KINDS, MAX_INPUT, MAX_OUTPUT

class QueueError(RuntimeError): pass

@dataclass
class Entry:
    kind: str
    source: bytes = field(repr=False)
    deadline: float
    state: str = 'queued'
    result: bytes = field(default=b'',repr=False)
    error: str = ''
    expires: float = 0

class OfficeJobQueue:
    def __init__(self, *, workers=2, capacity=6, queue_ttl=30, result_ttl=60, runner=run_job):
        if type(workers) is not int or type(capacity) is not int or not 1<=workers<=2 or not workers<=capacity<=6:
            raise ValueError('Unsupported concurrency or capacity')
        if not 0<queue_ttl<=60 or not 0<result_ttl<=120:
            raise ValueError('Unsupported expiry')
        self.workers=workers;self.capacity=capacity;self.queue_ttl=queue_ttl;self.result_ttl=result_ttl
        self.runner=runner;self.cv=threading.Condition();self.entries={};self.pending=deque()
        self.closed=False;self.faulted=False
        self.threads=[threading.Thread(target=self._worker,name=f'office-job-{i}',daemon=True) for i in range(workers)]
        for thread in self.threads:thread.start()

    def _sweep(self):
        now=time.monotonic()
        expired=[key for key,e in self.entries.items() if (e.state=='queued' and now>=e.deadline) or (e.state in ('ready','failed') and now>=e.expires)]
        for key in expired:del self.entries[key]
        if expired:self.pending=deque(key for key in self.pending if key in self.entries)

    def submit(self,kind,source):
        if kind not in KINDS:raise QueueError('unsupported_format')
        if not isinstance(source,bytes) or not 0<len(source)<=MAX_INPUT:raise QueueError('input_limit')
        if not source.startswith(b'PK\x03\x04'):raise QueueError('invalid_office_archive')
        with self.cv:
            self._sweep()
            if self.closed or self.faulted:raise QueueError('queue_unavailable')
            # Every entry reserves one input + one output allowance; completed
            # but unread results also occupy capacity, preventing accumulation.
            if len(self.entries)>=self.capacity:raise QueueError('queue_full')
            key=uuid.uuid4().hex
            self.entries[key]=Entry(kind,source,time.monotonic()+self.queue_ttl)
            self.pending.append(key);self.cv.notify()
            return key

    def status(self,key):
        with self.cv:
            self._sweep();entry=self.entries.get(key)
            if entry is None:return 'missing'
            return entry.state

    def take(self,key):
        """Single-use result retrieval. Never return internal engine errors."""
        with self.cv:
            self._sweep();entry=self.entries.get(key)
            if entry is None:raise QueueError('job_missing')
            if entry.state not in ('ready','failed'):raise QueueError('job_not_ready')
            del self.entries[key]
            if entry.state=='failed':raise QueueError(entry.error)
            return entry.result

    def cancel(self,key):
        with self.cv:
            self._sweep();entry=self.entries.get(key)
            if entry is None:return False
            if entry.state=='running':return False
            del self.entries[key]
            self.pending=deque(k for k in self.pending if k!=key)
            return True

    def snapshot(self):
        with self.cv:
            self._sweep()
            return {state:sum(e.state==state for e in self.entries.values()) for state in ('queued','running','ready','failed')} | {'capacity':self.capacity,'available':not self.closed and not self.faulted}

    def _worker(self):
        while True:
            with self.cv:
                self._sweep()
                while not self.pending and not self.closed:
                    self.cv.wait(timeout=.25);self._sweep()
                if self.closed:return
                key=self.pending.popleft();entry=self.entries.get(key)
                if entry is None:continue
                if self.faulted:
                    del self.entries[key];continue
                entry.state='running';source=entry.source;entry.source=b''
            result=b'';error='';fatal=False
            try:
                result=self.runner(entry.kind,source)
                if not isinstance(result,bytes) or not 5<=len(result)<=MAX_OUTPUT or not result.startswith(b'%PDF-'):
                    result=b'';error='invalid_output'
            except JobError as exc:
                error='conversion_failed'
                # Unknown Docker state is not a routine document rejection.
                fatal=str(exc) in ('container_cleanup_failed','docker_timeout','container_create_failed')
            except Exception:
                error='conversion_failed';fatal=True
            finally:
                source=b''
            with self.cv:
                if fatal:
                    self.faulted=True
                    for pending_key in self.pending:self.entries.pop(pending_key,None)
                    self.pending.clear()
                if self.closed:
                    self.entries.pop(key,None)
                else:
                    entry.state='failed' if error else 'ready'
                    entry.error=error;entry.result=result;entry.expires=time.monotonic()+self.result_ttl
                self.cv.notify_all()
            # Release worker-local references before waiting for more work.
            del entry,result

    def close(self):
        # Stop admitting and discard queued/unread jobs. Running jobs finish
        # under the disposable runner deadline and must perform their cleanup.
        with self.cv:
            self.closed=True;self.pending.clear()
            for key in list(self.entries):
                if self.entries[key].state!='running':del self.entries[key]
            self.cv.notify_all()
        for thread in self.threads:thread.join(timeout=75)
        if any(t.is_alive() for t in self.threads):raise QueueError('shutdown_incomplete')

    def __enter__(self):return self
    def __exit__(self,*args):self.close()
