/**
 * adoption.test.mjs — Offline harness for the T-226 adoption kit:
 * examples/minimal-manifest.json + examples/verify-partner.js.
 * Runs with `node --test test/` — no network, no dependencies.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPublicKey, verify as ed25519Verify } from 'node:crypto';
import { computeHashHex, b64urlToBuffer, parseDnsTxt, checkSixPrinciples } from '../examples/verify-partner.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const raw = fs.readFileSync(path.join(here, '..', 'examples', 'minimal-manifest.json'), 'utf8');
const manifest = JSON.parse(raw);

test('minimal-manifest.json: B2B-HM/0.1 structural hard rules', () => {
  assert.equal(manifest.protocol, 'B2B-HM/0.1');
  assert.equal(manifest.status, 'published');
  const required = ['protocol', 'status', 'version', 'published_at', 'expires_at', 'identity', 'capabilities', 'needs', 'contact_channel', 'contact_policy', 'governance', 'trust'];
  for (const k of required) assert.ok(k in manifest, `missing top-level key: ${k}`);
  assert.ok(Buffer.byteLength(raw, 'utf8') <= 16384, 'manifest exceeds the 16 KB limit');
  const caps = manifest.capabilities;
  assert.ok(caps.length >= 1 && caps.length <= 5, 'capabilities must be 1–5');
  for (const c of caps) {
    assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(Array.isArray(c.proofs) && c.proofs.length >= 1, 'each capability needs >= 1 proof');
    for (const p of c.proofs) assert.match(p.url, /^https:\/\//);
    assert.match(c.published_since, /^\d{4}-\d{2}-\d{2}$/, 'capability lock date');
  }
  assert.ok(manifest.needs.length <= 6, 'needs must be 0–6');
  const sla = manifest.contact_policy.response_sla_hours;
  assert.ok(Number.isInteger(sla) && sla >= 1 && sla <= 72, 'SLA must be 1–72 business hours');
  const cad = manifest.contact_policy.cadence_limits;
  assert.deepEqual([cad.max_follow_ups, cad.follow_up_delay_days, cad.rejection_cooldown_days], [1, 7, 30], 'official cadence {1, 7, 30}');
  assert.equal(manifest.governance.capability_lock_days, 30);
  assert.equal(manifest.governance.relisting_cooldown_days, 180);
  assert.match(manifest.trust.dns_verification_host, /^_b2b-hm\./);
});

test('minimal-manifest.json: exactly 90-day TTL', () => {
  const ms = Date.parse(manifest.expires_at) - Date.parse(manifest.published_at);
  assert.equal(ms, 90 * 86_400_000);
});

test('minimal-manifest.json: single-language editorial content', () => {
  assert.deepEqual(manifest.identity.languages, ['es']);
});

test('minimal-manifest.json: canonical JCS hash matches and Ed25519 signature self-verifies', () => {
  const hex = computeHashHex(manifest);
  assert.equal(`sha256:${hex}`, manifest.trust.manifest_hash, 'declared hash must equal the recomputed canonical hash');
  const key = createPublicKey({ key: b64urlToBuffer(manifest.trust.public_key.replace('ed25519:', '')), format: 'der', type: 'spki' });
  const sigOk = ed25519Verify(null, Buffer.from(`b2b-hm-v0.1:${hex}`, 'utf8'), key, b64urlToBuffer(manifest.trust.signature.replace('ed25519:', '')));
  assert.equal(sigOk, true, 'signature must verify over b2b-hm-v0.1:<hash> with the embedded public key');
});

test('checkSixPrinciples: 6/6 pass on the template (DNS-anchored context)', () => {
  const ps = checkSixPrinciples(manifest, { level: 1, fetched: true, hashOk: true, sigOk: true, dnsReachable: true, dnsMatched: true, dnsHost: '_b2b-hm.tu-empresa.cl' });
  assert.equal(ps.length, 6);
  assert.deepEqual(ps.map((p) => p.status), ['pass', 'pass', 'pass', 'pass', 'pass', 'pass']);
});

test('checkSixPrinciples: fails on a manifest without proofs, intents, cadence or signature', () => {
  const bad = JSON.parse(JSON.stringify(manifest));
  bad.capabilities[0].proofs = [];
  delete bad.contact_policy.allowed_intents;
  delete bad.contact_policy.cadence_limits;
  const ps = checkSixPrinciples(bad, { level: 1, fetched: true, hashOk: false, sigOk: false, dnsReachable: true, dnsMatched: false });
  const map = Object.fromEntries(ps.map((p) => [p.id, p.status]));
  assert.equal(map.P1, 'fail');
  assert.equal(map.P2, 'fail');
  assert.equal(map.P4, 'fail');
  assert.equal(map.P5, 'fail');
});

test('parseDnsTxt: baitolab-style TXT anchor record', () => {
  const f = parseDnsTxt('v=b2b-hm0.1; k=ed25519; kid=b10ad8c378d76392; p=MCowBQYDK2VwAyEAoW8q');
  assert.equal(f.v, 'b2b-hm0.1');
  assert.equal(f.k, 'ed25519');
  assert.equal(f.kid, 'b10ad8c378d76392');
  assert.equal(f.p, 'MCowBQYDK2VwAyEAoW8q');
});
