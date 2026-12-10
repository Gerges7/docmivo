"""Small bounded Linux Unix-socket protocol; no Docker dependencies."""
import socket, struct, time
MAX_INPUT=15*1024*1024
MAX_OUTPUT=24*1024*1024
FORMATS={'docx':1,'xlsx':2,'pptx':3}
REVERSE={v:k for k,v in FORMATS.items()}
REQUEST=struct.Struct('!BI')
RESPONSE=struct.Struct('!HI')
def remaining(deadline):
    seconds=deadline-time.monotonic()
    if seconds<=0:raise TimeoutError('deadline')
    return seconds
def receive(sock,n,deadline):
    buf=bytearray(n);view=memoryview(buf);offset=0
    while offset<n:
        sock.settimeout(remaining(deadline))
        count=sock.recv_into(view[offset:])
        if not count:raise EOFError('short frame')
        offset+=count
    return bytes(buf)
def send(sock,data,deadline):
    sock.settimeout(remaining(deadline));sock.sendall(data)
def peer_uid(sock):
    return struct.unpack('3i',sock.getsockopt(socket.SOL_SOCKET,socket.SO_PEERCRED,struct.calcsize('3i')))[1]
