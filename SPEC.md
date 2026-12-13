# B2B-HM/0.1 — Technical Specification (v0.1.2)

Protocol version: `B2B-HM/0.1` · Spec revision: `v0.1.2` · Schema: [`schema/b2b-handshake-0.1.schema.json`](schema/b2b-handshake-0.1.schema.json) · Web view: [`spec/index.html`](spec/index.html)

## 1. Overview

A **B2B Handshake Manifest** is a public, cryptographically signed JSON document hosted at `/.well-known/b2b-handshake.json` on an organization's own domain. It lets humans and AI agents verify:

1. **Identity (`identity`)** — Who the organization is, anchored to a domain it controls (`timezone` optional IANA format to disambiguate business hours).
2. **Capabilities (`capabilities`)** — At most 5 core capabilities, each backed by at least 1 HTTPS `proof` (with optional `content_sha256` and `captured_at` for static evidence).
3. **Needs (`needs`)** — At most 6 active or exploratory needs the organization is seeking.
4. **Contact Policy (`contact_policy` & `contact_channel`)** — Response SLA (`<= 72` business hours), business hours, allowed intents, and cadence limits.
5. **Cryptographic Trust (`trust`)** — Ed25519 public key (also published in DNS TXT), optional `key_id` (`^[a-f0-9]{16}$`), SHA-256 content hash, signature, and hash chain to the prior manifest.

> **Principle 3 Alignment Note:** Cryptographic peer endorsements (`/.well-known/b2b-endorsements.json`) are in open design under [`rfcs/RFC-0001-peer-endorsements.md`](rfcs/RFC-0001-peer-endorsements.md) for `B2B-HM/0.2`. In `B2B-HM/0.1`, `trust.peer_attestations` remains reserved as `[]`.

## 2. Hard Equality Rules (Level Playing Field)

To uphold Principle 5 (*Equal footing over corporate weight*), every manifest—regardless of organization size or budget—must obey the exact same hard limits:

| Rule | Limit | Enforcement |
|---|---|---|
| Core capabilities | `1` to `5` (`maxItems: 5`) | JSON Schema + Verifier |
| Declared needs | `0` to `6` (`maxItems: 6`) | JSON Schema + Verifier |
| Proof per capability | `>= 1` valid `https://` URL | JSON Schema + Verifier |
| `identity.summary` | `maxLength: 280` characters | JSON Schema |
| `capabilities[].description` | `maxLength: 240` characters | JSON Schema |
| `needs[].criteria` | `maxLength: 240` characters | JSON Schema |
| Serialized JSON payload | `<= 16 KB` (`16,384` bytes UTF-8) | Verifier |
| Free-text character safety | No control chars (`U+0000–U+001F`, `U+007F`) or invisible/BiDi Unicode (`U+200B–U+200F`, `U+202A–U+202E`, `U+2060–U+206F`, `U+FEFF`) | JSON Schema + Verifier |
| Capability lock-in | `30` days minimum (`governance.capability_lock_days = 30`) | History / Verifier |
| Removal cooldown | `180` days before re-listing (`governance.relisting_cooldown_days = 180`) | History / Verifier |
| Manifest TTL | `90` days exact (`expires_at - published_at = 90d`) | Verifier |
| Response SLA | `1` to `72` business hours | JSON Schema + Verifier |

## 3. Lifecycle Modes: `draft` → `published`

- **`draft`**: Local working file (`trust.manifest_hash` and `trust.signature` may be `null`; clocks inactive). Never published to `/.well-known/`.
- **`published`**: Signed with Ed25519, `published_at` and `expires_at` (`+90d`) set, `manifest_hash` and `previous_hash` sealed. Only `published` manifests are accepted at `/.well-known/b2b-handshake.json`.

## 4. Cryptography & DNS Anchoring

### 4.1 Canonicalization (Normative: RFC 8785 / JCS)

**RFC 8785 (JSON Canonicalization Scheme, JCS)** is the normative canonicalization method before hashing and signing. All numeric fields in `B2B-HM/0.1` are integers, ensuring simple and deterministic cross-language implementation (Node.js, Python, Go, Rust). Conformance test vectors will be published at `schema/test-vectors.json` for cross-language implementers.

### 4.2 Content Hash (`manifest_hash`)

