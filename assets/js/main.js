/* Accept Mídia — interações. JS puro, sem dependências. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* Menu mobile */
  const nav = $('#nav'), burger = $('#burger');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Nav sólida ao rolar */
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Link ativo conforme a seção visível */
  const links = new Map($$('#menu a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      links.get(en.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* Contadores animados */
  const counters = $$('[data-count]');
  if (!reduce) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
        const t0 = performance.now(), dur = 1400;
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - (1 - p) ** 3));
          el.textContent = pre + v + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countObs.unobserve(el);
      });
    }, { threshold: .6 });
    counters.forEach((c) => countObs.observe(c));
  }

  /* Fundo do hero: grade de pontos que acende em volta do cursor (lembra o coração pontilhado do logo) */
  const cv = $('#dots');
  if (cv) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, pts = [], mx = -999, my = -999, tx = -999, ty = -999, visible = true, raf = 0, t = 0;
    const gap = 30;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) pts.push(x, y);
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      mx += (tx - mx) * .12; my += (ty - my) * .12;
      // sem cursor (celular), o brilho passeia sozinho
      const ax = tx < -500 ? w * (.72 + Math.sin(t / 2600) * .18) : mx;
      const ay = tx < -500 ? h * (.35 + Math.cos(t / 3100) * .2) : my;
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1], d = Math.hypot(x - ax, y - ay), k = Math.max(0, 1 - d / 240);
        ctx.beginPath();
        ctx.arc(x, y, 1.3 + k * 3.2, 0, 6.283);
        ctx.fillStyle = k > 0.02 ? `rgba(238,116,33,${0.18 + k * 0.75})` : 'rgba(255,255,255,0.07)';
        ctx.fill();
      }
    };
    const loop = (ts) => { t = ts; draw(); raf = visible ? requestAnimationFrame(loop) : 0; };
    new ResizeObserver(resize).observe(cv);
    if (!reduce) {
      const hero = cv.parentElement;
      hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; }, { passive: true });
      hero.addEventListener('pointerleave', () => { tx = ty = -999; });
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(hero);
      document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(loop); });
    }
  }

  /* Inclinação 3D da foto do hero */
  const stage = $('#stage');
  if (stage && fine && !reduce) {
    const frame = $('.frame', stage);
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      frame.style.setProperty('--ry', `${x * 14}deg`); frame.style.setProperty('--rx', `${-y * 10}deg`);
    });
    stage.addEventListener('pointerleave', () => { frame.style.removeProperty('--ry'); frame.style.removeProperty('--rx'); });
  }

  /* Brilho que segue o cursor nos cards de categoria */
  if (fine) $('#cats')?.addEventListener('pointermove', (e) => {
    const c = e.target.closest('.cat'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  /* Filtro de categorias com View Transitions (Baseline) */
  const btns = $$('.filters button'), cats = $$('#cats .cat');
  const applyFilter = (f) => {
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
    cats.forEach((c) => { c.hidden = f !== 'todas' && c.dataset.g !== f; });
  };
  btns.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.f;
    if (document.startViewTransition && !reduce) document.startViewTransition(() => applyFilter(f));
    else applyFilter(f);
  }));

  /* Modal de detalhes */
  const modal = $('#modal'), W = window.WORKS || [];
  const mImg = $('#m-img'), mT = $('#m-t'), mD = $('#m-d');
  let lastFocus = null, chosen = '';
  $$('[data-w]').forEach((b) => b.addEventListener('click', () => {
    const it = W[+b.dataset.w]; if (!it) return;
    lastFocus = b; chosen = it.t;
    mImg.src = `assets/img/${it.img}-640.webp`;
    mImg.srcset = `assets/img/${it.img}-640.webp 640w, assets/img/${it.img}-1200.webp 1200w`;
    mImg.sizes = '(max-width: 700px) 96vw, 50vw';
    mImg.alt = it.alt; mT.textContent = it.t; mD.textContent = it.d;
    modal.showModal();
  }));
  const closeModal = () => { modal.close(); };
  $('#m-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener('close', () => lastFocus?.focus({ preventScroll: true }));
  $('#m-cta').addEventListener('click', () => {
    closeModal();
    const sel = $('#f-tipo'), msg = $('#f-msg');
    if (msg && !msg.value) msg.value = `Tenho interesse em ${chosen.toLowerCase()} para o meu evento.`;
    const opt = [...sel.options].find((o) => chosen.toLowerCase().includes(o.text.toLowerCase().split(' ')[0]));
    if (opt) sel.value = opt.text;
  });

  /* Formulário → WhatsApp (o site é estático, sem backend) */
  const form = $('#form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const v = (id) => $('#' + id).value.trim();
    const data = v('f-data') ? v('f-data').split('-').reverse().join('/') : '';
    const txt = [
      `Olá, Accept Mídia! Sou ${v('f-nome')}${v('f-empresa') ? ' da ' + v('f-empresa') : ''}.`,
      `Interesse: ${v('f-tipo')}`,
      data ? `Data do evento: ${data}` : null,
      '', v('f-msg'),
    ].filter((l) => l !== null).join('\n');
    const url = `https://wa.me/${window.WA}?text=${encodeURIComponent(txt)}`;
    $('#wa-link').href = url;
    $('#ok').classList.add('show');
    window.open(url, '_blank', 'noopener');
  });

  $('#ano').textContent = new Date().getFullYear();
})();
