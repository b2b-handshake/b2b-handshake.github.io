// T-225 — Regression harness del selector de idioma EN|ES (b2b-handshake.github.io)
//
// Ejecutar:  node --test test/i18n.test.mjs
// Sin dependencias: mini-parser HTML + DOM shim + app.js ejecutandose en `vm`.
//
// Cubre el bug reportado (ART-20261215-bug-selector-idioma-en-es-b2b-hm-v1):
//   1. Autodeteccion navigator.languages (T-215) sin seleccion manual.
//   2. Clic manual EN -> contenido EN visible en las 4 vistas (la capa editorial
//      de T-210 estaba hardcodeada en espanol: este test la protege).
//   3. Precedencia: seleccion manual (localStorage) > navigator.languages.
//   4. Deep-link ?lang= y hash #en/#es: ganan para esa vista SIN sobrescribir
//      la preferencia manual persistida.
//   5. Round-trip ES -> EN -> ES sin recargas.
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP_JS = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const PAGES = {
  home: 'index.html',
  manifesto: 'manifesto/index.html',
  developers: 'developers/index.html',
  spec: 'spec/index.html',
};

// ---------- Mini parser HTML ----------
function parseAttrs(raw) {
  const attrs = {};
  const re = /([^\s=\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(raw))) {
    if (m[1].toLowerCase() === 'doctype') continue;
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return attrs;
}

function parseHTML(src) {
  const root = { tag: '#root', attrs: {}, parent: null, children: [], _hidden: false };
  const stack = [root];
  const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt < 0) break;
    if (lt > i && src.slice(i, lt).trim()) stack[stack.length - 1].children.push({ tag: '#text', text: src.slice(i, lt), parent: stack[stack.length - 1] });
    if (src.startsWith('<!--', lt)) { const end = src.indexOf('-->', lt); i = end < 0 ? src.length : end + 3; continue; }
    if (src.startsWith('<!', lt)) { const end = src.indexOf('>', lt); i = end < 0 ? src.length : end + 1; continue; }
    // escanear el tag respetando comillas en valores de atributos
    let j = lt + 1, quote = null;
    while (j < src.length) {
      const c = src[j];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '>') break;
      j++;
    }
    const inner = src.slice(lt + 1, j);
    i = j + 1;
    if (inner.startsWith('/')) { // cierre
      const tag = inner.slice(1).trim().toLowerCase();
      for (let k = stack.length - 1; k > 0; k--) if (stack[k].tag === tag) { stack.length = k; break; }
      continue;
    }
    const sp = inner.indexOf(' ');
    const tag = (sp < 0 ? inner : inner.slice(0, sp)).toLowerCase();
    if (!tag || !/^[a-zA-Z]/.test(tag)) continue;
    const el = { tag, attrs: parseAttrs(sp < 0 ? '' : inner.slice(sp + 1)), parent: stack[stack.length - 1], children: [], _hidden: false };
    stack[stack.length - 1].children.push(el);
    if (!inner.endsWith('/') && !VOID.has(tag)) stack.push(el);
  }
  return root;
}

// ---------- Element / DOM shim ----------
function camel(name) { return name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()); }

function makeElement(node) {
  node._hidden = 'hidden' in node.attrs;
  Object.defineProperties(node, {
    hidden: { get() { return this._hidden; }, set(v) { this._hidden = !!v; }, configurable: true },
    dataset: { get() { const d = {}; for (const k in this.attrs) if (k.startsWith('data-')) d[camel(k.slice(5))] = this.attrs[k]; return d; }, configurable: true },
    textContent: {
      get() { let t = ''; (function walk(n) { for (const c of n.children) { if (c.tag === '#text') t += c.text; else walk(c); } })(node); return t; },
      set(v) { node.children = [{ tag: '#text', text: String(v), parent: node }]; },
      configurable: true,
    },
  });
  node.getAttribute = (n) => (n in node.attrs ? node.attrs[n] : null);
  node.setAttribute = (n, v) => { node.attrs[n] = String(v); };
  node.removeAttribute = (n) => { delete node.attrs[n]; };
  node.matches = (sel) => matchesSel(node, sel);
  node.closest = (sel) => { let cur = node; while (cur && cur.tag !== '#root') { if (matchesSel(cur, sel)) return cur; cur = cur.parent; } return null; };
  node.querySelectorAll = (sel) => collect(node, (el) => matchesSel(el, sel));
  node.querySelector = (sel) => node.querySelectorAll(sel)[0] ?? null;
  return node;
}

