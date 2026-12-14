/* NOL prelaunch v3. Plain scroll-driven animation, Lenis for smooth scrolling. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (a, b, p) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  document.documentElement.classList.add('js');

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const hdH = () => $('#hd').offsetHeight;
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const off = id === 'top' ? 0 : -hdH();
    if (lenis) lenis.scrollTo(id === 'top' ? 0 : el, { offset: off, duration: 1.4 });
    else window.scrollTo({ top: id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + off, behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    closeMenu();
    goTo(a.dataset.go);
  });

  /* ---------- header menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function closeMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); } }
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
  });

  /* ---------- hero entrance ---------- */
  const heroImg = $('#heroImg');
  const ready = () => requestAnimationFrame(() => document.documentElement.classList.add('ready'));
  if (heroImg.complete) ready(); else { heroImg.addEventListener('load', ready); setTimeout(ready, 1500); }

  /* ---------- scroll loop: every scroll-driven piece registers an update ---------- */
  const updaters = [];
  let ticking = false;
  const run = () => { ticking = false; updaters.forEach(f => f()); };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  addEventListener('scroll', onScroll, { passive: true });
  // progress of a tall section whose child is pinned below the header
  const pinProgress = (sec) => {
    const r = sec.getBoundingClientRect(), stick = hdH(), span = r.height - (innerHeight - stick);
    return span > 0 ? clamp((stick - r.top) / span) : 0;
  };

  /* ---------- the POD: wordmark, line drawing, photo, full screen, callouts, end ---------- */
  (() => {
    const sec = $('#pod'), pin = $('.sage-pin', sec), media = $('.sage-media', sec), art = $('.sage-art', sec), photo = $('img', art),
      sketch = $('.sage-sketch', sec), groups = $$('.sage-sketch g[data-g]', sec), dims = $('.sk-dims', sec), word = $('.sage-word', sec),
      top = $('.sage-top', sec), shade = $('.sage-shade', sec), fshade = $('.sage-fshade', sec), end = $('.sage-end', sec), endLink = $('a', end),
      texts = $$('.co-text', sec), line = $('.co-line', sec), dot = $('.co-dot', sec);
    const IW = 1170, IH = 780;
    // focus points in drawing units, and how far to zoom: roof, sink, BBQ, fridge
    const SPOTS = [{ fx: 1005, fy: 300, s: 2.1 }, { fx: 300, fy: 480, s: 2.1 }, { fx: 616, fy: 480, s: 2 }, { fx: 886, fy: 595, s: 2 }];
    const DRAW = [[.03, .1], [.07, .14], [.11, .18], [.16, .22]], PHOTO = [.25, .31], GROW = [.3, .42];
    const F0 = .45, FS = .11, FEND = .9;
    let L = {};
    const blend = (a, b, t) => ({ fx: mix(a.fx, b.fx, t), fy: mix(a.fy, b.fy, t), s: mix(a.s, b.s, t), ov: mix(a.ov || 0, b.ov || 0, t) });
    const state = (p) => {
      const ov = { fx: IW / 2, fy: IH / 2, s: 1, ov: 1 }, list = [ov].concat(SPOTS);
      if (p >= FEND) return blend(SPOTS[3], ov, ease(FEND, FEND + .04, p));
      for (let i = SPOTS.length - 1; i >= 0; i--) { const t0 = F0 + i * FS; if (p >= t0) return blend(list[i], list[i + 1], ease(t0, t0 + .03, p)); }
      return ov;
    };
    function measure() {
      const W = pin.clientWidth, H = pin.clientHeight;
      word.style.fontSize = '100px';
      let size = 100 * (W - 2 * Math.max(12, W * .02)) / word.offsetWidth;
      size = Math.min(size, H * .5 / .74);
      word.style.fontSize = size.toFixed(1) + 'px';
      const zone = top.offsetTop + top.offsetHeight + 28, aw = Math.min(W * .84, W - 32), ah = H - zone - 28;
      const u = Math.min(aw / 1060, ah / 650);
      L = { W, H, capH: size * .72, x: W / 2 - 590 * u, y: zone + ah / 2 - 512 * u, w: IW * u, h: IH * u, mob: W < 900 };
      update();
    }
    function update() {
      const stat = sec.classList.contains('static'), q = stat ? .23 : pinProgress(sec);
      const w = ease(0, .06, q);
      word.style.transform = `translate(-50%,${(w * L.capH * 1.1).toFixed(1)}px)`;
      word.style.opacity = (1 - ease(.01, .05, q)).toFixed(3);
      groups.forEach((gr, i) => gr.style.setProperty('--d', (1 - ease(DRAW[i][0], DRAW[i][1], q)).toFixed(4)));
      dims.style.opacity = ease(.2, .23, q).toFixed(3);
      const ph = ease(PHOTO[0], PHOTO[1], q);
      photo.style.opacity = ph.toFixed(3);
      sketch.style.opacity = (1 - ease(PHOTO[0] + .02, PHOTO[1], q)).toFixed(3);
      media.classList.toggle('lit', ph > .02);
      const t = ease(.21, .25, q);
      top.style.opacity = (1 - t).toFixed(3); top.style.transform = `translateY(${(-24 * t).toFixed(1)}px)`;
      const g = ease(GROW[0], GROW[1], q), mw = L.w + (L.W - L.w) * g, mh = L.h + (L.H - L.h) * g;
      media.style.left = (L.x * (1 - g)).toFixed(1) + 'px';
      media.style.top = (L.y * (1 - g)).toFixed(1) + 'px';
      media.style.width = mw.toFixed(1) + 'px';
      media.style.height = mh.toFixed(1) + 'px';
      media.style.borderRadius = (8 * (1 - g)).toFixed(1) + 'px';
      const k = Math.max(mw / IW, mh / IH), aw = IW * k, ah = IH * k, ax = (mw - aw) / 2, ay = (mh - ah) / 2;
      const cam = state(q);
      let X = L.mob ? mw * .5 : mw * .64, Y = L.mob ? mh * .34 : mh * .5;
      X = mix(X, ax + aw / 2, cam.ov); Y = mix(Y, ay + ah / 2, cam.ov);
      let tx = X - ax - cam.s * cam.fx * k, ty = Y - ay - cam.s * cam.fy * k;
      if (g > 0) { tx = Math.min(-ax, Math.max(mw - ax - cam.s * aw, tx)); ty = Math.min(-ay, Math.max(mh - ay - cam.s * ah, ty)); }
      art.style.left = ax.toFixed(1) + 'px'; art.style.top = ay.toFixed(1) + 'px';
      art.style.width = aw.toFixed(1) + 'px'; art.style.height = ah.toFixed(1) + 'px';
      art.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${cam.s.toFixed(4)})`;
      sketch.style.strokeWidth = (1.5 * IW / (aw * cam.s)).toFixed(3); // a steady 1.5 px line at any size
      let vis = 0, on = -1;
      texts.forEach((el, i) => {
        const t0 = F0 + i * FS;
        let v = ease(t0 + .02, t0 + .04, q) - (i < 3 ? ease(t0 + .09, t0 + .105, q) : ease(FEND - .015, FEND, q));
        v = stat ? 0 : clamp(v);
        el.style.opacity = v.toFixed(3);
        el.style.transform = L.mob ? `translateY(${(16 * (1 - v)).toFixed(1)}px)` : `translateY(calc(-50% + ${(16 * (1 - v)).toFixed(1)}px))`;
        if (v > vis) { vis = v; on = i; }
      });
      fshade.style.opacity = vis.toFixed(3);
      if (on >= 0) {
        const sp = SPOTS[on], px = ax + tx + cam.s * sp.fx * k, py = ay + ty + cam.s * sp.fy * k, el = texts[on];
        const x1 = L.mob ? px : el.offsetLeft + el.offsetWidth + 20, y1 = L.mob ? el.offsetTop - 16 : py;
        const dx = px - x1, dy = py - y1, len = Math.sqrt(dx * dx + dy * dy) - 9;
        line.style.left = x1.toFixed(1) + 'px'; line.style.top = y1.toFixed(1) + 'px';
        line.style.width = Math.max(0, len * vis).toFixed(1) + 'px';
        line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
        dot.style.left = px.toFixed(1) + 'px'; dot.style.top = py.toFixed(1) + 'px';
      }
      line.style.opacity = dot.style.opacity = vis.toFixed(3);
      shade.style.opacity = ease(.92, .96, q).toFixed(3);
      const e = ease(.94, .98, q);
      end.style.opacity = e.toFixed(3); end.style.transform = `translateY(${(24 * (1 - e)).toFixed(1)}px)`;
      const shown = e > .5; end.classList.toggle('on', shown); endLink.tabIndex = shown ? 0 : -1;
    }
    if (reduce) sec.classList.add('static'); else updaters.push(update);
    addEventListener('resize', measure);
    addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* ---------- statement: words light up as you scroll ---------- */
  (() => {
    const h = $('#sayH'), words = [];
    const wrap = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; words.push(s); frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName === 'EM') wrap(n);
      });
    };
    wrap(h);
    const imgs = $$('.inl', h);
    if (reduce) { words.forEach(w => w.classList.add('on')); return; }
    const update = () => {
      const r = h.getBoundingClientRect(), vh = innerHeight;
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .3));
      const n = Math.round(p * words.length * 1.08);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
      imgs.forEach((im, i) => { im.style.width = (mix(0, 2.2, ease(.1 + i * .3, .35 + i * .3, p))).toFixed(3) + 'em'; });
    };
    updaters.push(update); update();
  })();

  /* ---------- film: frames scrubbed by scroll ---------- */
  (() => {
    const sec = $('#film'), canvas = $('#filmCanvas'), ctx = canvas.getContext('2d');
    const FRAMES = 61, frames = new Array(FRAMES);
    let current = -1, wanted = 0;
    const src = (i) => `assets/media/film/f${String(i + 1).padStart(3, '0')}.webp`;
    function draw(i) {
      wanted = i;
      let k = i;
      while (k >= 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
      if (k < 0 || k === current) return;
      const img = frames[k], cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, hh = img.naturalHeight * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - hh) / 2, w, hh);
      current = k;
    }
    function size() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      current = -1; draw(wanted);
    }
    function load(i) {
      if (frames[i]) return;
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { if (i <= wanted) { current = -1; draw(wanted); } };
      im.src = src(i); frames[i] = im;
    }
    load(0);
    const loadAll = () => { for (let i = 1; i < FRAMES; i++) load(i); };
    new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { loadAll(); ob.disconnect(); } }, { rootMargin: '150% 0px' }).observe(sec);
    size();
    addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
    const steps = $$('.fstep', sec), idx = $$('#filmIndex li'), bar = $('#filmBar');
    let on = 0;
    const update = () => {
      const p = pinProgress(sec);
      draw(Math.min(FRAMES - 1, Math.round(p * (FRAMES - 1))));
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const n = p < .34 ? 0 : p < .67 ? 1 : 2;
      if (n !== on) { on = n; steps.forEach((s, i) => s.classList.toggle('is-on', i === n)); idx.forEach((s, i) => s.classList.toggle('is-on', i === n)); }
    };
    if (reduce) { loadAll(); addEventListener('load', () => setTimeout(() => draw(FRAMES - 1), 400)); }
    else { updaters.push(update); update(); }
  })();

  /* ---------- reveal on scroll ---------- */
  const rio = new IntersectionObserver((en) => en.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, sibs = [...el.parentElement.children].filter(x => x.hasAttribute('data-rise'));
    el.style.transitionDelay = (Math.max(0, sibs.indexOf(el)) * 0.08) + 's';
    el.classList.add('in'); rio.unobserve(el);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-rise]').forEach(el => rio.observe(el));

  /* ---------- range details drawer ---------- */
  const PODS = {
    premium: {
      n: 'POD 1', name: 'Premium', tag: 'Compact. Functional. Timeless.', img: 'assets/media/range-premium.webp',
      feat: ['Short-height enclosure', 'Manual opening', '2 cabinets', 'Sink', 'BBQ', 'Fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    signature: {
      n: 'POD 2', name: 'Signature', tag: 'More features. More moments.', img: 'assets/media/range-signature.webp',
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '3 cabinets', 'Sink, BBQ and fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    exclusive: {
      n: 'POD 3', name: 'Exclusive', tag: 'More space. More features. More together.', img: 'assets/media/range-exclusive.webp',
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '4 cabinets', 'Bluetooth speakers', 'Sink, BBQ and fridge'],
      dims: [['Length', '320 cm', 'about 10 ft 6 in'], ['Kitchen', '290 cm', 'about 9 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    }
  };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const drawer = $('#drawer'), drawerBody = $('#drawerBody');
  let lastFocus = null;
  function openDrawer(key) {
    const p = PODS[key];
    lastFocus = document.activeElement;
    drawerBody.replaceChildren();
    const fig = el('div', 'drawer-img'), im = el('img'); im.src = p.img; im.alt = 'The ' + p.name + ' POD'; fig.append(im);
    const c = el('div', 'drawer-c');
    const h = el('h3', null, p.name); h.id = 'drawerTitle';
    const ul = el('ul', 'feat'); p.feat.forEach(f => ul.append(el('li', null, f)));
    const dl = el('dl', 'dims');
    p.dims.forEach(([k, v, s]) => { const d = el('div'), dd = el('dd', null, v); dd.append(el('small', null, s)); d.append(el('dt', null, k), dd); dl.append(d); });
    const build = el('button', 'btn btn-dark btn-block', 'Customise the ' + p.name);
    build.type = 'button';
    build.addEventListener('click', () => { closeDrawer(); setPod(key); setTimeout(() => goTo('build'), 520); });
    const join = el('a', 'link-line', 'Get first access to ' + p.name);
    join.href = '#launch';
    join.addEventListener('click', (e) => { e.preventDefault(); $('#podSelect').value = p.name; closeDrawer(); setTimeout(() => goTo('launch'), 520); });
    c.append(el('p', 'eyebrow', p.n), h, el('p', 'tagline', p.tag), ul, dl, build, join,
      el('p', 'fine', 'Dimensions are approximate. Final specifications and pricing will be published at launch.'));
    drawerBody.append(fig, c);
    drawer.showModal();
    lenis && lenis.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-in')));
  }
  function closeDrawer() {
    drawer.classList.remove('is-in');
    setTimeout(() => { drawer.close(); lenis && lenis.start(); lastFocus && lastFocus.focus({ preventScroll: true }); }, reduce ? 0 : 450);
  }
  $$('[data-details]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.details)));
  $('#drawerClose').addEventListener('click', closeDrawer);
  drawer.addEventListener('cancel', (e) => { e.preventDefault(); closeDrawer(); });
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });

  /* ---------- customiser ---------- */
  const COMBO = { gwg: 0, ggg: 1, gww: 2, ggw: 3, www: 4, wwg: 5, wgg: 6, wgw: 7 };
  const NAME = { g: 'Anthracite Grey', w: 'White' };
  const ADDONS = [
    { id: 'zip', name: 'Zip screen', d: 'Closes the front of the POD.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'ledw', name: 'LED kit, warm white', d: 'Light under the roof.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'ledrgb', name: 'LED kit, RGB', d: 'Light in any color.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'open', name: 'Electronic opening', d: 'The roof opens at a touch.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'spk', name: 'Speaker kit', d: 'Bluetooth speakers.', s: { premium: 'na', signature: 'add', exclusive: 'inc' } },
    { id: 'tools', name: 'BBQ tool kit', d: 'The tools for the grill, in a case.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'lamp', name: 'Solar lamp', d: 'Lantern light with no wiring.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'plant', name: 'Faux plant', d: 'Green that never needs watering.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'mat', name: 'Soft working mat', d: 'A forgiving surface for prep.', s: { premium: 'add', signature: 'add', exclusive: 'add' } }
  ];
  const POD_NAME = { premium: 'Premium', signature: 'Signature', exclusive: 'Exclusive' };
  const st = { pod: 'signature', frame: 'g', doors: 'w', top: 'g', add: new Set() };
  const bsec = $('#build'), stage = $('#buildStage'), panel = $('#buildPanel'), addonsEl = $('#addons');
  const IMG_R = 1125 / 2000;

  // place the POD photo in the free space left of the panel, at a size that fits
  function layoutStage() {
    const W = bsec.clientWidth, H = bsec.clientHeight;
    if (W < 900) { stage.style.cssText = ''; return; }
    const pr = panel.getBoundingClientRect(), br = bsec.getBoundingClientRect();
    const free = pr.left - br.left, cx = free * .5 + W * .015;
    const iw = Math.min(free * 1.22, H * 1.5), ih = iw * IMG_R;
    stage.style.setProperty('--bw', iw.toFixed(0) + 'px');
    stage.style.setProperty('--bx', (cx - iw * .47).toFixed(0) + 'px');
    stage.style.setProperty('--by', (H * .58 - ih * .53).toFixed(0) + 'px');
  }
  addEventListener('resize', layoutStage);
  addEventListener('load', layoutStage);
  layoutStage();

  const imgs = { 0: $('img', stage) };
  function showImage(i) {
    let im = imgs[i];
    const swap = () => $$('img', stage).forEach(x => x.classList.toggle('is-on', x === im));
    if (!im) {
      im = new Image(); im.alt = ''; im.width = 2000; im.height = 1125;
      im.src = `assets/media/pod-${i}.webp`;
      imgs[i] = im; stage.append(im);
      im.decode ? im.decode().then(swap, swap) : (im.onload = swap);
    } else swap();
  }
  new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting) return;
    for (let i = 1; i < 8; i++) { const p = new Image(); p.src = `assets/media/pod-${i}.webp`; }
    ob.disconnect();
  }, { rootMargin: '100% 0px' }).observe(bsec);

  function renderAddons() {
    addonsEl.replaceChildren();
    ADDONS.forEach(a => {
      const s = a.s[st.pod], li = el('li'), b = el('button', 'ad');
      b.type = 'button';
      const txt = el('span', null, a.name); txt.append(el('small', null, s === 'na' ? 'Not available on ' + POD_NAME[st.pod] : a.d));
      const tick = el('span', 'tick');
      if (s === 'inc') {
        st.add.delete(a.id);
        b.classList.add('is-inc'); b.setAttribute('aria-disabled', 'true'); tick.textContent = 'Included';
      } else {
        tick.innerHTML = '<svg class="ico"><use href="#i-check"/></svg>';
        if (s === 'na') { st.add.delete(a.id); b.disabled = true; }
        else b.setAttribute('aria-pressed', String(st.add.has(a.id)));
      }
      b.append(txt, tick);
      b.addEventListener('click', () => {
        if (s !== 'add') return;
        st.add.has(a.id) ? st.add.delete(a.id) : st.add.add(a.id);
        b.setAttribute('aria-pressed', String(st.add.has(a.id)));
        update();
      });
      li.append(b); addonsEl.append(li);
    });
  }
  const summary = () => {
    const extras = ADDONS.filter(a => st.add.has(a.id)).map(a => a.name);
    return `${POD_NAME[st.pod]}, ${NAME[st.frame]} POD, ${NAME[st.doors]} doors, ${NAME[st.top]} countertop` +
      (extras.length ? `. Add-ons: ${extras.join(', ')}.` : '.');
  };
  function update() {
    showImage(COMBO[st.frame + st.doors + st.top]);
    $('#buildCap').textContent = `${NAME[st.frame]} POD, ${NAME[st.doors]} doors, ${NAME[st.top]} countertop`;
    $$('.opt[data-part]').forEach(o => { $('[data-val]', o).textContent = NAME[st[o.dataset.part]]; });
    $('#addonCount').textContent = st.add.size ? String(st.add.size) : '';
    $('#buildSum').textContent = summary();
  }
  $$('.opt[data-part]').forEach(o => {
    const part = o.dataset.part;
    $$('.sw', o).forEach(b => b.addEventListener('click', () => {
      st[part] = b.dataset.v;
      $$('.sw', o).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      update();
    }));
  });

  // segmented POD control with a sliding thumb
  const seg = $('#segPod'), thumb = $('.seg-thumb', seg);
  const moveThumb = () => {
    const b = $('[aria-checked="true"]', seg);
    thumb.style.width = b.offsetWidth + 'px';
    thumb.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  function setPod(key) {
    st.pod = key;
    $$('button', seg).forEach(x => x.setAttribute('aria-checked', String(x.dataset.pod === key)));
    moveThumb(); renderAddons(); update();
  }
  $$('button', seg).forEach(b => b.addEventListener('click', () => setPod(b.dataset.pod)));
  addEventListener('resize', moveThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);

  // tabs
  const tabs = $$('.bp-tabs [role="tab"]');
  const selectTab = (t) => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach(t => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const n = tabs[(tabs.indexOf(t) + 1) % tabs.length]; n.focus(); selectTab(n);
    });
  });

  // arrow keys inside radio groups
  $$('[role="radiogroup"]').forEach(g => g.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const r = $$('[role="radio"]', g), i = r.findIndex(x => x.getAttribute('aria-checked') === 'true');
    const n = r[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + r.length) % r.length];
    e.preventDefault(); n.focus(); n.click();
  }));
  renderAddons(); update(); moveThumb();

  $('#saveBuild').addEventListener('click', () => {
    $('#podSelect').value = POD_NAME[st.pod];
    $('#formBuild').hidden = false;
    $('#formBuildTxt').textContent = summary();
    $('#buildField').value = summary();
    goTo('launch');
    setTimeout(() => { const f = $('#form input[name="first_name"]'); f && f.focus({ preventScroll: true }); }, 1400);
  });

  /* ---------- forms (front end only) ---------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  $('#stayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#stayEmail'), msg = $('#stayMsg');
    if (!emailOk(inp.value.trim())) { inp.setAttribute('aria-invalid', 'true'); msg.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
    inp.setAttribute('aria-invalid', 'false');
    msg.textContent = "Thank you. We'll keep you posted on the launch.";
    e.target.reset();
  });
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, msg = $('#formMsg');
    const name = f.first_name.value.trim(), email = f.email.value.trim();
    let bad = null;
    f.first_name.setAttribute('aria-invalid', String(!name)); if (!name) bad = f.first_name;
    const eb = !emailOk(email); f.email.setAttribute('aria-invalid', String(eb)); if (eb && !bad) bad = f.email;
    if (bad) { msg.textContent = 'Please add your first name and a valid email address.'; bad.focus(); return; }
    msg.textContent = `Thank you, ${name}. You're on the list.`;
    f.reset(); $('#formBuild').hidden = true;
  });

  run();
})();
