/* Premium layer: loader, hero timeline, tilt, sticky buy bar. Runs after app.js. */
(() => {
  const root = document.documentElement;
  const loader = document.getElementById('loader');
  const app = document.getElementById('app');
  const buybar = document.getElementById('buybar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ready = false;

  /* hero: arm the timeline once the loader is gone */
  function arm() {
    if (!ready) return;
    const hero = document.getElementById('phero');
    if (!hero || hero.dataset.armed) return;
    hero.dataset.armed = '1';
    const stage = document.getElementById('pstage');
    hero.classList.add('in');
    stage.classList.add('in', 'hit');
    const wrap = document.getElementById('bwrap');
    if (matchMedia('(pointer:fine)').matches && !reduce) {
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        wrap.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 16).toFixed(1) + 'deg');
      });
      stage.addEventListener('pointerleave', () => wrap.style.setProperty('--ry', '0deg'));
    }
    document.getElementById('sticker').addEventListener('click', () => {
      stage.classList.remove('hit'); stage.style.setProperty('--hd', '.05s');
      void stage.offsetWidth; stage.classList.add('hit');
    });
  }
  new MutationObserver(arm).observe(app, { childList: true });

  function finish() {
    if (ready) return;
    ready = true;
    root.classList.remove('loading');
    if (loader) { loader.classList.add('out'); setTimeout(() => loader.classList.add('gone'), 900); }
    setTimeout(arm, 250);
    tick();
  }
  const minWait = reduce ? 0 : 2400;
  const t0 = performance.now();
  const go = () => setTimeout(finish, Math.max(0, minWait - (performance.now() - t0)));
  document.readyState === 'complete' ? go() : addEventListener('load', go);
  setTimeout(finish, 6000); // never trap a slow connection behind the loader

  /* sticky buy bar + giant wordmark parallax */
  function tick() {
    const h = location.hash.slice(1) || '/';
    let show = false;
    if (h === '/') { const hero = document.getElementById('phero'); show = !!hero && hero.getBoundingClientRect().bottom < 40; }
    else if (/^\/product\/scalp-treatment/.test(h)) { const q = document.querySelector('.qtyrow'); show = !!q && q.getBoundingClientRect().bottom < 0; }
    document.body.classList.toggle('show-buy', show && ready);
    buybar.setAttribute('aria-hidden', !(show && ready));
    const g = document.querySelector('.giant');
    if (g && !reduce) g.style.transform = `translateY(${Math.min(scrollY, 900) * -.08}px)`;
  }
  addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
  addEventListener('hashchange', () => setTimeout(tick, 60));
})();
