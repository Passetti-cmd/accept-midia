window.WA = window.WA || "5511988010718";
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

  /* Dados das janelas de detalhes */
  const DATA = JSON.parse($('#data').textContent);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icoL = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  const icoR = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

  /* Cards que viram: no toque, o primeiro toque vira o card; o botão do verso abre os produtos */
  const flips = $$('.flip');
  flips.forEach((f) => f.addEventListener('click', (e) => {
    if (e.target.closest('[data-cat]')) return;
    if (fine) return; // no desktop o hover já vira
    const on = !f.classList.contains('on');
    flips.forEach((x) => x.classList.remove('on'));
    f.classList.toggle('on', on);
  }));

  const modal = $('#modal'), body = $('#m-body');
  let lastFocus = null, interest = '';
  const open = (html, from) => {
    lastFocus = from; body.innerHTML = html; modal.scrollTop = 0;
    if (!modal.open) modal.showModal();
    initGallery();
  };
  const closeModal = () => modal.close();
  $('#m-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) return closeModal();
    const cta = e.target.closest('[data-quote]');
    if (cta) { closeModal(); prefill(cta.dataset.quote); }
    const nav = e.target.closest('[data-goto]');
    if (nav) showCase(+nav.dataset.goto, lastFocus);
  });
  modal.addEventListener('close', () => { body.innerHTML = ''; lastFocus?.focus({ preventScroll: true }); });

  const quoteBtn = (label) => `<a class="btn" href="#contato" data-quote="${esc(label)}">Pedir orçamento</a>`;

  // Categoria: produtos com foto (como no site antigo) + catálogo completo
  const openCat = (i, from) => {
    const c = DATA.cats[i]; if (!c) return;
    const tiles = c.items.filter((p) => p.i), texts = c.items.filter((p) => !p.i);
    const total = c.items.length;
    open(`<article class="m-cat">
      <header class="m-head"><img src="${esc(c.art)}" width="300" height="330" alt=""><div><p class="m-kick">${total} produtos nesta categoria</p><h3 id="m-t">${esc(c.t)}</h3><p>${esc(c.intro)}</p></div></header>
      ${tiles.length ? `<ul class="ptiles">${tiles.map((p) => {
        const inner = `<img src="${esc(p.i)}" width="300" height="330" alt="" loading="lazy"><span class="pt"><b>${esc(p.n)}</b>${p.d ? `<span>${esc(p.d)}</span>` : ''}</span>`;
        return `<li>${p.u ? `<a href="${esc(p.u)}">${inner}</a>` : `<div class="nolink">${inner}</div>`}</li>`;
      }).join('')}</ul>` : ''}
      ${texts.length ? `${tiles.length ? '<p class="m-sub">Mais soluções</p>' : ''}<ol class="prods">${texts.map((p) => `<li><b>${esc(p.n)}</b><span>${esc(p.d)}</span></li>`).join('')}</ol>` : ''}
      ${c.more.length ? `<p class="m-sub">Outras variações sob consulta <small>(toque para pedir orçamento)</small></p><ul class="chips">${c.more.map((n) => `<li><a href="https://wa.me/${window.WA}?text=${encodeURIComponent('Olá, Accept Mídia! Tenho interesse em ' + n + '. Pode me mandar mais informações?')}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul>` : ''}
      <footer class="m-foot">${quoteBtn(c.t)}<p>Locação, venda ou projeto sob medida.</p></footer>
    </article>`, from);
  };
  $$('[data-cat]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openCat(+b.dataset.cat, b); }));
  // Link direto para uma categoria (#cat-slug), usado pelas páginas de produto
  const fromHash = () => {
    const m = location.hash.match(/^#cat-([a-z-]+)$/); if (!m) return;
    const i = DATA.cats.findIndex((c) => c.slug === m[1]);
    if (i >= 0) { $('#solucoes').scrollIntoView(); openCat(i, $(`[data-cat="${i}"]`)); }
  };
  addEventListener('hashchange', fromHash); fromHash();

  // Destaque: galeria de fotos + detalhes
  $$('[data-w]').forEach((b) => b.addEventListener('click', () => {
    const w = DATA.works[b.dataset.w]; if (!w) return;
    const imgs = w.g.map(([n, [iw, ih]], i) => `<img src="assets/img/destaques/galeria/${esc(n)}.webp" width="${iw}" height="${ih}" alt="${esc(w.alt)}, foto ${i + 1}" ${i ? 'loading="lazy"' : ''} decoding="async">`).join('');
    const multi = w.g.length > 1;
    open(`<div class="m-grid">
      <div class="gal">${multi ? `<button class="nav-b prev" type="button" aria-label="Foto anterior">${icoL}</button>` : ''}<div class="track" tabindex="0" aria-label="Fotos">${imgs}</div>${multi ? `<button class="nav-b next" type="button" aria-label="Próxima foto">${icoR}</button><div class="dots">${w.g.map((_, i) => `<button type="button" aria-label="Foto ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>` : ''}</div>
      <div class="m-body"><h3 id="m-t">${esc(w.t)}</h3><p>${esc(w.d)}</p><ul class="m-feats">${w.f.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${quoteBtn(w.t)}</div>
    </div>`, b);
  }));

  // Case de cliente
  const showCase = (i, from) => {
    const n = DATA.cases.length, c = DATA.cases[(i + n) % n], k = (i + n) % n;
    open(`<div class="m-case">
      <img src="assets/img/clientes/${esc(c.id)}.webp" width="${c.wh[0]}" height="${c.wh[1]}" alt="${esc(c.c)}: ${esc(c.p)}">
      <div class="m-body"><p class="m-kick">Trabalho realizado · ${k + 1} de ${n}</p><h3 id="m-t">${esc(c.c)}</h3><p><b>${esc(c.p)}</b></p><p>${esc(c.d)}</p>${c.l ? `<div class="m-tags"><span>${esc(c.l)}</span></div>` : ''}
      <div class="pager"><button type="button" class="btn ghost" data-goto="${k - 1}">← Anterior</button><button type="button" class="btn ghost" data-goto="${k + 1}">Próximo →</button></div>
      ${quoteBtn('Algo parecido com o projeto ' + c.c + ' (' + c.p + ')')}</div>
    </div>`, from);
  };
  $$('[data-case]').forEach((b) => b.addEventListener('click', () => showCase(+b.dataset.case, b)));
  modal.addEventListener('keydown', (e) => {
    const pg = $('.pager', modal); if (!pg) return;
    if (e.key === 'ArrowRight') $('[data-goto]:last-child', pg).click();
    if (e.key === 'ArrowLeft') $('[data-goto]', pg).click();
  });

  // Galeria com scroll-snap, setas e bolinhas
  function initGallery() {
    const g = $('.gal', modal); if (!g) return;
    const tr = $('.track', g), dots = $$('.dots button', g);
    const go = (i) => { const imgs = tr.children; i = Math.max(0, Math.min(imgs.length - 1, i)); tr.scrollTo({ left: imgs[i].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
    const cur = () => Math.round(tr.scrollLeft / tr.clientWidth);
    $('.prev', g)?.addEventListener('click', () => go(cur() - 1));
    $('.next', g)?.addEventListener('click', () => go(cur() + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    tr.addEventListener('scroll', () => { const c = cur(); dots.forEach((d, i) => d.setAttribute('aria-current', i === c ? 'true' : 'false')); }, { passive: true });
    tr.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); } });
  }

  // Ver todos os trabalhos
  const more = $('#more');
  more?.addEventListener('click', () => {
    const hidden = $$('.case[data-more]');
    const show = more.getAttribute('aria-expanded') !== 'true';
    hidden.forEach((li) => { li.hidden = !show; li.classList.toggle('new', show); });
    more.setAttribute('aria-expanded', show);
    more.textContent = show ? 'Mostrar menos' : `Ver todos os ${DATA.cases.length} trabalhos`;
    if (!show) $('#clientes').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  // Preenche o formulário a partir de um "Pedir orçamento"
  function prefill(what) {
    const sel = $('#f-tipo'), msg = $('#f-msg');
    const opt = [...sel.options].find((o) => o.text === what);
    if (opt) sel.value = opt.text;
    if (msg && !msg.value) msg.value = `Tenho interesse em: ${what}.`;
  }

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
