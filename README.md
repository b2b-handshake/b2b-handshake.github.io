# b2b-handshake.github.io

Official website, tools and specification repository for the **B2B Handshake Manifest (`B2B-HM`)** open standard.

Stop wasting weeks on B2B discovery calls, outdated PDF questionnaires, and manual security vetting. Publish a signed, machine-readable manifest on your own domain once — and let any human or AI agent verify your capabilities in seconds, cryptographically, forever after.

## 60-second quickstart

**With an MCP-enabled AI assistant** (Claude Desktop, Cursor, OpenCode, Windsurf…):

1. Add the server — one line, nothing to install:

```text
npx -y @b2b-handshake-manifest/mcp
```

2. Ask your agent:

> Verify the B2B Handshake Manifest for baitolab.cl and check if it passes all 6 core principles.

**From a terminal** — no repo clone, no dependencies beyond standard CLI tools:

```bash
curl -s https://baitolab.cl/.well-known/b2b-handshake.json | jq .
dig +short TXT _b2b-hm.baitolab.cl
```

**Verify any domain like the agents do** — the standalone example verifier (Node.js ≥ 18, zero npm dependencies):

```bash
node examples/verify-partner.js baitolab.cl
```

## How it works

Publish → Prove ownership → Automated gate.

1. **Publish.** Host your signed manifest at the standard well-known path (`status: "published"`, 90-day TTL, ≤ 16 KB). The [guided generator](https://b2b-handshake.github.io/#generate) signs it in your browser — your private key never leaves your machine.
2. **Prove ownership.** Anchor your Ed25519 public key in a DNS TXT record at `_b2b-hm.<your-domain>`.
3. **Automated gate.** Any verifier — human tool or AI agent — recomputes the canonical JCS hash, checks the Ed25519 signature against your DNS anchor, validates the 6 core principles, and enforces the cadence gate: at most 1 follow-up per 7 days, and a 30-day cooling-off after a rejection.

## Repository map

| Path | What it is |
|---|---|
| [index.html](index.html) | The site: live validator, guided generator, handshake request/accept tools. |
| [MANIFESTO.md](MANIFESTO.md) · [MANIFESTO.es.md](MANIFESTO.es.md) | The manifesto and its 6 core principles (English / Español). |
| [SPEC.md](SPEC.md) | B2B-HM/0.1 technical specification. |
| [schema/](schema/) | JSON Schemas (Draft 2020-12): manifest 0.1 + v0.2 request/receipt. |
| [rfcs/](rfcs/) | The open RFC process for future versions. |
| [profiles/](profiles/) | Industry profiles layered on the core protocol. |
| [examples/](examples/) | Adoption kit: manifest template, zero-dependency verifier, MCP agent flow. |
| [PITCH_FOR_LEADERSHIP.md](PITCH_FOR_LEADERSHIP.md) | The non-technical, one-page brief for your CTO or leadership. |
| [ADOPTERS.md](ADOPTERS.md) | Organizations publishing a verified manifest today. |
| [AUTHORS.md](AUTHORS.md) | Authors & open governance. |
| [test/](test/) | Offline harnesses (i18n + adoption examples), no build step. |

## Bringing leadership on board?

Engineers don't need permission to read a spec — but scaling adoption needs management and legal comfortable. [PITCH_FOR_LEADERSHIP.md](PITCH_FOR_LEADERSHIP.md) is the copy-paste brief: a before/after comparison, a ready-to-send Slack/email template, and the leadership & legal FAQ (what data is exposed, `draft`/`published` control, MIT license, anti-spam gates). Already publishing a manifest? Add your organization to [ADOPTERS.md](ADOPTERS.md).

## Activating GitHub Pages (2 clicks)

1. Push this repository to [the b2b-handshake GitHub organization](https://github.com/b2b-handshake/b2b-handshake.github.io) on branch `main`.
2. In the repository on GitHub, go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.

GitHub Pages will publish the site at [b2b-handshake.github.io](https://b2b-handshake.github.io/).

---

An open standard initiated by [Baitolab Studio SpA](https://baitolab.cl). Released under the [MIT License](LICENSE).
