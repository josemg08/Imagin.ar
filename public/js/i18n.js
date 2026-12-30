// Spanish is in the HTML, English in data-en* attributes. Also the header menu and scroll reveal.
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const listeners = [];
  let lang = 'es';
  const L = (es, en) => (lang === 'es' ? es : en);
  window.site = { $, $$, L, get lang() { return lang; }, onLang: f => { listeners.push(f); f(); } };

  const attribute = name => [e => e.getAttribute(name), (e, v) => e.setAttribute(name, v)];
  const SWAPS = [
    ['data-en', e => e.innerHTML, (e, v) => (e.innerHTML = v)],
    ['data-en-ph', ...attribute('placeholder')],
    ['data-en-aria', ...attribute('aria-label')],
    ['data-en-content', ...attribute('content')]
  ];
  const spanish = new Map();

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    document.documentElement.lang = lang === 'es' ? 'es-PY' : 'en';
    for (const [name, get, set] of SWAPS) {
      for (const e of $$(`[${name}]`)) {
        const key = spanish.get(e) || {};
        if (!(name in key)) spanish.set(e, Object.assign(key, { [name]: get(e) }));
        set(e, lang === 'es' ? key[name] : e.getAttribute(name));
      }
    }
    $$('[data-lang]').forEach(b => { b.textContent = L('EN', 'ES'); b.setAttribute('aria-label', L('Switch to English', 'Cambiar a español')); });
    listeners.forEach(f => f());
    try { localStorage.setItem('lang', lang); } catch { /* private mode */ }
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-lang]')) return setLang(L('en', 'es'));
    const menu = e.target.closest('[data-menu]');
    if (menu) return menu.setAttribute('aria-expanded', document.body.classList.toggle('menu-open'));
    if (e.target.closest('a[href^="#"]')) document.body.classList.remove('menu-open');
  });

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    const seen = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(e => seen.observe(e));
  }

  // Runs after every deferred script has registered its listener.
  addEventListener('DOMContentLoaded', () => {
    let saved;
    try { saved = localStorage.getItem('lang'); } catch { /* private mode */ }
    setLang(new URLSearchParams(location.search).get('lang') || saved || 'es');
  });
})();
