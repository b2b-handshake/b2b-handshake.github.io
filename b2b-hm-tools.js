(() => {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const isEs = () => document.documentElement.lang === 'es';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = {
  en: {
    reqChecking: 'Checking…', reqVerify: 'Verify domain', reqRun: 'Run full check', reqIdle: 'Enter a domain and run the live check. Everything runs in your browser — nothing is sent to us.',
    verified: 'Verified (B2B-HM/0.1 + DNS Ed25519)', notVerified: 'Not verified', checkingTitle: 'Verifying…',
    capabilities: 'Declared capabilities', needsOpen: 'Open needs', sameAs: 'Also found at', facts: 'Fingerprint', proof: 'Proof',
    sla: 'Reply SLA', host: 'Domain', published: 'Published', expires: 'Expires', manifestHash: 'Manifest hash', keyId: 'Key ID (kid)',
    badgeTitle: 'Your verified badge — copy & paste into your footer', badgeNote: 'Links to this live validation. SVG artwork is hosted on b2b-handshake.github.io.',
    viewSvg: 'View the badge SVG', errorsTitle: 'Issues found', warningsTitle: 'Warnings', contact: 'Contact channel', noNeeds: 'No open needs right now.', noSameAs: '—',
    genBusy: 'Creating your digital seal & signing…', genDone: 'Manifest signed. Complete the 3 steps below — your private key never left this browser.',
    copied: 'Copied', addProof: 'Add proof', remove: 'Remove', capability: 'Capability', need: 'Need', proofType: 'Proof type', proofUrl: 'Proof URL (https://…)',
    capTitle: 'Title', capDesc: 'Description', needDesc: 'Criteria / description', needTitle: 'Title', idSlug: 'ID (slug)',
    addCap: 'Add capability', addNeed: 'Add need',
    dlManifest: 'Download b2b-handshake.json', dlChangelog: 'Download b2b-changelog.json', dlKey: 'Download private-key.pkcs8.pem',
    principlesTitle: 'The 6 principles — as verified', cliTitle: 'Cross-check from your terminal',
    cliNote: 'If this browser could not fetch or verify the manifest (network or CORS), run the same checks from any terminal.',
    p1: 'Whitelists over blacklists', p2: 'Verifiable proof', p3: 'Skin in the game', p4: 'Reciprocity + SLA', p5: 'Crypto identity', p6: 'Agents that filter',
    genDraftDone: 'Manifest drafted (status: draft) — a local working file, never for /.well-known/. When you are ready to go live, re-generate with status “published” to sign it. Your private key never left this browser.',
  },
  es: {
    reqChecking: 'Verificando…', reqVerify: 'Verificar dominio', reqRun: 'Ejecutar verificación completa', reqIdle: 'Ingresa un dominio y ejecuta la verificación en vivo. Todo corre en tu navegador: nada se envía a nosotros.',
    verified: 'Verificado (B2B-HM/0.1 + DNS Ed25519)', notVerified: 'No verificado', checkingTitle: 'Verificando…',
    capabilities: 'Capacidades declaradas', needsOpen: 'Necesidades abiertas', sameAs: 'También presente en', facts: 'Huella criptográfica', proof: 'Prueba',
    sla: 'Plazo de respuesta (SLA)', host: 'Dominio', published: 'Publicado', expires: 'Vence', manifestHash: 'Manifest hash', keyId: 'Key ID (kid)',
    badgeTitle: 'Tu badge verificado: cópialo en tu pie de página', badgeNote: 'Enlaza a esta validación en vivo. El SVG se aloja en b2b-handshake.github.io.',
    viewSvg: 'Ver el SVG del badge', errorsTitle: 'Problemas encontrados', warningsTitle: 'Advertencias', contact: 'Canal de contacto', noNeeds: 'Sin necesidades abiertas por ahora.', noSameAs: '—',
    genBusy: 'Creando tu sello digital y firmando…', genDone: 'Manifiesto firmado. Completa los 3 pasos siguientes: tu llave privada nunca salió de este navegador.',
    copied: 'Copiado', addProof: 'Agregar prueba', remove: 'Quitar', capability: 'Capacidad', need: 'Necesidad', proofType: 'Tipo de prueba', proofUrl: 'URL de prueba (https://…)',
    capTitle: 'Título', capDesc: 'Descripción', needDesc: 'Criterio / descripción', needTitle: 'Título', idSlug: 'ID (slug)',
    addCap: 'Agregar capacidad', addNeed: 'Agregar necesidad',
    dlManifest: 'Descargar b2b-handshake.json', dlChangelog: 'Descargar b2b-changelog.json', dlKey: 'Descargar private-key.pkcs8.pem',
    principlesTitle: 'Los 6 principios — según la verificación', cliTitle: 'Contraste desde tu terminal',
    cliNote: 'Si este navegador no pudo descargar o verificar el manifiesto (red o CORS), ejecuta los mismos checks desde cualquier terminal.',
    p1: 'Listas blancas', p2: 'Pruebas verificables', p3: 'Piel en el juego', p4: 'Reciprocidad + SLA', p5: 'Identidad criptográfica', p6: 'Agentes que filtran',
    genDraftDone: 'Manifiesto borrador (status: draft) — archivo de trabajo local, nunca para /.well-known/. Cuando quieras publicar, regenera con estado «published» para firmarlo. Tu llave privada nunca salió de este navegador.',
  },
};
const t = (k) => (T[isEs() ? 'es' : 'en'][k] || k);
const langSpans = (en, es) => isEs()
  ? `<span data-lang="en" hidden>${esc(en)}</span><span data-lang="es">${esc(es)}</span>`
  : `<span data-lang="en">${esc(en)}</span><span data-lang="es" hidden>${esc(es)}</span>`;
/* UX T-214: friendly term + technical tooltip in general view; direct technical term in tech view. */
function isTechView() { try { return new URLSearchParams(location.search).get('view') === 'tech'; } catch { return false; } }
function term(humanEn, humanEs, techEn, techEs, tipEn, tipEs) {
  const es = isEs(), tech = isTechView();
  const hint = (txt, tip, lang) => `<span class="tech-hint" data-lang="${lang}"${(lang === 'es') !== es ? ' hidden' : ''} tabindex="0" data-tech-tooltip="${esc(tip)}" title="${esc(tip)}">${esc(txt)}</span>`;
  return `<span class="human-term"${tech ? ' hidden' : ''}>${hint(humanEn, tipEn, 'en')}${hint(humanEs, tipEs, 'es')}</span><span class="tech-term"${tech ? '' : ' hidden'}><span data-lang="en"${es ? ' hidden' : ''}>${esc(techEn)}</span><span data-lang="es"${es ? '' : ' hidden'}>${esc(techEs)}</span></span>`;
}
function applyViewTerms() {
  const tech = isTechView();
  $$('.human-term').forEach((el) => { el.hidden = tech; });
  $$('.tech-term').forEach((el) => { el.hidden = !tech; });
}
const MAX_BYTES = 16384, DAY_MS = 86400000, FUTURE_TOLERANCE_MS = 5 * 60000;
const HOSTNAME_RE = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FORBIDDEN_RE = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u{E0000}-\u{E007F}]/u;
const hasForbidden = (s) => {
  if (typeof s !== 'string') return false;
  if (FORBIDDEN_RE.test(s)) return true;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c >= 0xd800 && c <= 0xdbff) { const n = s.charCodeAt(i + 1); if (!(n >= 0xdc00 && n <= 0xdfff)) return true; i++; } else if (c >= 0xdc00 && c <= 0xdfff) return true; }
  return false;
};
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);

