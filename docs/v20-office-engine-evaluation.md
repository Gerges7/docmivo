# Office engine evaluation — V20.3

## Decision

Retain browser-local PDF-to-Office modes. Validate native Office-to-PDF separately using LibreOffice in CI; no production service, deployment, paid plan change, credentials, or visitor document processing is introduced by this probe.

- Cloudflare Workers has a 128 MB isolate limit: https://developers.cloudflare.com/workers/platform/limits/
- Containers require Workers Paid and incur resource-based usage: https://developers.cloudflare.com/containers/platform/pricing/
- Gotenberg documents native Office-to-PDF via LibreOffice: https://gotenberg.dev/docs/libreoffice/convert
- These routes do not establish editable PDF-to-DOCX reconstruction quality.

## Reproduction

Install LibreOffice Writer, Calc and Impress, Poppler and the pinned Python fixture dependencies from the workflow. Run:

```sh
python cloudflare/tests/office-engine-probe.py --report qa-artifacts/office-engine-probe.json
```

Initial isolated execution using LibreOffice 25.2.3.2 on December 10, 2026: 3/3 synthetic cases passed (DOCX 2 pages, XLSX 1 page, PPTX 2 pages); all expected text markers matched their respective pages. Elapsed times were approximately 1.7, 1.2 and 1.3 seconds respectively, including process startup. Those are environment-specific observations, not production latency or full visual fidelity.

## Production acceptance before enabling a service

1. Add Arabic/RTL, embedded fonts, images, complex tables, slide geometry, spreadsheet print ranges, formulas and error fixtures; compare independent renderings and page content.
2. Validate upload structure and enforce decompression, memory, page, concurrency, output and wall-clock limits. Use disposable profiles and isolated temporary directories; prevent macros, external document links, SSRF, persistent storage and unintended network egress.
3. Require explicit consent for server-side processing, transparent retention rules, private service authentication, rate limits, operational monitoring and spending caps.
4. Exercise real HTTP integration, content validation, failure handling and deployment checks. Do not publish paused routes until they pass the required gates.
5. Do not claim fidelity for arbitrary Office files or PDF-to-Office reverse conversion based on this baseline.

No external files or personal information are used in the probe.

## Extended local probe

December 10, 2026: 6/6 synthetic cases passed with LibreOffice 25.2.3.2. In addition to the three baseline cases, the new fixtures test Arabic text markers, image color presence, spreadsheet formula recalculation (1250.75 × 2 = 2501.50), preservation of 00042, exclusion of content outside the print area, and 16:9 slide geometry. This tests narrow markers and raster colors, not complete visual fidelity or arbitrary documents. The CI workflow now runs the extended probe. No public service is activated.
