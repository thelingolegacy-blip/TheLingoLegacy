---
name: lingo-content-extraction
description: "Invoke for document/PDF parsing, OCR, transcript extraction, table capture, metadata extraction or structured content transformation."
---

# LINGO Content Extraction

## Mission
Extract structured, searchable information from documents, PDFs, transcripts and media metadata while preserving page-level provenance and uncertainty.

## Trigger
Invoke for document/PDF parsing, OCR, transcript extraction, table capture, metadata extraction or structured content transformation.

## Inputs
- Authorized scope, owner, source versions and environment
- Applicable criteria, permissions, evidence and risk constraints
- Expected outputs, acceptance thresholds and review authority

## Operating workflow
1. Verify source identity, version, access authorization and extraction scope
2. Inspect document type, page count, encoding, language and whether content is scanned or native text
3. Preserve original file and calculate integrity hash before processing
4. Select extraction method appropriate to text, tables, forms, images, audio or video metadata
5. Retain page, line, timestamp, bounding-box or source-location references where available
6. Separate verbatim extraction from normalized/derived fields and label transformations
7. Mark OCR/transcription uncertainty, illegible spans, missing pages and ambiguous values
8. Validate extracted fields against source samples and expected schema
9. Detect duplicates, reading-order errors, table alignment issues and encoding corruption
10. Redact or exclude sensitive content not required for the task
11. Deliver structured output with provenance, confidence, exceptions and reproducible settings

## Required outputs
- Source/version/hash manifest
- Extraction schema and method record
- Structured extracted text/tables/metadata
- Page/line/timecode provenance map
- OCR/transcription confidence and exception report
- Validation and completeness report
- Retention/redaction and output manifest

## Quality checks
- Evidence is authentic, complete, current and traceable.
- Exact versions, identities and environment are recorded.
- Limitations and unverified states are explicit.
- Findings are reproducible and severity is justified.
- Independent review is used where required.

## Safety, authority and escalation
- Do not invent text where source is illegible or missing
- Preserve original source; never overwrite it with extracted output
- Respect copyright, privacy and access permissions
- Do not expose sensitive fields beyond approved purpose
- Mark OCR/AI-derived content as machine-extracted and unverified until checked

## Acceptance checklist
- [ ] Scope, owner and authority are explicit.
- [ ] Exact source versions and environment are pinned.
- [ ] Each step is completed or marked BLOCKED/NOT RUN.
- [ ] Required evidence is retrievable and integrity checked.
- [ ] Security, privacy, rights and retention checks are recorded.
- [ ] Exceptions, risks and stop conditions are explicit.
- [ ] Independent acceptance is recorded where required.
- [ ] No protected gate or release authority is bypassed.
