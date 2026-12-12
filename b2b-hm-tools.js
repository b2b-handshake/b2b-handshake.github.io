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
let lastRender = null;

function renderResult(domain, manifest, errors, warnings, meta) {
  const box = $('#validator-result'); if (!box) return;
  const ok = errors.length === 0 && manifest;
  const idn = manifest && manifest.identity ? manifest.identity : {};
  const sla = manifest && manifest.contact_policy ? manifest.contact_policy.response_sla_hours : null;
  const kid = (manifest && manifest.trust && manifest.trust.key_id) || meta.kid || '—';
  const hash = (manifest && manifest.trust && manifest.trust.manifest_hash) || (meta.hashHex ? 'sha256:' + meta.hashHex : '—');
  let html = `<div class="result-banner ${ok ? 'result-banner--ok' : 'result-banner--err'}" role="status">
    <strong>${ok ? '✓ ' + esc(t('verified')) : esc(t('notVerified'))}</strong>
    <span class="result-domain">${esc(domain)}</span></div>`;
  if (errors.length) {
    html += `<div class="result-errors"><h3>${esc(t('errorsTitle'))}</h3><ul>${errors.map((e) => `<li><code>${esc(e.code)}</code> — ${esc(e.message)}</li>`).join('')}</ul></div>`;
  }
  if (warnings.length) {
    html += `<div class="result-warnings"><h3>${esc(t('warningsTitle'))}</h3><ul>${warnings.map((w) => `<li><code>${esc(w.code)}</code> — ${esc(w.message)}</li>`).join('')}</ul></div>`;
  }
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
      </dl></article>`;
    if (ok) {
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
  let manifest = null; const meta = {};
  try {
    const res = await fetch(`https://${domain}/.well-known/b2b-handshake.json`, { signal: timeoutSignal(12000), headers: { Accept: 'application/json' } });
    if (!res.ok) { errors.push(errItem('FETCH_FAILED', `HTTP ${res.status} at https://${domain}/.well-known/b2b-handshake.json`)); return done(null, meta); }
    const buf = await res.arrayBuffer();
    meta.bytes = buf.byteLength;
    if (buf.byteLength > MAX_BYTES) errors.push(errItem('MANIFEST_TOO_LARGE', `${buf.byteLength} > ${MAX_BYTES} bytes`));
    try { manifest = JSON.parse(new TextDecoder().decode(buf)); } catch { errors.push(errItem('INVALID_JSON', isEs() ? 'La respuesta no es JSON válido.' : 'Response is not valid JSON.')); return done(null, meta); }
  } catch (e) { errors.push(errItem('FETCH_FAILED', isEs() ? `No se pudo descargar el manifiesto (red/CORS/timeout): ${e.message}` : `Could not fetch the manifest (network/CORS/timeout): ${e.message}`)); return done(null, meta); }

  const idn = manifest.identity && typeof manifest.identity === 'object' ? manifest.identity : {};
  if (manifest.status !== 'published') errors.push(errItem('STATUS_INVALID', `status="${manifest.status ?? null}" (expected "published")`));
  if (manifest.protocol !== 'B2B-HM/0.1') errors.push(errItem('UNSUPPORTED_PROTOCOL', `protocol="${manifest.protocol ?? null}"`));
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
  if (!declaredHash) errors.push(errItem('HASH_FORMAT', 'trust.manifest_hash must be sha256:<64 hex>'));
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
  if (!trustPub) errors.push(errItem('PUBLIC_KEY_FORMAT', 'trust.public_key must be ed25519:<base64url SPKI>'));
  if (trust.key_id !== undefined && !/^[0-9a-f]{16}$/.test(trust.key_id || '')) errors.push(errItem('KID_FORMAT', 'trust.key_id must be 16 hex chars'));
  let matched = null;
  try {
    const recs = await fetchTxtRecords(`_b2b-hm.${domain}`);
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
  if (!sigB64) errors.push(errItem('SIGNATURE_FORMAT', 'trust.signature must be ed25519:<base64url>'));
  if (matched && sigB64 && recomputed) {
    try {
      const key = await crypto.subtle.importKey('spki', b64urlDecode(matched.p), { name: 'Ed25519' }, false, ['verify']);
      const okSig = await crypto.subtle.verify('Ed25519', key, b64urlDecode(sigB64), enc.encode(`b2b-hm-v0.1:${recomputed}`));
      if (!okSig) errors.push(errItem('SIGNATURE_INVALID', isEs() ? 'La firma Ed25519 no verifica sobre b2b-hm-v0.1:<hash> con la llave DNS.' : 'Ed25519 signature does not verify over b2b-hm-v0.1:<hash> with the DNS key.'));
    } catch (e) { errors.push(errItem('SIGNATURE_INVALID', e.message)); }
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
  return { errors, data: { domain, name, legal, summary, location, country, timezone, languages, path, closePath, sla, bizHours, sameAsRaw, caps, needs } };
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
    const keyPair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
    const spki = await crypto.subtle.exportKey('spki', keyPair.publicKey);
    const pkcs8 = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
    const pubB64 = b64urlEncode(spki);
    const kid = await kidFromSpkiBytes(spki);
    const now = new Date(); const publishedAt = now.toISOString(); const expiresAt = new Date(now.getTime() + 90 * DAY_MS).toISOString();
    const scopeName = COUNTRY_NAMES[data.country] || data.country;
    const manifest = {
      protocol: 'B2B-HM/0.1', status: 'published', version: '1.0.0', published_at: publishedAt, expires_at: expiresAt,
      identity: { name: data.name, legal_name: data.legal, domain: data.domain, summary: data.summary, location: data.location, timezone: data.timezone, languages: data.languages, service_scope: [scopeName], ...(data.sameAsRaw.length ? { same_as: data.sameAsRaw } : {}) },
      capabilities: data.caps, needs: data.needs,
      contact_channel: { type: 'web_form', path: data.path, ...(data.closePath ? { close_path: data.closePath } : {}) },
      contact_policy: {
        response_sla_hours: data.sla, business_hours: data.bizHours || `Mon-Fri 09:00-18:00 ${data.timezone}`,
        allowed_intents: {
          active_need_response: !!$('#gen-intent-active').checked, contextual_pitch: !!$('#gen-intent-contextual').checked,
          partnership_inquiry: !!$('#gen-intent-partnership').checked, newsletters_and_marketing: !!$('#gen-intent-news').checked,
        },
        cadence_limits: { max_follow_ups: 1, follow_up_delay_days: 7, rejection_cooldown_days: 90 },
        reciprocity_pact: isEs() ? `Respondemos toda consulta calificada dentro de ${data.sla} horas hábiles.` : `We reply to every qualified inquiry within ${data.sla} business hours.`,
      },
      governance: { capability_lock_days: 30, relisting_cooldown_days: 180 },
      trust: { dns_verification_host: `_b2b-hm.${data.domain}`, key_id: kid, public_key: `ed25519:${pubB64}`, manifest_hash: null, previous_hash: null, signature: null, peer_attestations: [] },
    };
    const hashHex = await computeHashHex(manifest);
    const sig = await crypto.subtle.sign('Ed25519', keyPair.privateKey, enc.encode(`b2b-hm-v0.1:${hashHex}`));
    manifest.trust.manifest_hash = `sha256:${hashHex}`;
    manifest.trust.signature = `ed25519:${b64urlEncode(sig)}`;
    const verifyKey = await crypto.subtle.importKey('spki', spki, { name: 'Ed25519' }, false, ['verify']);
    const selfOk = await crypto.subtle.verify('Ed25519', verifyKey, sig, enc.encode(`b2b-hm-v0.1:${hashHex}`));
    if (!selfOk) throw new Error('self-verify failed');
    const pretty = JSON.stringify(manifest, null, 2) + '\n';
    const bytes = enc.encode(pretty).length;
    if (bytes > MAX_BYTES) { genErrors([errItem('MANIFEST_TOO_LARGE', `${bytes} > ${MAX_BYTES} bytes`)]);
      btn.disabled = false; btn.innerHTML = oldText; return; }
    const at = publishedAt;
    const changelog = [{ manifest_hash: manifest.trust.manifest_hash, previous_hash: null, published_at: at, capabilities: data.caps.map((c) => c.id), events: data.caps.map((c) => ({ type: 'capability_added', capability_id: c.id, at })) }];
    genState = { manifest, changelog, pem: pemFromPkcs8(pkcs8), kid, hashHex, pubB64, bytes };
    const dnsTxt = `v=b2b-hm0.1; k=ed25519; kid=${kid}; p=${pubB64}`;
    $('#gen-dns-code').textContent = `Host: _b2b-hm\n${isEs() ? 'Tipo' : 'Type'}: TXT\n${isEs() ? 'Valor' : 'Value'}: ${dnsTxt}`;
    $('#gen-output-meta').textContent = `kid=${kid} · sha256:${hashHex} · ${bytes} B`;
    const out = $('#gen-output'); if (out) { out.hidden = false; out.scrollIntoView({ block: 'start' }); }
    if (status) status.innerHTML = isEs()
      ? `Manifiesto firmado. Completa los 3 pasos siguientes: tu ${term('secret master key', 'clave maestra secreta', 'private key', 'llave privada', 'Ed25519 private key (private-key.pkcs8.pem)', 'Llave privada Ed25519 (private-key.pkcs8.pem)')} nunca salió de este navegador.`
      : `Manifest signed. Complete the 3 steps below — your ${term('secret master key', 'clave maestra secreta', 'private key', 'llave privada', 'Ed25519 private key (private-key.pkcs8.pem)', 'Llave privada Ed25519 (private-key.pkcs8.pem)')} never left this browser.`;
  } catch (e) {
    genErrors([errItem('GENERATION_FAILED', e.message)]);
  }
  btn.disabled = false; btn.innerHTML = oldText;
}
if (genForm) {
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
applyViewTerms();
window.__b2bhmTools = { canonicalStringify, computeHashHex, sha256Hex, b64urlEncode, b64urlDecode, kidFromPubB64, validateDomain, normalizeDomain, parseDnsTxt, getLastGenerated: () => genState, isEs, term, applyViewTerms };
})();