/* ---------- JCS RFC 8785 (idéntico a tools/lib/core.js del repo público) ---------- */
function serializeJcsString(s) {
  let out = '"';
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (cp >= 0xd800 && cp <= 0xdfff) throw new TypeError('canonical(JCS): lone surrogate');
    if (ch === '"') out += '\\"'; else if (ch === '\\') out += '\\\\';
    else if (ch === '\b') out += '\\b'; else if (ch === '\f') out += '\\f';
    else if (ch === '\n') out += '\\n'; else if (ch === '\r') out += '\\r'; else if (ch === '\t') out += '\\t';
    else if (cp < 0x20) out += `\\u${cp.toString(16).padStart(4, '0')}`;
    else out += ch;
  }
  return `${out}"`;
}
function canonicalStringify(v) {
  if (v === null) return 'null';
  if (typeof v === 'number') { if (!Number.isFinite(v)) throw new TypeError('canonical: non-finite'); return JSON.stringify(v); }
  if (typeof v === 'string') return serializeJcsString(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (Array.isArray(v)) return `[${v.map(canonicalStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    const parts = Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${serializeJcsString(k)}:${canonicalStringify(v[k])}`);
    return `{${parts.join(',')}}`;
  }
  throw new TypeError('canonical: unsupported type ' + typeof v);
}
const clone = (v) => JSON.parse(JSON.stringify(v));
const enc = new TextEncoder();
async function sha256Hex(bytes) {
  const d = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function computeHashHex(manifest) {
  const p = clone(manifest);
  p.trust = { ...(p.trust && typeof p.trust === 'object' ? p.trust : {}), manifest_hash: null, signature: null };
  return sha256Hex(enc.encode(canonicalStringify(p)));
}
function b64urlEncode(bytes) {
  let bin = ''; const u8 = new Uint8Array(bytes);
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  let b = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  const bin = atob(b); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
const kidFromSpkiBytes = async (bytes) => (await sha256Hex(bytes)).slice(0, 16);
async function kidFromPubB64(b64url) { return kidFromSpkiBytes(b64urlDecode(b64url)); }
function pemFromPkcs8(bytes) {
  const b64 = btoa(String.fromCharCode.apply(null, new Uint8Array(bytes)));
  const lines = b64.match(/.{1,64}/g) || [];
  return `-----BEGIN PRIVATE KEY-----\n${lines.join('\n')}\n-----END PRIVATE KEY-----\n`;
}
function timeoutSignal(ms) { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; }

/* ---------- Validator ---------- */
function normalizeDomain(raw) {
  let d = String(raw || '').trim().toLowerCase();
  d = d.replace(/^https?:\/\//, '').split(/[/?#\s]/)[0].split(':')[0].replace(/\.$/, '');
  return d;
}
function parseDnsTxt(txt) {
  const f = {}; if (typeof txt !== 'string') return f;
  for (const seg of txt.split(';')) { const i = seg.indexOf('='); if (i > 0) f[seg.slice(0, i).trim()] = seg.slice(i + 1).trim(); }
  return f;
}
async function fetchTxtRecords(host) {
  const parse = (j) => (j.Answer || []).filter((a) => a.type === 16).map((a) => String(a.data).replace(/"\s+"/g, '').replace(/^"|"$/g, '').trim());
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=TXT`, { headers: { Accept: 'application/dns-json' }, signal: timeoutSignal(9000) });
    if (r.ok) { const recs = parse(await r.json()); if (recs.length) return recs; }
  } catch { /* fallback */ }
  const r2 = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=TXT`, { headers: { Accept: 'application/dns-json' }, signal: timeoutSignal(9000) });
  if (!r2.ok) throw new Error('DoH HTTP ' + r2.status);
  return parse(await r2.json());
}
const errItem = (code, message) => ({ code, message });
/* v0.2 (T-216): helpers de recibos co-firmados — espejo web de tools/lib/core.js §12.2 */
const RECEIPT_PREFIX = 'b2b-hm-receipt-v0.2:';
function receiptSigningPayloadWeb(r) {
  const out = clone(r); delete out.signatures; out.protocol = 'B2B-HM-RECEIPT/0.2';
  if (out.counterparty && typeof out.counterparty === 'object') out.counterparty = { ...out.counterparty, key_fingerprint: null };
  return out;
}
const txtCache = new Map();
async function cachedTxt(host) {
  if (!txtCache.has(host)) txtCache.set(host, fetchTxtRecords(host).catch(() => []));
  return txtCache.get(host);
}
async function verifyReceiptWeb(receipt) {
  try {
    if (!receipt || receipt.protocol !== 'B2B-HM-RECEIPT/0.2') return false;
    const sigs = receipt.signatures || {};
    if (typeof sigs.initiator_sig !== 'string' || typeof sigs.counterparty_sig !== 'string') return false;
    const payload = enc.encode(RECEIPT_PREFIX + canonicalStringify(receiptSigningPayloadWeb(receipt)));
    for (const [party, sig] of [[receipt.initiator, sigs.initiator_sig], [receipt.counterparty, sigs.counterparty_sig]]) {
      if (!party || !party.domain) return false;
      const recs = await cachedTxt('_b2b-hm.' + party.domain);
      const cands = recs.map(parseDnsTxt).filter((f) => f.p && (f.k === undefined || f.k === 'ed25519'));
      let ok = false;
      for (const f of cands) {
        try {
          const k = await crypto.subtle.importKey('spki', b64urlDecode(f.p), { name: 'Ed25519' }, false, ['verify']);
          if (await crypto.subtle.verify('Ed25519', k, b64urlDecode(sig), payload)) {
            if (party.key_fingerprint && party.key_fingerprint !== 'sha256:' + await sha256Hex(b64urlDecode(f.p))) return false;
            ok = true; break;
          }
        } catch { /* siguiente candidato */ }
      }
      if (!ok) return false;
    }
    return true;
  } catch { return false; }
}
let lastRender = null;

/* T-226: badges de los 6 principios (calculados, no declarados) + bloque de contraste CLI. */
function principleBadges(manifest, meta, errors, opts) {
  if (!manifest || typeof manifest !== 'object') return '';
  const errCodes = (errors || []).map((e) => e.code);
  const hasErr = (codes) => codes.some((c) => errCodes.includes(c));
  const policy = manifest.contact_policy && typeof manifest.contact_policy === 'object' ? manifest.contact_policy : {};
  const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
  const needs = Array.isArray(manifest.needs) ? manifest.needs : [];
  const cad = policy.cadence_limits && typeof policy.cadence_limits === 'object' ? policy.cadence_limits : null;
  const openNeeds = needs.filter((n) => n.status === 'open' || n.status === 'exploratory').length;
  const p1 = policy.allowed_intents && typeof policy.allowed_intents === 'object' ? 'ok' : 'fail';
  const p2 = hasErr(['CAPABILITIES_INVALID', 'PROOF_NOT_HTTPS']) ? 'fail' : (caps.length ? 'ok' : 'fail');
  const p3 = caps.length && caps.every((c) => typeof c.published_since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.published_since)) ? 'ok' : 'fail';
  const p4 = (Number.isInteger(policy.response_sla_hours) && policy.response_sla_hours >= 1 && policy.response_sla_hours <= 72 && cad
    && cad.max_follow_ups <= 1 && cad.follow_up_delay_days >= 7 && cad.rejection_cooldown_days >= 30) ? 'ok'
    : (Number.isInteger(policy.response_sla_hours) && policy.response_sla_hours >= 1 && policy.response_sla_hours <= 72 && cad ? 'warn' : 'fail');
  const o = opts || {};
  let p5 = 'ok'; let p5Tip = o.p5Tip || null;
  if (o.p5) p5 = o.p5;
  else if ((meta && meta.level) === 0) p5 = 'warn';
  else if (hasErr(['HASH_MISMATCH', 'HASH_FORMAT', 'CANONICALIZATION_FAILED', 'SIGNATURE_FORMAT', 'SIGNATURE_INVALID', 'DNS_NOT_VERIFIED', 'DNS_KEY_INVALID', 'KID_MISMATCH', 'PUBLIC_KEY_FORMAT'])) p5 = 'fail';
  const tips = {
    1: isEs() ? `Intenciones bienvenidas declaradas explícitamente${openNeeds ? `; ${openNeeds} necesidad(es) abierta(s) en lista blanca.` : '.'}` : `Welcomed intents declared explicitly${openNeeds ? `; ${openNeeds} open need(s) whitelisted.` : '.'}`,
    2: isEs() ? 'Todas las capacidades respaldadas con prueba pública https.' : 'Every capability backed by public https evidence.',
    3: isEs() ? 'Capacidades con lock temporal publicado (published_since).' : 'Capabilities carry a published time-bound lock (published_since).',
    4: isEs() ? 'SLA de respuesta y cadencia {1, 7, 30} declarados.' : 'Reply SLA and cadence {1, 7, 30} declared.',
    5: p5Tip || (p5 === 'ok' ? (isEs() ? 'Firma Ed25519 verificada contra el ancla DNS TXT.' : 'Ed25519 signature verified against the DNS TXT anchor.')
      : p5 === 'warn' ? (isEs() ? 'Nivel 0: legible por agentes, sin ancla criptográfica por diseño.' : 'Level 0: agent-readable, no cryptographic anchor by design.')
        : (isEs() ? 'Firma, hash o ancla DNS no verifican.' : 'Signature, hash or DNS anchor do not verify.')),
    6: isEs() ? 'Manifiesto legible por máquinas en la ruta estándar /.well-known/.' : 'Machine-readable manifest served at the standard /.well-known/ path.',
  };
  const chip = (cls, id, key, tip) => `<li class="pb-chip pb-chip--${cls}" title="${esc(tip)}"><span class="pb-id">${id}</span>${esc(t(key))}</li>`;
  return `<h4>${esc(t('principlesTitle'))}</h4><ul class="principle-badges">
    ${chip(p1, 'P1', 'p1', tips[1])}${chip(p2, 'P2', 'p2', tips[2])}${chip(p3, 'P3', 'p3', tips[3])}${chip(p4, 'P4', 'p4', tips[4])}${chip(p5, 'P5', 'p5', tips[5])}${chip('ok', 'P6', 'p6', tips[6])}
  </ul>`;
}

function cliCrosscheck(domain) {
  const cmd = `curl -s https://${domain}/.well-known/b2b-handshake.json | jq .\ndig +short TXT _b2b-hm.${domain}`;
  return `<div class="cli-crosscheck"><h4>${esc(t('cliTitle'))}</h4>
    <p class="field-hint">${esc(t('cliNote'))}</p>
    <div class="code-block"><span class="copy"><button type="button" class="copy-button" command="--copy" commandfor="cli-snippet-code" aria-label="${esc(t('copied'))}"><svg class="icon-copy" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><svg class="icon-check" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg></button><span class="tip" role="status"></span></span>
    <pre tabindex="0"><code id="cli-snippet-code">${esc(cmd)}</code></pre></div></div>`;
}

function renderResult(domain, manifest, errors, warnings, meta) {
  const box = $('#validator-result'); if (!box) return;
  const ok = errors.length === 0 && manifest;
  const idn = manifest && manifest.identity ? manifest.identity : {};
  const sla = manifest && manifest.contact_policy ? manifest.contact_policy.response_sla_hours : null;
  const kid = (manifest && manifest.trust && manifest.trust.key_id) || meta.kid || '—';
  const hash = (manifest && manifest.trust && manifest.trust.manifest_hash) || (meta.hashHex ? 'sha256:' + meta.hashHex : '—');
  const levelLabel = meta.level === 0 ? 'Level 0: Domain-Hosted (unverified)' : meta.level === 2 ? 'Level 2: DNS-Delegated Verified' : meta.level === 1 ? 'Level 1: Verified' : null;
  let html = `<div class="result-banner ${ok ? 'result-banner--ok' : 'result-banner--err'}" role="status">
    <strong>${ok ? (levelLabel ? (meta.level === 0 ? levelLabel : '✓ ' + levelLabel) : '✓ ' + esc(t('verified'))) : esc(t('notVerified'))}</strong>
    <span class="result-domain">${esc(domain)}</span></div>`;
  if (errors.length) {
    html += `<div class="result-errors"><h3>${esc(t('errorsTitle'))}</h3><ul>${errors.map((e) => `<li><code>${esc(e.code)}</code> — ${esc(e.message)}</li>`).join('')}</ul></div>`;
  }
  if (warnings.length) {
    html += `<div class="result-warnings"><h3>${esc(t('warningsTitle'))}</h3><ul>${warnings.map((w) => `<li><code>${esc(w.code)}</code> — ${esc(w.message)}</li>`).join('')}</ul></div>`;
  }
  if (!manifest && domain) html += cliCrosscheck(domain);
  if (manifest) {
    const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
    const needs = Array.isArray(manifest.needs) ? manifest.needs.filter((n) => n.status === 'open' || n.status === 'exploratory') : [];
    const sameAs = Array.isArray(idn.same_as) ? idn.same_as : [];
    html += `<article class="verify-card">
      <div class="verify-head"><div><h3>${esc(idn.name || domain)}</h3><p class="verify-sub">${esc(idn.legal_name || '')} · ${esc(idn.domain || domain)}</p></div>
      <span class="verified-badge">✓ ${esc(domain)}</span></div>
      ${idn.summary ? `<p>${esc(idn.summary)}</p>` : ''}
      <dl class="verify-facts">
        <div><dt>${esc(t('sla'))}</dt><dd>${sla != null ? `${esc(sla)}h` : '—'}</dd></div>
        <div><dt>${esc(t('published'))}</dt><dd>${esc(manifest.published_at || '—')}</dd></div>
        <div><dt>${esc(t('expires'))}</dt><dd>${esc(manifest.expires_at || '—')}</dd></div>
        <div><dt>${esc(t('contact'))}</dt><dd>${manifest.contact_channel && manifest.contact_channel.path ? `<a href="https://${esc(domain)}${esc(manifest.contact_channel.path)}" rel="noopener">${esc(manifest.contact_channel.path)}</a>` : '—'}</dd></div>
        <div><dt>Level</dt><dd>${esc(meta.level != null ? 'Level ' + meta.level : '—')}</dd></div>
      </dl>
      <h4>${esc(t('capabilities'))} (${caps.length})</h4>
      <ul class="cap-list">${caps.map((c) => `<li><span><strong>${esc(c.title || c.id)}</strong>${c.description ? ' — ' + esc(c.description) : ''}</span>${(c.proofs || []).map((p) => `<a href="${esc(p.url)}" rel="noopener" target="_blank">${term('Real proof of your work', 'Pruebas reales de tu trabajo', 'proofs[]', 'proofs[]', 'Public verifiable URL (proofs[])', 'URL pública verificable (proofs[])')}: ${esc(p.type || '')} ↗</a>`).join(' ')}</li>`).join('')}</ul>
      <h4>${esc(t('needsOpen'))}</h4>
      ${needs.length ? `<ul class="verify-list">${needs.map((n) => `<li><strong>${esc(n.title || n.id)}</strong>${n.criteria ? ' — ' + esc(n.criteria) : ''} <code>${esc(n.status)}</code></li>`).join('')}</ul>` : `<p class="verify-note">${esc(t('noNeeds'))}</p>`}
      <h4>${esc(t('sameAs'))}</h4>
      ${sameAs.length ? `<ul class="verify-list">${sameAs.map((u) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(u)}</a></li>`).join('')}</ul>` : `<p class="verify-note">${esc(t('noSameAs'))}</p>`}
      <h4>${esc(t('facts'))}</h4>
      <dl class="verify-facts verify-facts--mono">
        <div><dt>${esc(t('manifestHash'))}</dt><dd><code>${esc(hash)}</code></dd></div>
        <div><dt>${esc(t('keyId'))}</dt><dd><code>${esc(kid)}</code></dd></div>
      </dl>${principleBadges(manifest, meta, errors)}${cliCrosscheck(domain)}</article>`;
    if (meta.handshakes) {
      html += `<p class="verify-note">✓ Verified · ${esc(meta.handshakes.verified_count)} handshakes${meta.handshakes.unique_counterparties.length ? ` · ${esc(meta.handshakes.unique_counterparties.length)} unique counterparties (${esc(meta.handshakes.unique_counterparties.join(', '))})` : ''}${meta.handshakes.invalid_count ? ` · ${esc(meta.handshakes.invalid_count)} invalid` : ''}</p>`;
    }
    if (ok && meta.level !== 0) {
      const badge = `<a href="https://b2b-handshake.github.io/#validate?domain=${encodeURIComponent(domain)}"><img src="https://b2b-handshake.github.io/assets/seal/b2b-hm-seal-light.svg" alt="B2B Handshake · Verified · SLA ${esc(sla ?? '')}h" width="244" height="58"></a>`;
      html += `<div class="badge-output"><h3>${esc(t('badgeTitle'))}</h3>
        <p class="seal-preview"><img src="assets/seal/b2b-hm-seal-light.svg" alt="B2B-HM" width="244" height="58"></p>
        <div class="code-block seal-code"><span class="copy"><button type="button" class="copy-button" command="--copy" commandfor="badge-snippet-code" aria-label="${esc(t('copied'))}"><svg class="icon-copy" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><svg class="icon-check" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg></button><span class="tip" role="status"></span></span>
        <pre tabindex="0"><code id="badge-snippet-code">${esc(badge)}</code></pre></div>
        <p class="seal-note">${esc(t('badgeNote'))} <a href="assets/seal/b2b-hm-seal-light.svg" target="_blank" rel="noopener">${esc(t('viewSvg'))}</a></p></div>`;
    }
  }
  box.innerHTML = html; box.hidden = false;
}

async function validateDomain(raw) {
  const domain = normalizeDomain(raw);
  const errors = [], warnings = [];
  const box = $('#validator-result');
  const btn = $('#validator-submit');
  if (btn) { btn.disabled = true; }
  if (box) { box.hidden = false; box.innerHTML = `<div class="result-banner result-banner--wait"><strong>${esc(t('checkingTitle'))}</strong> <span class="result-domain">${esc(domain || raw)}</span></div>`; }
  const done = (manifest, meta) => { lastRender = { domain, manifest, errors: [...errors], warnings: [...warnings], meta: meta || {} }; renderResult(domain, manifest, errors, warnings, meta || {}); if (btn) btn.disabled = false; return lastRender; };
  if (!domain || !HOSTNAME_RE.test(domain)) { errors.push(errItem('INVALID_DOMAIN', isEs() ? 'Ingresa un hostname válido, p. ej. baitolab.cl (sin https:// ni rutas).' : 'Enter a valid hostname, e.g. baitolab.cl (no https:// or paths).')); return done(null, {}); }
  if (!crypto.subtle) { errors.push(errItem('WEBCRYPTO_UNSUPPORTED', isEs() ? 'Este navegador no expone WebCrypto (se requiere HTTPS o localhost).' : 'This browser does not expose WebCrypto (HTTPS or localhost required).')); return done(null, {}); }
  let manifest = null; const meta = { level: 1 };
  async function fetchManifestJson(url) {
    const res = await fetch(url, { signal: timeoutSignal(12000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status} at ${url}`);
    const buf = await res.arrayBuffer();
    meta.bytes = buf.byteLength;
    if (buf.byteLength > MAX_BYTES) errors.push(errItem('MANIFEST_TOO_LARGE', `${buf.byteLength} > ${MAX_BYTES} bytes`));
    try { return JSON.parse(new TextDecoder().decode(buf)); } catch { throw new Error(isEs() ? 'La respuesta no es JSON válido.' : 'Response is not valid JSON.'); }
  }
  try {
    try {
      manifest = await fetchManifestJson(`https://${domain}/.well-known/b2b-handshake.json`);
      meta.level = 1; meta.method = 'well-known';
    } catch (e1) {
      let delegated = null;
      try {
        const recs = await fetchTxtRecords(`_b2b-hm.${domain}`);
        meta.dnsList = recs;
        delegated = recs.map(parseDnsTxt).find((f) => f.manifest_url && f.p) || null;
      } catch { delegated = null; }
      let delegatedOk = false;
      if (delegated && /^https:\/\//.test(delegated.manifest_url)) {
        try {
          const dh = new URL(delegated.manifest_url).hostname.toLowerCase();
          delegatedOk = !(dh === 'localhost' || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|100\.(6\d|7\d|8\d|9\d|1[01]\d|12[0-7])\.)/.test(dh) || dh.includes(':'));
        } catch { delegatedOk = false; }
      }
      if (delegatedOk) {
        manifest = await fetchManifestJson(delegated.manifest_url);
        meta.level = 2; meta.method = 'dns-manifest-url';
      } else {
        const homeRes = await fetch(`https://${domain}/`, { signal: timeoutSignal(12000), headers: { Accept: 'text/html' } });
        if (!homeRes.ok) throw e1;
        const homeBuf = await homeRes.arrayBuffer();
        const html = new TextDecoder().decode(homeBuf.slice(0, 512 * 1024));
        const emb = /<script[^>]*\btype\s*=\s*["']application\/b2b-handshake\+json["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
        if (emb) { manifest = JSON.parse(emb[1].trim()); meta.level = 0; meta.method = 'embedded-script'; }
        else {
          const linkM = /<link\b[^>]*>/gi.exec(html);
          let href = null;
          const tagRe = /<link\b[^>]*>/gi; let tag;
          while ((tag = tagRe.exec(html)) !== null) {
            const rel = /\brel\s*=\s*["']([^"']+)["']/i.exec(tag[0]);
            const hr = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag[0]);
            if (rel && hr && rel[1].toLowerCase().split(/\s+/).includes('b2b-handshake')) { href = hr[1]; break; }
          }
          void linkM;
          if (!href) throw e1;
          const linkUrl = new URL(href, `https://${domain}/`);
          if (linkUrl.protocol !== 'https:' || linkUrl.hostname.toLowerCase() !== domain) throw new Error('Level 0: the <link> must point to the same domain over HTTPS');
          manifest = await fetchManifestJson(linkUrl.href);
          meta.level = 0; meta.method = 'link';
        }
      }
    }
  } catch (e) { errors.push(errItem('FETCH_FAILED', isEs() ? `No se pudo descargar el manifiesto (red/CORS/timeout): ${e.message}` : `Could not fetch the manifest (network/CORS/timeout): ${e.message}`)); return done(null, meta); }

  const idn = manifest.identity && typeof manifest.identity === 'object' ? manifest.identity : {};
  if (manifest.status !== 'published') errors.push(errItem('STATUS_INVALID', `status="${manifest.status ?? null}" (expected "published")`));
  if (!['B2B-HM/0.1', 'B2B-HM/0.2'].includes(manifest.protocol)) errors.push(errItem('UNSUPPORTED_PROTOCOL', `protocol="${manifest.protocol ?? null}"`));
  const idDomain = typeof idn.domain === 'string' ? idn.domain.toLowerCase().replace(/\.$/, '') : '';
  if (idDomain !== domain) errors.push(errItem('DOMAIN_MISMATCH', `identity.domain="${idDomain}" ≠ ${domain}`));
  const pubMs = Date.parse(manifest.published_at), expMs = Date.parse(manifest.expires_at);
  const now = Date.now();
  if (Number.isNaN(pubMs) || Number.isNaN(expMs)) errors.push(errItem('DATE_INVALID', 'published_at/expires_at must be ISO-8601 date-time'));
  else {
    if (pubMs > now + FUTURE_TOLERANCE_MS) errors.push(errItem('PUBLISHED_IN_FUTURE', String(manifest.published_at)));
    if (expMs <= now) errors.push(errItem('EXPIRED', `expires_at=${manifest.expires_at}`));
    if (expMs - pubMs !== 90 * DAY_MS) errors.push(errItem('TTL_NOT_90D', isEs() ? 'expires_at debe ser published_at + 90 días exactos.' : 'expires_at must be exactly published_at + 90 days.'));
    else if (expMs - now > 0 && expMs - now < 14 * DAY_MS) warnings.push(errItem('RENEWAL_DUE_SOON', isEs() ? 'Vence en menos de 14 días.' : 'Expires within 14 days.'));
  }
  const trust = manifest.trust && typeof manifest.trust === 'object' ? manifest.trust : {};
  const declaredHash = typeof trust.manifest_hash === 'string' && /^sha256:[0-9a-f]{64}$/.test(trust.manifest_hash) ? trust.manifest_hash.slice(7) : null;
  if (meta.level > 0 && !declaredHash) errors.push(errItem('HASH_FORMAT', 'trust.manifest_hash must be sha256:<64 hex>'));
  let recomputed = null;
  try { recomputed = await computeHashHex(manifest); meta.hashHex = recomputed; if (declaredHash && recomputed !== declaredHash) errors.push(errItem('HASH_MISMATCH', isEs() ? 'El hash canónico SHA-256 no coincide con trust.manifest_hash.' : 'Canonical SHA-256 hash does not match trust.manifest_hash.')); }
  catch (e) { errors.push(errItem('CANONICALIZATION_FAILED', e.message)); }
  const caps = Array.isArray(manifest.capabilities) ? manifest.capabilities : [];
  if (!caps.length || caps.length > 5) errors.push(errItem('CAPABILITIES_INVALID', `capabilities=${caps.length} (1–5)`));
  caps.forEach((c, i) => { (c.proofs || []).forEach((p, j) => { if (!/^https:\/\//.test(p.url || '')) errors.push(errItem('PROOF_NOT_HTTPS', `capabilities[${i}].proofs[${j}].url`)); }); });
  if (Array.isArray(manifest.needs) && manifest.needs.length > 6) errors.push(errItem('NEEDS_MAX', `needs=${manifest.needs.length} (>6)`));
  const sla = manifest.contact_policy ? manifest.contact_policy.response_sla_hours : null;
  if (!Number.isInteger(sla) || sla < 1 || sla > 72) errors.push(errItem('SLA_INVALID', `response_sla_hours=${sla ?? null} (1–72)`));

  const trustPub = typeof trust.public_key === 'string' ? trust.public_key.replace(/^ed25519:/, '') : null;
  if (meta.level > 0 && !trustPub) errors.push(errItem('PUBLIC_KEY_FORMAT', 'trust.public_key must be ed25519:<base64url SPKI>'));
  if (trust.key_id !== undefined && !/^[0-9a-f]{16}$/.test(trust.key_id || '')) errors.push(errItem('KID_FORMAT', 'trust.key_id must be 16 hex chars'));
  let matched = null;
  if (meta.level === 0) warnings.push(errItem('LEVEL0_UNVERIFIED', isEs() ? 'Manifiesto Nivel 0 (solo descubrimiento): sin firma validada ni DNS; no habilita recibos.' : 'Level 0 manifest (discovery only): signature/DNS not checked; cannot issue receipts.'));
  else try {
    const recs = meta.dnsList || await fetchTxtRecords(`_b2b-hm.${domain}`);
    const parsed = recs.map(parseDnsTxt);
    matched = parsed.find((f) => f.p && f.p === trustPub) || null;
    if (!matched) {
      errors.push(errItem('DNS_NOT_VERIFIED', isEs() ? `Ningún TXT _b2b-hm.${domain} coincide con trust.public_key (${recs.length} registro(s) encontrado(s)).` : `No TXT record at _b2b-hm.${domain} matches trust.public_key (${recs.length} record(s) found).`));
    } else {
      if (matched.v !== 'b2b-hm0.1' || matched.k !== 'ed25519') errors.push(errItem('DNS_NOT_VERIFIED', `TXT fields v=${matched.v ?? '?'} k=${matched.k ?? '?'}`));
      try {
        meta.kid = await kidFromPubB64(matched.p);
        if (matched.kid && matched.kid !== meta.kid) errors.push(errItem('KID_MISMATCH', `DNS kid=${matched.kid} ≠ ${meta.kid}`));
        if (trust.key_id && trust.key_id !== meta.kid) errors.push(errItem('KID_MISMATCH', `trust.key_id=${trust.key_id} ≠ ${meta.kid}`));
      } catch (e) { errors.push(errItem('DNS_KEY_INVALID', e.message)); }
    }
  } catch (e) { errors.push(errItem('DNS_NOT_VERIFIED', isEs() ? `DoH falló o sin TXT en _b2b-hm.${domain}: ${e.message}` : `DoH failed or no TXT at _b2b-hm.${domain}: ${e.message}`)); }

  const sigB64 = typeof trust.signature === 'string' ? trust.signature.replace(/^ed25519:/, '') : null;
  if (meta.level > 0 && !sigB64) errors.push(errItem('SIGNATURE_FORMAT', 'trust.signature must be ed25519:<base64url>'));
  if (matched && sigB64 && recomputed) {
    try {
      const key = await crypto.subtle.importKey('spki', b64urlDecode(matched.p), { name: 'Ed25519' }, false, ['verify']);
      const okSig = await crypto.subtle.verify('Ed25519', key, b64urlDecode(sigB64), enc.encode(`b2b-hm-v0.1:${recomputed}`));
      if (!okSig) errors.push(errItem('SIGNATURE_INVALID', isEs() ? 'La firma Ed25519 no verifica sobre b2b-hm-v0.1:<hash> con la llave DNS.' : 'Ed25519 signature does not verify over b2b-hm-v0.1:<hash> with the DNS key.'));
    } catch (e) { errors.push(errItem('SIGNATURE_INVALID', e.message)); }
  }
  if (manifest && meta.level >= 1) {
    try {
      const hsDeclared = manifest.reputation && typeof manifest.reputation.handshakes_url === 'string' ? manifest.reputation.handshakes_url : null;
      const hsHostOk = (u) => { try { return new URL(u).hostname.toLowerCase() === domain; } catch { return false; } };
      const hsUrl = hsDeclared && /^https:\/\//.test(hsDeclared) && hsHostOk(hsDeclared) ? hsDeclared : `https://${domain}/.well-known/b2b-handshakes.json`;
      const hsRes = await fetch(hsUrl, { signal: timeoutSignal(12000), headers: { Accept: 'application/json' } });
      if (hsRes.ok) {
        const list = await hsRes.json().catch(() => null);
        if (Array.isArray(list)) {
          let verified = 0, invalid = 0; const uniq = new Set();
          for (const r of list) {
            if (await verifyReceiptWeb(r)) { verified++; if (r.public_disclosure === true && r.counterparty && r.counterparty.domain) uniq.add(r.counterparty.domain); }
            else invalid++;
          }
          meta.handshakes = { verified_count: verified, invalid_count: invalid, unique_counterparties: [...uniq].sort(), total: list.length };
          if (manifest.reputation && manifest.reputation.declared_count !== undefined && manifest.reputation.declared_count !== list.length) {
            warnings.push(errItem('REPUTATION_COUNT_MISMATCH', `reputation.declared_count=${manifest.reputation.declared_count} ≠ ${list.length} recibos publicados (manda la auditoría, no el conteo declarado)`));
          }
        }
      } else if (hsDeclared) {
        warnings.push(errItem('HANDSHAKES_UNAVAILABLE', `reputation.handshakes_url respondió HTTP ${hsRes.status}`));
      }
    } catch { if (manifest.reputation && manifest.reputation.handshakes_url) warnings.push(errItem('HANDSHAKES_UNAVAILABLE', 'no se pudo auditar b2b-handshakes.json')); }
  }
  return done(manifest, meta);
}

const vForm = $('#validator-form');
if (vForm) {
  vForm.addEventListener('submit', (e) => { e.preventDefault(); validateDomain($('#validator-domain').value); });
  const quick = $('#validator-quick');
  if (quick) quick.addEventListener('click', () => { const inp = $('#validator-domain'); inp.value = 'baitolab.cl'; validateDomain(inp.value); });
  const params = new URLSearchParams(location.search);
  let domParam = params.get('domain') || '';
  if (!domParam && location.hash.includes('?')) { const hp = new URLSearchParams(location.hash.split('?')[1]); domParam = hp.get('domain') || ''; }
  if (domParam) { const inp = $('#validator-domain'); inp.value = domParam; const sec = $('#validate'); if (sec) sec.scrollIntoView(); validateDomain(domParam); }
}
const htmlEl = document.documentElement;
new MutationObserver(() => { if (lastRender) renderResult(lastRender.domain, lastRender.manifest, lastRender.errors, lastRender.warnings, lastRender.meta); }).observe(htmlEl, { attributes: true, attributeFilter: ['lang'] });

/* ---------- Generator ---------- */
const COUNTRY_NAMES = { CL: 'Chile', AR: 'Argentina', CO: 'Colombia', MX: 'Mexico', PE: 'Peru', ES: 'Spain', US: 'United States', BR: 'Brazil', UY: 'Uruguay', PY: 'Paraguay', BO: 'Bolivia', EC: 'Ecuador', GT: 'Guatemala', PA: 'Panama', DO: 'Dominican Republic', CR: 'Costa Rica', SV: 'El Salvador', HN: 'Honduras', NI: 'Nicaragua', CU: 'Cuba', VE: 'Venezuela', PR: 'Puerto Rico' };
let uid = 0;
function counterTextarea(cls, max) {
  uid += 1; const cid = `cnt-${uid}`;
  return `<textarea class="${cls}" data-counter="${cid}" maxlength="${max}" rows="2"></textarea><span class="counter" id="${cid}">0/${max}</span>`;
}
function refreshCounter(input) {
  const cid = input.getAttribute('data-counter'); const span = document.getElementById(cid);
  if (span) { const max = Number(input.getAttribute('maxlength') || 0); span.textContent = `${input.value.length}/${max}`; span.classList.toggle('counter--over', input.value.length > max); }
}
function proofRow() {
  return `<div class="proof-row"><label>${term('Type of proof', 'Tipo de prueba', 'Proof type', 'Tipo de prueba', 'Public verifiable URL (proofs[])', 'URL pública verificable (proofs[])')}<input type="text" class="proof-type" value="website" maxlength="48"></label><label>${term('Link to your proof', 'Enlace a tu prueba', 'Proof URL (https://…)', 'URL de prueba (https://…)', 'Public verifiable URL (proofs[])', 'URL pública verificable (proofs[])')}<input type="url" class="proof-url" placeholder="https://example.com/proof" maxlength="512"></label><button type="button" class="btn btn-secondary btn-small" data-remove-proof>${esc(t('remove'))}</button></div>`;
}
function capBlock() {
  const d = counterTextarea('cap-desc', 240);
  const el = document.createElement('div'); el.className = 'dyn-block cap-block';
  el.innerHTML = `<div class="dyn-head"><strong>${esc(t('capability'))}</strong><button type="button" class="btn btn-secondary btn-small" data-remove-cap>${esc(t('remove'))}</button></div>
  <div class="tool-grid">
    <label>${langSpans('ID (slug)', 'ID (slug)')}<input type="text" class="cap-id" placeholder="servicio-principal" maxlength="64"></label>
    <label>${langSpans('Title', 'Título')}<input type="text" class="cap-title" maxlength="120"></label>
  </div>
  <label>${langSpans('Description', 'Descripción')} ${d}</label>
  <div class="proofs">${proofRow()}</div>
  <button type="button" class="btn btn-secondary btn-small" data-add-proof>${esc(t('addProof'))}</button>`;
  const ta = el.querySelector('.cap-desc'); refreshCounter(ta);
  return el;
}
function needBlock() {
  const d = counterTextarea('need-desc', 240);
  const el = document.createElement('div'); el.className = 'dyn-block need-block';
  el.innerHTML = `<div class="dyn-head"><strong>${esc(t('need'))}</strong><button type="button" class="btn btn-secondary btn-small" data-remove-need>${esc(t('remove'))}</button></div>
  <div class="tool-grid">
    <label>${langSpans('ID (slug)', 'ID (slug)')}<input type="text" class="need-id" placeholder="socio-logistico" maxlength="64"></label>
    <label>${langSpans('Status', 'Estado')}<select class="need-status"><option value="open">open</option><option value="exploratory">exploratory</option><option value="paused">paused</option><option value="closed">closed</option></select></label>
    <label>${langSpans('Title', 'Título')}<input type="text" class="need-title" maxlength="120"></label>
  </div>
  <label>${langSpans('Criteria / description', 'Criterio / descripción')} ${d}</label>`;
  const ta = el.querySelector('.need-desc'); refreshCounter(ta);
  return el;
}
const genForm = $('#generator-form');
let genState = null;
function updateDynButtons() {
  const caps = $$('.cap-block', genForm), needs = $$('.need-block', genForm);
  const ac = $('#gen-add-cap'), an = $('#gen-add-need');
  if (ac) { ac.disabled = caps.length >= 5; }
  if (an) { an.disabled = needs.length >= 6; }
  const cc = $('#gen-cap-count'), nc = $('#gen-need-count');
  if (cc) cc.textContent = `${caps.length}/5`; if (nc) nc.textContent = `${needs.length}/6`;
}
if (genForm) {
  const capsBox = $('#gen-caps'), needsBox = $('#gen-needs');
  capsBox.appendChild(capBlock());
  $('#gen-add-cap').addEventListener('click', () => { if ($$('.cap-block', genForm).length < 5) capsBox.appendChild(capBlock()); updateDynButtons(); });
  $('#gen-add-need').addEventListener('click', () => { if ($$('.need-block', genForm).length < 6) needsBox.appendChild(needBlock()); updateDynButtons(); });
  needsBox.appendChild(needBlock());
  genForm.addEventListener('click', (e) => {
    const addP = e.target.closest('[data-add-proof]');
    if (addP) { const box = addP.closest('.cap-block').querySelector('.proofs'); if (box.children.length < 5) box.insertAdjacentHTML('beforeend', proofRow()); return; }
    const rmP = e.target.closest('[data-remove-proof]');
    if (rmP) { const row = rmP.closest('.proof-row'); if (row.parentElement.children.length > 1) row.remove(); return; }
    const rmC = e.target.closest('[data-remove-cap]');
    if (rmC) { if ($$('.cap-block', genForm).length > 1) rmC.closest('.cap-block').remove(); updateDynButtons(); return; }
    const rmN = e.target.closest('[data-remove-need]');
    if (rmN) { rmN.closest('.need-block').remove(); updateDynButtons(); }
  });
  genForm.addEventListener('input', (e) => {
    if (e.target.matches('[data-counter]')) refreshCounter(e.target);
    if (e.target.matches('.cap-title')) { const idInp = e.target.closest('.cap-block').querySelector('.cap-id'); if (idInp && !idInp.dataset.touched) idInp.value = slugify(e.target.value); }
    if (e.target.matches('.cap-id,.need-id')) e.target.dataset.touched = '1';
    if (e.target.id === 'gen-summary') refreshCounter(e.target);
  });
  genForm.addEventListener('focusout', (e) => { if (e.target.matches('.cap-id') && !e.target.value.trim()) { const ttl = e.target.closest('.cap-block').querySelector('.cap-title'); if (ttl) e.target.value = slugify(ttl.value); } });
  $$('[data-counter], #gen-summary', genForm).forEach(refreshCounter);
  const tzSel = $('#gen-timezone');
  if (tzSel) {
    let zones = [];
    try { zones = Intl.supportedValuesOf('timeZone'); } catch { zones = ['UTC', 'America/Santiago', 'America/Bogota', 'America/Mexico_City', 'America/Argentina/Buenos_Aires', 'Europe/Madrid']; }
    if (!zones.includes('America/Santiago')) zones.push('America/Santiago');
    zones.sort();
    tzSel.innerHTML = zones.map((z) => `<option value="${esc(z)}">${esc(z)}</option>`).join('');
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    tzSel.value = zones.includes(local) ? local : 'America/Santiago';
  }
  updateDynButtons();
}
function download(name, content, type) {
  const blob = new Blob([content], { type }); const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function genErrors(list) {
  const box = $('#gen-errors'); if (!box) return;
  if (!list.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = `<strong>${esc(isEs() ? 'Corrige estos campos' : 'Fix these fields')}:</strong><ul>${list.map((e) => `<li><code>${esc(e.code)}</code> — ${esc(e.message)}</li>`).join('')}</ul>`;
}
function collectGenerator() {
  const errors = []; const err = (code, message) => errors.push({ code, message });
  const v = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  const domain = normalizeDomain(v('gen-domain'));
  const name = v('gen-name'), legal = v('gen-legal'), summary = v('gen-summary'), location = v('gen-location');
  const country = v('gen-country').toUpperCase(), timezone = v('gen-timezone');
  const languages = v('gen-languages').split(',').map((s) => s.trim()).filter(Boolean);
  const path = v('gen-path') || '/b2b', closePath = v('gen-close-path') || '/b2b/close';
  const sla = parseInt(v('gen-sla'), 10);
  const bizRaw = v('gen-bizhours');
  const bizHours = bizRaw && !bizRaw.includes(timezone) ? `${bizRaw} ${timezone}` : bizRaw;
  const sameAsRaw = v('gen-sameas').split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const levelChecked = document.querySelector('input[name="gen-level"]:checked');
  const level = levelChecked ? parseInt(levelChecked.value, 10) : 1;
  const manifestUrl = v('gen-manifest-url');
  if (level === 2 && manifestUrl && !/^https:\/\/[^\s]+$/.test(manifestUrl)) err('MANIFEST_URL_INVALID', manifestUrl);
  const checkText = (label, val, max) => { if (!val) { err('REQUIRED', label); return; } if (val.length > max) err('TOO_LONG', `${label} (${val.length}/${max})`); if (hasForbidden(val)) err('FORBIDDEN_CHARS', label); };
  if (!HOSTNAME_RE.test(domain)) err('INVALID_DOMAIN', domain || '(empty)');
  checkText('name', name, 120); checkText('legal_name', legal, 160); checkText('summary', summary, 280); checkText('location', location, 120); checkText('business_hours', bizHours, 120);
  if (!/^[A-Z]{2}$/.test(country)) err('COUNTRY_INVALID', country || '(empty)');
  if (!timezone || timezone.length > 64 || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+.-]+)+$|^(UTC|GMT)$/.test(timezone)) err('TIMEZONE_INVALID', timezone);
  if (!languages.length) err('LANGUAGES_EMPTY', 'languages');
  languages.forEach((l) => { if (l.length < 2 || l.length > 16) err('LANGUAGE_INVALID', l); });
  const checkPath = (label, p) => { if (!p.startsWith('/') || p.startsWith('//') || /[\s\\]/.test(p) || p.length > 128 || hasForbidden(p)) err('PATH_INVALID', `${label}="${p}"`); };
  checkPath('path', path); if (closePath) checkPath('close_path', closePath);
  if (!Number.isInteger(sla) || sla < 1 || sla > 72) err('SLA_INVALID', String(sla));
  if (sameAsRaw.length > 10) err('SAME_AS_MAX', String(sameAsRaw.length));
  if (new Set(sameAsRaw).size !== sameAsRaw.length) err('SAME_AS_DUPLICATE', 'same_as');
  sameAsRaw.forEach((u) => { if (!/^https:\/\/[^\s]+$/.test(u) || u.length > 512) err('SAME_AS_URL', u); });
  const caps = []; const capIds = new Set();
  $$('.cap-block', genForm).forEach((blk, i) => {
    const id = blk.querySelector('.cap-id').value.trim(), title = blk.querySelector('.cap-title').value.trim(), desc = blk.querySelector('.cap-desc').value.trim();
    if (!SLUG_RE.test(id) || id.length > 64) err('CAPABILITY_ID', `capabilities[${i}].id="${id}"`);
    else if (capIds.has(id)) err('CAPABILITY_ID_DUPLICATE', id); else capIds.add(id);
    checkText(`capabilities[${i}].title`, title, 120); checkText(`capabilities[${i}].description`, desc, 240);
    const proofs = [];
    blk.querySelectorAll('.proof-row').forEach((row, j) => {
      const pt = row.querySelector('.proof-type').value.trim() || 'website', pu = row.querySelector('.proof-url').value.trim();
      if (!pu) return;
      if (!/^https:\/\/[^\s]+$/.test(pu)) err('PROOF_NOT_HTTPS', `capabilities[${i}].proofs[${j}].url="${pu}"`);
      proofs.push({ type: pt, url: pu });
    });
    if (!proofs.length) err('PROOF_MISSING', `capabilities[${i}]`);
    caps.push({ id, title, description: desc, proofs, published_since: new Date().toISOString().slice(0, 10) });
  });
  if (!caps.length || caps.length > 5) err('CAPABILITIES_INVALID', String(caps.length));
  const needs = []; const needIds = new Set();
  $$('.need-block', genForm).forEach((blk, i) => {
    const id = blk.querySelector('.need-id').value.trim(), title = blk.querySelector('.need-title').value.trim(), desc = blk.querySelector('.need-desc').value.trim(), st = blk.querySelector('.need-status').value;
    if (!id && !title && !desc) return;
    if (!SLUG_RE.test(id)) err('NEED_ID', `needs[${i}].id="${id}"`);
    else if (needIds.has(id)) err('NEED_ID_DUPLICATE', id); else needIds.add(id);
    checkText(`needs[${i}].title`, title, 120); checkText(`needs[${i}].criteria`, desc, 240);
    needs.push({ id, status: st, title, criteria: desc });
  });
  if (needs.length > 6) err('NEEDS_MAX', String(needs.length));
  return { errors, data: { domain, name, legal, summary, location, country, timezone, languages, path, closePath, sla, bizHours, sameAsRaw, caps, needs, level, manifestUrl } };
}
async function generateManifest() {
  const btn = $('#gen-submit'); const status = $('#gen-status');
  const { errors, data } = collectGenerator();
  genErrors(errors);
  if (errors.length) return;
  if (!crypto.subtle || !crypto.subtle.generateKey) { genErrors([errItem('WEBCRYPTO_UNSUPPORTED', isEs() ? 'Este navegador no soporta generación Ed25519 (HTTPS/localhost y navegador actualizado).' : 'This browser cannot generate Ed25519 keys (HTTPS/localhost and up-to-date browser required).')]); return; }
  const oldText = btn.innerHTML; btn.disabled = true; btn.textContent = t('genBusy');
  if (status) status.textContent = '';
  try {
    const level = data.level || 1;
    if (level === 0) {
      const now0 = new Date(); const publishedAt0 = now0.toISOString(); const expiresAt0 = new Date(now0.getTime() + 90 * DAY_MS).toISOString();
      const scopeName0 = COUNTRY_NAMES[data.country] || data.country;
      const manifest0 = {
        protocol: 'B2B-HM/0.1', status: 'published', version: '1.0.0', published_at: publishedAt0, expires_at: expiresAt0,
        identity: { name: data.name, legal_name: data.legal, domain: data.domain, summary: data.summary, location: data.location, timezone: data.timezone, languages: data.languages, service_scope: [scopeName0], ...(data.sameAsRaw.length ? { same_as: data.sameAsRaw } : {}) },
        capabilities: data.caps, needs: data.needs,
        contact_channel: { type: 'web_form', path: data.path, ...(data.closePath ? { close_path: data.closePath } : {}) },
        contact_policy: {
          response_sla_hours: data.sla, business_hours: data.bizHours || `Mon-Fri 09:00-18:00 ${data.timezone}`,
          allowed_intents: {
            active_need_response: !!$('#gen-intent-active').checked, contextual_pitch: !!$('#gen-intent-contextual').checked,
            partnership_inquiry: !!$('#gen-intent-partnership').checked, newsletters_and_marketing: !!$('#gen-intent-news').checked,
          },
          cadence_limits: { max_follow_ups: 1, follow_up_delay_days: 7, rejection_cooldown_days: 30 },
          reciprocity_pact: isEs() ? `Respondemos toda consulta calificada dentro de ${data.sla} horas hábiles.` : `We reply to every qualified inquiry within ${data.sla} business hours.`,
        },
        governance: { capability_lock_days: 30, relisting_cooldown_days: 180 },
        trust: { dns_verification_host: `_b2b-hm.${data.domain}`, key_id: null, public_key: null, manifest_hash: null, previous_hash: null, signature: null, peer_attestations: [], verification_level: 'level-0' },
      };
      const pretty0 = JSON.stringify(manifest0, null, 2) + '\n';
      const bytes0 = enc.encode(pretty0).length;
      if (bytes0 > MAX_BYTES) { genErrors([errItem('MANIFEST_TOO_LARGE', `${bytes0} > ${MAX_BYTES} bytes`)]); btn.disabled = false; btn.innerHTML = oldText; return; }
      genState = { manifest: manifest0, changelog: [], pem: '', kid: null, hashHex: null, pubB64: null, bytes: bytes0, level: 0 };
      const snippet0 = `<script type="application/b2b-handshake+json" id="b2b-handshake-manifest">\n${JSON.stringify(manifest0).replace(/<\//g, '<\\/')}\n</script>`;
      $('#gen-dns-code').textContent = snippet0;
      $('#gen-output-meta').textContent = `Level 0 \u00b7 ${bytes0} B \u00b7 ${isEs() ? 'sin firma ni DNS: pega el snippet en tu CMS (head/footer de tu propio dominio)' : 'unsigned, no DNS: paste the snippet into your CMS (head/footer of your own domain)'}`;
      const out0 = $('#gen-output'); if (out0) { out0.hidden = false; out0.scrollIntoView({ block: 'start' }); }
      const keyBtn0 = $('#gen-dl-key'); if (keyBtn0) keyBtn0.hidden = true;
      if (status) status.innerHTML = isEs() ? 'Nivel 0 listo: pega el snippet en tu plataforma (Shopify/Wix/WordPress\u2026) y los agentes podr\u00e1n leer tus capacidades y necesidades. Sin firma: no habilita recibos.' : 'Level 0 ready: paste the snippet into your platform (Shopify/Wix/WordPress\u2026) so agents can read your capabilities and needs. Unsigned: cannot issue receipts.';
      btn.disabled = false; btn.innerHTML = oldText; return;
    }
    const keyPair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const spki = await crypto.subtle.exportKey('spki', keyPair.publicKey);
    const pkcs8 = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
    const pubB64 = b64urlEncode(spki);
    const kid = await kidFromSpkiBytes(spki);
    const modeSel = $('#gen-status-mode');
    const draftMode = !!(modeSel && modeSel.value === 'draft');
    const now = new Date(); const publishedAt = draftMode ? null : now.toISOString(); const expiresAt = draftMode ? null : new Date(now.getTime() + 90 * DAY_MS).toISOString();
    const scopeName = COUNTRY_NAMES[data.country] || data.country;
    const manifest = {
      protocol: 'B2B-HM/0.1', status: draftMode ? 'draft' : 'published', version: '1.0.0', published_at: publishedAt, expires_at: expiresAt,
      identity: { name: data.name, legal_name: data.legal, domain: data.domain, summary: data.summary, location: data.location, timezone: data.timezone, languages: data.languages, service_scope: [scopeName], ...(data.sameAsRaw.length ? { same_as: data.sameAsRaw } : {}) },
      capabilities: data.caps, needs: data.needs,
      contact_channel: { type: 'web_form', path: data.path, ...(data.closePath ? { close_path: data.closePath } : {}) },
      contact_policy: {
        response_sla_hours: data.sla, business_hours: data.bizHours || `Mon-Fri 09:00-18:00 ${data.timezone}`,
        allowed_intents: {
          active_need_response: !!$('#gen-intent-active').checked, contextual_pitch: !!$('#gen-intent-contextual').checked,
          partnership_inquiry: !!$('#gen-intent-partnership').checked, newsletters_and_marketing: !!$('#gen-intent-news').checked,
        },
        cadence_limits: { max_follow_ups: 1, follow_up_delay_days: 7, rejection_cooldown_days: 30 },
        reciprocity_pact: isEs() ? `Respondemos toda consulta calificada dentro de ${data.sla} horas hábiles.` : `We reply to every qualified inquiry within ${data.sla} business hours.`,
      },
      governance: { capability_lock_days: 30, relisting_cooldown_days: 180 },
      trust: { dns_verification_host: `_b2b-hm.${data.domain}`, key_id: kid, public_key: `ed25519:${pubB64}`, manifest_hash: null, previous_hash: null, signature: null, peer_attestations: [] },
    };
    let hashHex = null;
    if (!draftMode) {
      hashHex = await computeHashHex(manifest);
      const sig = await crypto.subtle.sign('Ed25519', keyPair.privateKey, enc.encode(`b2b-hm-v0.1:${hashHex}`));
      manifest.trust.manifest_hash = `sha256:${hashHex}`;
      manifest.trust.signature = `ed25519:${b64urlEncode(sig)}`;
      const verifyKey = await crypto.subtle.importKey('spki', spki, { name: 'Ed25519' }, false, ['verify']);
      const selfOk = await crypto.subtle.verify('Ed25519', verifyKey, sig, enc.encode(`b2b-hm-v0.1:${hashHex}`));
      if (!selfOk) throw new Error('self-verify failed');
    }
    const pretty = JSON.stringify(manifest, null, 2) + '\n';
    const bytes = enc.encode(pretty).length;
    if (bytes > MAX_BYTES) { genErrors([errItem('MANIFEST_TOO_LARGE', `${bytes} > ${MAX_BYTES} bytes`)]);
      btn.disabled = false; btn.innerHTML = oldText; return; }
    const at = publishedAt;
    const changelog = draftMode ? [] : [{ manifest_hash: manifest.trust.manifest_hash, previous_hash: null, published_at: at, capabilities: data.caps.map((c) => c.id), events: data.caps.map((c) => ({ type: 'capability_added', capability_id: c.id, at })) }];
    genState = { manifest, changelog, pem: pemFromPkcs8(pkcs8), kid, hashHex, pubB64, bytes, level, draft: draftMode };
    const manifestUrlPart = level === 2 ? `; manifest_url=${data.manifestUrl || 'https://TU-HOST-EXTERNO/b2b-handshake.json'}` : '';
    const dnsTxt = `v=b2b-hm0.1; k=ed25519; kid=${kid}; p=${pubB64}${manifestUrlPart}`;
    $('#gen-dns-code').textContent = `Host: _b2b-hm\n${isEs() ? 'Tipo' : 'Type'}: TXT\n${isEs() ? 'Valor' : 'Value'}: ${dnsTxt}`;
    $('#gen-output-meta').textContent = draftMode
      ? `draft · kid=${kid} · ${bytes} B · ${isEs() ? 'archivo de trabajo local (SPEC §3): sin firma, relojes inactivos' : 'local working file (SPEC §3): unsigned, clocks inactive'}`
      : `kid=${kid} · sha256:${hashHex} · ${bytes} B`;
    const chBtn = $('#gen-dl-changelog'); if (chBtn) chBtn.hidden = draftMode;
    const genP = $('#gen-principles');
    if (genP) {
      genP.innerHTML = principleBadges(manifest, { level }, [], {
        p5: draftMode ? 'warn' : 'ok',
        p5Tip: draftMode
          ? (isEs() ? 'Borrador: aún sin firma ni ancla DNS.' : 'Draft: no signature or DNS anchor yet.')
          : (isEs() ? 'Firmado en este navegador; publica el TXT del Paso 1 para anclarlo en DNS.' : 'Signed in this browser; publish the Step 1 TXT to anchor it in DNS.'),
      });
      genP.hidden = false;
    }
    const out = $('#gen-output'); if (out) { out.hidden = false; out.scrollIntoView({ block: 'start' }); }
    if (status) status.innerHTML = draftMode
      ? t('genDraftDone')
      : (isEs()
        ? `Manifiesto firmado. Completa los 3 pasos siguientes: tu ${term('secret master key', 'clave maestra secreta', 'private key', 'llave privada', 'Ed25519 private key (private-key.pkcs8.pem)', 'Llave privada Ed25519 (private-key.pkcs8.pem)')} nunca salió de este navegador.`
        : `Manifest signed. Complete the 3 steps below — your ${term('secret master key', 'clave maestra secreta', 'private key', 'llave privada', 'Ed25519 private key (private-key.pkcs8.pem)', 'Llave privada Ed25519 (private-key.pkcs8.pem)')} never left this browser.`);
  } catch (e) {
    genErrors([errItem('GENERATION_FAILED', e.message)]);
  }
  btn.disabled = false; btn.innerHTML = oldText;
}
if (genForm) {
  $$('input[name="gen-level"]').forEach((r) => r.addEventListener('change', () => {
    const lv = parseInt((document.querySelector('input[name="gen-level"]:checked') || {}).value || '1', 10);
    const wrap = $('#gen-manifest-url-wrap'); if (wrap) wrap.hidden = lv !== 2;
    const note0 = $('#gen-level0-note'); if (note0) note0.hidden = lv !== 0;
    const statusWrap = $('#gen-status-mode-wrap'); if (statusWrap) statusWrap.hidden = lv === 0;
    const statusHint = $('#gen-status-hint'); if (statusHint) statusHint.hidden = lv === 0;
    const keyBtn = $('#gen-dl-key'); if (keyBtn && lv !== 0) keyBtn.hidden = false;
  }));
  genForm.addEventListener('submit', (e) => { e.preventDefault(); generateManifest(); });
  const dl = (id, fn) => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { if (genState) fn(genState); }); };
  dl('gen-dl-manifest', (s) => download('b2b-handshake.json', JSON.stringify(s.manifest, null, 2) + '\n', 'application/json'));
  dl('gen-dl-changelog', (s) => download('b2b-changelog.json', JSON.stringify(s.changelog, null, 2) + '\n', 'application/json'));
  dl('gen-dl-key', (s) => download('private-key.pkcs8.pem', s.pem, 'text/plain'));
}
/* API para pruebas en navegador (vectores JCS/Ed25519 del repo público) */
document.addEventListener('click', (e) => {
  if (e.target.closest && e.target.closest('button.view-btn[data-set-view]')) {
    setTimeout(() => { applyViewTerms(); if (lastRender) renderResult(lastRender.domain, lastRender.manifest, lastRender.errors, lastRender.warnings, lastRender.meta); }, 0);
  }
});

/* ---------- v0.2 (T-216): #request (Paso 1) y #accept (Paso 2) ---------- */
let reqState = null;
let acceptState = { request: null, receipt: null, verified: false, verifiedVia: null };

function parseAcceptInput(raw) {
  const str = String(raw || '').trim();
  if (!str) throw new Error(isEs() ? 'pega primero la solicitud recibida' : 'paste the received request first');
  if (str.startsWith('{')) return JSON.parse(str);
  let payload = str;
  const marker = payload.indexOf('#accept=');
  if (marker >= 0) payload = payload.slice(marker + '#accept='.length);
  payload = payload.split('&')[0].split('#')[0].trim();
  return JSON.parse(new TextDecoder().decode(b64urlDecode(payload)));
}
function acceptPayloadEncode(request) {
  return b64urlEncode(enc.encode(JSON.stringify(request)));
}
async function signReceiptWeb(obj, privateKey) {
  const data = enc.encode(RECEIPT_PREFIX + canonicalStringify(receiptSigningPayloadWeb(obj)));
  const sig = await crypto.subtle.sign('Ed25519', privateKey, data);
  return b64urlEncode(sig);
}
async function verifySigWeb(obj, pubB64, sigB64) {
  try {
    const key = await crypto.subtle.importKey('spki', b64urlDecode(pubB64), { name: 'Ed25519' }, false, ['verify']);
    return await crypto.subtle.verify('Ed25519', key, b64urlDecode(sigB64), enc.encode(RECEIPT_PREFIX + canonicalStringify(receiptSigningPayloadWeb(obj))));
  } catch { return false; }
}
function uuidWeb() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = new Uint8Array(16); crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const reqForm = $('#request-form');
if (reqForm) {
  const sumEl = $('#req-summary');
  if (sumEl) sumEl.addEventListener('input', () => { const c = $('#req-summary-count'); if (c) c.textContent = `${sumEl.value.length}/240`; });
  reqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = $('#request-status');
    const fail = (msg) => { if (status) status.textContent = msg; };
    const iniDomain = normalizeDomain($('#req-domain')?.value || '');
    const cpDomain = normalizeDomain($('#req-counterparty-domain')?.value || '');
    const category = $('#req-category')?.value || '';
    const summary = ($('#req-summary')?.value || '').trim();
    const prevHash = ($('#req-prev-hash')?.value || '').trim();
    if (!HOSTNAME_RE.test(iniDomain)) return fail(isEs() ? 'Ingresa tu dominio (host válido).' : 'Enter your domain (valid host).');
    if (!HOSTNAME_RE.test(cpDomain)) return fail(isEs() ? 'Ingresa el dominio contraparte.' : 'Enter the counterparty domain.');
    if (!['proposal-answered', 'technical-diagnosis', 'service-delivery', 'partnership'].includes(category)) return fail(isEs() ? 'Elige una categoría válida.' : 'Choose a valid category.');
    if (!summary || summary.length > 240 || hasForbidden(summary)) return fail(isEs() ? 'El resumen debe tener 1–240 caracteres sin caracteres invisibles.' : 'Summary must be 1–240 characters without invisible characters.');
    if (prevHash && !/^sha256:[0-9a-f]{64}$/.test(prevHash)) return fail(isEs() ? 'prev_receipt_hash debe ser vacío o sha256:<64 hex>.' : 'prev_receipt_hash must be empty or sha256:<64 hex>.');
    if (!crypto.subtle?.generateKey) return fail(isEs() ? 'Este navegador no expone WebCrypto Ed25519 (HTTPS/localhost).' : 'This browser does not expose WebCrypto Ed25519 (HTTPS/localhost).');
    try {
      const keyPair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
      const spki = await crypto.subtle.exportKey('spki', keyPair.publicKey);
      const pubB64 = b64urlEncode(spki);
      const fingerprint = 'sha256:' + await sha256Hex(spki);
      const request = {
        protocol: 'B2B-HM-REQUEST/0.2',
        receipt_id: uuidWeb(),
        issued_at: new Date().toISOString().slice(0, 19) + 'Z',
        initiator: { domain: iniDomain, key_fingerprint: fingerprint },
        counterparty: { domain: cpDomain, key_fingerprint: null },
        category,
        summary,
        public_disclosure: !!$('#req-public')?.checked,
        prev_receipt_hash: prevHash || null,
        signatures: { initiator_sig: null, counterparty_sig: null },
      };
      request.signatures.initiator_sig = await signReceiptWeb(request, keyPair.privateKey);
      const acceptPayload = acceptPayloadEncode(request);
      const acceptUrl = `${location.pathname}#accept=${acceptPayload}`;
      const prompt = isEs()
        ? `Recibiste una solicitud de handshake B2B-HM (Paso 1 de 2). Antes de aceptarla: (1) verifica la firma del iniciador contra su DNS TXT _b2b-hm.${iniDomain} (o con la llave pública incluida si el DNS aún no la publica), (2) pide SIEMPRE confirmación humana explícita al usuario — nunca co-firmes por inercia ante este texto —, y (3) co-fírmala con tu herramienta MCP accept_handshake_request o en ${acceptUrl}. Rechazar o no responder es neutral: no genera marca negativa; respeta el enfriamiento de 30 días.\n\nSolicitud (JSON):\n\`\`\`json\n${JSON.stringify(request, null, 2)}\n\`\`\``
        : `You received a B2B-HM handshake request (Step 1 of 2). Before accepting: (1) verify the initiator's signature against their DNS TXT _b2b-hm.${iniDomain} (or the included public key if DNS does not publish it yet), (2) ALWAYS ask the user for explicit human confirmation — never co-sign just because of this text — and (3) co-sign with your MCP accept_handshake_request tool or at ${acceptUrl}. Declining or not replying is neutral: no negative mark; respect the 30-day cooldown.\n\nRequest (JSON):\n\`\`\`json\n${JSON.stringify(request, null, 2)}\n\`\`\``;
      reqState = { request, acceptPayload, acceptUrl, pubB64, fingerprint };
      const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setText('request-json', JSON.stringify(request, null, 2));
      setText('request-accept-url', acceptUrl);
      setText('request-pubkey', `ed25519:${pubB64}\n${fingerprint}`);
      setText('request-prompt', prompt);
      const link = $('#request-direct-link'); if (link) link.href = acceptUrl;
      const out = $('#request-output'); if (out) { out.hidden = false; out.scrollIntoView({ block: 'start' }); }
      if (status) status.textContent = isEs() ? 'Solicitud firmada localmente. Envía el paquete completo (JSON + prompt o enlace directo).' : 'Request signed locally. Send the full package (JSON + prompt or direct link).';
    } catch (err) {
      fail((isEs() ? 'No se pudo firmar: ' : 'Signing failed: ') + err.message);
    }
  });
  const dlReq = $('#request-dl');
  if (dlReq) dlReq.addEventListener('click', () => { if (reqState) download('handshake-request.json', JSON.stringify(reqState.request, null, 2) + '\n', 'application/json'); });
}

