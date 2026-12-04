/* PROKOPOV STUDIO — общий скрипт. Без библиотек. */
(() => {
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf = (fn) => requestAnimationFrame(fn);

  /* --- шапка: стекло при прокрутке + мобильное меню --- */
  const nav = d.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-solid', scrollY > 24);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });

    const toggle = nav.querySelector('.nav__toggle');
    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      d.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.querySelectorAll('.nav__menu a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  /* --- подсветка за курсором --- */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    let x = 0, y = 0, queued = false;
    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (queued) return;
      queued = true;
      raf(() => {
        d.documentElement.style.setProperty('--mx', x + 'px');
        d.documentElement.style.setProperty('--my', y + 'px');
        queued = false;
      });
    }, { passive: true });
  }

  /* --- свет внутри панелей главной следует за курсором --- */
  d.querySelectorAll('.pane').forEach((p) => {
    p.addEventListener('pointermove', (e) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--px', e.clientX - r.left + 'px');
      p.style.setProperty('--py', e.clientY - r.top + 'px');
    });
  });

  /* --- манифест: слова загораются по мере прокрутки --- */
  const mf = d.querySelector('[data-words]');
  if (mf) {
    const words = mf.textContent.trim().split(/\s+/);
    mf.textContent = '';
    const spans = words.map((w) => {
      const s = d.createElement('span');
      s.className = 'w';
      s.textContent = w;
      mf.append(s, ' ');
      return s;
    });
    const update = () => {
      const r = mf.getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('on', i < n));
    };
    if (reduce) spans.forEach((s) => s.classList.add('on'));
    else {
      update();
      addEventListener('scroll', () => raf(update), { passive: true });
      addEventListener('resize', update);
    }
  }

  /* --- плавные переходы между страницами --- */
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    d.body.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, reduce ? 0 : 320);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) d.body.classList.remove('is-leaving'); });

  /* --- форма: собирает письмо в почтовой программе (на статичном сайте нет сервера) --- */
  d.querySelectorAll('[data-mailform]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const body = [
        'Имя: ' + (f.get('name') || ''),
        'Как связаться: ' + (f.get('contact') || ''),
        '',
        f.get('message') || ''
      ].join('\n');
      location.href = 'mailto:' + form.dataset.to +
        '?subject=' + encodeURIComponent(form.dataset.subject || 'Заявка с сайта') +
        '&body=' + encodeURIComponent(body);
    });
  });
})();
