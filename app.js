(() => {
  'use strict';

  // --- Language Toggle (EN / ES) ---
  const SUPPORTED_LANGS = ['en', 'es'];
  const TITLES = {
    en: {
      home: 'B2B Handshake Manifest (B2B-HM) — Honest B2B Collaboration',
      developers: 'For Developers & AI Agents | B2B-HM v0.1',
      manifesto: 'The B2B Handshake Manifesto v0.4 | B2B-HM',
      spec: 'Technical Specification B2B-HM/0.1 | B2B Handshake Manifest'
    },
    es: {
      home: 'B2B Handshake Manifest (B2B-HM) — Colaboración B2B Honesta',
      developers: 'Para Desarrolladores y Agentes IA | B2B-HM v0.1',
      manifesto: 'El Manifiesto del Apretón de Manos B2B v0.4 | B2B-HM',
      spec: 'Especificación Técnica B2B-HM/0.1 | B2B Handshake Manifest'
    }
  };

  function detectInitialLang() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (SUPPORTED_LANGS.includes(hash)) return hash;
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param && SUPPORTED_LANGS.includes(param.toLowerCase())) return param.toLowerCase();
    return 'en';
  }

  function applyLanguage(lang, updateHash = false) {
    const active = SUPPORTED_LANGS.includes(lang) ? lang : 'en';
    document.documentElement.lang = active;

    const pageKey = TITLES[active][document.body.dataset.page] ? document.body.dataset.page : 'home';
    document.title = TITLES[active][pageKey];

    document.querySelectorAll('[data-lang]').forEach((el) => {
      const match = el.getAttribute('data-lang') === active;
      el.hidden = !match;
    });

    document.querySelectorAll('.lang-btn[data-set-lang]').forEach((btn) => {
      const isSelected = btn.getAttribute('data-set-lang') === active;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    if (updateHash) {
      const targetHash = `#${active}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }
  }

  document.querySelectorAll('.lang-btn[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-set-lang'), true);
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (SUPPORTED_LANGS.includes(hash)) {
      applyLanguage(hash, false);
    }
  });

  applyLanguage(detectInitialLang(), false);

  // --- Accessible Copy Button (Invoker Commands + fallback) ---
  const timers = new WeakMap();
  let lastMessage = '';

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    if (!tip) return;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
    let message = ok
      ? (lang === 'es' ? 'Copiado' : 'Copied')
      : (lang === 'es' ? 'Error al copiar' : 'Copy failed');

    if (message === lastMessage) message += '\u00A0';
    lastMessage = message;

    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      tip.textContent = message;
    });

    timers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        tip.textContent = '';
      }, 2000)
    );
  }

  async function copyFromTarget(button, target) {
    if (!target) return;
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      reportCopy(button, true);
    } catch {
      reportCopy(button, false);
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') {
          copyFromTarget(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyFromTarget(button, target);
    });
  }
})();
