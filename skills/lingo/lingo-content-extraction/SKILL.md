---
name: lingo-content-extraction
description: "Invoke for PDF/document parsing, OCR, transcript extraction, table/metadata extraction, media transcription, batch ingestion or source-to-structured-data conversion."
---

# LINGO Content Extraction

## Mission
Extract structured, traceable information from documents, PDFs, images, audio, video and transcripts while preserving source fidelity, privacy and uncertainty.

## Trigger
Invoke for PDF/document parsing, OCR, transcript extraction, table/metadata extraction, media transcription, batch ingestion or source-to-structured-data conversion.

## Inputs
- Source files/URLs and authorization to process
- File types, page ranges, languages, scans and media properties
- Target schema, fields, tables and output format
- OCR/transcription model/tool versions and confidence thresholds
- Privacy, copyright, retention and access restrictions
- Quality sampling, exception handling and acceptance criteria

## Operating workflow
1. Inventory sources, file hashes, formats, size, page/frame counts and provenance
2. Confirm access rights, privacy classification and allowed processing location
3. Choose extraction method by source type: native text, layout parsing, OCR, ASR or metadata parser
4. Preserve page/section/timecode coordinates and original ordering in extracted records
5. Extract tables with headers, units, footnotes, merged cells and row/column relationships
6. Record language, encoding, tool/model version, confidence and transformation steps
7. Validate extracted fields against source pages/frames using representative sampling
8. Flag low-confidence OCR/ASR, handwriting, ambiguous tables, missing pages and malformed files for review
9. Normalize only with reversible transformations; preserve raw extraction and original values
10. Deduplicate by source identity/hash without collapsing distinct versions
11. Apply access, retention and deletion rules; deliver source-linked output and exception report

## Required outputs
- Source inventory and checksum manifest
- Extraction method/tool/version record
- Structured text, table, transcript and metadata outputs
- Page/section/timecode provenance map
- Confidence and validation report
- Exception/low-confidence review queue
- Normalized dataset with raw-source preservation
- Retention/access and processing audit

## Quality checks
- Source identity and hashes are preserved
- Extraction retains coordinates/order and units
- OCR/ASR confidence and limitations are disclosed
- Tables are validated against source layout
- Normalization is reversible and documented
- Sensitive content is protected and minimized

## Safety, authority and escalation
- Do not process restricted/private material without authorization
- Do not treat OCR/ASR output as authoritative without verification
- Respect copyright, consent and retention restrictions
- Do not infer sensitive traits from extracted content
- Escalate low-confidence critical figures, legal clauses and safety instructions

## Acceptance checklist
- [ ] Scope, source identity and authority are explicit.
- [ ] Inputs, versions and provenance are recorded.
- [ ] Each workflow step is completed or marked BLOCKED/NOT RUN.
- [ ] Outputs and evidence are retrievable and integrity-checked.
- [ ] Privacy, copyright, security and retention controls are recorded.
- [ ] Uncertainty, exceptions and stop conditions are explicit.
- [ ] Human approval precedes protected restore, mutation or acceptance.
- [ ] No independence or authority boundary is bypassed.