// Selector engine (subconjunto usado por app.js):
//   tag.cls[attr], [attr], [attr="value"], .cls[attr], t:not([hidden]),
//   descendencia "a b" y listas con coma
function parseSimple(sel) {
  const out = { tag: null, classes: [], notHidden: false, attrs: [] };
  let s = sel.trim();
  if (/:not\(\[hidden\]\)/.test(s)) { out.notHidden = true; s = s.replace(/:not\(\[hidden\]\)/, ''); }
  const tagM = s.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
  if (tagM && !s.startsWith('.') && !s.startsWith('[')) out.tag = tagM[0].toLowerCase();
  for (const c of s.matchAll(/\.([a-zA-Z0-9_-]+)/g)) out.classes.push(c[1]);
  for (const a of s.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)) out.attrs.push([a[1].toLowerCase(), a[2] ?? null]);
  return out;
}

function matchesSeg(el, seg) {
  const p = parseSimple(seg);
  if (p.tag && el.tag !== p.tag) return false;
  if (p.classes.some((c) => !(el.attrs.class || '').split(/\s+/).includes(c))) return false;
  for (const [name, val] of p.attrs) {
    if (!(name in el.attrs)) return false;
    if (val !== null && el.attrs[name] !== val) return false;
  }
  if (p.notHidden && el._hidden) return false;
  return true;
}

function matchesSel(el, selector) {
  if (el.tag === '#text' || el.tag === '#root') return false;
  return selector.split(',').some((part) => {
    const segs = part.trim().split(/\s+/);
    if (!matchesSeg(el, segs[segs.length - 1])) return false;
    let cur = el.parent, k = segs.length - 2;
    while (k >= 0) {
      while (cur && cur.tag !== '#root' && !matchesSeg(cur, segs[k])) cur = cur.parent;
      if (!cur || cur.tag === '#root') return false;
      cur = cur.parent; k--;
    }
    return true;
  });
}

function collect(root, pred) {
  const out = [];
  (function walk(n) {
    for (const c of n.children) {
      if (c.tag === '#text') continue;
      if (pred(c)) out.push(c);
      walk(c);
    }
  })(root);
  return out;
}

function textOf(el) {
  let t = '';
  (function walk(n) {
    for (const c of n.children) {
      if (c.tag === '#text') { t += c.text; continue; }
      if (c._hidden) continue; // como innerText: los subarboles ocultos no aportan texto
      walk(c);
    }
  })(el);
  return t.trim();
}

function makeDoc(root) {
  const allEls = collect(root, () => true);
  for (const el of allEls) makeElement(el);
  const doc = {
    _root: root,
    documentElement: root.children.find((c) => c.tag === 'html'),
    body: null,
    title: '',
    _handlers: {},
    addEventListener(type, fn) { (this._handlers[type] ||= []).push(fn); },
    dispatch(type, ev) { (this._handlers[type] || []).forEach((fn) => fn(ev)); },
    querySelectorAll: (sel) => collect(root, (el) => matchesSel(el, sel)),
    querySelector(sel) { return collect(root, (el) => matchesSel(el, sel))[0] ?? null; },
    getElementById(id) { return collect(root, (el) => el.attrs.id === id)[0] ?? null; },
  };
  doc.body = collect(root, (el) => el.tag === 'body')[0];
  return doc;
}

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _dump: () => Object.fromEntries(map),
  };
}

