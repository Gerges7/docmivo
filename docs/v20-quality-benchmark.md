# DocMivo V20 — quality-first release criteria

## Baseline (2026-12-09)
- Main run 48389816795: 94 browser checks passed; one isolated PDF page invalid-selection check timed out.
- Main run 48389816164: production release verification failed; HTTP 403 and expected release fingerprints not verified. Do not treat this as a production pass or disable access protections to make CI green.
- PR #86 checks succeeded before merge; production still requires independent confirmation.

## Inventory
Every Cloudflare build generates an internal quality-registry.json from actual generated routes and final catalog cards. Listed, beta, paused and unlisted are exposure states, not quality certifications. Any paused route linked by the catalog or lacking a noindex meta tag stops the build. Unverified processing modes must be reviewed before being marketed.

## Benchmark protocol
Use synthetic or openly licensed fixtures only, never confidential uploads. Keep immutable source hashes and expected outcomes. Record tool version, browser, hardware, locale, elapsed time, peak memory where available, output hash and structural validation. Test negative cases and cancellation, not only downloads. For competitors, use permitted manual workflows with the same fixtures and disclose limitations, pricing, and any missing results; do not circumvent limits or automate prohibited access.

| Fixture family | Target cases | Primary checks |
| --- | ---: | --- |
| Native and mixed PDF | 40 | pages, order, geometry, text, annotations, forms |
| Scanned PDF and OCR | 40 | CER/WER by language and resolution, reading order |
| DOCX/PPTX/Office | 35 | page count, text, tables, images, RTL, fonts |
| Tables and invoices | 25 | cell accuracy, column structure, numeric values |
| Images and QR | 30 | output format, size, dimensions, decode, transparency |
| Negative and stress | 30 | corrupt, encrypted, empty, unsupported, large, cancellation |

Target: 200 cases; allocation is a plan, not executed results. Publish results only from measured evidence. No hidden substitution of raster output for editable conversion. No passing a tool solely because a file downloaded.

## Release gates
1. Unit, build, and browser checks pass on the same revision.
2. Production release fingerprint and public routes independently verified.
3. No critical confidentiality, destructive output, or invalid-input acceptance failures.
4. Per-tool capability and known limits match UI, docs and indexability.
5. Benchmark score >=90/100 only after documented scoring and hard safety gates: accuracy 40, stability 20, speed 15, UX 10, privacy/security 10, device compatibility 5. Missing dimensions remain unscored, not assumed pass.

## Next work
Complete reproducible fixtures and independent output validators; audit remaining tools with unverified capability notes. Stabilize production access and verify deployment without bypassing protection. Then introduce shared design system, complete localization and improve P0 processing engines before expanding the catalog.
