#!/usr/bin/env node
/**
 * verify-partner.js — Zero-dependency B2B-HM/0.1 domain verifier.
 *
 * Runs on Node.js >= 18 with NO npm install: native fetch, node:dns/promises and
 * node:crypto only. It performs the Level 1 verification of the B2B Handshake
 * Manifest open standard (https://b2b-handshake.github.io/):
 *
 *   1. Fetches  https://<domain>/.well-known/b2b-handshake.json
 *   2. Resolves the DNS TXT anchor at _b2b-hm.<domain>
 *   3. Recomputes the canonical JCS SHA-256 hash (RFC 8785 subset — every numeric
 *      field in B2B-HM/0.1 is an integer, so a simple deterministic JCS is exact)
 *   4. Verifies the Ed25519 signature against the DNS-anchored public key
 *   5. Validates the 6 core principles of the manifesto
 *   6. Reports the contact cadence rules — including the 30-day rejection
 *      cooldown you must respect if the answer is "no"
 *
 * Usage:
 *   node examples/verify-partner.js baitolab.cl
 *   node examples/verify-partner.js --json baitolab.cl     (machine-readable output)
 *
 * Exit codes: 0 = PASS · 1 = FAIL · 2 = usage error
 *
 * This script covers Level 1 (same-domain /.well-known + DNS TXT). The full
 * adoption ladder (Levels 0–2), prospect-fit checks and co-signed handshake
 * receipts are available through the MCP server:
 *
 *   npx -y @b2b-handshake-manifest/mcp
 *
 * Released under the MIT License as part of the B2B Handshake Manifest standard.
 */
import { createHash, createPublicKey, verify as ed25519Verify } from 'node:crypto';
import { Resolver } from 'node:dns/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const PROTOCOL = 'B2B-HM/0.1';
const DNS_HOST_PREFIX = '_b2b-hm.';
const MAX_BYTES = 16384;
const DAY_MS = 86_400_000;
const FUTURE_TOLERANCE_MS = 5 * 60_000;
const HOSTNAME_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const OFFICIAL_CADENCE = { max_follow_ups: 1, follow_up_delay_days: 7, rejection_cooldown_days: 30 };

/* ── JCS (RFC 8785) canonicalization — faithful port of the reference verifier ── */

function serializeJcsString(s) {
  let out = '"';
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xd800 && cp <= 0xdfff) throw new TypeError('canonical(JCS): lone surrogate');
    if (ch === '"') out += '\\"';
    else if (ch === '\\') out += '\\\\';
    else if (ch === '\b') out += '\\b';
    else if (ch === '\f') out += '\\f';
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (cp < 0x20) out += `\\u${cp.toString(16).padStart(4, '0')}`;
    else out += ch;
  }
  return `${out}"`;
}

function canonicalStringify(v) {
  if (v === null) return 'null';
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new TypeError('canonical: non-finite');
    return JSON.stringify(v);
  }
  if (typeof v === 'string') return serializeJcsString(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (Array.isArray(v)) return `[${v.map(canonicalStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    const parts = Object.keys(v)
      .filter((k) => v[k] !== undefined)
      .sort()
      .map((k) => `${serializeJcsString(k)}:${canonicalStringify(v[k])}`);
    return `{${parts.join(',')}}`;
  }
  throw new TypeError('canonical: unsupported type ' + typeof v);
}

/** manifest_hash = sha256( JCS( manifest with trust.manifest_hash = null and trust.signature = null ) ) */
export function computeHashHex(manifest) {
  const payload = JSON.parse(JSON.stringify(manifest));
  payload.trust = {
    ...((payload.trust && typeof payload.trust === 'object') ? payload.trust : {}),
    manifest_hash: null,
    signature: null,
  };
  return createHash('sha256').update(canonicalStringify(payload), 'utf8').digest('hex');
}

/* ── helpers ── */

export function b64urlToBuffer(str) {
  return Buffer.from(String(str).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

export function normalizeDomain(raw) {
  const cleaned = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .replace(/^\/+/, '')
    .replace(/^www\./, '')
    .replace(/[/?#].*$/, '')
    .replace(/\.+$/, '');
  return cleaned;
}

export function parseDnsTxt(txt) {
  const fields = {};
  if (typeof txt !== 'string') return fields;
  for (const seg of txt.split(';')) {
    const i = seg.indexOf('=');
    if (i > 0) fields[seg.slice(0, i).trim()] = seg.slice(i + 1).trim();
  }
  return fields;
}

async function fetchManifest(domain) {
  const url = `https://${domain}/.well-known/b2b-handshake.json`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} at ${url}`);
  const text = await res.text();
  if (Buffer.byteLength(text, 'utf8') > MAX_BYTES) throw new Error(`manifest exceeds ${MAX_BYTES} bytes`);
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('response is not valid JSON');
  }
}

