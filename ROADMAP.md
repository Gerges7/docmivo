# DocMivo roadmap — 2026-12-07

## Release rules
No unverified tool should be indexed, advertised, or reactivated. Keep private inputs out of analytics and logs. No paid service, subscription or billing upgrade without owner approval. Validate the actual production route and output, not simply HTTP 200. Maintain existing AdSense safeguards.

## P0: writing suite and cost-safe foundations
- [x] Initial beta implementation (code, pending CI and browser QA): word counter, descriptive readability metrics, two-text similarity, draft citation generator.
- [x] PDF-to-Markdown beta: selectable text with page headings; not layout/structure reconstruction.
- [x] Added homepage beta preview, shared theme preferences for new pages, Arabic/English controls and statuses for seven AI writing tools (merged, local CI passed). Remaining local tools' Arabic translations and full UI localization still pending.
- [x] Added bounded local PDF/TXT import for AI writing and source checks, updated privacy disclosures and readiness diagnostics (merged, CI passed).
- [x] DOCX main-body text import beta implemented with bounded ZIP decompression and browser regression tests (merged; CI passed).
- [x] Arabic/English controls and dynamic results for seven local writing/conversion utilities; corrected combining-mark word segmentation and diacritic-insensitive similarity (merged; CI passed). Other PDF beta tools and source checker localization still pending.
- [ ] Arabic/English full UI translations, existing theme switch, accessibility, PDF/DOCX text import, responsive journey tests, exact-output fixtures, noindex removal and navigation after QA.
- [x] Guarded beta UI and API code for humanizer, grammar, paraphrase, summarize, expand, shorten, translate; merged after CI; provider configuration enabled.
- [x] Workers Paid confirmed; owner published USD 0.05/day gateway policy; prepared controlled beta activation with 4,000 estimated daily neuron reservation (CI passed and configuration merged; owner confirmed production configuration and one real Humanizer response; broader inference verification pending).
- [x] Activated configuration merged to main after CI; added production readiness checks, release markers and bounded real inference smoke (production verification blocked: homepage HTTP 403 in runs 47897771430 and 47907112947; smoke 47897771448 stopped before inference. No blanket security bypass).
- [x] Owner-assisted production smoke on 2026-12-07: GET /api/writing-ai returned configured=true, 4,000 daily neurons, seven tasks. Humanizer output preserved meaning and removed redundant opening phrase. This is one user-reported English fixture, not an independent automated benchmark; six remaining tasks and Arabic live quality still need testing. Automated production access remains blocked by HTTP 403.
- [ ] Activate and validate Workers AI with explicit consent, allowlisted prompts/models, bounded input/output, request rate limits and a global daily usage budget; provider activation only after cost/privacy checks. Preserve facts, citations, language and names; no detector-evasion promises.
- [x] Limited Wikipedia-only phrase verification beta, merged after CI; live source QA pending; consent, sampled excerpts, retrieved-text verification and source links. No overall score.
- [ ] Full plagiarism checker: real search provider and verified source comparison, sentence-level matches, links, coverage and report. No invented scores, sources or claims about proprietary academic databases. Two-text similarity is not an internet plagiarism checker.
- [x] English TMR RoBERTa ONNX research preview code, pinned weights, noindex, not linked from public suite; no real inference or accuracy claim until QA. Arabic remains unsupported.
- [x] Added real browser evaluation harness for the pinned TMR model: 12 eligible human Wikipedia, 12 human PMC, 12 modern AI samples from pinned TextSight 2026 CC BY-SA dataset; aggregate descriptive 0.5 counts, no calibration or authorship verdict, no paid inference. Merged after CI; actual run pending. Dataset source: https://huggingface.co/datasets/textsightai/ai-text-detection-benchmark-2026/tree/423b1768f0827675295fd6dc3cd255ad2f411183 .
- [ ] AI detector: independently validated model, calibrated language/length-specific held-out benchmark, abstention and false-positive reporting. Do not infer AI authorship with a generic chatbot or stylistic heuristics.
- [ ] Test no-account experience, privacy, and ad-free processing pages. Publish only working tools.