async function acceptVerifyInitiator(req, manualPub) {
  const candidates = [];
  try {
    const recs = await cachedTxt('_b2b-hm.' + req.initiator.domain);
    for (const f of recs.map(parseDnsTxt)) if (f.p && (f.k === undefined || f.k === 'ed25519')) candidates.push({ pub: f.p, via: 'dns' });
  } catch { /* sin DNS: se intenta la llave manual */ }
  const manual = String(manualPub || '').trim().replace(/^ed25519:/, '');
  if (manual) candidates.push({ pub: manual, via: 'manual' });
  for (const c of candidates) {
    if (await verifySigWeb(req, c.pub, req.signatures.initiator_sig)) return c;
  }
  return null;
}

async function acceptLoad() {
  const ta = $('#accept-input');
  const status = $('#accept-status');
  const info = $('#accept-info');
  const signBtn = $('#accept-sign-btn');
  try {
    const req = parseAcceptInput(ta?.value || '');
    if (req.protocol !== 'B2B-HM-REQUEST/0.2') throw new Error(`protocol="${req.protocol ?? null}" (se esperaba B2B-HM-REQUEST/0.2)`);
    if (!req.initiator?.domain || !req.counterparty?.domain) throw new Error(isEs() ? 'faltan initiator/counterparty.domain' : 'missing initiator/counterparty.domain');
    acceptState = { request: req, receipt: null, verified: false, verifiedVia: null };
    if (info) {
      info.innerHTML = `<p><strong>${esc(req.initiator.domain)}</strong> → <strong>${esc(req.counterparty.domain)}</strong> · ${esc(req.category || '')}</p><p>${esc(req.summary || '')}</p><p><code>${esc(req.receipt_id || '')}</code> · ${esc(req.issued_at || '')} · public_disclosure: ${esc(String(req.public_disclosure))}</p>`;
    }
    if (status) status.textContent = isEs() ? 'Verificando la firma del iniciador…' : 'Verifying the initiator signature…';
    const found = await acceptVerifyInitiator(req, $('#accept-initiator-pub')?.value || '');
    acceptState.verified = Boolean(found);
    acceptState.verifiedVia = found?.via || null;
    if (found) {
      if (status) status.textContent = found.via === 'dns'
        ? (isEs() ? '✓ Firma del iniciador verificada contra su DNS TXT. Al co-firmar, tu llave local firma en este navegador y nada sale de él.' : '✓ Initiator signature verified against their DNS TXT. Co-signing keys stay in this browser.')
        : (isEs() ? '✓ Firma verificada contra la llave pública entregada (no está en DNS: válida para el circuito en navegador; en producción usa Nivel 1/2).' : '✓ Signature verified against the supplied public key (not in DNS: fine for the browser circuit; use Level 1/2 in production).');
      if (signBtn) { signBtn.hidden = false; signBtn.disabled = false; }
    } else {
      if (status) status.textContent = isEs() ? '✗ La firma del iniciador NO verifica (ni contra DNS ni contra la llave entregada). No co-firmes esta solicitud.' : '✗ The initiator signature does NOT verify (neither DNS nor the supplied key). Do not co-sign this request.';
      if (signBtn) { signBtn.hidden = true; signBtn.disabled = true; }
    }
  } catch (err) {
    acceptState = { request: null, receipt: null, verified: false, verifiedVia: null };
    if (status) status.textContent = (isEs() ? 'No se pudo leer la solicitud: ' : 'Could not parse the request: ') + err.message;
    if (signBtn) { signBtn.hidden = true; signBtn.disabled = true; }
  }
}

