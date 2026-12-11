(() => {
  'use strict';
  const LANGS = ['en', 'es'], VIEWS = ['general', 'tech'];
  // Page titles per language live in <body data-title-en data-title-es>.
  const all = (s) => document.querySelectorAll(s);
  const press = (el, on) => el.setAttribute('aria-pressed', on);
  const params = new URLSearchParams(location.search);
  const fromHash = location.hash.replace('#', '').toLowerCase();
  const langParam = (params.get('lang') || '').toLowerCase();
  const viewParam = (params.get('view') || '').toLowerCase();
  const page0 = document.body.dataset.page;
  let lang = LANGS.includes(fromHash) ? fromHash : (LANGS.includes(langParam) ? langParam : 'en');
  let view = VIEWS.includes(viewParam) ? viewParam : (page0 === 'developers' ? 'tech' : 'general');
  const annEl = document.getElementById('announcer');
  function announce(text) { if (annEl) annEl.textContent = text; }
  function viewName() {
    const s = document.querySelector('button.view-btn[data-set-view="' + view + '"] span:not([hidden])');
    return s ? s.textContent.trim() : view;
  }
  function sync() {
    const url = new URL(location.href);
    url.searchParams.set('lang', lang); url.searchParams.set('view', view);
    if (url.hash === '#en' || url.hash === '#es') url.hash = '';
    if (url.protocol.startsWith('http')) history.replaceState(null, '', url);
  }
  function setHero(mode) {
    all('[data-hero-tab]').forEach((b) => press(b, b.dataset.heroTab === mode));
    all('[data-hero-panel]').forEach((p) => { p.hidden = p.dataset.heroPanel !== mode; });
  }
  const sealImg = document.getElementById('seal-preview-img'), sealCode = document.getElementById('seal-snippet');
  let sealTheme = 'light', sealFormat = 'seal';
  function setSeal() {
    if (!sealImg) return;
    const pill = sealFormat === 'pill', w = pill ? 176 : 244, h = pill ? 36 : 58;
    const file = `b2b-hm-${sealFormat}-${sealTheme}.svg`;
    sealImg.src = `assets/seal/${file}`; sealImg.width = w; sealImg.height = h;
    sealCode.textContent = `<a href="https://YOUR-DOMAIN/.well-known/b2b-handshake.json"><img src="https://b2b-handshake.github.io/assets/seal/${file}" alt="B2B-HM" width="${w}" height="${h}"></a>`;
    all('[data-seal-theme],[data-seal-format]').forEach((b) => press(b, b.dataset.sealTheme === sealTheme || b.dataset.sealFormat === sealFormat));
  }
  function setView(next, say) {
    view = VIEWS.includes(next) ? next : 'general';
    all('[data-view-lane]').forEach((el) => { el.hidden = el.dataset.viewLane !== view; });
    all('button.view-btn[data-set-view]').forEach((b) => press(b, b.dataset.setView === view));
    setHero(view === 'tech' ? 'json' : 'human'); sync();
    if (say) announce(viewName());
  }
  function setLang(next, say) {
    lang = LANGS.includes(next) ? next : 'en';
    document.documentElement.lang = lang;
    const bg = document.body.dataset;
    document.title = (lang === 'es' ? bg.titleEs : bg.titleEn) || document.title;
    all('[data-lang]').forEach((el) => { el.hidden = el.getAttribute('data-lang') !== lang; });
    all('.lang-btn[data-set-lang]').forEach((b) => press(b, b.dataset.setLang === lang));
    sync();
    if (say) announce((lang === 'es' ? 'Español. ' : 'English. ') + viewName());
  }
  document.addEventListener('click', (e) => {
    const t = e.target;
    const btn = t.closest('.lang-btn[data-set-lang],button.view-btn[data-set-view],[data-hero-tab],[data-seal-theme],[data-seal-format]');
    if (btn) {
      if (btn.dataset.setLang) return setLang(btn.dataset.setLang, true);
      if (btn.dataset.setView) return setView(btn.dataset.setView, true);
      if (btn.dataset.heroTab) return setHero(btn.dataset.heroTab);
      sealTheme = btn.dataset.sealTheme || sealTheme; sealFormat = btn.dataset.sealFormat || sealFormat; return setSeal();
    }
    if ('CommandEvent' in window || e.defaultPrevented) return;
    const copyBtn = t.closest('button[command="--copy"]');
    if (!copyBtn) return;
    const target = document.getElementById(copyBtn.getAttribute('commandfor'));
    if (target) copyText(copyBtn, target);
  });
  window.addEventListener('hashchange', () => {
    const hash = location.hash.replace('#', '').toLowerCase();
    if (LANGS.includes(hash) && hash !== lang) setLang(hash, false);
  });
  setLang(lang, false); setView(view, false); setSeal();

  const timers = new WeakMap();
  let lastMsg = '';
  function clearCopy(btn) { btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed'); }
  function report(btn, ok) {
    const tip = btn.nextElementSibling; if (!tip) return;
    clearTimeout(timers.get(btn)); clearCopy(btn);
    const es = document.documentElement.lang === 'es';
    let msg = ok ? (es ? 'Copiado' : 'Copied') : (es ? 'Error al copiar' : 'Copy failed');
    if (msg === lastMsg) msg += ' '; lastMsg = msg;
    tip.textContent = ''; void btn.offsetWidth;
    btn.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => { tip.textContent = msg; });
    timers.set(btn, setTimeout(() => { clearCopy(btn); tip.textContent = ''; }, 2000));
  }
  async function copyText(btn, target) {
    if (!target) return;
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); report(btn, true); }
    catch { report(btn, false); }
  }
  if ('CommandEvent' in window) {
    document.addEventListener('command', (e) => {
      if (e.command === '--copy') copyText(e.source, e.target);
    }, true);
  }
})();