## P1: iLovePDF parity (official tool inventory reviewed 2026-12-07)
Source: https://www.ilovepdf.com/ and https://www.ilovepdf.com/pricing
- PDF to Word text-only DOCX beta merged after CI; layout fidelity still pending.
- Local beta code: PDF to Excel approximate rows, Scan to PDF image import, raster Redact PDF, ordered PDF Workflow Builder. CI and production verification pending; full fidelity and camera/perspective correction remain pending.
- Missing full-fidelity routes: PDF to Word and PDF to Excel (faithful, editable output; OCR variants); Scan to PDF (camera or file import, perspective correction, crop/rotate, multi-page; change camera permission only on this route); Redact PDF (actual permanent removal, sanitized output and extraction verification); PDF to Markdown (beta above, improve headings, lists and tables).
- Local PDF Forms Builder beta adds editable AcroForm text fields and checkboxes; visual placement and additional field types remain pending.
- Local visual comparison beta (one corresponding page, equal dimensions, downloadable pixel difference) and unified annotation editor (text, outline rectangles, image overlay) coded; pending CI and advanced editing fidelity.
- Existing partial capability: Edit PDF integrated visual editor, including existing-text editing only when reliable; PDF Forms create and modify fields, checkboxes, radio/select; sign PDF certificate-backed signatures and optional request flow; Compare PDF visual and textual diffs; PDF workflows reusable multi-step processing.
- Reactivate only after backend QA: Word/Excel/PowerPoint to PDF, Protect/Unlock, Repair, PDF/A, Searchable OCR, extracted images, AI Summarize/Translate. Verify PDF-to-PowerPoint quality and actual PDF translation layout fidelity separately.
- Verify all already-present competitor routes: merge, split, compression, image conversion, HTML-to-PDF, rotate, page numbers, watermark, remove/extract/reorder pages, crop, OCR, compare, sign.
- Keep current differentiated features: Bates numbers, booklet, n-up, margins, metadata, blank-page removal, QR and image utilities.

## P2: production rollout
- [x] Privacy and cookies articles translated into EN/FR/ES from their existing Arabic policy text, without changing consent implementation or commitments; static coverage and browser regression checks added. Pending CI. Other tool and guide content remains incomplete.
- [x] Added complete reviewed EN/FR/ES article translations for QR and image optimization guides (including generated editorial additions), standalone preference controls, translated browser title/description and mobile browser checks. Coverage inventory is preserved as a CI artifact for subsequent translation passes. Pending CI; remaining guide/legal/tool prose and dynamic messages are not complete.
- [x] Added early saved-locale initialization and first-paint visibility gate on homepage, legacy localized pages and supported writing pages; timeout fallback avoids permanent blank screens. Added delayed-asset browser test; fixes to mobile wrapping and locale regression test setup merged; CI passed. Isolated processing frame flash and full content localization remain pending.
- [x] Initial static-site localization pass: common PDF controls, title/description aliases, shared help/FAQ, image/QR controls, initial guide hub copy, and isolated workspace language messaging. Removed global homepage notice; incomplete Arabic editorial text remains visible and marked with appropriate direction. Build emits a route-level localization coverage report outside dist. CI and full coverage still pending; no paid translation API, no user document translation.
- [x] Replaced partial homepage language switching with reviewed AR/EN/FR/ES catalog titles, descriptions, headings, hero, footer, features, search labels and live consent copy; fixed FR/ES fallback to Arabic. Browser coverage pending CI. Detailed tool pages and guide translations remain a separate unfinished task.
- [x] Prioritized the three initial tools per group using consented GA4 page views (2026-11-10 to 2026-12-07), Search Console demand (2026-11-08 to 2026-12-05), and editorial fallback for sparse/untracked tools; no new tracking. Added dark contrast fixes and browser contrast checks targeting 4.5:1 for selected text surfaces (pending CI; not a full accessibility certification).
- [x] Unified seven-group homepage catalog merged in PR #64 after Quality Gate 47928711653 and Browser Journeys 47928711389; production verification pending.
- [ ] Disjoint 72-row detector evaluation excluding all original pilot IDs; same dataset, not external validation. Added harness and unit tests; execution pending.
- [x] Unified homepage tool catalog: seven functional groups, three-card previews, per-group expansion, global Arabic/English alias search, compact responsive grid and explicit beta badges (merged; CI passed). No paused tools or AI detector in public navigation; no changes to tool URLs, indexing or monetization.
- CI, browser journeys (desktop/mobile), Arabic/English, malformed/large/encrypted inputs, file round-trip validity, privacy and security, performance and accessibility.
- Update internal navigation, guides, sitemap and canonical metadata after successful QA; maintain truthful availability and avoid thin/duplicate pages.
- Preserve existing ad policy and evaluate ad placements separately after tool QA.