/** Resolve TXT records via the OS resolver (node:dns/promises, zero dependencies). */
export async function resolveTxtRecords(host) {
  const resolver = new Resolver({ timeout: 5000, tries: 2 });
  const chunks = await resolver.resolveTxt(host); // string[][] — long values arrive split
  return chunks.map((parts) => parts.join(''));
}

async function dnsAnchor(domain, publicKey) {
  const host = DNS_HOST_PREFIX + domain;
  let records = [];
  let reachable = true;
  try {
    records = await resolveTxtRecords(host);
  } catch {
    reachable = false; // ENOTFOUND / ENODATA / timeouts — reported, never guessed
  }
  const expected = typeof publicKey === 'string' ? publicKey.replace(/^ed25519:/, '') : '';
  const matches = records
    .map(parseDnsTxt)
    .filter((f) => f.p && (!f.k || f.k === 'ed25519') && f.v === 'b2b-hm0.1' && (!expected || f.p === expected));
  return { host, reachable, records, matches };
}

async function verifySignature(manifest, anchor) {
  const trust = (manifest && manifest.trust) || {};
  const declared = typeof trust.manifest_hash === 'string' ? trust.manifest_hash.replace(/^sha256:/, '') : null;
  let recomputed = null;
  try {
    recomputed = computeHashHex(manifest);
  } catch {
    return { hashOk: false, sigOk: false, recomputed: null, declared };
  }
  const hashOk = declared !== null && recomputed === declared;
  const signature = typeof trust.signature === 'string' ? trust.signature.replace(/^ed25519:/, '') : null;
  const signedHex = declared !== null ? declared : recomputed;
  let sigOk = false;
  const candidates = anchor.matches.length ? anchor.matches : [];
  for (const f of candidates) {
    try {
      const key = createPublicKey({ key: b64urlToBuffer(f.p), format: 'der', type: 'spki' });
      if (ed25519Verify(null, Buffer.from(`b2b-hm-v0.1:${signedHex}`, 'utf8'), key, b64urlToBuffer(signature))) {
        sigOk = true;
        break;
      }
    } catch {
      /* try the next TXT candidate */
    }
  }
  return { hashOk, sigOk, recomputed, declared };
}

/* ── structural checks (SPEC.md hard rules) ── */