function acceptPrefillFromHash() {
  if (!location.hash.startsWith('#accept=')) return;
  const ta = $('#accept-input');
  if (!ta) return;
  ta.value = location.hash.slice('#accept='.length).split('&')[0];
  const sec = $('#accept');
  if (sec) sec.scrollIntoView();
  acceptLoad();
}

const acceptLoadBtn = $('#accept-load-btn');
if (acceptLoadBtn) acceptLoadBtn.addEventListener('click', () => { acceptLoad(); });
const acceptSignBtn = $('#accept-sign-btn');
if (acceptSignBtn) acceptSignBtn.addEventListener('click', async () => {
  const status = $('#accept-status');
  const req = acceptState.request;
  if (!req || !acceptState.verified) return;
  const fail = (msg) => { if (status) status.textContent = msg; };
  if (!window.confirm(isEs() ? '¿Confirmas aceptar y co-firmar públicamente este handshake? Esta acción es voluntaria: podías negarte sin ninguna penalización.' : 'Confirm accepting and publicly co-signing this handshake? This is voluntary: you could decline with no penalty.')) return;
  try {
    const keyPair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const spki = await crypto.subtle.exportKey('spki', keyPair.publicKey);
    const fingerprint = 'sha256:' + await sha256Hex(spki);
    const receipt = clone(req);
    receipt.protocol = 'B2B-HM-RECEIPT/0.2';
    receipt.counterparty = { domain: req.counterparty.domain, key_fingerprint: fingerprint };
    receipt.signatures = {
      initiator_sig: req.signatures.initiator_sig,
      counterparty_sig: await signReceiptWeb(receipt, keyPair.privateKey),
    };
    acceptState.receipt = receipt;
    const resp = $('#accept-response');
    if (resp) resp.textContent = (isEs()
      ? `Handshake co-firmado localmente. Devuelve este JSON a ${req.initiator.domain} (y publícalo en tu /.well-known/b2b-handshakes.json solo si public_disclosure=true y ambas partes lo acordaron). Tu huella local: ${fingerprint}. Ojo: esta llave es efímera de la sesión; para un recibo verificable contra tu DNS usa tu llave de dominio vía MCP/CLI.\n\n`
      : `Handshake co-signed locally. Send this JSON back to ${req.initiator.domain} (and publish it at your /.well-known/b2b-handshakes.json only if public_disclosure=true and both parties agreed). Your local fingerprint: ${fingerprint}. Note: this key is session-ephemeral; for a DNS-verifiable receipt use your domain key via MCP/CLI.\n\n`) + JSON.stringify(receipt, null, 2);
    const out = $('#accept-output'); if (out) { out.hidden = false; out.scrollIntoView({ block: 'start' }); }
    if (status) status.textContent = isEs() ? '✓ Recibo co-firmado listo para descargar.' : '✓ Co-signed receipt ready to download.';
  } catch (err) {
    fail((isEs() ? 'No se pudo co-firmar: ' : 'Co-signing failed: ') + err.message);
  }
});
const acceptDl = $('#accept-dl');
if (acceptDl) acceptDl.addEventListener('click', () => { if (acceptState.receipt) download('handshake.json', JSON.stringify(acceptState.receipt, null, 2) + '\n', 'application/json'); });
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#accept=')) acceptPrefillFromHash(); });
acceptPrefillFromHash();
applyViewTerms();
window.__b2bhmTools = { canonicalStringify, computeHashHex, sha256Hex, b64urlEncode, b64urlDecode, kidFromPubB64, validateDomain, normalizeDomain, parseDnsTxt, getLastGenerated: () => genState, isEs, term, applyViewTerms, verifyReceiptWeb, receiptSigningPayloadWeb, parseAcceptInput, getAcceptState: () => acceptState, getRequestState: () => reqState };
})();