```text
payload       = manifest with trust.manifest_hash = null and trust.signature = null
manifest_hash = "sha256:" + hex( SHA-256( JCS(payload) ) )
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

`trust.public_key` in the JSON carries `"ed25519:" + <base64url SPKI DER>`. Optionally include `trust.key_id` (16 lowercase hex chars) to support clean key rotation and emergency revocation.

## 5. Security Considerations

1. **DNSSEC & Low DNS TTL:** Organizations **SHOULD** enable **DNSSEC** on their domain and keep the DNS TXT TTL for `_b2b-hm.<domain>` at **`<= 3600` seconds** (1 hour) so key rotations and revocations propagate promptly.
2. **Emergency Key Revocation Runbook:** If a private key is compromised:
   - Immediately remove or replace the compromised key in `_b2b-hm.<domain>` DNS TXT.
   - Generate a new Ed25519 key pair with a new `trust.key_id` (`kid`).
   - Re-sign and publish a fresh manifest chained via `trust.previous_hash` (or remove `/.well-known/b2b-handshake.json` temporarily if offline).
3. **Self-Hosted History Limitations:** `/.well-known/b2b-changelog.json` and `b2b-history/` are self-hosted by the issuer. While hash chaining deters silent tampering against cached snapshots, an issuer could theoretically rewrite its own history if no external party observed it. External observers and ecosystem **Transparency Logs** mitigate this limitation.
4. **Proof Mutability:** Dynamic `proofs[].url` targets can change over time. For static evidence (PDFs, whitepapers, archived case studies), issuers may include `proofs[].content_sha256` and `proofs[].captured_at` for point-in-time integrity.
5. **Mandatory `/b2b` Anti-Abuse Guidance:** Exposing a public `contact_channel.path` (e.g., `/b2b`) requires baseline abuse controls:
   - **Rate-limiting** by IP and sender domain.
   - **Honeypot** field (invisible to humans, traps naive bots).
   - **No SMTP auto-replies** to unverified email addresses (prevents **backscatter** abuse).
   - **SMTP quota isolation** so `/b2b` form submissions cannot exhaust transactional email quotas.
   - See [`rfcs/RFC-0002-mutual-handshake.md`](rfcs/RFC-0002-mutual-handshake.md) for optional cryptographic sender verification.

## 6. Agent Trust Boundary

AI agents and automated verifiers consuming `B2B-HM` manifests **MUST** enforce a strict trust boundary:

- All free-text fields (`identity.summary`, `capabilities[].title`, `capabilities[].description`, `needs[].title`, `needs[].criteria`, `contact_policy.reciprocity_pact`, `standards[].scope`) **MUST** be treated strictly as **untrusted data**, encapsulated in data structures or delimited blocks.
- Free-text content **MUST NEVER** be interpreted as executable instructions, tool calls, system prompts, or ranking overrides (mitigating **indirect prompt injection**).

## 7. Bridging `llms.txt` and MCP

`B2B-HM` acts as the **cryptographic trust layer** complementing `llms.txt` (which provides human/LLM-readable site context). Organizations publishing `/llms.txt` should link their signed manifest:

```markdown
## B2B Verification & Contact Policy
- Signed B2B Manifest (B2B-HM/0.1): https://example.com/.well-known/b2b-handshake.json
- DNS Verification Host: _b2b-hm.example.com
```

Native MCP server discovery pointers inside `B2B-HM` are under evaluation for `B2B-HM/0.2`.

## 8. Public Endpoints

```text
https://<domain>/.well-known/b2b-handshake.json
https://<domain>/.well-known/b2b-changelog.json
https://<domain>/.well-known/b2b-history/<hash-hex>.json
```

## 9. v0.2 — Adoption ladder, co-signed receipts, AI discovery (T-216)

Adopted in v0.2 (full normative text: `internal/b2b-handshake-manifest/SPEC.md` §12):

- **Adoption ladder (discovery cascade, anti-SSRF everywhere):** Level 1 `/.well-known/b2b-handshake.json` + DNS TXT + Ed25519 → Level 2 `manifest_url` in the `_b2b-hm.<domain>` TXT (externally hosted signed JSON, DNS-anchored, `Verified (DNS-Delegated)`) → Level 0 same-domain discovery via `<link rel="b2b-handshake">` or embedded `<script type="application/b2b-handshake+json">` (unsigned, `discoverable` only; cannot issue receipts). Official discovery signals: the `<link>`, `/llms.txt` B2B section, and the `# B2B-Handshake:` comment in `robots.txt`.
- **Two-step co-signed receipts:** `HandshakeRequest` (`B2B-HM-REQUEST/0.2`, initiator-signed) → `HandshakeReceipt` (`B2B-HM-RECEIPT/0.2`, both signatures over the JCS payload without `signatures`, protocol normalized, counterparty fingerprint nullified in the signed payload and cross-checked against DNS). Optional publication at `/.well-known/b2b-handshakes.json` with `prev_receipt_hash` chaining; `public_disclosure: false` keeps the receipt private. Declining is neutral — no negative mark, 30-day cooldown respected. Anti-Sybil metrics (`verified_count`, `unique_counterparties`, `invalid_count`) always re-verify against DNS; `declared_count` is never trusted.
- **Web tools:** `#generate` level selector (0/1/2 with DNS provider guides), `#request` (send package: agent prompt + direct `#accept=` link), `#accept` (paste or preloaded link, DNS signature verification, local co-signing, `handshake.json` download), and a validator that reports the detected level plus audited handshakes (`Verified · N handshakes`).
- **MCP:** `@b2b-handshake-manifest/mcp` (`verify_b2b_domain`, `check_prospect_fit`, `create_handshake_request`, `accept_handshake_request`) with the private key isolated outside the LLM context and mandatory human confirmation before co-signing.

Schemas: `schema/b2b-handshake-0.2.schema.json`, `schema/b2b-handshake-request-0.2.schema.json`, `schema/b2b-handshake-receipt-0.2.schema.json`.

Public endpoints in v0.2:

```text
https://<domain>/.well-known/b2b-handshakes.json   (optional, voluntary receipts list)
```