function checkStructure(manifest, domain) {
  const errors = [];
  const warnings = [];
  if (manifest.protocol !== PROTOCOL) errors.push(`protocol="${manifest.protocol ?? null}" (expected ${PROTOCOL})`);
  if (manifest.status !== 'published') errors.push(`status="${manifest.status ?? null}" (expected "published")`);
  const idn = (manifest.identity && typeof manifest.identity === 'object') ? manifest.identity : {};
  const idDomain = typeof idn.domain === 'string' ? idn.domain.toLowerCase().replace(/\.$/, '') : '';
  if (idDomain !== domain) errors.push(`identity.domain="${idDomain}" ≠ ${domain}`);
  const pubMs = Date.parse(manifest.published_at);
  const expMs = Date.parse(manifest.expires_at);
  const now = Date.now();
  if (Number.isNaN(pubMs) || Number.isNaN(expMs)) errors.push('published_at/expires_at must be ISO-8601 date-time');
  else {
    if (pubMs > now + FUTURE_TOLERANCE_MS) errors.push(`published_at is in the future: ${manifest.published_at}`);
    if (expMs <= now) errors.push(`manifest expired on ${manifest.expires_at}`);
    if (expMs - pubMs !== 90 * DAY_MS) errors.push('expires_at must be exactly published_at + 90 days');
    else if (expMs - now < 14 * DAY_MS) warnings.push(`expires within 14 days (${manifest.expires_at})`);
  }
  const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
  if (caps.length < 1 || caps.length > 5) errors.push(`capabilities=${caps.length} (1–5)`);
  caps.forEach((c, i) => {
    const proofs = Array.isArray(c.proofs) ? c.proofs : [];
    if (!proofs.length) errors.push(`capabilities[${i}] has no proofs`);
    proofs.forEach((p, j) => {
      if (!/^https:\/\//.test(p.url || '')) errors.push(`capabilities[${i}].proofs[${j}].url is not https`);
    });
    if (typeof c.published_since !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.published_since)) {
      errors.push(`capabilities[${i}].published_since must be a YYYY-MM-DD date (30-day capability lock)`);
    }
  });
  const needs = Array.isArray(manifest.needs) ? manifest.needs : [];
  if (needs.length > 6) errors.push(`needs=${needs.length} (0–6)`);
  const sla = manifest.contact_policy && manifest.contact_policy.response_sla_hours;
  if (!(Number.isInteger(sla) && sla >= 1 && sla <= 72)) errors.push(`response_sla_hours=${sla ?? null} (1–72 business hours)`);
  return { errors, warnings };
}

/* ── the 6 core principles (canonical letter: MANIFESTO.md) ── */

