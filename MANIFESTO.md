# The B2B Handshake Manifesto

**Forget blacklists. Build whitelists.**
**Less noise. Better conversations.**

For years, B2B outreach has been broken on both sides.

On one side, prospecting turned into blind volume: thousands of generic messages sent without context, promising capabilities that do not exist to people who never asked to be contacted. On the other, businesses built walls: spam filters, endless forms, ignored inboxes, and silence as the default reply.

As AI agents begin searching, filtering, and negotiating on behalf of companies, repeating that model will only multiply the noise.

We choose a different set of rules.

We believe B2B commerce works better when intent is explicit, capabilities are verifiable, and both sides' time is respected by design. We stand by the **6 principles of the B2B Handshake**:

1. **Whitelists over blacklists.** Instead of hiding behind blocks, we openly state what we need to solve and which conversations we welcome.
2. **Verifiable proof over sales promises.** We don't claim to "do everything." We publish only real capabilities backed by public evidence and verifiable standards.
3. **Skin in the game over opportunism.** What we offer carries time-bound commitment, not a pitch rewritten every week to chase every lead.
4. **Reciprocity with clear SLAs over ghosting.** Opening the door means committing to a clear response SLA. Knocking means respecting a human pace: no bursts, no spam, and at most one monthly follow-up cycle (30 days) when the timing isn't right.
5. **Cryptographic identity over impersonation.** Every statement lives on our own domain (`/.well-known/b2b-handshake.json`), digitally signed and anchored via DNS. Neither humans nor agents have to guess who they are talking to.
6. **Agents that filter so humans can talk.** AI validates fit, reads rules, and filters noise upfront—so when two people finally meet, the conversation already matters.

---

### Cadence, simply put

- **Follow-ups within an open conversation:** at most 1 follow-up, with at least **7 days** between messages (`follow_up_delay_days: 7`).
- **After a rejection or confirmed close:** a **30-day** cooling-off before reaching out again (`rejection_cooldown_days: 30`, the protocol's official recommendation).

### How to join

This manifesto does not belong to a closed platform and requires no intermediaries. Any company, studio, or independent professional can publish their `/.well-known/b2b-handshake.json` file, sign it with their own domain, and declare their rules of engagement.

---

*Technical manifest (`B2B-HM/0.1`): `/.well-known/b2b-handshake.json` · Domain cryptographic seal: DNS TXT record `_b2b-hm.<domain>` (Ed25519) · Traceability and history: `/.well-known/b2b-changelog.json`*
