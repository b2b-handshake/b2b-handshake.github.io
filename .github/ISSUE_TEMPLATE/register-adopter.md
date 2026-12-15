---
name: Register adopter
about: List an organization that publishes a verified B2B-HM manifest
title: "Adopter: <Organization>"
labels: adopters
---

## Organization

- **Organization (display name):**
- **Legal name (optional):**
- **Domain:** 
- **Adoption level:** Level 0 / Level 1 / Level 2
- **Reply SLA (from the manifest):** 
- **Manifest URL:** 

## Verification evidence

- [ ] Manifest is live at `/.well-known/b2b-handshake.json` with `status: "published"`
- [ ] Ed25519 public key is anchored in a DNS TXT record at `_b2b-hm.<domain>`
- [ ] `node examples/verify-partner.js <domain>` exits 0 (or the [live validator](https://b2b-handshake.github.io/#validate) reports Verified)
- [ ] The organization agrees to be listed

## Notes (optional)

Anything leadership should know (reference node, industry profile, ecosystem reference).
