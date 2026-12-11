# RFC-0001: Decentralized Peer Endorsements (`/.well-known/b2b-endorsements.json`)

- **Status:** Draft
- **Author(s):** Roberto González / Baitolab Studio SpA (`baitolab.cl`)
- **Target Version:** `B2B-HM/0.2`

## Summary

Define a decentralized, cryptographically verifiable mechanism for client and partner domains to endorse specific capabilities of a provider domain without any central authority, directory, or reputation broker.

## Motivation & Equality Impact

Principle 3 (*Peer validation over opaque reputation*) states that the strongest proof of a great partner is the endorsement of those who have worked alongside them. In `B2B-HM/0.1`, `trust.peer_attestations` was reserved as an empty array `[]` pending formal cryptographic rules.

To preserve a level playing field:
- Every endorsement is hosted on the **endorser's own domain**, not bought or aggregated on a third-party review site.
- Summaries are capped at `200` characters so endorsements remain concise and comparable.

## Specification

### 1. Client-hosted Endorsements File

An endorsing organization publishes a signed JSON document at:

```text
https://<client-domain>/.well-known/b2b-endorsements.json
```

Each entry in `endorsements[]` contains:

- `provider_domain`: Hostname of the endorsed provider.
- `capability_id`: Exact `id` slug from the provider's `capabilities[]`.
- `issued_at`: ISO-8601 timestamp.
- `expires_at`: ISO-8601 timestamp (annual renewable validity, max `365` days).
- `summary`: Brief endorsement note (`maxLength: 200`, no control or invisible Unicode characters).

The entire `b2b-endorsements.json` document is canonicalized via **RFC 8785 (JCS)** and signed with the client domain's Ed25519 private key (anchored at `_b2b-hm.<client-domain>`), using domain separation prefix `b2b-hm-endorsement-v0.2:`.

### 2. Provider Discovery Reference

A provider may list endorsing client URLs in its manifest (`endorsement_sources[]`, capped in `B2B-HM/0.2`), allowing verifiers and AI agents to fetch each client's `b2b-endorsements.json` and verify the signature directly against `_b2b-hm.<client-domain>`.

## Backwards Compatibility

Fully backwards-compatible with `B2B-HM/0.1`. `B2B-HM/0.1` verifiers continue ignoring `trust.peer_attestations` and unknown fields are only introduced under `B2B-HM/0.2`.
