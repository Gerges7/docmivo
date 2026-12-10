"""One document per disposable offline container. No HTTP listener or credentials."""
import sys
from server import MAX_INPUT, FORMATS, Rejected, convert

def main():
    if len(sys.argv)!=2 or sys.argv[1] not in FORMATS:
        print('unsupported_format',file=sys.stderr);return 20
    try:
        data=sys.stdin.buffer.read(MAX_INPUT+1)
        pdf=convert(data,sys.argv[1])
        sys.stdout.buffer.write(pdf);sys.stdout.buffer.flush()
        return 0
    except Rejected as exc:
        print(exc.message,file=sys.stderr)
        return {413:21,415:20,422:22,503:23,504:24}.get(exc.code,22)
    except Exception:
        print('conversion_failed',file=sys.stderr);return 25

if __name__=='__main__':raise SystemExit(main())
