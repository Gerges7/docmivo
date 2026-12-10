"""Trusted operator-side CLI. Never expose Docker or this runner to HTTP clients.

Each job uses a fresh offline container, with only stdin/stdout connected.
This is a laboratory orchestration reference, not a production ingress service.
"""
import argparse, os, selectors, subprocess, tempfile, time, uuid
from pathlib import Path

IMAGE='docmivo-office-job-lab'
PREFIX='docmivo-office-job-'
KINDS=frozenset(('docx','xlsx','pptx'))
MAX_INPUT=15*1024*1024
MAX_OUTPUT=24*1024*1024

class JobError(RuntimeError): pass

def docker(args,timeout=15):
    return subprocess.run(['docker',*args],stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout,check=False)

def run_job(kind,data,timeout=45):
    if kind not in KINDS: raise JobError('unsupported_format')
    if not isinstance(data,bytes) or not 0<len(data)<=MAX_INPUT:raise JobError('input_limit')
    if not data.startswith(b'PK\x03\x04'):raise JobError('invalid_office_archive')
    if not 0<timeout<=45:raise JobError('invalid_timeout')
    name=PREFIX+uuid.uuid4().hex
    args=['create','--name',name,'--label','docmivo.office.lab=true','--interactive','--pull','never',
          '--network','none','--read-only','--tmpfs','/tmp:rw,nosuid,nodev,size=384m',
          '--memory','1g','--memory-swap','1g','--cpus','1','--pids-limit','128',
          '--cap-drop','ALL','--security-opt','no-new-privileges','--user','10001:10001',
          '--log-driver','none','--entrypoint','python3',IMAGE,'/app/job.py',kind]
    # No host directories, Docker socket, server secret, user-supplied command,
    # port publication or network access inside the conversion container.
    created=False; proc=None; output=bytearray()
    try:
        result=docker(args)
        if result.returncode:raise JobError('container_create_failed')
        created=True
        deadline=time.monotonic()+timeout
        with tempfile.TemporaryFile() as source:
            source.write(data);source.seek(0)
            proc=subprocess.Popen(['docker','start','--attach','--interactive',name],stdin=source,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
            with selectors.DefaultSelector() as sel:
                sel.register(proc.stdout,selectors.EVENT_READ)
                while True:
                    remaining=deadline-time.monotonic()
                    if remaining<=0:raise JobError('conversion_timeout')
                    if not sel.select(remaining):raise JobError('conversion_timeout')
                    chunk=os.read(proc.stdout.fileno(),65536)
                    if not chunk:break
                    if len(output)+len(chunk)>MAX_OUTPUT:raise JobError('output_limit')
                    output.extend(chunk)
            try:code=proc.wait(timeout=max(.01,deadline-time.monotonic()))
            except subprocess.TimeoutExpired:raise JobError('conversion_timeout') from None
            if code:raise JobError('conversion_rejected')
        # Inspect the container's actual exit status, independently of attach.
        status=docker(['inspect','--format','{{.State.ExitCode}}',name],timeout=5)
        if status.returncode or status.stdout.strip()!=b'0':raise JobError('conversion_rejected')
        if not output.startswith(b'%PDF-'):raise JobError('invalid_output')
        return bytes(output)
    except subprocess.TimeoutExpired:raise JobError('docker_timeout') from None
    finally:
        if proc is not None:
            if proc.poll() is None:proc.kill()
            proc.wait();proc.stdout.close()
        # Removal is mandatory, even on timeout, rejection or oversized stdout.
        # No --rm race with the independent exit-status check.
        removed=docker(['rm','--force',name],timeout=10)
        if removed.returncode and (created or b'No such container' not in removed.stderr):raise JobError('container_cleanup_failed')

def main():
    p=argparse.ArgumentParser(description='Trusted local operator only; one disposable offline container per job.')
    p.add_argument('kind',choices=sorted(KINDS));p.add_argument('input',type=Path);p.add_argument('output',type=Path)
    args=p.parse_args()
    with args.input.open('rb') as stream:data=stream.read(MAX_INPUT+1)
    try:pdf=run_job(args.kind,data)
    except JobError as exc:p.exit(1,str(exc)+'\n')
    # Fail rather than overwrite existing output.
    with args.output.open('xb') as stream:stream.write(pdf)
if __name__=='__main__':main()
