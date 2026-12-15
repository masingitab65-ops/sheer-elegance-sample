/* Premium layer: hero timeline, tilt, glass spotlight, buy bar + dock. Runs after app.js. */
(() => {
  const root = document.documentElement, body = document.body;
  const app = document.getElementById('app');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ready = false;

  /* hero copy rises on load; the award section swooshes in when ~40% visible */
  function arm() {
    if (!ready) return;
    const hero = document.getElementById('hero');
    if (hero && !hero.dataset.armed) { hero.dataset.armed = '1'; hero.classList.add('in'); }
    const sec = document.getElementById('scalp'), stage = document.getElementById('sstage');
    if (!sec || !stage || stage.dataset.armed) return;
    stage.dataset.armed = '1';
    const wrap = document.getElementById('bwrap');
    const play = () => stage.classList.add('in', 'hit');
    if (reduce || !('IntersectionObserver' in window)) play();
    else {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { play(); io.disconnect(); } }, { threshold: .4 });
      io.observe(stage);
    }
    if (matchMedia('(pointer:fine)').matches && !reduce) {
      sec.addEventListener('pointermove', e => {
        const r = sec.getBoundingClientRect();
        wrap.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg');
      });
      sec.addEventListener('pointerleave', () => wrap.style.setProperty('--ry', '0deg'));
    }
    document.getElementById('sticker').addEventListener('click', () => {
      stage.classList.add('in');
      stage.classList.remove('hit'); stage.style.setProperty('--hd', '.05s');
      void stage.offsetWidth; stage.classList.add('hit');
    });
  }
  /* glass spotlight: tag cards that should catch light */
  function tag() { app.querySelectorAll('.need,.quote,.range').forEach(el => el.classList.add('spot')); }
  new MutationObserver(() => { tag(); arm(); resetBar(); }).observe(app, { childList: true });
  tag();
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.spot'); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  function finish() {
    if (ready) return;
    ready = true;
    arm();
    tick();
  }
  /* scroll indicator: a coiled strand of hair at the top right that uncoils as you scroll */
  const pour = document.createElement('div');
  pour.id = 'pour'; pour.setAttribute('aria-hidden', 'true');
  pour.innerHTML = '<svg width="34" height="120"><path class="hl" fill="none"/><path class="hs" fill="none"/><circle class="bead" cx="17" cy="5" r="4.2"/></svg>';
  body.appendChild(pour);
  const svg = pour.querySelector('svg'), hs = pour.querySelector('.hs'), hl = pour.querySelector('.hl');
  let shown = -1;
  function pourTick() {
    const max = Math.max(120, innerHeight - 84 - 200);
    const raw = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    const p = Math.round(raw * 400) / 400;
    if (p === shown) return;
    shown = p;
    const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease so the first scroll already loosens the coil
    const N = 13, A = 7.5 - 6 * e, c = A * 1.3, h = 58 + (max - 58) * p;
    let d = '', d2 = '';
    for (let i = 0; i <= 260; i++) {
      const u = i / 260, f = 2 * Math.PI * N * u;
      const x = 17 + A * Math.sin(f), y = 11 + h * u + c - c * Math.cos(f);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      d2 += (i ? 'L' : 'M') + (x - .9).toFixed(1) + ' ' + (y - .9).toFixed(1);
    }
    hs.setAttribute('d', d); hl.setAttribute('d', d2);
    svg.setAttribute('height', Math.ceil(h + c * 2 + 20));
    pour.classList.toggle('open', scrollY > 6);
  }
  addEventListener('scroll', () => requestAnimationFrame(pourTick), { passive: true });
  addEventListener('resize', () => { shown = -1; pourTick(); });
  addEventListener('hashchange', () => setTimeout(() => { shown = -1; pourTick(); }, 120));
  pourTick();

  /* buy bar: opens when you pass the hero, folds into sticker + WhatsApp dock as you scroll down */
  let expanded = false, offered = false, anchorY = 0, foldT;
  const route = () => location.hash.slice(1) || '/';
  const relevant = () => {
    const h = route();
    if (h === '/') { const hero = document.getElementById('hero'); return !!hero && hero.getBoundingClientRect().bottom < 40; }
    if (/^\/product\/scalp-treatment/.test(h)) { const q = document.querySelector('.qtyrow'); return !!q && q.getBoundingClientRect().bottom < 0; }
    return false;
  };
  function setExpanded(v) {
    expanded = v; clearTimeout(foldT); anchorY = scrollY;
    if (v) foldT = setTimeout(() => { expanded = false; tick(); }, 7000);
    tick();
  }
  function resetBar() { expanded = false; offered = false; clearTimeout(foldT); setTimeout(tick, 80); }
  function tick() {
    const h = route(), rel = ready && relevant();
    if (rel && !offered) { offered = true; expanded = true; anchorY = scrollY; clearTimeout(foldT); foldT = setTimeout(() => { expanded = false; tick(); }, 7000); }
    if (!rel) offered = false;
    if (expanded && scrollY - anchorY > 90) { expanded = false; clearTimeout(foldT); }
    const dock = ready && !/^\/(checkout|order)/.test(h) && (h === '/' ? rel : scrollY > 400);
    body.classList.toggle('show-buy', expanded && rel);
    body.classList.toggle('show-dock', dock);
    document.getElementById('buybar').setAttribute('aria-hidden', !(expanded && rel));
  }
  document.getElementById('dockSticker').addEventListener('click', () => {
    if (relevant()) setExpanded(true); else location.hash = '#/product/scalp-treatment-250ml';
  });
  addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
  addEventListener('hashchange', resetBar);
  finish();
})();
