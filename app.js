/* Sheer Elegance storefront: hash-routed static shop with a persistent basket. */
(() => {
  const P = window.PRODUCTS || [];
  const byId = Object.fromEntries(P.map(p => [p.id, p]));
  const bySlug = Object.fromEntries(P.map(p => [p.slug, p]));
  const app = document.getElementById('app');
  // Live mode: orders go into the operations system, and prices and delivery rules come from it.
  const CFG = window.SE_CONFIG || {};
  const LIVE = !!(CFG.supabaseUrl && CFG.supabaseKey);
  let FREE_SHIP = 1000;
  const rpc = (fn, body) => api(`rest/v1/rpc/${fn}`, body);
  async function api(path, body, timeout) {
    const res = await fetch(`${CFG.supabaseUrl.replace(/\/$/, '')}/${path}`, {
      method: 'POST', signal: timeout ? AbortSignal.timeout(timeout) : undefined,
      headers: { 'Content-Type': 'application/json', apikey: CFG.supabaseKey, Authorization: `Bearer ${CFG.supabaseKey}` },
      body: JSON.stringify(body || {}),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(data?.message || 'Something went wrong. Please try again or WhatsApp us.'), { hint: data?.hint, plain: !!data?.message });
    return data;
  }
  const WA = '27651384884';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const thou = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const R = n => { const [i, d] = Number(n).toFixed(2).split('.'); return 'R' + thou(i) + '.' + d; };
  const R0 = n => Number(n) % 1 ? R(n) : 'R' + thou(String(Number(n)));
  const shortName = n => n.replace(/\s*\((\d+\s?ml)\)\s*/i, '').trim();
  const RANGE = { sheer: 'Dreadlocks Range', afro: 'Afro Naturals' };

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="7.5" r="1.3"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l7-7"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
    sprout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3.5 2.5-6 7-6 0 4-3 6-7 6z"/></svg>',
    child: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="6" r="3"/><path d="M7 21v-6l-2-3M17 21v-6l2-3M8 11h8v4H8z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  };

  const NEEDS = [
    { key: 'scalp', title: 'Itchy scalp & dandruff', sub: 'Soothe, cleanse and stop the flakes', icon: 'leaf', re: /dandruff|itch|flak/i },
    { key: 'hairline', title: 'Hairline & growth', sub: 'Strengthen edges, stop breakage', icon: 'sprout', re: /hairline|hair loss|growth/i },
    { key: 'moisture', title: 'Moisture & softness', sub: 'Soft, shiny coils that stay that way', icon: 'drop', re: /moistur|hydrat|soft/i },
    { key: 'hold', title: 'Hold & shine for locs', sub: 'Neat retwists with a natural sheen', icon: 'spark', re: /gel ?wax|texturis|molding|moulding/i },
    { key: 'kids', title: 'Little ones', sub: 'Gentle care for kids’ natural hair', icon: 'child', re: null },
  ];
  const needMatch = (p, n) => n.key === 'kids' ? p.kids : n.re.test(p.name + ' ' + p.benefits.join(' ') + ' ' + p.summary);

  /* ---------- storage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  let cart = store.get('se-cart', []).filter(l => byId[l.id]);

  const cartQty = () => cart.reduce((a, l) => a + l.qty, 0);
  const subtotal = () => cart.reduce((a, l) => a + byId[l.id].price * l.qty, 0);
  function saveCart() { store.set('se-cart', cart); renderCartUI(); }
  function addToCart(id, qty = 1) {
    id = +id; const l = cart.find(x => x.id === id);
    l ? (l.qty = Math.min(99, l.qty + qty)) : cart.push({ id, qty });
    saveCart();
    toast(`<span>Added <b>${esc(shortName(byId[id].name))}</b></span><button data-act="cart">View basket</button>`);
  }
  function setQty(id, qty) {
    id = +id; qty = Math.max(0, Math.min(99, qty | 0));
    cart = qty ? cart.map(l => l.id === id ? { ...l, qty } : l) : cart.filter(l => l.id !== id);
    saveCart();
  }

  /* ---------- UI bits ---------- */
  let toastT;
  function toast(html) {
    const t = document.getElementById('toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200);
  }
  const stars = r => r ? `<span class="stars" aria-label="Rated ${r} out of 5">★★★★★</span>` : '';

  function card(p) {
    return `<article class="card reveal">
      <div class="mwrap">
        <a href="#/product/${p.slug}" class="media" aria-label="${esc(p.name)}">
          <img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="800" height="800">
          <span class="tag ${p.range}">${p.range === 'afro' ? 'Afro Naturals' : 'Dreadlocks'}</span>${p.id === 4600 ? '<img class="mini-sticker" src="assets/hero/award-sticker.png" alt="Holy Grail winner 2026">' : ''}
        </a>
        <button class="quick" data-add="${p.id}">${ICON.bag.replace('<svg', '<svg width="16" height="16"')} Add to basket</button>
      </div>
      <div class="meta">
        <span class="type">${esc(p.kids && p.type !== 'Combo' ? 'Kids' : p.type)}${p.size ? ' · ' + esc(p.size) : ''}</span>
        <h4><a href="#/product/${p.slug}">${esc(shortName(p.name))}</a></h4>
        <div class="price"><span>${R0(p.price)} ${stars(p.rating)}</span><button class="mobile-add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to basket">${ICON.plus}</button></div>
      </div>
    </article>`;
  }

  function shipBar() {
    const s = subtotal(), left = FREE_SHIP - s;
    return `<div class="ship">${left > 0 ? `You’re <b>${R(left)}</b> away from free delivery` : '<b>You’ve unlocked free delivery</b>'}<div class="bar"><i style="width:${Math.min(100, s / FREE_SHIP * 100)}%"></i></div></div>`;
  }
  function lineHTML(l, editable = true) {
    const p = byId[l.id];
    return `<div class="line">
      <a href="#/product/${p.slug}"><img src="${p.img}" alt=""></a>
      <div><h5>${esc(shortName(p.name))}</h5><div class="sub">${RANGE[p.range]}${p.size ? ' · ' + esc(p.size) : ''}</div>
      ${editable ? `<div><span class="qty"><button data-q="${p.id}" data-d="-1" aria-label="Decrease">−</button><input value="${l.qty}" inputmode="numeric" data-qin="${p.id}" aria-label="Quantity"><button data-q="${p.id}" data-d="1" aria-label="Increase">+</button></span><button class="rm" data-rm="${p.id}">Remove</button></div>` : `<div class="sub">Qty ${l.qty}</div>`}
      </div><div class="amt">${R(p.price * l.qty)}</div></div>`;
  }
  function upsell() {
    const pick1 = [4600, 8669, 4613, 4534].map(i => byId[i]).find(p => p && !cart.some(l => l.id === p.id));
    if (!pick1) return '';
    return `<div class="upsell"><span class="eyebrow">${pick1.id === 4600 ? 'Award winner' : 'Complete your routine'}</span><div class="urow"><img src="${pick1.img}" alt=""><div><h5>${esc(shortName(pick1.name))}</h5><small>${pick1.id === 4600 ? 'Woman&amp;Home Holy Grail 2026 · ' : ''}${R0(pick1.price)}</small></div><button class="btn primary" data-add="${pick1.id}">Add</button></div></div>`;
  }
  function renderCartUI() {
    const c = document.getElementById('cartCount'), n = cartQty();
    c.textContent = n; c.classList.toggle('show', n > 0);
    const body = document.getElementById('drawerBody'), foot = document.getElementById('drawerFoot');
    if (!cart.length) {
      body.innerHTML = `<div class="dempty">${ICON.bag}<p class="serif" style="font-size:24px;color:var(--ink);margin-bottom:6px">Your basket is empty</p><p>Find your new hair-day favourites.</p><a href="#/shop" class="btn primary" style="margin-top:20px" data-act="cart-close">Shop all products</a></div>`;
      foot.innerHTML = ''; foot.style.display = 'none';
    } else {
      body.innerHTML = cart.map(l => lineHTML(l)).join('') + upsell();
      foot.style.display = '';
      foot.innerHTML = `${shipBar()}<div class="totals"><div><span>Subtotal</span><b>${R(subtotal())}</b></div><div style="font-size:12px;color:var(--muted)"><span>Delivery calculated at checkout</span></div></div><a href="#/checkout" class="btn primary block" data-act="cart-close">Checkout · ${R(subtotal())}</a>`;
    }
    if (location.hash.startsWith('#/checkout')) renderSummary();
  }
  function openCart(open = true) {
    document.getElementById('drawer').classList.toggle('open', open);
    document.getElementById('drawer').setAttribute('aria-hidden', !open);
    document.getElementById('scrim').classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  function openMenu(open = true) {
    document.getElementById('mnav').classList.toggle('open', open);
    document.getElementById('mnav').setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  /* ---------- views ---------- */
  const pick = ids => ids.map(id => byId[id]).filter(Boolean);

  function home() {
    const hero = byId[4534] || P[0];
    const scalp = byId[4600] || P[0];
    const best = pick([4534, 4613, 4600, 4579, 4603, 4587, 4589, 8669]);
    return `
    <section class="hero" id="hero">
      <div class="wrap"><div class="hero-copy">
        <span class="award-pill glass"><i></i>Winner · Woman&amp;Home Beauty Awards 2026</span>
        <span class="eyebrow rose">Afro Naturals · #4C_Simplified</span>
        <h1>Soft, shiny coils. <em>All week.</em></h1>
        <p>Natural hair care formulated in South Africa by a cosmetic scientist and stylist. A simple routine for 4C hair, braids and locs.</p>
        <div class="ctas"><a href="#/shop?range=afro" class="btn rose">Shop Afro Naturals</a><a href="#/shop?range=sheer" class="btn ghost">Shop Dreadlocks Range</a></div>
        <div class="herocard glass"><img src="assets/hero/award-sticker.png" alt=""><div><b>Scalp Treatment · 250ml</b><small>Holy Grail winner 2026</small></div><span class="hp">${R0(scalp.price)}</span><button class="btn mint" data-add="${scalp.id}">Add</button></div>
        <div class="hero-badges"><span>${ICON.truck} Free delivery over R1,000</span><span>${ICON.leaf} Made in Mzansi</span></div>
      </div></div>
      <div class="pstage" id="pstage">
        <div class="glow"></div>
        <svg class="swoosh" viewBox="0 0 600 700" aria-hidden="true"><path class="s1" d="M640 40C420 90 300 220 330 420S200 640 60 690"/><path class="s2" d="M640 120C460 160 360 280 380 440S260 620 150 690"/><path class="s3" d="M620 220C500 250 430 340 440 470S380 600 300 690"/></svg>
        <div class="bottle-wrap" id="bwrap">
          <div class="bottle-in" id="bin">
            <img class="bottle" src="assets/hero/bottle.png" alt="Sheer Elegance Scalp Treatment 250ml" width="388" height="1422">
            <button class="sticker" id="sticker" aria-label="Woman&Home Beauty Awards 2026 Holy Grail winner. Tap to replay."><img src="assets/hero/award-sticker.png" alt="" width="640" height="640"><span class="shine"></span></button>
            <div class="splat" id="splat" aria-hidden="true"><i class="ring"></i><i class="ring r2"></i>${Array.from({ length: 12 }, (_, i) => `<b style="--a:${i * 30 + (i % 2 ? 8 : -6)}deg;--d:${70 + (i % 3) * 28}px;--s:${6 + (i % 4) * 3}px"></b>`).join('')}</div>
          </div>
        </div>
        <span class="tapnote">Tap the sticker</span>
      </div>
    </section>

    <div class="awardband" aria-label="Award winner"><div class="track">${Array(8).fill('<span>Winner</span><span class="dot">✦</span><span>Woman&amp;Home Beauty Awards 2026</span><span class="dot">✦</span><span>Holy Grail</span><span class="dot">✦</span>').join('')}</div></div>

    <section class="blk won"><div class="wrap">
      <div class="wongrid">
        <div class="wonpic reveal"><img src="assets/hero/award-sticker.png" alt="Woman&Home Beauty Awards 2026 Holy Grail winner" loading="lazy"></div>
        <div class="reveal">
          <span class="eyebrow">Official: it&rsquo;s award winning</span>
          <h2>Why it earned a <em>Holy Grail</em></h2>
          <ul class="wins"><li><b>01</b><div><h4>Soothes and refreshes</h4><p>Mint Therapy cools the scalp the moment you spray.</p></div></li><li><b>02</b><div><h4>Relieves itch and discomfort</h4><p>Calms the scalp so you can leave it alone.</p></div></li><li><b>03</b><div><h4>Stimulates and keeps it clean</h4><p>Helps promote hair growth with a clean, healthy scalp.</p></div></li></ul>
          <div class="buyrow"><span class="big">${R0(scalp.price)}</span><button class="btn primary" data-add="${scalp.id}">Add the winner to basket</button></div>
        </div>
      </div>
    </div></section>

    <section class="blk"><div class="wrap">
      <div class="shead reveal"><div><span class="eyebrow">Two ranges, one promise</span><h2>Made for your hair, whatever it is</h2></div><p>Since 2008, Sheer Elegance has formulated for locs, braids and Afro hair, using ingredients from our own African soil.</p></div>
      <div class="ranges">
        <a href="#/shop?range=sheer" class="range sheer reveal"><img class="bg" src="assets/brand/hero-sheer.jpg" alt="" loading="lazy"><span class="eyebrow">Dreadlocks Range · Salon exclusive</span><h3>Clean, healthy dreadlocks</h3><p>Deep cleansing, scalp relief, hairline repair and a natural shine without the build-up.</p><span class="btn light">Shop ${P.filter(p => p.range === 'sheer').length} products</span></a>
        <a href="#/shop?range=afro" class="range afro reveal"><img class="bg" src="assets/brand/hero-afro.jpg" alt="" loading="lazy" style="object-position:30% center"><span class="eyebrow">Afro Naturals · 4C hair specialist</span><h3>4C hair, simplified</h3><p>Low-maintenance care that keeps dense, tight coils hydrated, defined and growing.</p><span class="btn light">Shop ${P.filter(p => p.range === 'afro').length} products</span></a>
      </div>
    </div></section>

    <section class="blk" style="padding-top:0"><div class="wrap">
      <div class="spotlight reveal">
        <div class="pic"><img src="${hero.img}" alt="${esc(hero.name)}" loading="lazy"></div>
        <div class="txt afro">
          <span class="eyebrow">The one that started it all</span>
          <h2>6-in-1 Leave-in Conditioner</h2>
          <p class="lede">One step instead of the whole L.O.C. routine. Castor oil and aloe vera give softness and shine that last 3–7 days.</p>
          <ul class="checks"><li>Instant finger detangling</li><li>Bouncy curl definition, less shrinkage</li><li>Visible length retention and thickness</li><li>Relieves itchy, flaky scalp</li></ul>
          <div class="buyrow"><span class="big">${R0(hero.price)}</span><button class="btn rose" data-add="${hero.id}">Add to basket</button><a class="link" href="#/product/${hero.slug}">Details</a></div>
        </div>
      </div>
    </div></section>

    <section class="blk" style="padding-top:0"><div class="wrap">
      <div class="shead reveal"><div><span class="eyebrow">Customer favourites</span><h2>Bestsellers</h2></div><a href="#/shop" class="link">Shop all ${P.length} products</a></div>
      <div class="grid">${best.map(card).join('')}</div>
    </div></section>

    <section class="blk" style="background:var(--sand)"><div class="wrap">
      <div class="shead reveal"><div><span class="eyebrow">Shop by need</span><h2>What does your hair need today?</h2></div></div>
      <div class="needs">${NEEDS.map(n => `<a class="need reveal" href="#/shop?need=${n.key}"><span class="ic">${ICON[n.icon]}</span><b>${n.title}</b><small>${n.sub} · ${P.filter(p => needMatch(p, n)).length} products</small></a>`).join('')}</div>
    </div></section>

    <section class="blk story"><img class="daisy" src="assets/brand/daisy-light.png" alt=""><div class="wrap">
      <div class="reveal">
        <span class="eyebrow">Our story</span>
        <h2>From a Soweto lab to your hair routine</h2>
        <p>Sheer Elegance is made by VIP Cosmetics Laboratories, a Soweto community business founded in 2005 by Vivian Shiburi. She is an analytical chemist, a cosmetic scientist and a stylist with a lifetime in natural hair.</p>
        <p>Our dreadlocks range came out of research in 2008 that set out to prove locs don’t have to be dull or full of build-up. Afro Naturals came next, made for the densest, most tightly coiled 4C hair.</p>
        <a href="#/about" class="btn light" style="margin-top:10px">Read our story</a>
        <div class="stats"><div><b>2005</b><small>Founded in Soweto</small></div><div><b>${P.length}</b><small>Products, two ranges</small></div><div><b>100%</b><small>South African made</small></div></div>
      </div>
      <div class="photo reveal"><img src="assets/products/4579.jpg" alt="Afro Naturals products" loading="lazy"></div>
    </div></section>

    <section class="blk"><div class="wrap">
      <div class="shead reveal"><div><span class="eyebrow">Real results</span><h2>Our community says it best</h2></div></div>
      <div class="quotes">
        <figure class="quote reveal"><span class="stars">★★★★★</span><p>“The 6-in-1 Leave-in Conditioner is doing wonders. I applied it and could comb my hair, and it’s very soft.”</p><cite>Chinky Mutshinya Nesani<small>Afro Naturals customer</small></cite></figure>
        <figure class="quote reveal"><span class="stars">★★★★★</span><p>“The one common issue is the hairline. The 6-in-1 is solving most of the problems, and the feedback is good.”</p><cite>Sylvia Ralutanda<small>Sheer Elegance stockist</small></cite></figure>
        <figure class="quote reveal"><span class="stars">★★★★★</span><p>“The 6-in-1 does the miracle. My hair is so soft. And the Kids Combo worked on my daughter’s no-chemical hair.”</p><cite>Kgumotse Sithole<small>Wash &amp; Go Combo customer</small></cite></figure>
      </div>
    </div></section>

    <div class="wrap">${promises()}</div>
    <div style="height:80px"></div>`;
  }

  function promises() {
    return `<div class="promises">
      <div class="promise">${ICON.truck}<div><b>Delivered to your door</b><small>Free delivery on orders over R1,000</small></div></div>
      <div class="promise">${ICON.lock}<div><b>Safe &amp; secure checkout</b><small>Card, Instant EFT or WhatsApp order</small></div></div>
      <div class="promise">${ICON.heart}<div><b>Satisfaction guaranteed</b><small>Results-oriented formulas</small></div></div>
      <div class="promise">${ICON.tag}<div><b>Combo &amp; bulk deals</b><small>Complete routines in one box</small></div></div>
    </div>`;
  }

  function shop(q) {
    const f = { range: q.get('range') || '', type: q.get('type') || '', kids: q.get('kids') === '1', need: q.get('need') || '', s: (q.get('s') || '').trim(), sort: q.get('sort') || 'featured' };
    let list = P.filter(p =>
      (!f.range || p.range === f.range) && (!f.type || p.type === f.type) && (!f.kids || p.kids) &&
      (!f.need || needMatch(p, NEEDS.find(n => n.key === f.need) || NEEDS[0])) &&
      (!f.s || (p.name + ' ' + p.summary + ' ' + p.benefits.join(' ') + ' ' + p.type).toLowerCase().includes(f.s.toLowerCase())));
    if (f.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (f.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (f.sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    const need = NEEDS.find(n => n.key === f.need);
    const title = f.s ? `Results for “${esc(f.s)}”` : need ? need.title : f.kids ? 'Kids Range' : f.type === 'Combo' ? 'Combos & Bulk Deals' : f.range ? RANGE[f.range] : 'Shop all';
    const blurb = f.range === 'sheer' ? 'Clean, healthy dreadlocks. Salon-exclusive care for locs, braids and scalp.' : f.range === 'afro' ? '4C hair, simplified. Low-maintenance hydration for soft, shiny coils 24/7.' : f.kids ? 'Gentle, detangling care that makes wash day easier for little ones.' : f.type === 'Combo' ? 'Complete routines in one box, at combo prices.' : need ? need.sub + '.' : 'Natural hair care for locs, braids and Afro hair, made in South Africa.';
    const link = patch => { const n = new URLSearchParams(q); for (const [k, v] of Object.entries(patch)) v ? n.set(k, v) : n.delete(k); const s = n.toString(); return '#/shop' + (s ? '?' + s : ''); };
    const types = [...new Set(P.filter(p => !f.range || p.range === f.range).map(p => p.type))].filter(t => t !== 'Kids' && t !== 'Other');
    return `<div class="wrap">
      <div class="pagehead"><div class="crumbs"><a href="#/">Home</a> / Shop</div><h1>${title}</h1><p>${blurb} <span class="resultcount">· ${list.length} product${list.length === 1 ? '' : 's'}</span></p></div>
      <div class="shopbar">
        <div class="chips">
          <a class="chip ${!f.range && !f.kids && !f.need ? 'on' : ''}" href="#/shop${f.sort !== 'featured' ? '?sort=' + f.sort : ''}">All</a>
          <a class="chip ${f.range === 'sheer' ? 'on' : ''}" href="${link({ range: f.range === 'sheer' ? '' : 'sheer', type: '', need: '', kids: '' })}">Dreadlocks</a>
          <a class="chip afro ${f.range === 'afro' ? 'on' : ''}" href="${link({ range: f.range === 'afro' ? '' : 'afro', type: '', need: '', kids: '' })}">Afro Naturals</a>
          <a class="chip ${f.kids ? 'on' : ''}" href="${link({ kids: f.kids ? '' : '1', range: '', need: '' })}">Kids</a>
          <span class="chip-sep"></span>
          ${types.map(t => `<a class="chip ${f.type === t ? 'on' : ''}" href="${link({ type: f.type === t ? '' : t })}">${esc(t)}</a>`).join('')}
        </div>
        <select id="sort" aria-label="Sort products">
          <option value="featured" ${f.sort === 'featured' ? 'selected' : ''}>Featured</option>
          <option value="low" ${f.sort === 'low' ? 'selected' : ''}>Price: low to high</option>
          <option value="high" ${f.sort === 'high' ? 'selected' : ''}>Price: high to low</option>
          <option value="az" ${f.sort === 'az' ? 'selected' : ''}>A–Z</option>
        </select>
      </div>
      ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><p class="serif" style="font-size:28px;color:var(--ink)">Nothing matches that, yet</p><p>Try a different filter or <a class="link" href="#/shop">see everything</a>.</p></div>`}
      <div style="height:90px"></div>
    </div>`;
  }

  function rich(text) {
    let out = '', inList = false;
    for (const raw of text.split('\n')) {
      const l = raw.trim(); if (!l) continue;
      if (l.startsWith('•')) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${esc(l.slice(1).trim())}</li>`; continue; }
      if (inList) { out += '</ul>'; inList = false; }
      out += /:$/.test(l) && l.length < 70 ? `<h4>${esc(l)}</h4>` : `<p>${esc(l)}</p>`;
    }
    return out + (inList ? '</ul>' : '');
  }

  function product(slug) {
    const p = bySlug[slug];
    if (!p) return notFound();
    const isCombo = p.type === 'Combo';
    const related = P.filter(x => x.id !== p.id && x.range === p.range && (x.type === p.type || x.kids === p.kids)).slice(0, 4);
    const more = related.length < 4 ? P.filter(x => x.id !== p.id && x.range === p.range && !related.includes(x)).slice(0, 4 - related.length) : [];
    const lede = p.summary && !/contains:?$/i.test(p.summary) ? p.summary : (p.description.split('\n')[0] || '');
    return `<div class="wrap">
      <div class="pagehead" style="padding-bottom:16px"><div class="crumbs"><a href="#/">Home</a> / <a href="#/shop?range=${p.range}">${RANGE[p.range]}</a> / ${esc(shortName(p.name))}</div></div>
      <div class="pdp ${p.range}">
        <div class="gallery"><img src="${p.img}" alt="${esc(p.name)}">${p.id === 4600 ? '<img class="pdp-sticker" src="assets/hero/award-sticker.png" alt="Woman&Home Beauty Awards 2026 Holy Grail winner">' : ''}</div>
        <div>
          <span class="eyebrow">${RANGE[p.range]} · ${esc(p.kids && !isCombo ? 'Kids' : p.type)}</span>
          <h1>${esc(shortName(p.name))}</h1>
          ${p.id === 4600 ? '<div class="award-line"><i></i>Winner · Woman&amp;Home Beauty Awards 2026 · Holy Grail</div>' : ''}
          ${p.rating ? `<div style="font-size:13px;color:var(--muted)">${stars(p.rating)} ${p.rating.toFixed(1)} · ${p.reviews} review${p.reviews === 1 ? '' : 's'}</div>` : ''}
          <div class="price">${R(p.price)} ${p.size ? `<small>${esc(p.size)}</small>` : ''}</div>
          <p class="lede">${esc(lede)}</p>
          ${p.benefits.length ? `<div style="font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:12px">${isCombo ? 'What’s in the box' : 'Key benefits'}</div><ul class="checks ${p.range === 'sheer' ? 'sheer-checks' : ''}">${p.benefits.slice(0, 8).map(b => `<li>${esc(b.replace(/\.$/, ''))}</li>`).join('')}</ul>` : ''}
          <div class="qtyrow">
            <span class="qty"><button data-pq="-1" aria-label="Decrease quantity">−</button><input id="pqty" value="1" inputmode="numeric" aria-label="Quantity"><button data-pq="1" aria-label="Increase quantity">+</button></span>
            <button class="btn ${p.range === 'afro' ? 'rose' : 'primary'}" data-addq="${p.id}" ${p.in_stock ? '' : 'disabled'}>${p.in_stock ? 'Add to basket' : 'Out of stock'}</button>
          </div>
          <div class="assure"><span>${ICON.truck} Free delivery on orders over R1,000</span><span>${ICON.lock} Secure checkout: card, Instant EFT or WhatsApp</span><span>${ICON.leaf} Formulated and made in South Africa</span></div>
          <details class="acc" open><summary>Description &amp; how to use</summary><div class="rich">${rich(p.description)}</div></details>
          <details class="acc"><summary>Delivery &amp; returns</summary><div class="rich"><p>We deliver nationwide. Orders over R1,000 ship free; for smaller orders you choose a delivery option and see its price at checkout. You can also collect from our Randburg premises.</p><p>Questions? WhatsApp us on 065 138 4884.</p></div></details>
        </div>
      </div>
      <div class="shead"><div><span class="eyebrow">Pairs well with</span><h2>Complete the routine</h2></div></div>
      <div class="grid">${[...related, ...more].map(card).join('')}</div>
      <div style="height:90px"></div>
    </div>`;
  }

  function checkout() {
    if (!cart.length) return `<div class="wrap"><div class="confirm"><h1>Your basket is empty</h1><p style="color:var(--muted)">Add a few products and come back to check out.</p><a class="btn primary" href="#/shop" style="margin-top:24px">Shop all products</a></div></div>`;
    const saved = store.get('se-details', {});
    const v = k => esc(saved[k] || '');
    const provinces = ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape'];
    const field = (id, label, opts = {}) => `<div class="field ${opts.full ? 'full' : ''}"><label for="${id}">${label}</label>${opts.select ? `<select id="${id}" name="${id}" ${opts.req === false ? '' : 'required'}><option value="">Select…</option>${opts.select.map(o => `<option ${saved[id] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input id="${id}" name="${id}" type="${opts.type || 'text'}" autocomplete="${opts.ac || 'off'}" value="${v(id)}" ${opts.req === false ? '' : 'required'} ${opts.ph ? `placeholder="${opts.ph}"` : ''}>`}<div class="msg">${opts.msg || 'Please fill this in'}</div></div>`;
    return `<div class="wrap">
      <div class="pagehead" style="padding-bottom:24px"><div class="crumbs"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / Checkout</div><h1>Checkout</h1></div>
      <form class="checkout" id="coForm" novalidate>
        <div>
          <div class="panel"><h3><span class="n">1</span>Contact</h3><div class="fields">
            ${field('first', 'First name', { ac: 'given-name' })}${field('last', 'Last name', { ac: 'family-name' })}
            ${field('email', 'Email', { type: 'email', ac: 'email', msg: 'Enter a valid email' })}${field('phone', 'Mobile number', { type: 'tel', ac: 'tel', ph: '0XX XXX XXXX', msg: 'Enter a valid SA number' })}
          </div></div>
          <div class="panel"><h3><span class="n">2</span>Delivery</h3>
            <div class="opts" style="margin-bottom:18px">
              <label class="opt"><input type="radio" name="method" value="deliver" checked><span class="t"><b>Deliver to me</b><small>Nationwide. Enter your address to see the options and prices</small></span></label>
              <label class="opt"><input type="radio" name="method" value="collect"><span class="t"><b>Collect in Randburg</b><small>1221 Leader Ave, Robertville. We’ll WhatsApp you when it’s ready</small></span><span class="p">Free</span></label>
            </div>
            <div class="fields" id="addrFields">
              ${field('street', 'Street address', { full: true, ac: 'address-line1' })}
              ${field('suburb', 'Suburb', { ac: 'address-level3' })}${field('city', 'City / town', { ac: 'address-level2' })}
              ${field('province', 'Province', { select: provinces })}${field('postal', 'Postal code', { ac: 'postal-code', msg: '4-digit code' })}
            </div>
            <div id="shipBox" class="shipbox" aria-live="polite"></div>
          </div>
          <div class="panel"><h3><span class="n">3</span>Payment</h3>
            ${LIVE ? `<div class="opts">
              <label class="opt"><input type="radio" name="pay" value="eft" checked><span class="t"><b>EFT (bank transfer)</b><small>After you place the order we show our banking details and your payment reference. We pack it as soon as payment reflects.</small></span><span class="paylogos"><i>EFT</i></span></label>
            </div>` : `<div class="opts">
              <label class="opt"><input type="radio" name="pay" value="card" checked><span class="t"><b>Card</b><small>Visa, Mastercard, Apple Pay, Google Pay</small></span><span class="paylogos"><i>VISA</i><i>MC</i></span></label>
              <label class="opt"><input type="radio" name="pay" value="eft"><span class="t"><b>Instant EFT</b><small>Pay straight from your bank app</small></span><span class="paylogos"><i>EFT</i></span></label>
            </div>`}
            <div class="field full" style="margin-top:16px"><label for="notes">Order notes (optional)</label><textarea id="notes" name="notes" placeholder="Anything we should know about your hair or delivery?"></textarea></div>
          </div>
        </div>
        <aside class="summary"><div class="panel">
          <h3>Order summary</h3>
          <div id="sumLines"></div>
          <div class="totals" id="sumTotals" style="margin-top:16px"></div>
          <button class="btn primary block" type="submit" id="placeBtn">Place order</button>
          <a class="wa" id="waOrder" target="_blank" rel="noopener">${ICON.wa} Or send this order on WhatsApp</a>
          ${LIVE ? '' : '<p class="note">Demo store: no payment is taken and no order is sent.</p>'}
        </div></aside>
      </form>
    </div>`;
  }

  /* Delivery options for the typed address. Live mode asks the server function, which holds the courier key; if that fails
     the database answers from the backup price table. The order itself is always priced by the database. */
  const ADDR = ['street', 'suburb', 'city', 'province', 'postal'];
  const addrChecks = { street: v => v.length > 3, suburb: v => v.length > 1, city: v => v.length > 1, province: v => !!v, postal: v => /^\d{4}$/.test(v) };
  const QUOTE_MS = 15 * 60 * 1000;
  let ship = { key: '', status: 'idle', options: [], quote: null, pick: '', at: 0, error: '' }, shipTimer;
  const collecting = () => document.querySelector('input[name=method]:checked')?.value === 'collect';
  const chosen = () => (ship.status === 'ready' && ship.options.find(o => o.id === ship.pick)) || null;
  const address = () => { const f = document.getElementById('coForm'); return Object.fromEntries(ADDR.map(k => [k, f.elements[k].value.trim()])); };
  const shipItems = () => cart.map(l => ({ id: String(l.id), qty: l.qty }));
  const price = n => n ? R(n) : 'Free';

  async function fetchOptions(p) {
    if (!LIVE) return demoOptions(p);
    try { return await api('functions/v1/delivery-options', p, 9000); }
    catch { return rpc('delivery_options', { p }); }
  }
  // Sample options, so the demo shows how the checkout works. Over the free-delivery amount the cheapest courier is free.
  function demoOptions({ address: a }) {
    const free = subtotal() >= FREE_SHIP, near = a.province === 'Gauteng';
    const driver = near && [a.suburb, a.city].some(x => ['centurion', 'pretoria', 'soweto', 'randburg', 'midrand', 'roodepoort'].includes(x.toLowerCase()));
    const eco = near ? 89 : 119, exp = near ? 139 : 209;
    return { quote: null, options: [
      ...(driver ? [{ id: 'driver', delivery: 'driver', label: 'Our own driver', note: 'On our next round, usually within a week', price: free ? 0 : 60 }] : []),
      { id: 'rate1', delivery: 'courier', label: 'Economy courier', note: near ? '2–3 working days' : '3–5 working days', price: free ? 0 : eco },
      { id: 'rate2', delivery: 'courier', label: 'Express courier', note: near ? 'Next working day' : '1–2 working days', price: free ? exp - eco : exp },
    ] };
  }
  /* Looks prices up again when the address or basket changed, or the last answer is old. */
  function updateShip(now) {
    if (!document.getElementById('coForm')) return;
    const a = address(), items = shipItems();
    if (collecting()) return renderShip();
    if (ADDR.some(k => !addrChecks[k](a[k]))) {
      clearTimeout(shipTimer);
      ship = { ...ship, key: '', status: 'idle', options: [] };
      return renderShip();
    }
    const key = JSON.stringify([a, items]);
    if (key === ship.key && (ship.status !== 'ready' || Date.now() - ship.at < QUOTE_MS)) return renderShip();
    ship = { ...ship, key, status: 'loading' };
    renderShip();
    clearTimeout(shipTimer);
    shipTimer = setTimeout(async () => {
      let next;
      try {
        const r = await fetchOptions({ address: a, items });
        const options = (r.options || []).map(o => ({ ...o, price: Number(o.price) }));
        if (!options.length) throw new Error('No options');
        const pick = options.find(o => o.label === ship.last) || options.reduce((m, o) => o.price < m.price ? o : m);
        next = { status: 'ready', options, quote: r.quote, pick: pick.id, at: Date.now() };
      } catch (err) { next = { status: 'error', options: [], error: err.plain ? err.message : 'We can’t get delivery prices right now.' }; }
      if (ship.key !== key) return; // the address or basket changed while we waited
      ship = { ...ship, ...next };
      if (document.getElementById('coForm')) { renderShip(); renderSummary(); }
    }, now ? 0 : 600);
  }
  let shipHTML = '';
  function renderShip() {
    const box = document.getElementById('shipBox'); if (!box) return;
    box.style.display = collecting() ? 'none' : '';
    const html = ship.status === 'loading' ? '<p class="shipmsg">Getting delivery prices…</p><div class="opts" aria-hidden="true"><div class="opt wait"></div><div class="opt wait"></div></div>'
      : ship.status === 'error' ? `<p class="shipmsg err">${esc(ship.error)}</p><p class="shipmsg"><button type="button" class="btn ghost" data-act="ship-retry">Try again</button> or collect in Randburg, or send the order on WhatsApp.</p>`
      : ship.status === 'ready' ? `<h4>Choose how we send it</h4><div class="opts" role="radiogroup" aria-label="Delivery options">${ship.options.map(o => `<label class="opt"><input type="radio" name="ship" value="${esc(o.id)}" ${o.id === ship.pick ? 'checked' : ''}><span class="t"><b>${esc(o.label)}</b><small>${esc(o.note)}</small></span><span class="p">${price(o.price)}</span></label>`).join('')}</div><p class="shipmsg">We send your order once your payment reflects.${LIVE ? ' Dates shown count if you pay today.' : ' Demo store: these are sample prices.'}</p>`
      : '<p class="shipmsg">Fill in your address to see the delivery options and prices.</p>';
    if (html !== shipHTML || !box.innerHTML) { box.innerHTML = html; shipHTML = html; }
  }
  function renderSummary() {
    const lines = document.getElementById('sumLines'); if (!lines) return;
    if (!cart.length) { route(); return; }
    lines.innerHTML = cart.map(l => lineHTML(l)).join('');
    updateShip();
    const opt = chosen(), known = collecting() || !!opt, d = collecting() ? 0 : opt?.price || 0, s = subtotal();
    document.getElementById('sumTotals').innerHTML = `${s < FREE_SHIP ? shipBar() : ''}<div><span>Subtotal</span><span>${R(s)}</span></div><div><span>Delivery</span><span>${known ? price(d) : ship.status === 'loading' ? 'Getting prices…' : ship.status === 'error' ? 'Not available' : 'Enter your address'}</span></div><div class="grand"><span>${known ? 'Total' : 'Total before delivery'}</span><span>${R(s + d)}</span></div><div style="font-size:11.5px;color:var(--muted)">Prices include VAT where applicable</div>`;
    if (!placing) document.getElementById('placeBtn').textContent = known ? `Place order · ${R(s + d)}` : 'Place order';
    document.getElementById('addrFields').style.display = collecting() ? 'none' : '';
    document.getElementById('waOrder').href = `https://wa.me/${WA}?text=${encodeURIComponent(waText())}`;
  }
  function waText() {
    const f = document.getElementById('coForm'); const g = k => f?.elements[k]?.value?.trim() || '';
    const opt = chosen(), d = collecting() ? 0 : opt?.price || 0;
    return ['Hi Sheer Elegance, I’d like to order:', '', ...cart.map(l => `• ${l.qty} × ${byId[l.id].name} (${R(byId[l.id].price * l.qty)})`), '',
      `Subtotal: ${R(subtotal())}`, `Delivery: ${collecting() ? 'Collect in Randburg' : opt ? `${opt.label} (${price(d)})` : 'please send me a price'}`, `Total: ${R(subtotal() + d)}${collecting() || opt ? '' : ' before delivery'}`,
      g('first') ? `\nName: ${g('first')} ${g('last')}` : null, !collecting() && g('street') ? `Address: ${[g('street'), g('suburb'), g('city'), g('province'), g('postal')].filter(Boolean).join(', ')}` : null].filter(x => x !== null).join('\n');
  }
  function validate(form) {
    let ok = true, first;
    const checks = {
      first: v => v.length > 0, last: v => v.length > 0,
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
      phone: v => /^(\+?27|0)\d{9}$/.test(v.replace(/[\s-]/g, '')),
      ...(collecting() ? {} : addrChecks),
    };
    for (const [k, fn] of Object.entries(checks)) {
      const el = form.elements[k], good = fn(el.value.trim());
      el.closest('.field').classList.toggle('err', !good);
      if (!good) { ok = false; first ||= el; }
    }
    first?.focus();
    return ok;
  }
  let placing = false;
  async function placeOrder(form) {
    if (placing) return;
    if (!validate(form)) { toast('Please check the highlighted fields'); return; }
    const opt = collecting() ? { delivery: 'collect', price: 0 } : chosen();
    if (!opt) {
      toast(ship.status === 'error' ? 'We have no delivery price for this address yet. Try again, or collect in Randburg.' : 'One moment, we’re getting your delivery price');
      document.getElementById('shipBox').scrollIntoView({ block: 'center' });
      return;
    }
    const d = Object.fromEntries(['first', 'last', 'email', 'phone', 'street', 'suburb', 'city', 'province', 'postal'].map(k => [k, form.elements[k].value.trim()]));
    store.set('se-details', d);
    const order = { no: 'SE' + String(Date.now()).slice(-6), lines: cart, sub: subtotal(), del: opt.price, method: opt.delivery, ship: opt.label, shipNote: opt.note, pay: form.elements.pay.value, name: d.first, email: d.email, wa: waText(), live: false };
    if (LIVE) {
      const btn = document.getElementById('placeBtn');
      placing = true; btn.disabled = true; btn.textContent = 'Placing your order…';
      try {
        const r = await rpc('place_web_order', { p: {
          customer: { name: `${d.first} ${d.last}`.trim(), email: d.email, phone: d.phone },
          delivery: opt.delivery, option: opt.id, quote: ship.quote, shown_fee: opt.price, address: address(),
          items: shipItems(), notes: form.elements.notes.value.trim(),
        } });
        Object.assign(order, { no: r.number, sub: Number(r.goods), del: Number(r.delivery_fee), bank: r.bank, live: true });
      } catch (err) {
        placing = false; btn.disabled = false;
        if (err.hint === 'requote') { ship = { ...ship, key: '' }; updateShip(true); }
        renderSummary();
        toast(esc(err.message));
        return;
      }
      placing = false;
    }
    store.set('se-last-order', order);
    location.hash = '#/order/' + order.no;
    cart = []; saveCart();
  }

  function orderDone(no) {
    const o = store.get('se-last-order', null);
    if (!o || o.no !== no) return notFound();
    return `<div class="wrap"><div class="confirm">
      <div class="tick">${ICON.check}</div>
      <span class="eyebrow">Order ${esc(o.no)}</span>
      <h1>Thank you, ${esc(o.name)}!</h1>
      <p style="color:var(--muted)">We’ve received your order. ${o.method === 'collect' ? 'We’ll WhatsApp you when it’s ready to collect in Randburg.' : o.method === 'driver' ? 'Once payment reflects, we pack it and our own driver brings it on the next round. We’ll WhatsApp you the day.' : `Once payment reflects, we pack it and send it to your door${o.ship ? ` by ${esc(o.ship)}` : ''}.`}</p>
      ${o.live ? (o.bank?.account_number ? `<div class="box" style="text-align:left"><b>Pay by EFT</b><div style="margin-top:8px;display:grid;grid-template-columns:auto 1fr;gap:4px 16px;font-size:14px"><span style="color:var(--muted)">Bank</span><span>${esc(o.bank.bank)}</span><span style="color:var(--muted)">Account name</span><span>${esc(o.bank.account_name)}</span><span style="color:var(--muted)">Account no.</span><span>${esc(o.bank.account_number)}</span><span style="color:var(--muted)">Branch code</span><span>${esc(o.bank.branch_code)}</span><span style="color:var(--muted)">Reference</span><b>${esc(o.no)}</b><span style="color:var(--muted)">Amount</span><b>${R(o.sub + o.del)}</b></div></div>` : `<div class="box" style="text-align:left">We’ll WhatsApp you our banking details shortly. Please use <b>${esc(o.no)}</b> as your payment reference.</div>`) : ''}
      <div class="box">${o.lines.map(l => byId[l.id] ? lineHTML(l, false) : '').join('')}
        <div class="totals" style="margin:16px 0 0"><div><span>Subtotal</span><span>${R(o.sub)}</span></div><div><span>Delivery</span><span>${o.del ? R(o.del) : 'Free'}</span></div><div class="grand"><span>Total</span><span>${R(o.sub + o.del)}</span></div></div>
      </div>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a href="#/shop" class="btn primary">Keep shopping</a><a href="https://wa.me/${WA}?text=${encodeURIComponent('Order ' + o.no + '\n' + o.wa)}" target="_blank" rel="noopener" class="btn ghost">${ICON.wa.replace('<svg', '<svg width="18" height="18"')} Questions? WhatsApp us</a></div>
      ${o.live ? '' : '<p class="note" style="margin-top:28px">Demo store: no payment was taken and no order was sent.</p>'}
    </div></div>`;
  }

  function about() {
    return `<div class="wrap">
      <div class="pagehead" style="padding-bottom:8px"><div class="crumbs"><a href="#/">Home</a> / Our story</div></div>
      <div class="about-hero">
        <div class="prose"><span class="eyebrow">Our story</span><h1 style="font-size:clamp(38px,5vw,60px);margin:12px 0 24px">Natural hair, worn with dignity and pride</h1>
          <p>Sheer Elegance hair products are made by <b>VIP Cosmetics Laboratories cc</b>, a Soweto community-based business founded in December 2005.</p>
          <p>The brand was started by <b>Vivian Shiburi</b>, an analytical chemist and cosmetic scientist who is also a talented hairstylist with a lifetime in natural hair care. At its heart is a simple idea: results-oriented products that help African sisters embrace their natural hair.</p></div>
        <img src="assets/brand/hero-sheer.jpg" alt="Sheer Elegance Dreadlocks Range">
      </div>
      <div class="timeline">
        <div class="reveal"><b>2005</b><p>VIP Cosmetics Laboratories is founded in Soweto.</p></div>
        <div class="reveal"><b>2008</b><p>Research behind the Dreadlocks Range, built to prove that locs don’t have to be dull or full of build-up.</p></div>
        <div class="reveal"><b>4C</b><p>Research uncovers a gap: dense, low-porosity 4C hair still wasn’t staying soft, even with the L.O.C and L.C.O methods.</p></div>
        <div class="reveal"><b>Today</b><p>Afro Naturals and the 6-in-1 Leave-in Conditioner, one product where you used to need a whole routine.</p></div>
      </div>
      <section class="blk"><div class="spotlight" style="background:var(--sand)">
        <div class="pic"><img src="assets/brand/hero-afro.jpg" alt="" style="max-height:none;width:100%;height:100%;object-fit:cover"></div>
        <div class="txt"><span class="eyebrow">Rooted in African soil</span><h2>Research first. Always.</h2><p class="lede">We invest heavily in research and development and rely on Mother Nature, our own African soil, for our ingredients. Our dreadlocks products are rich in moisturising agents to keep locs clean and shiny, soothe scalp irritation, stimulate growth and treat dandruff. They work wonders for braids too, protecting the hairline so braids come out without hair loss.</p><div class="buyrow"><a class="btn primary" href="#/shop">Shop the ranges</a></div></div>
      </div></section>
      ${promises()}<div style="height:80px"></div>
    </div>`;
  }

  function help(topic) {
    const pages = {
      shipping: ['Shipping & returns', `<p>We deliver nationwide by courier. Enter your address at checkout to see the delivery options for your area, with the price and how long each one takes.</p><p><b>Free delivery on all orders over R1,000.</b> If you choose a faster courier, you pay only the difference.</p><p>In parts of Gauteng our own driver can bring your order. You’ll see this at checkout when it’s available for your address.</p><p>You can also collect your order free of charge from 1221 Leader Avenue, Robertville, Randburg.</p><p>Not happy with your order? Contact us within 7 days on 065 138 4884 or info@vipcosmeticslabs.co.za and we’ll make it right.</p>`],
      terms: ['Terms & conditions', `<p>All prices are in South African Rand. Orders are confirmed once payment is received.</p><p>Full terms to be supplied by Sheer Elegance.</p>`],
      faq: ['FAQ', `<h4>Which range is right for me?</h4><p>The <b>Dreadlocks Range</b> is made for locs, braids and scalp care. <b>Afro Naturals</b> is made for natural 4C coils, and includes a Kids Range.</p><h4>What is the 6-in-1 Leave-in Conditioner?</h4><p>Our hero product. It replaces the L.O.C / L.C.O layering method with one step and keeps hair soft and shiny for 3–7 days.</p><h4>Do you deliver?</h4><p>Yes, nationwide. You see the delivery options and prices for your address at checkout, and delivery is free over R1,000.</p><h4>Can I sell Sheer Elegance?</h4><p>Yes. Contact sales@vipcosmeticslabs.co.za for stockist and bulk pricing.</p>`],
    };
    const [t, body] = pages[topic] || pages.faq;
    return `<div class="wrap" style="max-width:780px"><div class="pagehead"><div class="crumbs"><a href="#/">Home</a> / ${t}</div><h1>${t}</h1></div><div class="rich" style="font-size:15.5px;padding-bottom:100px">${body}</div></div>`;
  }

  const notFound = () => `<div class="wrap"><div class="confirm"><h1>Page not found</h1><p style="color:var(--muted)">That page has moved or never existed.</p><a class="btn primary" href="#/shop" style="margin-top:24px">Shop all products</a></div></div>`;

  /* ---------- router ---------- */
  function route() {
    const h = location.hash.slice(1) || '/';
    const [path, qs] = h.split('?');
    const q = new URLSearchParams(qs || '');
    const seg = path.split('/').filter(Boolean);
    let html, nav = '';
    if (!seg.length) html = home();
    else if (seg[0] === 'shop') { html = shop(q); nav = q.get('kids') ? 'kids' : q.get('type') === 'Combo' ? 'combo' : q.get('range') || 'shop'; }
    else if (seg[0] === 'product') html = product(seg[1]);
    else if (seg[0] === 'checkout') html = checkout();
    else if (seg[0] === 'order') html = orderDone(seg[1]);
    else if (seg[0] === 'about') { html = about(); nav = 'about'; }
    else if (seg[0] === 'help') html = help(seg[1]);
    else html = notFound();
    const filterChange = seg[0] === 'shop' && route.prev === 'shop';
    app.innerHTML = html;
    // Filter changes swap the grid in place, so skip the fade-in there to keep it feeling instant.
    if (filterChange) app.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    document.body.classList.toggle('on-hero', !seg.length);
    document.querySelectorAll('nav.main a').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    const p = seg[0] === 'product' && bySlug[seg[1]];
    document.title = p ? `${shortName(p.name)} | Sheer Elegance` : seg[0] === 'checkout' ? 'Checkout | Sheer Elegance' : 'Sheer Elegance | Natural Hair Care, Made in Mzansi';
    if (seg[0] === 'checkout') renderSummary();
    openMenu(false);
    // Changing filters on the shop keeps you at the product grid instead of jumping back to the top.
    const ph = filterChange && document.querySelector('.pagehead');
    if (ph) {
      // Land with the filter bar docked under the header and the first row of products fully visible.
      const t = ph.offsetTop + ph.offsetHeight - document.getElementById('hdr').offsetHeight;
      if (scrollY > t) { document.body.classList.remove('hdr-hide'); window.scrollTo({ top: t, behavior: 'instant' }); lastY = scrollY; scrollLock = Date.now() + 400; }
    }
    else window.scrollTo({ top: 0, behavior: 'instant' });
    route.prev = seg[0] || 'home';
    observe();
  }

  // Header auto-hide state; scrollLock ignores scroll events caused by our own scrollTo calls.
  let lastY = 0, scrollLock = 0;
  let io;
  function observe() {
    io?.disconnect();
    if (!('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(el => el.classList.add('in')); return; }
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-add],[data-addq],[data-q],[data-rm],[data-pq],[data-act]');
    if (!t) return;
    if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add); t.classList.add('added'); setTimeout(() => t.classList.remove('added'), 900); }
    else if (t.dataset.addq) { const n = Math.max(1, parseInt(document.getElementById('pqty').value) || 1); addToCart(t.dataset.addq, n); }
    else if (t.dataset.pq) { const i = document.getElementById('pqty'); i.value = Math.max(1, Math.min(99, (parseInt(i.value) || 1) + +t.dataset.pq)); }
    else if (t.dataset.q) { const l = cart.find(x => x.id === +t.dataset.q); if (l) setQty(l.id, l.qty + +t.dataset.d); }
    else if (t.dataset.rm) setQty(t.dataset.rm, 0);
    else if (t.dataset.act === 'cart') { e.preventDefault(); openCart(true); document.getElementById('toast').classList.remove('show'); }
    else if (t.dataset.act === 'cart-close') openCart(false);
    else if (t.dataset.act === 'ship-retry') { ship = { ...ship, key: '' }; updateShip(true); renderSummary(); }
    else if (t.dataset.act === 'menu') openMenu(true);
    else if (t.dataset.act === 'menu-close') openMenu(false);
    else if (t.dataset.act === 'search') { const sb = document.getElementById('searchbar'); sb.classList.toggle('open'); if (sb.classList.contains('open')) setTimeout(() => document.getElementById('searchInput').focus(), 150); }
  });
  document.addEventListener('change', e => {
    if (e.target.dataset.qin) setQty(e.target.dataset.qin, parseInt(e.target.value) || 0);
    if (e.target.id === 'sort') { const [path, qs] = location.hash.split('?'); const q = new URLSearchParams(qs || ''); e.target.value === 'featured' ? q.delete('sort') : q.set('sort', e.target.value); location.hash = '#/shop' + (q.toString() ? '?' + q : ''); }
    if (e.target.name === 'ship') { ship.pick = e.target.value; ship.last = chosen()?.label; }
    if (['method', 'ship', ...ADDR].includes(e.target.name)) renderSummary();
  });
  document.addEventListener('input', e => {
    if (e.target.closest('#coForm')) { e.target.closest('.field')?.classList.remove('err'); if (ADDR.includes(e.target.name)) renderSummary(); const wa = document.getElementById('waOrder'); if (wa) wa.href = `https://wa.me/${WA}?text=${encodeURIComponent(waText())}`; }
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'coForm') { e.preventDefault(); placeOrder(e.target); }
    if (e.target.id === 'searchForm') { e.preventDefault(); const s = document.getElementById('searchInput').value.trim(); document.getElementById('searchbar').classList.remove('open'); location.hash = '#/shop' + (s ? '?s=' + encodeURIComponent(s) : ''); }
  });
  document.getElementById('scrim').addEventListener('click', () => openCart(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); openMenu(false); } });
  document.querySelectorAll('#mnav a').forEach(a => a.addEventListener('click', () => openMenu(false)));
  window.addEventListener('scroll', () => {
    const y = scrollY, d = y - lastY;
    if (Date.now() < scrollLock) { lastY = y; return; }
    document.getElementById('hdr').classList.toggle('scrolled', y > 10);
    const busy = document.getElementById('drawer').classList.contains('open') || document.getElementById('searchbar').classList.contains('open');
    if (y < 160 || busy) document.body.classList.remove('hdr-hide');
    else if (Math.abs(d) > 6) document.body.classList.toggle('hdr-hide', d > 0);
    if (Math.abs(d) > 6 || y < 160) lastY = y;
  }, { passive: true });
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', e => { if (e.key === 'se-cart') { cart = store.get('se-cart', []).filter(l => byId[l.id]); renderCartUI(); } });

  document.getElementById('yr').textContent = new Date().getFullYear();
  renderCartUI();
  route();

  // Live prices, hidden products and the delivery rule come from the operations system.
  if (LIVE) rpc('shop_catalog').then((c) => {
    for (const row of c.products || []) {
      const p = byId[row.id];
      if (!p) continue;
      p.price = Number(row.retail);
      if (!row.active) { P.splice(P.indexOf(p), 1); delete bySlug[p.slug]; }
    }
    FREE_SHIP = Number(c.free_delivery_over) || FREE_SHIP;
    cart = cart.filter(l => P.includes(byId[l.id]));
    saveCart();
    route();
  }).catch(() => { /* keep the bundled prices if the system can't be reached */ });
})();