export function checkSixPrinciples(manifest, ctx) {
  const out = [];
  const push = (id, label, status, detail) => out.push({ id, label, status, detail });
  const policy = (manifest.contact_policy && typeof manifest.contact_policy === 'object') ? manifest.contact_policy : {};
  const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
  const needs = Array.isArray(manifest.needs) ? manifest.needs : [];

  /* P1 — Whitelists over blacklists. */
  const intents = policy.allowed_intents && typeof policy.allowed_intents === 'object' ? policy.allowed_intents : null;
  const openNeeds = needs.filter((n) => n.status === 'open' || n.status === 'exploratory').length;
  if (intents) {
    push('P1', 'Whitelists over blacklists', 'pass',
      `welcomed intents declared explicitly${openNeeds ? `; ${openNeeds} open need(s) stated publicly` : ''}`);
  } else {
    push('P1', 'Whitelists over blacklists', 'fail', 'contact_policy.allowed_intents is missing');
  }

  /* P2 — Verifiable proof over sales promises. */
  const unproven = caps.filter((c) => !(Array.isArray(c.proofs) ? c.proofs : []).some((p) => /^https:\/\//.test(p.url || '')));
  if (caps.length && !unproven.length) {
    push('P2', 'Verifiable proof over sales promises', 'pass',
      `${caps.length}/${caps.length} capabilities backed by public https evidence`);
  } else {
    push('P2', 'Verifiable proof over sales promises', 'fail',
      caps.length ? `${unproven.length} capability(ies) without an https proof` : 'no capabilities declared');
  }

  /* P3 — Skin in the game. */
  const unlocked = caps.filter((c) => typeof c.published_since !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.published_since));
  if (caps.length && !unlocked.length) {
    push('P3', 'Skin in the game', 'pass', `capabilities locked since ${caps.map((c) => c.published_since).sort()[0]} (30-day lock)`);
  } else {
    push('P3', 'Skin in the game', 'fail', 'every capability needs published_since (time-bound commitment)');
  }

  /* P4 — Reciprocity with clear SLAs. */
  const sla = policy.response_sla_hours;
  const cadence = policy.cadence_limits && typeof policy.cadence_limits === 'object' ? policy.cadence_limits : null;
  const cadenceOk = cadence
    && Number.isInteger(cadence.max_follow_ups) && cadence.max_follow_ups <= OFFICIAL_CADENCE.max_follow_ups
    && Number.isInteger(cadence.follow_up_delay_days) && cadence.follow_up_delay_days >= OFFICIAL_CADENCE.follow_up_delay_days
    && Number.isInteger(cadence.rejection_cooldown_days) && cadence.rejection_cooldown_days >= OFFICIAL_CADENCE.rejection_cooldown_days;
  if (Number.isInteger(sla) && sla >= 1 && sla <= 72 && cadenceOk) {
    push('P4', 'Reciprocity with clear SLAs', 'pass',
      `replies within ${sla} business hours; cadence {max_follow_ups: ${cadence.max_follow_ups}, follow_up_delay_days: ${cadence.follow_up_delay_days}, rejection_cooldown_days: ${cadence.rejection_cooldown_days}}`);
  } else if (Number.isInteger(sla) && sla >= 1 && sla <= 72 && cadence) {
    push('P4', 'Reciprocity with clear SLAs', 'warn',
      `SLA ok (${sla}h) but cadence is weaker than the official recommendation {${OFFICIAL_CADENCE.max_follow_ups}, ${OFFICIAL_CADENCE.follow_up_delay_days}, ${OFFICIAL_CADENCE.rejection_cooldown_days}}`);
  } else {
    push('P4', 'Reciprocity with clear SLAs', 'fail', 'missing or invalid response_sla_hours / cadence_limits');
  }

  /* P5 — Cryptographic identity over impersonation. */
  if (ctx && ctx.level === 0) {
    push('P5', 'Cryptographic identity', 'warn', 'Level 0 is discoverable but unsigned by design — no DNS anchor to check');
  } else if (ctx && ctx.hashOk && ctx.sigOk && ctx.dnsMatched) {
    push('P5', 'Cryptographic identity', 'pass', `Ed25519 signature verified against ${ctx.dnsHost} (DNS TXT)`);
  } else if (ctx && ctx.hashOk && ctx.dnsReachable === false) {
    push('P5', 'Cryptographic identity', 'fail', `DNS unreachable at ${ctx.dnsHost} — identity could not be anchored`);
  } else if (ctx && ctx.hashOk && ctx.sigOk) {
    push('P5', 'Cryptographic identity', 'fail', 'signature is self-consistent but does not match the DNS TXT anchor');
  } else {
    push('P5', 'Cryptographic identity', 'fail', 'manifest hash or signature does not verify');
  }

  /* P6 — Agents that filter so humans can talk. */
  push('P6', 'Agents that filter', ctx && ctx.fetched ? 'pass' : 'fail',
    ctx && ctx.fetched
      ? 'machine-readable manifest served at the standard /.well-known/ path'
      : 'no machine-readable manifest found');

  return out;
}

function cadenceLine(manifest) {
  const cadence = manifest.contact_policy && manifest.contact_policy.cadence_limits;
  const c = cadence || OFFICIAL_CADENCE;
  return `max ${c.max_follow_ups} follow-up(s) · at least ${c.follow_up_delay_days} days between messages · after a rejection, wait ${c.rejection_cooldown_days} days before contacting again`;
}

/* ── orchestration ── */

export async function verifyDomain(rawDomain) {
  const domain = normalizeDomain(rawDomain);
  const report = { domain, verdict: 'fail', level: 1, bytes: null, identity: null, hash: null, keyId: null, dns: null, principles: [], errors: [], warnings: [] };
  if (!domain || !HOSTNAME_RE.test(domain)) {
    report.errors.push(`"${rawDomain}" is not a valid hostname (try e.g. baitolab.cl, no scheme, no paths)`);
    return report;
  }
  let manifest;
  try {
    manifest = await fetchManifest(domain);
    report.bytes = Buffer.byteLength(JSON.stringify(manifest), 'utf8');
  } catch (e) {
    report.errors.push(`could not fetch /.well-known/b2b-handshake.json — ${e.message}`);
    report.principles = checkSixPrinciples({}, { fetched: false });
    return report;
  }
  const idn = manifest.identity && typeof manifest.identity === 'object' ? manifest.identity : {};
  report.identity = { name: idn.name ?? null, legalName: idn.legal_name ?? null, location: idn.location ?? null };
  const structure = checkStructure(manifest, domain);
  report.errors.push(...structure.errors);
  report.warnings.push(...structure.warnings);
  const anchor = await dnsAnchor(domain, manifest.trust && manifest.trust.public_key);
  report.dns = { host: anchor.host, reachable: anchor.reachable, matched: anchor.matches.length > 0, records: anchor.records.length };
  const sig = await verifySignature(manifest, anchor);
  report.hash = sig.declared ? `sha256:${sig.declared}` : null;
  report.keyId = (manifest.trust && manifest.trust.key_id) || null;
  report.principles = checkSixPrinciples(manifest, {
    level: 1,
    fetched: true,
    hashOk: sig.hashOk,
    sigOk: sig.sigOk,
    dnsReachable: anchor.reachable,
    dnsMatched: anchor.matches.length > 0,
    dnsHost: anchor.host,
  });
  const principleFails = report.principles.filter((p) => p.status === 'fail').length;
  report.verdict = report.errors.length === 0 && principleFails === 0 ? 'pass' : 'fail';
  report.cadence = cadenceLine(manifest);
  return report;
}

function printHuman(report) {
  const lines = [];
  lines.push(`B2B-HM/0.1 verifier — ${report.domain}`);
  lines.push('');
  if (report.identity && report.identity.name) {
    const loc = report.identity.location ? ` (${report.identity.location})` : '';
    lines.push(`  Identity      ${report.identity.name} — ${report.identity.legalName ?? ''}${loc}`);
  }
  if (report.hash) lines.push(`  Fingerprint   ${report.hash}${report.keyId ? ` · kid ${report.keyId}` : ''}`);
  if (report.dns) {
    lines.push(`  DNS anchor    ${report.dns.host} TXT → ${report.dns.matched ? 'key matches ✓' : report.dns.reachable ? `no matching record (${report.dns.records} TXT found)` : 'unreachable'}`);
  }
  if (report.principles.length) {
    lines.push('');
    lines.push('  6 core principles');
    for (const p of report.principles) {
      const mark = p.status === 'pass' ? '[✓]' : p.status === 'warn' ? '[!]' : '[✗]';
      lines.push(`  ${mark} ${p.id} ${p.label} — ${p.detail}`);
    }
  }
  if (report.errors.length) {
    lines.push('');
    lines.push('  Issues');
    for (const e of report.errors) lines.push(`  [✗] ${e}`);
  }
  if (report.warnings.length) {
    lines.push('');
    for (const w of report.warnings) lines.push(`  [!] ${w}`);
  }
  if (report.cadence) {
    lines.push('');
    lines.push('  Contact cadence (binding on whoever knocks):');
    lines.push(`      ${report.cadence}`);
  }
  lines.push('');
  if (report.verdict === 'pass') {
    lines.push(`  PASS — ${report.domain} publishes a valid, DNS-anchored B2B-HM/0.1 manifest.`);
  } else {
    lines.push(`  FAIL — ${report.domain} does not pass the B2B-HM/0.1 gate. If this was a rejection,`);
    lines.push(`        respect the ${OFFICIAL_CADENCE.rejection_cooldown_days}-day cooldown before contacting again.`);
  }
  console.log(lines.join('\n'));
}

/* ── CLI ── */

async function main(argv) {
  const json = argv.includes('--json');
  const positional = argv.filter((a) => !a.startsWith('--'));
  if (positional.length !== 1 || argv.some((a) => a.startsWith('--') && a !== '--json')) {
    console.error('Usage: node examples/verify-partner.js [--json] <domain>');
    console.error('Example: node examples/verify-partner.js baitolab.cl');
    process.exit(2);
  }
  const report = await verifyDomain(positional[0]);
  if (json) console.log(JSON.stringify(report, null, 2));
  else printHuman(report);
  process.exit(report.verdict === 'pass' ? 0 : 1);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(`Unexpected error: ${e.message}`);
    process.exit(1);
  });
}
