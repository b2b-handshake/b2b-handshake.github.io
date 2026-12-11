(() => {
  'use strict';
  const LANGS = ['en', 'es'], VIEWS = ['general', 'tech'];
  const TITLES = {
    home: ['B2B-HM — B2B Handshake Manifest', 'B2B-HM — B2B Handshake Manifest'],
    developers: ['Developers | B2B-HM v0.1', 'Desarrolladores | B2B-HM v0.1'],
    manifesto: ['Manifesto v0.4 | B2B-HM', 'Manifiesto v0.4 | B2B-HM'],
    spec: ['Spec B2B-HM/0.1 | B2B-HM', 'Spec B2B-HM/0.1 | B2B-HM']
  };
  const VIEW_NAME = {
    en: ['Business view', 'Technical view'],
    es: ['Vista para empresas', 'Vista para desarrolladores']
  };
  const all = (s) => document.querySelectorAll(s);
  const params = new URLSearchParams(location.search);
  const fromHash = location.hash.replace('#', '').toLowerCase();
  const langParam = (params.get('lang') || '').toLowerCase();
  const viewParam = (params.get('view') || '').toLowerCase();
  let lang = LANGS.includes(fromHash) ? fromHash : (LANGS.includes(langParam) ? langParam : 'en');
  let view = VIEWS.includes(viewParam) ? viewParam : (document.body.dataset.page === 'developers' ? 'tech' : 'general');
  const announcer = document.getElementById('announcer');
  function announce(text) { if (announcer) announcer.textContent = text; }
  function syncURL() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      url.searchParams.set('view', view);
      if (url.hash === '#en' || url.hash === '#es') url.hash = '';
      history.replaceState(null, '', url);
    } catch { /* opaque origin */ }
  }
  function setHero(mode) {
    all('[data-hero-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.heroTab === mode)));
    all('[data-hero-panel]').forEach((p) => { p.hidden = p.dataset.heroPanel !== mode; });
  }
  const sealImg = document.getElementById('seal-preview-img'), sealCode = document.getElementById('seal-snippet');
  let sealTheme = 'light', sealFormat = 'seal';
  function setSeal() {
    if (!sealImg) return;
    const pill = sealFormat === 'pill', w = pill ? 176 : 244, h = pill ? 36 : 58, file = `b2b-hm-${sealFormat}-${sealTheme}.svg`;
    sealImg.src = `assets/seal/${file}`; sealImg.width = w; sealImg.height = h;
    sealCode.textContent = `<a href="https://YOUR-DOMAIN/.well-known/b2b-handshake.json"><img src="https://b2b-handshake.github.io/assets/seal/${file}" alt="B2B-HM v0.1 — Handshake Manifest" width="${w}" height="${h}"></a>`;
    all('[data-seal-theme],[data-seal-format]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sealTheme === sealTheme || b.dataset.sealFormat === sealFormat));
  }
  function setView(next, say) {
    view = VIEWS.includes(next) ? next : 'general';
    all('[data-view-lane]').forEach((el) => { el.hidden = el.dataset.viewLane !== view; });
    all('button.view-btn[data-set-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setView === view)));
    setHero(view === 'tech' ? 'json' : 'human');
    syncURL();
    if (say) announce(VIEW_NAME[lang][view === 'tech' ? 1 : 0]);
  }
  function setLang(next, say) {
    lang = LANGS.includes(next) ? next : 'en';
    document.documentElement.lang = lang;
    const key = document.body.dataset.page in TITLES ? document.body.dataset.page : 'home';
    document.title = TITLES[key][lang === 'es' ? 1 : 0];
    all('[data-lang]').forEach((el) => { el.hidden = el.getAttribute('data-lang') !== lang; });
    all('.lang-btn[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
    syncURL();
    if (say) announce((lang === 'es' ? 'Idioma: Español. ' : 'Language: English. ') + VIEW_NAME[lang][view === 'tech' ? 1 : 0]);
  }
  document.addEventListener('click', (event) => {
    const langBtn = event.target.closest('.lang-btn[data-set-lang]');
    if (langBtn) return setLang(langBtn.dataset.setLang, true);
    const viewBtn = event.target.closest('button.view-btn[data-set-view]');
    if (viewBtn) return setView(viewBtn.dataset.setView, true);
    const heroBtn = event.target.closest('[data-hero-tab]');
    if (heroBtn) return setHero(heroBtn.dataset.heroTab);
    const sealBtn = event.target.closest('[data-seal-theme],[data-seal-format]');
    if (sealBtn) { sealTheme = sealBtn.dataset.sealTheme || sealTheme; sealFormat = sealBtn.dataset.sealFormat || sealFormat; return setSeal(); }
    if ('CommandEvent' in window || event.defaultPrevented) return;
    const copyBtn = event.target.closest('button[command="--copy"]');
    if (!copyBtn) return;
    const target = document.getElementById(copyBtn.getAttribute('commandfor'));
    if (target) copyFromTarget(copyBtn, target);
  });
  window.addEventListener('hashchange', () => {
    const hash = location.hash.replace('#', '').toLowerCase();
    if (LANGS.includes(hash) && hash !== lang) setLang(hash, false);
  });
  setLang(lang, false);
  setView(view, false);
  setSeal();

  const timers = new WeakMap();
  let lastMessage = '';
  function reportCopy(btn, ok) {
    const tip = btn.nextElementSibling;
    if (!tip) return;
    clearTimeout(timers.get(btn));
    btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed');
    const es = document.documentElement.lang === 'es';
    let msg = ok ? (es ? 'Copiado' : 'Copied') : (es ? 'Error al copiar' : 'Copy failed');
    if (msg === lastMessage) msg += ' ';
    lastMessage = msg;
    tip.textContent = ''; void btn.offsetWidth;
    btn.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => { tip.textContent = msg; });
    timers.set(btn, setTimeout(() => {
      btn.removeAttribute('data-copied'); btn.removeAttribute('data-failed'); tip.textContent = '';
    }, 2000));
  }
  async function copyFromTarget(btn, target) {
    if (!target) return;
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); reportCopy(btn, true); }
    catch { reportCopy(btn, false); }
  }
  if ('CommandEvent' in window) {
    document.addEventListener('command', (e) => {
      if (e.command === '--copy') copyFromTarget(e.source, e.target);
    }, true);
  }
})();
