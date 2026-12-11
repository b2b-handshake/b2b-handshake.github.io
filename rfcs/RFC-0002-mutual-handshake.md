# RFC-0002: Mutual Handshake Anti-Spam Filter for `/b2b` Inbound Requests

- **Status:** Draft
- **Author(s):** Roberto González / Baitolab Studio SpA (`baitolab.cl`)
- **Target Version:** `B2B-HM/0.2`

## Summary

Allow senders contacting a receiving company's `/b2b` endpoint to attach a lightweight, verifiable Ed25519 proof of their own domain identity (`sender_domain`, `timestamp`, `nonce`, `signature`), enabling cryptographic spam filtering and priority routing.

## Motivation & Equality Impact

Publishing an open `/b2b` contact channel exposes organizations to automated spam and unsolicited bulk outreach. Traditional CAPTCHAs block legitimate AI agents acting on behalf of real companies.

By allowing senders to sign their contact request with their own `_b2b-hm.<sender_domain>` key:
- Receivers can cryptographically verify that a request comes from a real domain with an active B2B Handshake Manifest.
- Verified peers can be prioritized within the receiver's SLA, while unverified requests remain subject to standard rate-limiting.
- This creates a positive adoption incentive: organizations wishing to initiate high-trust B2B outreach publish their own manifest too.

## Specification

### 1. Optional Mutual Handshake Envelope

When submitting a request to `contact_channel.path` (e.g., `POST /b2b`), a sender may include:

```json
{
  "sender_domain": "sender-company.com",
  "timestamp": "2026-12-11T17:00:00Z",
  "nonce": "8f3c9a1b2e4d...",
  "signature": "ed25519:<base64url>"
}
```

### 2. Signature Payload & Verification

The signature is computed over the canonicalized (`RFC 8785`) tuple `{ target_domain, sender_domain, timestamp, nonce, body_sha256 }` with domain-separation prefix `b2b-hm-contact-v0.2:`.

Receivers verify:
1. `timestamp` is within an acceptable replay window (e.g., `± 300` seconds).
2. `nonce` has not been seen within the replay window.
3. `signature` validates against the Ed25519 public key in `_b2b-hm.<sender_domain>` DNS TXT.

## Backwards Compatibility

Optional extension for `contact_channel` endpoints. Receiving `/b2b` forms remain usable by human visitors without a manifest, while verified `B2B-HM` senders gain cryptographic priority.
