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
  /* scroll indicator: the 6-in-1 jar rolls down the right edge and leaves a ribbon of claims behind it; tap to open the product */
  const JAR = { slug: '6-in-1-leave-in-conditioner-250ml', img: 'assets/hero/jar.jpg' };
  const CLAIMS = ['4C Hair Simplified', 'Afro Naturals', '4C Hair Specialist', 'Instantly detangles', 'Long-lasting softness', 'Stops hair loss', 'Stimulates growth', 'Relieves itchy scalp', 'Anti-shrinkage'];
  const pour = document.createElement('a');
  pour.id = 'pour'; pour.href = '#/' + 'product/' + JAR.slug;
  pour.setAttribute('aria-label', '6-in-1 Leave-in Conditioner: 4C hair simplified. Open product');
  const line = CLAIMS.map(t => `<span>${t}</span><i>✦</i>`).join('');
  pour.innerHTML = `<div class="band"><div class="btext">${line}${line}${line}</div></div><div class="jar"><img src="${JAR.img}" alt="" width="52" height="52"></div><span class="ptip">6-in-1 · Shop now</span>`;
  body.appendChild(pour);
  const band = pour.querySelector('.band'), jar = pour.querySelector('.jar');
  let curY = 0, tgtY = 0, raf = 0;
  function frame() {
    curY += (tgtY - curY) * .2;
    if (Math.abs(tgtY - curY) < .3) curY = tgtY;
    band.style.height = Math.max(0, curY) + 'px';
    jar.style.transform = `translate3d(0,${curY}px,0) rotate(${(curY / 26 * 57.3).toFixed(1)}deg)`;
    raf = curY === tgtY ? 0 : requestAnimationFrame(frame);
  }
  function pourTick() {
    const max = Math.max(120, innerHeight - 84 - 210);
    const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    tgtY = p * max;
    pour.classList.toggle('open', scrollY > 6);
    if (!raf) raf = requestAnimationFrame(frame);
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
