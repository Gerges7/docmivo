# DocMivo Office conversion lab

**Private prototype; do not expose this Python HTTP server publicly.** Native DOCX, XLSX, PPTX → PDF, not reverse conversion. No Cloudflare deployment or billing activation. LibreOffice parsing untrusted documents still requires OS-level isolation and independently enforced network denial, resource and request limits. Validation is defense-in-depth, not proof a document is safe. External relationships (including legitimate hyperlinks), macro-enabled files, embedded OLE/ActiveX and external-link parts are rejected. Older binary Office formats are not supported.

## Local verification (Linux)

Install LibreOffice Writer/Calc/Impress, poppler-utils, util-linux (prlimit), fonts-dejavu-core, fonts-liberation, and Python 3.11+. Create a virtual environment and install requirements-test.txt. Run python -m unittest -v test_service. Tests use synthetic documents, a loopback HTTP server and actual LibreOffice conversions. For manual testing set OFFICE_CONVERTER_SECRET to a locally generated random ASCII secret (minimum 32 characters), and run python server.py; PORT defaults to 8788. Do not reuse the test secret. Keep it out of source, URLs, logs, and client-side JavaScript.

POST /v1/convert/docx (or /xlsx, /pptx), Content-Type: application/octet-stream, explicit Content-Length, Authorization: Bearer <secret>. Returns application/pdf, or a JSON error code. GET /health is liveness only. Input 15 MiB; expanded ZIP 60 MiB; 1500 members; output 24 MiB; output 100 pages; 30-second conversion deadline; 2 in-flight connections; 15-second body deadline. No CORS, no user filenames, no document logs, no persistent job files. Temporary directories are removed on normal completion/failure; infrastructure must also clean up interrupted jobs. HTTP header parsing and response transmission are not hardened for direct Internet exposure.

## Offline container lab (not yet built/tested)

docker build -t docmivo-office-lab . creates an image. To run an isolated smoke test, use a locally generated secret and docker run --rm --network none --read-only --tmpfs /tmp:rw,nosuid,nodev,size=384m --memory 1g --cpus 1 --pids-limit 128 --cap-drop ALL --security-opt no-new-privileges -e OFFICE_CONVERTER_SECRET docmivo-office-lab. The service binds loopback inside the container, so this configuration does not expose an endpoint to the host or Internet. Use docker exec for inside-container smoke tests. The 1 GiB and 384 MiB caps are proposed and require resource/load verification; they were not measured in this environment.

## Production gates

Before connecting the Cloudflare Worker: use a hardened reverse proxy with full request deadlines and strict concurrency; authenticate server-to-server with rotated secret and HTTPS; independently deny conversion worker network egress (including DNS, metadata, and local services); run each conversion with no sensitive mounts, disposable isolated process/container, non-root privileges, cgroup memory/PID/CPU/disk limits; verify cleanup after forced kills; patch LibreOffice and image dependencies; validate output and limits; measure latency, memory, concurrency, malicious fixtures and cost. Require explicit user consent and accurate retention disclosures. The proposed Dockerfile is a starting point, not a production sandbox. No public endpoint should be enabled until these gates pass. Do not treat archive inspection as a replacement for isolation.

Local run: 14 tests passed, including three real Office-to-PDF outputs, malformed archive and authentication cases, overload refusal, and subprocess deadline. This is not a production load test.
