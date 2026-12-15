(() => {
'use strict';
const LANGS = ['en', 'es'], VIEWS = ['general', 'tech'];
const all = (s) => document.querySelectorAll(s);
const press = (el, on) => el.setAttribute('aria-pressed', on);
const P = new URLSearchParams(location.search), g = (k) => (P.get(k) || '').toLowerCase();
const H = location.hash.slice(1).toLowerCase();
// Detección del navegador (T-215): primer idioma soportado de la lista de
// preferencias del usuario, por subtag primario (es-CL → es). Sin soporte → inglés.
const navLang = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
  .map((l) => String(l || '').toLowerCase().split('-')[0])
  .find((l) => LANGS.includes(l));
// Preferencia manual persistida (T-225): sobrevive a enlaces sin ?lang= y
// tiene precedencia sobre la detección del navegador. Un ?lang= compartido
// no la sobreescribe (solo el clic explícito en EN|ES la guarda).
const KEY = 'b2b-hm-lang';
let saved = ''; try { const v = localStorage.getItem(KEY); if (LANGS.includes(v)) saved = v; } catch {}
let lang = LANGS.includes(H) ? H : (LANGS.includes(g('lang')) ? g('lang') : (saved || navLang || 'en'));
let view = VIEWS.includes(g('view')) ? g('view') : (document.body.dataset.page === 'developers' ? 'tech' : 'general');
const ann = document.getElementById('announcer');
function say(t) { if (ann) ann.textContent = t; }
function viewName() {
  const s = document.querySelector('button.view-btn[data-set-view="' + view + '"] span:not([hidden])');
  return s ? s.textContent.trim() : view;
}
function sync() {
  const u = new URL(location.href);
  u.searchParams.set('lang', lang); u.searchParams.set('view', view);
  if (u.hash === '#en' || u.hash === '#es') u.hash = '';
  if (u.protocol.startsWith('http')) history.replaceState(null, '', u);
}
function setHero(m) {
  all('[data-hero-tab]').forEach((b) => press(b, b.dataset.heroTab === m));
  all('[data-hero-panel]').forEach((p) => { p.hidden = p.dataset.heroPanel !== m; });
}
const sImg = document.getElementById('seal-preview-img'), sCode = document.getElementById('seal-snippet'), banner = document.getElementById('dev-banner');
let sTheme = 'light', sFormat = 'seal';
function setSeal() {
  if (!sImg) return;
  const pill = sFormat === 'pill', w = pill ? 176 : 244, h = pill ? 36 : 58, f = 'b2b-hm-' + sFormat + '-' + sTheme + '.svg';
  sImg.src = 'assets/seal/' + f; sImg.width = w; sImg.height = h;
  sCode.textContent = '<a href="https://YOUR-DOMAIN/.well-known/b2b-handshake.json"><img src="https://b2b-handshake.github.io/assets/seal/' + f + '" alt="B2B-HM" width="' + w + '" height="' + h + '"></a>';
  all('[data-seal-theme],[data-seal-format]').forEach((b) => press(b, b.dataset.sealTheme === sTheme || b.dataset.sealFormat === sFormat));
}
function setView(next, talk) {
  view = VIEWS.includes(next) ? next : 'general';
  all('[data-view-lane]').forEach((el) => { el.hidden = el.dataset.viewLane !== view; });
  all('button.view-btn[data-set-view]').forEach((b) => press(b, b.dataset.setView === view));
  if (banner) banner.hidden = view !== 'tech';
  setHero(view === 'tech' ? 'json' : 'human'); sync();
  if (talk) say(viewName());
}
function setLang(next, talk, save) {
  lang = LANGS.includes(next) ? next : 'en';
  document.documentElement.lang = lang;
  const t = lang === 'es' ? document.body.dataset.titleEs : document.body.dataset.titleEn;
  if (t) document.title = t;
  all('[data-lang]').forEach((el) => { el.hidden = el.getAttribute('data-lang') !== lang; });
  all('.lang-btn[data-set-lang]').forEach((b) => press(b, b.dataset.setLang === lang));
  if (save) try { localStorage.setItem(KEY, lang); } catch {}
  sync();
  if (talk) say((lang === 'es' ? 'Español. ' : 'English. ') + viewName());
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.lang-btn[data-set-lang],button.view-btn[data-set-view],[data-hero-tab],[data-seal-theme],[data-seal-format]');
  if (btn) {
    if (btn.dataset.setLang) return setLang(btn.dataset.setLang, true, true);
    if (btn.dataset.setView) return setView(btn.dataset.setView, true);
    if (btn.dataset.heroTab) return setHero(btn.dataset.heroTab);
    sTheme = btn.dataset.sealTheme || sTheme; sFormat = btn.dataset.sealFormat || sFormat; return setSeal();
  }
  if (e.defaultPrevented) return;
  const c = e.target.closest('button[command="--copy"]');
  if (c) copyText(c, document.getElementById(c.getAttribute('commandfor')));
});
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1).toLowerCase();
  if (LANGS.includes(h) && h !== lang) setLang(h, false, true);
});
setLang(lang, false); setView(view, false); setSeal();
const timers = new WeakMap();
function report(btn, ok) {
  const tip = btn.nextElementSibling; if (!tip) return;
  clearTimeout(timers.get(btn));
  btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed');
  const es = document.documentElement.lang === 'es';
  tip.textContent = ''; void btn.offsetWidth;
  btn.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => { tip.textContent = ok ? (es ? 'Copiado' : 'Copied') : (es ? 'Error al copiar' : 'Copy failed'); });
  timers.set(btn, setTimeout(() => { btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed'); tip.textContent = ''; }, 2000));
}
async function copyText(btn, target) {
  if (!target) return;
  const text = target.matches('input, textarea') ? target.value : (target.innerText || target.textContent || '').trim();
  if (!text) return;
  try { await navigator.clipboard.writeText(text); report(btn, true); } catch { report(btn, false); }
}
})();
