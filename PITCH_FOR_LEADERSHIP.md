# B2B Handshake Manifest — the one-page brief for your leadership

*You are an engineer. Someone above you controls the "yes." This page is for them — no cryptography, no jargon, five minutes.*

## What is it, in plain words?

The B2B Handshake Manifest is a **verified digital capability card** for your company, published on your own website. It states what you do well (with public evidence), what you are looking for, and under what rules you accept B2B contact. Anybody — a human or an AI assistant — can check in seconds that the card is genuine and really comes from your company, the same way they check that your website is really yours.

It is not a platform, not a subscription, not a vendor product. It is an **open standard** (MIT license) your team adopts the same way they adopted sitemaps and robots.txt: one file on your domain, one record in your DNS.

## Before / after

| | Today | With the manifest |
|---|---|---|
| **Vetting speed** | Weeks of discovery calls, PDF questionnaires, and back-and-forth emails to learn what a website could have said. | Anyone — including their AI agents — verifies your capabilities, SLA and contact rules in seconds, before the first call. |
| **Infrastructure cost** | Vendor onboarding portals, membership fees, or nothing at all (invisible). | $0. Two files on your existing website plus one DNS record. No new system to buy or run. |
| **Maintenance** | Quarterly PDF refresh nobody trusts; brochures that drift from reality. | One conscious 15-minute re-sign every 90 days — the standard's TTL forces the card to stay true. |
| **AI readiness** | Invisible to the AI assistants that increasingly search, filter and shortlist vendors. | Machine-readable and MCP-native: agents can verify you, filter prospects, and knock on the right door automatically. |
| **Vendor lock-in** | Your profile lives inside someone else's portal, and leaves when you do. | It lives on **your own domain**, signed with **your own key**. Adopt the standard, keep your sovereignty; leave anytime, delete one file. |

## The copy-paste pitch (Slack / email)

> **Subject: making our B2B profile verifiable — 1 file, 1 DNS record, $0**
>
> Team — there's an open standard called the B2B Handshake Manifest that lets us publish a signed, machine-readable profile of what we do, what we're looking for, and how we accept B2B contact. It costs nothing to run: one JSON file on our site plus one DNS record. It's already verifiable by AI assistants (MCP-native), so prospects that use agents can check us in seconds — and our own agents can vet *them* the same way. It's an MIT-licensed open standard, not a vendor product: no fees, no lock-in, our data stays on our domain. Engineering effort is measured in hours, not weeks. Can I put 30 minutes on your calendar to show the live example (a real company already runs it) and the one-page FAQ for legal?

## Leadership & legal FAQ

**What data does it expose?**
Only public business information you already publish — capability descriptions with public evidence links, open needs, your reply SLA, and a public cryptographic key. No client data, no personal data, no financials. Anything you wouldn't put on your own website doesn't go in the manifest.

**Who controls what is published?**
Your team, through an explicit two-state lifecycle: `draft` (a local working file — never published) and `published` (signed, hosted, and valid for exactly 90 days). Removing the card at any time is deleting one file. A key-compromise rotation runbook is part of the spec.

**Is this another SaaS we depend on?**
No. It is an open standard under the MIT license — like robots.txt or RSS. There is no vendor, no account, no bill. If the whole ecosystem vanished tomorrow, your file is still yours.

**Will it make us a spam target?**
The opposite. The manifest declares which conversations you welcome and binds senders to cadence rules: at most one follow-up per week, and a **30-day cooling-off after a rejection** that compliant senders (including AI agents) must respect. You are publishing rules, not an invitation to noise.

**Where can I see it working for real?**
The standard's initiator runs it as the reference case: [baitolab.cl](https://baitolab.cl) — check it yourself at [b2b-handshake.github.io](https://b2b-handshake.github.io/#validate), or see the growing list at [ADOPTERS.md](ADOPTERS.md).

---

*Technical detail lives in [SPEC.md](SPEC.md); the six principles behind the card are in [MANIFESTO.md](MANIFESTO.md). Nothing in this brief constitutes legal advice.*
