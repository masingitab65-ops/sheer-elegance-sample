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
  /* scroll indicator: an oil bottle unscrews at the top right and pours a golden stream down the page */
  const pour = document.createElement('div');
  pour.id = 'pour'; pour.setAttribute('aria-hidden', 'true');
  pour.innerHTML = `<svg viewBox="0 0 26 58" width="26" height="58"><defs>
    <linearGradient id="oilg" x1="0" x2="1"><stop offset="0" stop-color="#E9B949"/><stop offset=".45" stop-color="#F7DE8A"/><stop offset="1" stop-color="#B8860B"/></linearGradient>
    <clipPath id="bclip"><path d="M5 2H21Q24 2 24 5V32Q24 38 17 42Q16 44 16 47V52H10V47Q10 44 9 42Q2 38 2 32V5Q2 2 5 2Z"/></clipPath></defs>
    <path d="M5 2H21Q24 2 24 5V32Q24 38 17 42Q16 44 16 47V52H10V47Q10 44 9 42Q2 38 2 32V5Q2 2 5 2Z" fill="rgba(255,255,255,.55)" stroke="rgba(21,21,21,.22)" stroke-width="1"/>
    <g clip-path="url(#bclip)"><rect class="oil" x="0" y="2" width="26" height="50" fill="url(#oilg)"/></g>
    <path d="M6 6V30" stroke="rgba(255,255,255,.75)" stroke-width="2" stroke-linecap="round"/>
    <g class="cap"><rect x="8.5" y="52" width="9" height="6" rx="1.6" fill="#1D3A1A"/><path d="M11 53.4V56.6M13 53.4V56.6M15 53.4V56.6" stroke="rgba(255,255,255,.35)" stroke-width=".8"/></g></svg>
    <div class="stream"></div><i class="bulb"></i><i class="pool"></i>`;
  body.appendChild(pour);
  const stream = pour.querySelector('.stream'), bulb = pour.querySelector('.bulb'), oil = pour.querySelector('.oil'), pool = pour.querySelector('.pool');
  function pourTick() {
    const max = Math.max(60, innerHeight - 84 - 58 - 200);
    const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    const open = scrollY > 6;
    if (open) pour.classList.add('touched');
    pour.classList.toggle('open', open);
    const h = open ? Math.max(8, p * max) : 0;
    stream.style.height = h + 'px';
    bulb.style.transform = `translate3d(0,${h}px,0) scale(${open ? 1 : 0})`;
    oil.style.transform = `scaleY(${(1 - p * .92).toFixed(3)})`;
    pool.style.transform = `translateY(${max + 4}px) scaleX(${p > .96 ? 1 : 0})`;
  }
  addEventListener('scroll', () => requestAnimationFrame(pourTick), { passive: true });
  addEventListener('resize', pourTick);
  addEventListener('hashchange', () => setTimeout(pourTick, 120));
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
