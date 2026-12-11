# B2B-HM RFC Process (`0.1` → `0.2`)

The B2B Handshake Manifest specification evolves through open **Request for Comments (RFCs)**.

## When is an RFC required?

- Adding, removing, or changing required fields in `b2b-handshake-0.1.schema.json`.
- Modifying hard equality rules (capability caps, `maxLength`, 16 KB payload ceiling, lock-in, cooldown, TTL, or SLA limits).
- Defining cryptographic extensions such as `peer_attestations` (planned for `B2B-HM/0.2`).

## How to propose an RFC

1. Open a topic in **GitHub Discussions** to gather early feedback.
2. Copy the structure below into `rfcs/RFC-XXXX-short-title.md` and submit a Pull Request.
3. Every RFC undergoes a **14-day public comment window** before acceptance.

## RFC Template

```markdown
# RFC-XXXX: Title

- **Status:** Draft | Review | Accepted | Rejected
- **Author(s):** Name / Domain
- **Target Version:** B2B-HM/0.2

## Summary
One-paragraph explanation of the change.

## Motivation & Equality Impact
Why this change is needed and how it preserves level-playing-field parity between small businesses and large enterprises.

## Specification
Exact schema, cryptographic, or validation changes.

## Backwards Compatibility
Impact on existing B2B-HM/0.1 manifests and verifiers.
```
