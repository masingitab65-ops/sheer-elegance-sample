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
  /* scroll indicator: the 6-in-1 lid rolls (anti-clockwise) down the right edge, leaving a thin dusty-pink ribbon; label claims pop out beside it as it passes. Every part links to the product. */
  const HREF = '#/product/6-in-1-leave-in-conditioner-250ml';
  const CLAIMS = ['4C Hair Simplified', 'Afro Naturals', '4C Hair Specialist', 'Hydrates & locks in moisture', 'Antidandruff', 'Visible growth', 'Spongy soft & shiny 24/7', 'No more dryness & breakage', 'No more LOC method'];
  const pour = document.createElement('div');
  pour.id = 'pour';
  pour.innerHTML = `<a class="band" href="${HREF}" tabindex="-1" aria-hidden="true"></a>${CLAIMS.map(t => `<a class="pill" href="${HREF}" tabindex="-1"><i></i>${t.replace('&', '&amp;')}</a>`).join('')}<a class="jar" href="${HREF}" aria-label="6-in-1 Leave-in Conditioner: 4C hair simplified. Open product"><img src="assets/hero/jar-lid.png" alt="" width="52" height="52"></a>`;
  body.appendChild(pour);
  const qs = new URLSearchParams(location.search);
  const setBand = n => { pour.dataset.band = n; try { localStorage.setItem('se-band', n); } catch {} document.querySelectorAll('#bandsw button').forEach(b => b.classList.toggle('on', b.dataset.n === String(n))); };
  const sw = document.createElement('div');
  sw.id = 'bandsw'; sw.className = 'glass';
  sw.innerHTML = '<span>Band style</span>' + [1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="Band style ${n}">${n}</button>`).join('');
  sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setBand(b.dataset.n); });
  if (!qs.has('nosw')) body.appendChild(sw);
  setBand(qs.get('band') || (() => { try { return localStorage.getItem('se-band'); } catch { return null; } })() || 1);
  const band = pour.querySelector('.band'), jar = pour.querySelector('.jar'), jimg = jar.querySelector('img');
  const pills = [...pour.querySelectorAll('.pill')];
  let curY = 0, tgtY = 0, vel = 0, raf = 0, maxY = 300, snap = false, demoP = null;
  function frame() {
    if (reduce || snap) { curY = tgtY; vel = 0; }
    else { vel += (tgtY - curY) * .12; vel *= .78; curY += vel; }
    if (Math.abs(tgtY - curY) < .25 && Math.abs(vel) < .05) { curY = tgtY; vel = 0; }
    const y = Math.max(0, curY);
    band.style.height = y + 'px';
    jar.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    jimg.style.transform = `rotate(${(-y / 26 * 57.3).toFixed(1)}deg)`; // negative = anti-clockwise
    let last = -1;
    pills.forEach((p, i) => { const on = y >= (i + 1) / (pills.length + 1) * maxY - 4; p.classList.toggle('on', on); if (on) last = i; });
    pills.forEach((p, i) => p.classList.toggle('latest', i === last));
    raf = (curY === tgtY && vel === 0) ? 0 : requestAnimationFrame(frame);
  }
  function layout() {
    maxY = Math.max(280, innerHeight - 84 - 210);
    pills.forEach((p, i) => { p.style.top = ((i + 1) / (pills.length + 1) * maxY - 12).toFixed(0) + 'px'; });
  }
  function pourTick() {
    const p = demoP != null ? demoP : Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    tgtY = p * maxY;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  addEventListener('scroll', () => requestAnimationFrame(pourTick), { passive: true });
  addEventListener('resize', () => { layout(); pourTick(); });
  addEventListener('hashchange', () => setTimeout(pourTick, 120));
  layout(); pourTick();

  /* drag the lid or ribbon to scroll the page; a tap with no drag opens the product */
  let drag = null, dragged = false;
  [jar, band].forEach(el => {
    el.setAttribute('draggable', 'false');
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      drag = { y0: e.clientY, id: e.pointerId, moved: false };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientY - drag.y0) < 5) return;
      drag.moved = true; dragged = true; pour.classList.add('drag');
      const p = Math.min(1, Math.max(0, (e.clientY - 84) / maxY));
      window.scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null; pour.classList.remove('drag');
      setTimeout(() => { dragged = false; }, 60);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
  /* review helper: ?demo=0.4 jumps the page to that point without scrolling (used to render the style previews) */
  if (qs.has('demo')) { snap = true; demoP = Math.min(1, Math.max(0, +qs.get('demo'))); pourTick(); }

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