// ---------- Boot de una vista con app.js real ----------
function bootPage(page, opts = {}) {
  const { search = '', hash = '', storage = {}, navLanguages = ['es-CL', 'es'], navLanguage = 'es-CL' } = opts;
  const dir = page === 'home' ? '' : page + '/';
  const root = parseHTML(fs.readFileSync(path.join(ROOT, PAGES[page]), 'utf8'));
  const doc = makeDoc(root);
  const localStorage = makeStorage(storage);
  const location = {
    href: `http://localhost/${dir}${search ? search.replace(/^\?/, '?') : ''}${hash}`,
    search: search.startsWith('?') ? search : '',
    hash: hash || '',
    protocol: 'http:',
  };
  const sandbox = {
    document: doc, location, localStorage, URL, URLSearchParams,
    navigator: { languages: navLanguages, language: navLanguage },
    history: { replaceState() {} },
    window: { addEventListener() {} },
    requestAnimationFrame: (fn) => fn(),
  };
  sandbox.window.location = location;
  vm.createContext(sandbox);
  vm.runInContext(APP_JS, sandbox);
  return {
    doc, localStorage,
    htmlLang: () => doc.documentElement.lang || doc.documentElement.attrs.lang,
    title: () => doc.title,
    langBtnPressed: (lang) => doc.querySelector(`.lang-btn[data-set-lang="${lang}"]`).getAttribute('aria-pressed'),
    visible: (lang) => doc.querySelectorAll(`[data-lang="${lang}"]`).filter((el) => !el._hidden).length,
    hiddenCount: (lang) => doc.querySelectorAll(`[data-lang="${lang}"]`).filter((el) => el._hidden).length,
    clickLang: (lang) => {
      const btn = doc.querySelector(`.lang-btn[data-set-lang="${lang}"]`);
      doc.dispatch('click', { target: btn, defaultPrevented: false, closest: (sel) => btn.closest(sel) });
    },
    findVisibleText: (txt) => doc.querySelectorAll('[data-lang]').filter((el) => !el._hidden && textOf(el).includes(txt)).length,
    visibleTexts: () => collect(doc.body, (el) => !ancestorHidden(el) && !el.closest('pre,code,svg,script,style,noscript,textarea,input,select')).map(textOf).filter((t) => t.length > 2),
  };
}

function ancestorHidden(el) {
  let cur = el;
  while (cur && cur.tag !== '#root') { if (cur._hidden) return true; cur = cur.parent; }
  return false;
}

// ---------- Tests ----------

test('T-225 (1): autodeteccion es-CL sin seleccion manual arranca en espanol en las 4 vistas', () => {
  for (const page of Object.keys(PAGES)) {
    const s = bootPage(page);
    assert.equal(s.htmlLang(), 'es', `${page}: html lang=es`);
    assert.ok(s.visible('es') > 0, `${page}: bloques ES visibles`);
    assert.equal(s.visible('en'), 0, `${page}: bloques EN ocultos`);
    assert.equal(s.langBtnPressed('es'), 'true', `${page}: boton ES presionado`);
    assert.equal(s.localStorage.getItem('b2b-hm-lang'), null, `${page}: la autodeteccion no persiste nada`);
  }
});

test('T-225 (2): clic manual EN cambia el contenido editorial a ingles en las 4 vistas', () => {
  const expects = {
    home: 'Doing B2B should feel like an honest handshake.',
    manifesto: 'The B2B Handshake Manifesto',
    developers: 'B2B-HM/0.1 — Technical Implementation',
    spec: 'B2B-HM/0.1 Protocol Specification',
  };
  for (const [page, h1en] of Object.entries(expects)) {
    const s = bootPage(page);
    s.clickLang('en');
    assert.equal(s.htmlLang(), 'en', `${page}: html lang=en`);
    assert.equal(s.localStorage.getItem('b2b-hm-lang'), 'en', `${page}: clic persiste EN`);
    assert.equal(s.langBtnPressed('en'), 'true', `${page}: boton EN presionado`);
    assert.ok(s.visible('en') > 0, `${page}: bloques EN visibles tras clic`);
    assert.equal(s.visible('es'), 0, `${page}: sin bloques ES visibles tras clic`);
    assert.ok(s.findVisibleText(h1en) > 0, `${page}: h1 EN visible (${h1en})`);
  }
});

test('T-225 (3): round-trip EN -> ES -> EN sin recargas rotas', () => {
  for (const page of Object.keys(PAGES)) {
    const s = bootPage(page);
    s.clickLang('en');
    s.clickLang('es');
    assert.equal(s.htmlLang(), 'es', `${page}: vuelve a ES`);
    assert.equal(s.localStorage.getItem('b2b-hm-lang'), 'es', `${page}: storage=es`);
    assert.ok(s.visible('es') > 0 && s.visible('en') === 0, `${page}: contenido ES restaurado`);
    s.clickLang('en');
    assert.equal(s.htmlLang(), 'en', `${page}: vuelve a EN`);
    assert.ok(s.visible('en') > 0 && s.visible('es') === 0, `${page}: contenido EN restaurado`);
  }
});

