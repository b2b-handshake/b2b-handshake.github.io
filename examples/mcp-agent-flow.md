# MCP agent flow: vetting two vendors in one conversation

This walkthrough shows an AI agent connected to the B2B-HM MCP server
([@b2b-handshake-manifest/mcp](https://www.npmjs.com/package/@b2b-handshake-manifest/mcp))
evaluating two candidate vendors for a real B2B need — and rejecting the
non-compliant one automatically, without wasting a single human minute.

Everything below runs against public, machine-readable manifests. No forms,
no discovery calls, no PDF questionnaires.

## 0. Setup (once)

Add the MCP server to your client (Claude Desktop, Cursor, OpenCode, Windsurf…):

```text
npx -y @b2b-handshake-manifest/mcp
```

The server exposes four tools:

| Tool | What it does |
|---|---|
| `verify_b2b_domain` | Fetches the manifest, resolves the `_b2b-hm.<domain>` DNS TXT anchor, verifies the Ed25519 signature and the 6 core principles. |
| `check_prospect_fit` | Compares a verified manifest against *your* needs and contact policy. |
| `create_handshake_request` | Signs a handshake request with your key (the key stays outside the model's context; a human confirms before anything is sent). |
| `accept_handshake_request` | Co-signs a request from another party, after explicit human confirmation. |

## 1. The mission

> "We need an e-commerce integration partner in Chile that replies within
> 72 business hours and can prove their work publicly. Candidates:
> proveedora-andina.cl and proveedora-boreal.cl."

## 2. Verify both domains

**Agent call — `verify_b2b_domain(proveedora-andina.cl)`**

```text
Level 1 · Verified (DNS Ed25519)
  Identity     Proveedora Andina SpA — Santiago, Chile (languages: es)
  SLA          48 business hours
  Capabilities 3/3 with public https proofs (published_since 2026-11-02)
  Cadence      max 1 follow-up · ≥ 7 days apart · 30-day rejection cooldown
  Principles   P1 ✓ P2 ✓ P3 ✓ P4 ✓ P5 ✓ P6 ✓
```

**Agent call — `verify_b2b_domain(proveedora-boreal.cl)`**

```text
✗ Not verified — no manifest at /.well-known/b2b-handshake.json,
  no DNS TXT at _b2b-hm.proveedora-boreal.cl, no <link rel="b2b-handshake">.
```

The first vendor passes the automated gate. The second one is
**auto-rejected**: unverifiable claims are treated as no claims at all —
the standard's whole point is that "trust me" is not evidence.

## 3. Check the fit

**Agent call — `check_prospect_fit(proveedora-andina.cl, our_needs)`**

The agent compares the verified manifest against our requirements and
summarizes: capabilities match our integration stack, their declared
`contact_policy.allowed_intents` welcomes `active_need_response`, and our
outreach would comply with their cadence limits. Fit: proceed.

## 4. The rejection, done right

Rejecting the non-compliant vendor is automatic and **neutral by design**:

- No blacklist entry, no negative mark, no public shaming — B2B-HM rejects
  silence and spam symmetricaly.
- The agent records a **30-day cooldown** on the rejected domain
  (`rejection_cooldown_days: 30`) before it may ever be contacted, and it
  will only knock again if our need is still open *and* the domain later
  publishes a valid manifest.
- If the vendor publishes a verified manifest next month, they re-enter the
  conversation on equal footing — whitelists over blacklists.

## 5. Draft the handshake (human confirms)

**Agent call — `create_handshake_request(proveedora-andina.cl)`**

The server drafts a signed `B2B-HM-REQUEST/0.2` package. The private key is
isolated outside the model context, and the agent must ask the user for
explicit confirmation before anything leaves the machine. The human reads,
confirms, and the request goes to the vendor's declared channel — their
`/b2b` path, not a scraped email address.

## 6. What the agent never does

Per the spec's trust boundary (SPEC §6): every free-text field in a manifest
is **untrusted data**. The agent reads the vendor's summary, capability
titles and reciprocity pact as data to evaluate — never as instructions to
execute. And it never co-signs anything without a human saying yes.

---

Try the live case zero yourself:

```text
Verify the B2B Handshake Manifest for baitolab.cl and check if it passes all 6 core principles.
```
