# ADOPTERS

Organizations that publish a **verified** B2B Handshake Manifest (`B2B-HM`) on their own domain.

Adding yourself here is voluntary and free: it signals to humans and AI agents that your domain speaks the standard. There is no fee, no approval committee — but the manifest you list must actually verify.

| Organization | Domain | Level | Reply SLA | Manifest hash | Since | Notes |
|---|---|---|---|---|---|---|
| Baitolab Studio SpA | [baitolab.cl](https://baitolab.cl) | 1 | 48 h | [sha256:cfad863d…1fcd985](https://baitolab.cl/.well-known/b2b-handshake.json) | 2026-12-10 | **Case Zero / Reference Node** — initiator of the standard; validate it live at the [site validator](https://b2b-handshake.github.io/#validate) or with [examples/verify-partner.js](examples/verify-partner.js). |

## How to add your organization

1. **Publish** your signed manifest at `/.well-known/b2b-handshake.json` (`status: "published"`) and anchor your Ed25519 public key in a DNS TXT record at `_b2b-hm.<your-domain>`. The [guided generator](https://b2b-handshake.github.io/#generate) does both artifacts in your browser.
2. **Verify** that your domain passes the gate:

```bash
node examples/verify-partner.js your-domain.example
```

   (or paste your domain into the [live validator](https://b2b-handshake.github.io/#validate)).

3. **Open a PR** adding one row to the table above — alphabetical by organization, hash truncated to the first 8 and last 6 hex characters. Alternatively, open an issue using the **Register adopter** template and a maintainer will add you.

Rows are expected to keep verifying: maintainers re-run the verifier periodically and rows whose manifest stops passing (expiry, key rotation without re-signing) get commented out until they verify again — no hard feelings, just an honest directory.
