/* Accept Mídia: páginas de produto (menu, carrossel de fotos, vídeo) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu mobile
  const nav = $('#nav'), burger = $('#burger');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('#menu')?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Carrossel com scroll-snap, setas, miniaturas e teclado
  $$('[data-carousel]').forEach((c) => {
    const tr = $('.track', c), thumbs = $$('.thumbs button', c), slides = [...tr.children];
    const cur = () => Math.round(tr.scrollLeft / (slides[0].offsetWidth + 14));
    const go = (i) => {
      i = (i + slides.length) % slides.length;
      tr.scrollTo({ left: slides[i].offsetLeft - tr.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    };
    $('.prev', c)?.addEventListener('click', () => go(cur() - 1));
    $('.next', c)?.addEventListener('click', () => go(cur() + 1));
    thumbs.forEach((t, i) => t.addEventListener('click', () => go(i)));
    let raf = 0;
    tr.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const k = cur();
        thumbs.forEach((t, i) => t.setAttribute('aria-current', i === k ? 'true' : 'false'));
        thumbs[k]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      });
    }, { passive: true });
    tr.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); }
    });
  });

  // Só um vídeo tocando por vez
  $$('video').forEach((v) => v.addEventListener('play', () => $$('video').forEach((o) => o !== v && o.pause())));

  const ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();
})();
