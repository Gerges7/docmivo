# AI detector research preview — not for production or decisions

Pinned model: https://huggingface.co/onnx-community/tmr-ai-text-detector-ONNX/tree/b9aa251e5bcda7e429fcc936767d921435945b60 (MIT). Base classifier is Oxidane/tmr-ai-text-detector, trained on RAID. Browser runtime pinned to Transformers.js 3.8.1; q8 model file is 126 MB plus supporting assets. Do not present the raw model signal as a probability of authorship or an overall AI percentage. No Arabic support yet. The preview is noindex and not linked from the suite hub. Real inference and independent benchmark are not confirmed by mocked UI tests.

Release gates:
- Test actual model download, tokenizer and inference in mobile/desktop browsers, memory and offline/cache behavior, third-party dependency review and network audit. Self-host or independently verify runtime assets before public use.
- Build independent, licensed, provenance-known English benchmark covering human text, new model outputs, edited/mixed writing, multiple domains, non-native writing and lengths; separate calibration/test sets by source, author and generator.
- Report per-domain FPR, TPR, AUROC, calibration, abstention, uncertainty and 95% confidence intervals, using held-out thresholds. Evaluate Arabic separately with an Arabic-trained model and independent dataset.
- Never use as a sole basis for consequential decisions. Keep research preview excluded from sitemap, advertising and primary navigation until release criteria pass.
