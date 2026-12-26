# LINGOrng security boundary
- Production outcome consumers must execute on trusted servers; public clients, browser demos and device apps are not authoritative. Never deserialize a random source, weight table, paytable or payout from a public request.
- Web Crypto is mandatory; invalid bounds, entropy sources and exhausting rejection sampling fail closed. No weak fallback.
- Integer ranges and cumulative weights are bounded to 2^32. Zero weights are permitted but never selected. Snapshots freeze weight thresholds, not arbitrary value objects.
- The internal entropy injection seam exists for trusted existing server engine compatibility and deterministic tests; it is not exported by the package entry point.
- No raw entropy, credentials, player identifiers or generator state should be stored in evidence. Record outcome IDs, rule versions and result digests in an access-controlled durable ledger when integrating. A digest alone is not tamper-evident without a trusted anchor.
- This package does not implement the authenticated transaction, idempotency storage, audit ledger, device parity or regulated gaming certification. No wagering, paid or redeemable credits, deployment or G02 acceptance is authorized.
