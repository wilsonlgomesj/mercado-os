// MERCADO·OS · menu móvel, galerias de telas, busca no vídeo e filtros da biblioteca. Sem coleta de dados.
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu
  const btn = $('#menuBtn'), nav = $('#menu');
  if (btn && nav) {
    const close = () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      if (open) nav.querySelector('a').focus();
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); } });
    const mq = window.matchMedia('(min-width: 1101px)');
    if (mq.addEventListener) mq.addEventListener('change', close);
  }

  // galerias
  const gals = {};
  $$('.gal').forEach(g => {
    const track = $('.track', g), items = $$('figure', track), cnt = $('.cnt', g), prev = $('.prev', g), next = $('.next', g);
    const idx = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    const go = i => {
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    };
    const upd = () => {
      const i = idx();
      if (cnt) cnt.textContent = `Tela ${i + 1} de ${items.length}`;
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= items.length - 1;
    };
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); }, { passive: true });
    if (prev) prev.addEventListener('click', () => go(idx() - 1));
    if (next) next.addEventListener('click', () => go(idx() + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    const ro = new ResizeObserver(() => track.scrollTo({ left: idx() * track.clientWidth }));
    ro.observe(track);
    gals[g.id] = { go, el: g };
    upd();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b && gals[b.dataset.gal]) {
      const G = gals[b.dataset.gal];
      G.go(Number(b.dataset.go));
      if (window.matchMedia('(max-width: 900px)').matches) G.el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    }
    const t = e.target.closest('[data-t]');
    if (t) {
      const v = document.getElementById(t.dataset.v);
      if (v) {
        try { v.currentTime = Number(t.dataset.t); } catch (err) { /* metadados ainda não carregados */ }
        const p = v.play(); if (p && p.catch) p.catch(() => {});
        if (window.matchMedia('(max-width: 900px)').matches) v.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
      }
    }
  });

  // biblioteca
  const lib = $('#lib');
  if (lib) {
    const items = $$('.item', lib), chips = $$('.chip[data-k]'), count = $('#libCount'), empty = $('#libEmpty');
    const state = { tema: 'todos', serie: 'todas' };
    const apply = () => {
      let n = 0;
      items.forEach(it => {
        const ok = (state.tema === 'todos' || it.dataset.tema === state.tema) && (state.serie === 'todas' || it.dataset.serie === state.serie);
        it.hidden = !ok; if (ok) n++;
      });
      chips.forEach(c => c.setAttribute('aria-pressed', String(state[c.dataset.k] === c.dataset.v)));
      count.textContent = n === 1 ? '1 conteúdo' : `${n} conteúdos`;
      empty.hidden = n > 0;
    };
    const setHash = v => { try { history.replaceState(null, '', v ? '#' + v : location.pathname + location.search); } catch (err) { /* sem histórico na prévia */ } };
    chips.forEach(c => c.addEventListener('click', () => {
      state[c.dataset.k] = c.dataset.v; apply();
      const other = c.dataset.k === 'tema' ? state.serie !== 'todas' : state.tema !== 'todos';
      setHash(other || c.dataset.v === 'todos' || c.dataset.v === 'todas' ? '' : c.dataset.v);
    }));
    const clear = $('#libClear');
    if (clear) clear.addEventListener('click', () => { state.tema = 'todos'; state.serie = 'todas'; apply(); setHash(''); });
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const c = chips.find(x => x.dataset.v === h);
      if (c) { state.tema = 'todos'; state.serie = 'todas'; state[c.dataset.k] = h; }
      apply();
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }
}