test('T-225 (4): la seleccion manual persistida tiene precedencia sobre navigator.languages al navegar', () => {
  // El usuario eligio EN en la home (storage=en) y navega por enlaces sin ?lang=:
  // la deteccion es-CL NO debe devolverlo al espanol.
  for (const page of ['manifesto', 'developers', 'spec']) {
    const s = bootPage(page, { storage: { 'b2b-hm-lang': 'en' } });
    assert.equal(s.htmlLang(), 'en', `${page}: manual EN vence a es-CL`);
    assert.equal(s.visible('es'), 0, `${page}: sin ES visible`);
    assert.equal(s.localStorage.getItem('b2b-hm-lang'), 'en', `${page}: storage intacto`);
  }
});

test('T-225 (5): deep-link ?lang= gana para esa vista sin sobrescribir la preferencia manual', () => {
  const s = bootPage('manifesto', { search: '?lang=es', storage: { 'b2b-hm-lang': 'en' } });
  assert.equal(s.htmlLang(), 'es', 'parametro explicito respeta ES');
  assert.ok(s.visible('es') > 0, 'contenido ES visible');
  assert.equal(s.localStorage.getItem('b2b-hm-lang'), 'en', 'el deep-link NO sobrescribe el storage');
});

test('T-225 (6): hash legado #en/#es sigue funcionando y persiste como seleccion manual', () => {
  const h = bootPage('spec', { hash: '#en' });
  assert.equal(h.htmlLang(), 'en', '#en aplica EN');
  const h2 = bootPage('home', { hash: '#es', storage: { 'b2b-hm-lang': 'en' } });
  assert.equal(h2.htmlLang(), 'es', '#es vence al storage manual');
});

test('T-225 (7): cobertura estructural — bloques EN/ES balanceados y sin data-i18n huerfanos', () => {
  for (const [page, file] of Object.entries(PAGES)) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const en = (src.match(/data-lang="en"/g) || []).length;
    const es = (src.match(/data-lang="es"/g) || []).length;
    const i18n = (src.match(/data-i18n=/g) || []).length;
    assert.ok(en > 0 && en === es, `${page}: ${en} bloques EN == ${es} bloques ES`);
    assert.equal(i18n, 0, `${page}: sin atributos data-i18n huerfanos (sistema muerto T-210)`);
    assert.ok(/localStorage/.test(APP_JS), 'app.js persiste la seleccion manual');
  }
});

test('T-225 (8): sin espanol visible en modo EN fuera de los bloques data-lang (regresion de cobertura)', () => {
  const spanishRe = /[áéíóúñÁÉÍÓÚÑ¿¡]|\b(de|del|la|el|los|las|y|con|para|que|sin|más|días|como|hacia|según|sobre|entre|hasta|desde|cuando|hacer)\b/;
  const ignore = /(open_in_new|check_circle|remove_circle_outline|content_copy|arrow_forward|arrow_downward|schedule|verified|close|shield|warning|dns|vpn_key|receipt_long|terminal|autorenew|handshake|check_box|description|download|data_object|chevron_right|material-symbols|\.json|\.cl|\.md|\.svg|\.pem|http|_b2b-hm|tallernorte|America\/|openssl|ajv|Content-Type|Ed25519|SHA256|JSON|TXT|SLA|TTL|RFC|MIT|B2B|CMS|IoT|LoRaWAN|IPs|UTC|DNS|CORS|SSRF|TLS|Kb|KB)/;
  for (const page of Object.keys(PAGES)) {
    const s = bootPage(page);
    s.clickLang('en');
    const suspects = s.visibleTexts()
      .filter((t) => spanishRe.test(t) && !ignore.test(t))
      .slice(0, 8);
    assert.deepEqual(suspects, [], `${page}: texto espanol visible en modo EN fuera de data-lang`);
  }
});
