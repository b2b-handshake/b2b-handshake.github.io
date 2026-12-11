# B2B-HM/0.1 — Technical Specification

Protocol version: `B2B-HM/0.1` · Schema: [`schema/b2b-handshake-0.1.schema.json`](schema/b2b-handshake-0.1.schema.json) · Web view: [`spec/index.html`](spec/index.html)

## 1. Overview

A **B2B Handshake Manifest** is a public, cryptographically signed JSON document hosted at `/.well-known/b2b-handshake.json` on an organization's own domain. It lets humans and AI agents verify:

1. **Identity (`identity`)** — Who the organization is, anchored to a domain it controls.
2. **Capabilities (`capabilities`)** — At most 5 core capabilities, each backed by at least 1 HTTPS `proof`.
3. **Needs (`needs`)** — What partnerships, vendors, or solutions the organization is actively seeking.
4. **Contact Policy (`contact_policy` & `contact_channel`)** — Response SLA (`<= 72` business hours), business hours, allowed intents, and cadence limits.
5. **Cryptographic Trust (`trust`)** — Ed25519 public key (also published in DNS TXT), SHA-256 content hash, signature, and hash chain to the prior manifest.

## 2. Hard Equality Rules (Level Playing Field)

To uphold Principle 5 (*Equal footing over corporate weight*), every manifest—regardless of organization size or budget—must obey the exact same hard limits:

| Rule | Limit | Enforcement |
|---|---|---|
| Core capabilities | `1` to `5` (`maxItems: 5`) | JSON Schema + Verifier |
| Proof per capability | `>= 1` valid `https://` URL | JSON Schema + Verifier |
| `identity.summary` | `maxLength: 280` characters | JSON Schema |
| `capabilities[].description` | `maxLength: 240` characters | JSON Schema |
| `needs[].criteria` | `maxLength: 240` characters | JSON Schema |
| Serialized JSON payload | `<= 16 KB` (`16,384` bytes UTF-8) | Verifier |
| Capability lock-in | `30` days minimum (`governance.capability_lock_days = 30`) | History / Verifier |
| Removal cooldown | `180` days before re-listing (`governance.relisting_cooldown_days = 180`) | History / Verifier |
| Manifest TTL | `90` days exact (`expires_at - published_at = 90d`) | Verifier |
| Response SLA | `1` to `72` business hours | JSON Schema + Verifier |

Any manifest exceeding these limits is invalid without exception.

## 3. Lifecycle Modes: `draft` → `published`

- **`draft`**: Local working file (`trust.manifest_hash` and `trust.signature` may be `null`; clocks inactive). Never published to `/.well-known/`.
- **`published`**: Signed with Ed25519, `published_at` and `expires_at` (`+90d`) set, `manifest_hash` and `previous_hash` sealed. Only `published` manifests are accepted at `/.well-known/b2b-handshake.json`.

## 4. Cryptography & DNS Anchoring

### 4.1 Canonicalization (JCS-aligned)

- Object keys sorted lexicographically (recursive), no whitespace.
- Array order preserved; UTF-8 encoding.
- All numeric fields in the schema are integers, ensuring byte-for-byte alignment with **JCS (RFC 8785)**.

### 4.2 Content Hash (`manifest_hash`)

```text
payload       = manifest with trust.manifest_hash = null and trust.signature = null
manifest_hash = "sha256:" + hex( SHA-256( canonical(payload) ) )
```

### 4.3 Ed25519 Signature

```text
signature = "ed25519:" + base64url( Ed25519Sign( private_key, ascii("b2b-hm-v0.1:" + hex) ) )
```

The domain-separation prefix `b2b-hm-v0.1:` prevents cross-protocol signature reuse.

### 4.4 DNS TXT Anchor

Publish a DNS TXT record at `_b2b-hm.<domain>`:

```text
v=b2b-hm0.1; k=ed25519; p=<base64url SPKI DER public key>
```

`trust.public_key` in the JSON carries `"ed25519:" + <base64url SPKI DER>`. A manifest signed with a key absent from `_b2b-hm.<domain>` cannot pass strict DNS verification.

## 5. Public Endpoints

```text
https://<domain>/.well-known/b2b-handshake.json
https://<domain>/.well-known/b2b-changelog.json
https://<domain>/.well-known/b2b-history/<hash-hex>.json
```

## 6. Key Rotation & Security

- Private keys never enter Git, manifests, or chat; store with `0600` permissions.
- When rotating keys, publish the new key in `_b2b-hm.<domain>` before signing the new manifest (chained via `trust.previous_hash`).
- Never include personal data or secrets in a public manifest.
- In `B2B-HM/0.1`, `trust.peer_attestations` is reserved as an empty array `[]` pending `B2B-HM/0.2` RFC specification.
