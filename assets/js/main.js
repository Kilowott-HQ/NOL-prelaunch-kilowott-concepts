/* NOL prelaunch. Plain scroll-driven animation, Lenis for smooth scrolling. */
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
  const scrollToY = (y, dur = 1.4) => {
    if (lenis) lenis.scrollTo(y, { duration: dur });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    scrollToY(id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY - hdH());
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

  /* ---------- scroll loop ---------- */
  const updaters = [];
  let ticking = false;
  const run = () => { ticking = false; updaters.forEach(f => f()); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  // progress of a tall section whose child is pinned below the header
  const pinSpan = (sec) => sec.offsetHeight - (innerHeight - hdH());
  const pinProgress = (sec) => {
    const r = sec.getBoundingClientRect(), span = pinSpan(sec);
    return span > 0 ? clamp((hdH() - r.top) / span) : 0;
  };
  const scrollToProgress = (sec, q) => scrollToY(sec.getBoundingClientRect().top + scrollY - hdH() + q * pinSpan(sec), 1.2);

  // split text into words that rise in from a mask
  const splitWords = (el, start = 0) => {
    let i = start;
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'wd';
        const k = document.createElement('i'); k.textContent = part; k.style.setProperty('--i', i++);
        w.append(k); frag.append(w);
      });
      n.replaceWith(frag);
    });
    return i;
  };

  /* ---------- intro: words and image pills sharpen out of a blur one by one, with the scroll ---------- */
  (() => {
    const h = $('#introH'), words = [];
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
    const vid = $('video', h);
    if (vid && !reduce) new IntersectionObserver(en => { en[0].isIntersecting ? vid.play().catch(() => {}) : vid.pause(); }).observe(vid);
    // every word and image pill sharpens out of a blur in reading order, once the line is in view
    const items = $$('.w, .inl', h);
    if (reduce) return;
    // Scroll sets how far the reveal should be, but the reveal itself moves at a calm, capped pace:
    // however fast someone scrolls, words never come in quicker than RATE per second.
    const N = items.length, SOFT = 4, RATE = 6.5;
    let target = 0, cur = 0, lastT = 0, raf = 0, drawn = -1;
    const draw = () => {
      if (Math.abs(cur - drawn) < .002) return; drawn = cur;
      items.forEach((it, i) => {
        const t = clamp((cur - i) / SOFT), e = t * t * (3 - 2 * t);
        it.style.opacity = e.toFixed(3);
        it.style.filter = e >= 1 ? 'none' : `blur(${(16 * (1 - e)).toFixed(2)}px)`;
        it.style.transform = e >= 1 ? 'none' : `translateY(${(.14 * (1 - e)).toFixed(3)}em)`;
      });
    };
    const tick = (now) => {
      raf = 0;
      const dt = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
      const d = target - cur;
      // ease toward the target, but never faster than RATE items a second (a little quicker when going back)
      const max = (d > 0 ? RATE : RATE * 1.6) * dt, step = d * (1 - Math.exp(-dt * 3));
      cur += Math.sign(d) * Math.min(Math.abs(step) + .02 * dt, max, Math.abs(d));
      draw();
      if (Math.abs(target - cur) > .001) raf = requestAnimationFrame(tick); else lastT = 0;
    };
    const update = () => {
      const r = h.getBoundingClientRect(), vh = innerHeight;
      // starts as the line enters the lower part of the screen, fully revealed once its top is about a fifth down
      const p = clamp((vh * .92 - r.top) / (vh * .7));
      const t = p * (N + SOFT);
      if (t !== target) { target = t; if (!raf) raf = requestAnimationFrame(tick); }
    };
    draw();
    updaters.push(update); update();
  })();

  /* ---------- the POD: blueprint draws, photo fades in, grows full screen, feature tour ---------- */
  (() => {
    const sec = $('#pod'), pin = $('.show-pin', sec), head = $('.show-head', sec), media = $('#showMedia'), art = $('#showArt');
    const sketch = $('.show-sketch', sec), groups = $$('.show-sketch g[data-g]', sec), txt = $('.sk-txt', sec);
    const photo = $('.show-photo', sec), spot = $('#showSpot'), shade = $('.show-shade', sec);
    const tour = $('#tour'), items = $$('.tour-i', tour), bars = $$('.tour-bar i', tour), end = $('#showEnd'), endLink = $('a', end);
    const IW = 1264, IH = 848;
    // the wide photo around the drawing, in drawing units (it extends past the drawing on every side)
    const PX = -.3181 * IW, PY = -.1139 * IH, PW = 1.6205 * IW, PH = 1.3586 * IH;
    // feature spots in drawing units: roof, sink, BBQ, fridge
    const SPOTS = [{ fx: 622, fy: 246, s: 1.35 }, { fx: 320, fy: 543, s: 1.55 }, { fx: 684, fy: 543, s: 1.45 }, { fx: 924, fy: 691, s: 1.5 }];
    const DRAW = [[.02, .09], [.06, .13], [.09, .17], [.13, .21], [.17, .23]], WIPE = [.25, .4];
    // after the reveal the whole unit slides beside the tour card (no zoom); the card stays up until FEND
    const SLIDE = [.38, .46], F0 = .44, FEND = 2, HOLD = .7;
    // the unit itself (roof to base) in drawing units
    const U = { x0: 195, x1: 1052, y0: 212, y1: 818 };
    let L = {};
    function measure() {
      const W = pin.clientWidth, H = pin.clientHeight;
      const zone = head.offsetTop + head.offsetHeight + 20, aw = W * .9, ah = H - zone - 20;
      // the drawing with its labels spans x 90-1250 and y 135-890 in drawing units
      const u = Math.min(aw / 1160, ah / 755);
      L = { W, H, u, x: W / 2 - 670 * u, y: zone + ah / 2 - 512 * u, w: IW * u, h: IH * u, mob: W < 900 };
      // free space for the unit: right of the card on desktop, above it on phones
      L.r0 = L.mob ? 0 : tour.offsetLeft + tour.offsetWidth + 32;
      L.r1 = L.mob ? W : W - Math.max(24, tour.offsetLeft);
      // on phones the title sits just above the card, and the unit fills the space above both
      end.style.bottom = L.mob ? (H - tour.offsetTop + 18) + 'px' : '';
      L.b1 = L.mob ? tour.offsetTop - end.offsetHeight - 36 : H;
      update();
    }
    let active = -1;
    // Scrolling never zooms. Once the photo is in, the unit sits beside the tour card;
    // clicking a feature zooms to it, clicking it again (or leaving) zooms back out.
    let sel = -1, cur = null, lastT = 0, raf = 0;
    const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
    function update() {
      // the reveal keeps its pace; the last stretch of the section is a hold with the card and title up
      const stat = sec.classList.contains('static'), q = stat ? 1 : pinProgress(sec) * HOLD;
      if (!stat && (q < F0 - .03 || q > FEND + .03)) sel = -1;
      groups.forEach((g, i) => g.style.setProperty('--d', (1 - ease(DRAW[i][0], DRAW[i][1], q)).toFixed(4)));
      txt.style.opacity = (ease(.18, .23, q) * (1 - ease(.27, .32, q))).toFixed(3);
      const ht = ease(.24, .3, q);
      head.style.opacity = (1 - ht).toFixed(3); head.style.transform = `translateY(${(-20 * ht).toFixed(1)}px)`;
      // reveal the photo
      const wp = ease(WIPE[0], WIPE[1], q);
      // smooth crossfade: the photo develops out of the drawing (fade + soft focus), the lines dissolve
      photo.style.opacity = wp.toFixed(3);
      photo.style.filter = wp > 0 && wp < 1 ? `blur(${(6 * (1 - wp)).toFixed(2)}px) saturate(${(.6 + .4 * wp).toFixed(2)})` : 'none';
      sketch.style.opacity = (1 - ease(.25, 1, wp)).toFixed(3);
      // no frame: the media layer is always the full pin, and the drawing sits exactly where the kitchen is in the photo
      const mw = L.W, mh = L.H;
      media.style.left = '0px'; media.style.top = '0px';
      media.style.width = mw + 'px'; media.style.height = mh + 'px';
      // base scale: the whole photo fills the screen on desktop; on phones the drawing fits the width
      const k = L.mob ? mw * .92 / IW : Math.max(mw / PW, mh / PH);
      const aw = IW * k, ah = IH * k;
      // camera: fx/fy is the drawing point placed at screen point X/Y, s the zoom on top of k
      const centre = { fx: PX + PW / 2, fy: PY + PH / 2, s: 1, X: mw / 2, Y: mh / 2 };
      const rw = L.r1 - L.r0, rh = L.b1;
      // desktop never zooms out past cover, so no sage bars show above or below the photo
      const fit = L.mob ? Math.min(1, rw * .94 / ((U.x1 - U.x0) * k), rh * .9 / ((U.y1 - U.y0) * k)) : 1;
      const side = { fx: (U.x0 + U.x1) / 2, fy: (U.y0 + U.y1) / 2, s: fit, X: (L.r0 + L.r1) / 2, Y: rh * (L.mob ? .5 : .54) };
      const sl = stat ? 1 : ease(SLIDE[0], SLIDE[1], q);
      const base = sel >= 0 ? { fx: SPOTS[sel].fx, fy: SPOTS[sel].fy, s: SPOTS[sel].s, X: side.X, Y: L.mob ? rh * .5 : mh * .5 }
        : { fx: mix(centre.fx, side.fx, sl), fy: mix(centre.fy, side.fy, sl), s: mix(1, side.s, sl), X: mix(centre.X, side.X, sl), Y: mix(centre.Y, side.Y, sl) };
      const KEYS = ['fx', 'fy', 's', 'X', 'Y'];
      const now = performance.now(), dt = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
      if (!cur) cur = { ...base };
      else { const a = 1 - Math.exp(-dt * 6); for (const key of KEYS) cur[key] += (base[key] - cur[key]) * a; }
      const moving = KEYS.some(key => Math.abs(base[key] - cur[key]) > (key === 's' ? .002 : .3));
      if (moving) kick(); else Object.assign(cur, base);
      const cam = cur;
      const sc = L.mob ? 1 + (cam.s - 1) * 3.2 : cam.s;
      let tx = cam.X - sc * cam.fx * k, ty = cam.Y - sc * cam.fy * k;
      // keep the photo covering the screen where it is big enough; where it is not, keep it inside the screen
      const fitIn = (t, size, view, p0, len) => {
        const lo = view - sc * (p0 + len) * k, hi = -sc * p0 * k;
        return size >= view ? Math.min(hi, Math.max(lo, t)) : Math.min(lo, Math.max(hi, t));
      };
      tx = fitIn(tx, sc * PW * k, mw, PX, PW);
      // on phones the card covers the bottom, so the photo only needs to reach the card
      ty = fitIn(ty, sc * PH * k, L.mob ? L.b1 + 24 : mh, PY, PH);
      const ax = 0, ay = 0;
      art.style.left = '0px'; art.style.top = '0px';
      art.style.width = aw.toFixed(1) + 'px'; art.style.height = ah.toFixed(1) + 'px';
      art.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      sketch.style.strokeWidth = (1.4 * IW / (aw * sc)).toFixed(3);
      // tour
      const tv = stat ? 0 : ease(F0 - .03, F0, q) * (1 - ease(FEND, FEND + .03, q));
      tour.style.opacity = tv.toFixed(3);
      tour.style.transform = L.mob ? `translateY(${(20 * (1 - tv)).toFixed(1)}px)` : `translateY(calc(-50% + ${(20 * (1 - tv)).toFixed(1)}px))`;
      tour.classList.toggle('on', tv > .5);
      shade.style.opacity = Math.max(tv, ease(FEND + .03, FEND + .07, q)).toFixed(3);
      if (sel !== active) { active = sel; items.forEach((el, k2) => el.classList.toggle('on', k2 === sel)); }
      bars.forEach((b, k2) => b.style.transform = `scaleX(${k2 === sel ? 1 : 0})`);
      // hotspot on the chosen feature, once the camera has arrived
      const sp = SPOTS[Math.max(0, sel)], arrive = sel >= 0 && !moving ? tv : 0;
      spot.style.left = (tx + sc * sp.fx * k).toFixed(1) + 'px';
      spot.style.top = (ty + sc * sp.fy * k).toFixed(1) + 'px';
      spot.style.opacity = arrive.toFixed(3);
      // end
      // the title and the link come in word by word with the card (CSS does the timing)
      const shown = stat || tv > .5;
      if (shown !== end.classList.contains('on')) { end.classList.toggle('on', shown); endLink.tabIndex = shown ? 0 : -1; }
    }
    $$('button', tour).forEach(b => b.addEventListener('click', () => {
      const n = +b.dataset.spot;
      sel = sel === n ? -1 : n; kick();
    }));
    // wrap each word of the end title so it can fade in on its own
    let wi = 0;
    $$('.show-end-k, .show-end-h', end).forEach(p => {
      const words = p.textContent.trim().split(/\s+/);
      p.replaceChildren(...words.flatMap((w, j) => { const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; sp.style.setProperty('--i', wi++); return j ? [' ', sp] : [sp]; }));
    });
    endLink.classList.add('w'); endLink.style.setProperty('--i', wi + 1);
    if (reduce) sec.classList.add('static'); else updaters.push(update);
    addEventListener('resize', measure);
    addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  })();

  /* ---------- film: frames scrubbed by scroll, text swaps word by word ---------- */
  (() => {
    const sec = $('#film');
    if (!sec) return;
    const canvas = $('#filmCanvas'), ctx = canvas.getContext('2d');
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

    const steps = $$('.fstep', sec), idx = $$('#filmIndex li'), segs = $$('#filmIndex span i');
    steps.forEach(st => { const n = splitWords($('h2', st)); splitWords($('p', st), n + 2); });
    let on = 0;
    const setStep = (n) => {
      if (n === on) return;
      const prev = steps[on];
      prev.classList.remove('is-on'); prev.classList.add('was');
      clearTimeout(prev._t); prev._t = setTimeout(() => prev.classList.remove("was"), 360);
      steps[n].classList.remove('was'); steps[n].classList.add('is-on');
      idx.forEach((s, i) => s.classList.toggle('is-on', i === n));
      on = n;
    };
    const update = () => {
      const p = pinProgress(sec);
      draw(Math.min(FRAMES - 1, Math.round(p * (FRAMES - 1))));
      segs.forEach((s, i) => s.style.transform = `scaleX(${clamp(p * 3 - i).toFixed(3)})`);
      // a little hysteresis so the text never flickers on a boundary
      const t = [.34, .67], c = on;
      let n = c;
      if (c === 0 && p > t[0] + .01) n = p > t[1] + .01 ? 2 : 1;
      else if (c === 1 && (p < t[0] - .01 || p > t[1] + .01)) n = p < t[0] ? 0 : 2;
      else if (c === 2 && p < t[1] - .01) n = p < t[0] - .01 ? 0 : 1;
      setStep(n);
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

  /* ---------- POD data ---------- */
  const PODS = {
    premium: {
      n: 'POD 1', name: 'Premium', tag: 'Compact. Functional. Timeless.', img: 'assets/media/range-premium.webp?v=m1221d',
      specs: ['260 cm', 'Short height', 'Manual roof', '2 cabinets'],
      feat: ['Short-height enclosure', 'Manual opening', '2 cabinets', 'Sink', 'BBQ', 'Fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    signature: {
      n: 'POD 2', name: 'Signature', tag: 'More features. More moments.', img: 'assets/media/range-signature.webp?v=m1221d',
      specs: ['260 cm', 'Full height', 'Electronic roof', 'LED', '3 cabinets'],
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '3 cabinets', 'Sink, BBQ and fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    exclusive: {
      n: 'POD 3', name: 'Exclusive', tag: 'More space. More features. More together.', img: 'assets/media/range-exclusive.webp?v=m1221d',
      specs: ['320 cm', 'Full height', 'Electronic roof', 'Speakers', '4 cabinets'],
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '4 cabinets', 'Bluetooth speakers', 'Sink, BBQ and fridge'],
      dims: [['Length', '320 cm', 'about 10 ft 6 in'], ['Kitchen', '290 cm', 'about 9 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    }
  };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- range details drawer ---------- */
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
  const NAME = { g: 'Anthracite Grey', w: 'White' };
  const ADDONS = [
    { id: 'zip', name: 'Zip screen', d: 'Closes the front of the POD.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'ledw', name: 'LED kit, warm white', d: 'Soft light under the roof.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'ledrgb', name: 'LED kit, RGB', d: 'Light in any color.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'open', name: 'Electronic opening', d: 'The roof opens at a touch.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'spk', name: 'Speaker kit', d: 'Bluetooth speakers under the roof.', s: { premium: 'na', signature: 'add', exclusive: 'inc' } },
    { id: 'tools', name: 'BBQ tool kit', d: 'The tools for the grill, in a case.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'lamp', name: 'Solar lamp', d: 'Lantern light with no wiring.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'plant', name: 'Faux plant', d: 'Green that never needs watering.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'mat', name: 'Soft working mat', d: 'A forgiving surface for prep.', s: { premium: 'add', signature: 'add', exclusive: 'add' } }
  ];
  // where each add-on sits on each POD, in pixels of the 2400x1340 renders
  const SPOT = {
    premium:   { zip: [1192, 427], ledw: [930, 472], ledrgb: [1440, 472], open: [1747, 547], tools: [1005, 780], lamp: [1590, 777], plant: [540, 1080], mat: [1200, 1185] },
    signature: { zip: [1222, 262], ledw: [975, 390], ledrgb: [1485, 390], open: [1747, 450], spk: [750, 420], tools: [982, 792], lamp: [1680, 792], plant: [547, 1080], mat: [1222, 1185] },
    exclusive: { zip: [1200, 305], ledw: [795, 412], ledrgb: [1575, 412], open: [1875, 480], spk: [687, 397], tools: [945, 783], lamp: [1785, 783], plant: [420, 1095], mat: [1200, 1185] }
  };
  const st = { pod: 'premium', frame: 'g', doors: 'w', top: 'g', add: new Set() };
  const bsec = $('#build'), stage = $('#buildStage'), panel = $('#buildPanel'), addonsEl = $('#addons');
  const IMG_R = 1340 / 2400;
  const srcFor = () => `assets/media/build/${st.pod}-${st.frame}${st.doors}${st.top}.webp?v=m1221d`;

  // each POD's outline inside its render (left, right, top as fractions); the bottom is .858 for all
  const UNIT = { premium: [.238, .755, .303], signature: [.252, .768, .185], exclusive: [.18, .816, .216] };
  // place the photo in the free space left of the panel, standing just above the add-on strip,
  // either below the heading or beside it, whichever lets the POD be bigger
  function layoutStage() {
    const view = $('.build-view', bsec);
    if (innerWidth <= 900) { stage.removeAttribute('style'); view.style.height = ''; return; }
    view.style.height = '';
    const box = view.getBoundingClientRect(), hb = $('.build-head', bsec).getBoundingClientRect();
    const free = box.width, headB = hb.bottom - box.top + 18, headR = hb.right - box.left + 24;
    // leave clear air around the POD: 7% of the width each side, and a gap from the heading
    const pad = Math.max(48, free * .07);
    // A: below the heading, centred; B: beside the heading, full height. Use whichever is bigger.
    const fit = (pod, floor) => {
      const [ul, ur, ut] = UNIT[pod], uw = ur - ul, rise = .87 - ut;
      const iwA = Math.min((free - 2 * pad) / uw, (floor - headB - 12) / rise / IMG_R);
      const iwB = Math.min((free - headR - 2 * pad) / uw, (floor - 48) / rise / IMG_R);
      const useB = iwB > iwA, iw = (useB ? iwB : iwA) * .84;
      return { ul, ur, ut, rise, useB, iw, ih: iw * IMG_R };
    };
    // the frame is only as tall as the heading and the tallest POD need, so wide screens get no empty bands;
    // the same height for every POD keeps the frame still when switching
    const gap = Math.max(40, Math.min(72, free * .05));
    let floor = box.height - 56;
    const need = Math.max(...[st.pod].map(p => { const r = fit(p, floor); return r.useB ? box.height : headB + r.ih * r.rise + 2 * gap; }));
    if (need < box.height - 8) { view.style.height = need.toFixed(0) + 'px'; floor = need - gap; }
    const r = fit(st.pod, floor), { iw, ih } = r;
    const cx = r.useB ? (headR + free) / 2 : free / 2;
    stage.style.setProperty('--bw', iw.toFixed(0) + 'px');
    stage.style.setProperty('--bx', (cx - iw * (r.ul + r.ur) / 2).toFixed(0) + 'px');
    // option A: centre the POD in the space under the heading rather than resting it on the floor
    const by = r.useB ? floor - ih * .87 : Math.min(floor - ih * .87, headB + (floor - headB - ih * r.rise) / 2 - ih * r.ut);
    stage.style.setProperty('--by', by.toFixed(0) + 'px');
  }
  addEventListener('resize', layoutStage);
  addEventListener('load', layoutStage);
  layoutStage();

  const imgs = {};
  imgs[srcFor()] = $('img', stage);
  function showImage() {
    const src = srcFor();
    let im = imgs[src];
    const swap = () => { if (srcFor() === src) $$('img', stage).forEach(x => x.classList.toggle('is-on', x === im)); };
    if (!im) {
      im = new Image(); im.alt = ''; im.width = 2400; im.height = 1340; im.src = src;
      imgs[src] = im; stage.append(im);
      im.decode ? im.decode().then(swap, swap) : (im.onload = swap);
    } else swap();
  }
  // warm the cache for the current POD's colours once the section is near
  const preload = (pod) => ['ggg', 'gwg', 'gww', 'ggw', 'www', 'wwg', 'wgg', 'wgw'].forEach(c => { const p = new Image(); p.src = `assets/media/build/${pod}-${c}.webp?v=m1221d`; });
  new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { preload(st.pod); ob.disconnect(); } }, { rootMargin: '100% 0px' }).observe(bsec);

  const marks = $('#buildMarks'), mk = {};
  let flashT;
  function renderMarks() {
    if (!marks) return;
    marks.replaceChildren();
    ADDONS.forEach(a => {
      const p = SPOT[st.pod][a.id];
      if (!p || a.s[st.pod] === 'na') return;
      const m = el('span', 'mk');
      m.style.left = (p[0] / 24).toFixed(2) + '%'; m.style.top = (p[1] / 13.4).toFixed(2) + '%';
      m.append(el('i'), el('b', null, a.name));
      marks.append(m); mk[a.id] = m;
    });
    syncMarks();
  }
  // a dot stays on every chosen or included add-on; the one in focus gets a ring and its name
  function syncMarks() {
    ADDONS.forEach(a => { const m = mk[a.id]; if (m && m.isConnected) m.classList.toggle('on', st.add.has(a.id) || a.s[st.pod] === 'inc'); });
  }
  function hot(id, on) {
    Object.entries(mk).forEach(([k, m]) => m.classList.toggle('hot', on && k === id));
    $$('.ad', addonsEl).forEach(b => b.classList.toggle('is-hot', on && b.dataset.id === id));
  }
  function renderAddons() {
    if (!addonsEl) return;
    addonsEl.replaceChildren();
    ADDONS.forEach(a => {
      const s = a.s[st.pod], li = el('li'), b = el('button', 'ad');
      b.type = 'button'; b.dataset.id = a.id;
      const im = el('img'); im.src = `assets/media/addons/${a.id}.webp?v=m1221d`; im.alt = ''; im.loading = 'lazy'; im.width = 300; im.height = 300;
      const txt = el('span', null, a.name); txt.append(el('small', null, s === 'na' ? 'Not on ' + PODS[st.pod].name : s === 'inc' ? 'Included' : a.d));
      const tick = el('span', 'tick');
      if (s === 'inc') {
        st.add.delete(a.id);
        b.classList.add('is-inc'); b.setAttribute('aria-disabled', 'true'); tick.textContent = 'Included';
        txt.lastChild.textContent = a.d;
      } else {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'ico');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use'); use.setAttribute('href', '#i-check');
        svg.append(use); tick.append(svg);
        if (s === 'na') { st.add.delete(a.id); b.disabled = true; }
        else b.setAttribute('aria-pressed', String(st.add.has(a.id)));
      }
      b.append(im, txt, tick);
      if (s !== 'na') {
        b.addEventListener('pointerenter', () => { clearTimeout(flashT); hot(a.id, true); });
        b.addEventListener('pointerleave', () => hot(a.id, false));
        b.addEventListener('focus', () => hot(a.id, true));
        b.addEventListener('blur', () => hot(a.id, false));
      }
      b.addEventListener('click', () => {
        if (s !== 'add') return;
        st.add.has(a.id) ? st.add.delete(a.id) : st.add.add(a.id);
        b.setAttribute('aria-pressed', String(st.add.has(a.id)));
        update();
        // on touch there is no hover, so show the spot for a moment
        hot(a.id, true); clearTimeout(flashT);
        if (!b.matches(':hover')) flashT = setTimeout(() => hot(a.id, false), 1800);
      });
      li.append(b); addonsEl.append(li);
    });
    renderMarks();
  }
  const summary = () => {
    const extras = ADDONS.filter(a => st.add.has(a.id)).map(a => a.name);
    return `${PODS[st.pod].name}, ${NAME[st.frame]} POD, ${NAME[st.doors]} doors` +
      (extras.length ? `. Add-ons: ${extras.join(', ')}.` : '.');
  };
  function update() {
    showImage();
    $$('.opt[data-part]').forEach(o => { $('[data-val]', o).textContent = NAME[st[o.dataset.part]]; });
    if ($('#addonCount')) $('#addonCount').textContent = st.add.size ? String(st.add.size) : '';
    syncMarks();
    $('#buildSum').textContent = summary();
  }
  function renderPodInfo() {
    const p = PODS[st.pod];
    $('#buildTag').textContent = p.tag;
    const ul = $('#buildSpecs'); ul.replaceChildren(); p.specs.forEach(s => ul.append(el('li', null, s)));
  }
  $$('.opt[data-part]').forEach(o => {
    const part = o.dataset.part;
    $$('.sw', o).forEach(b => b.addEventListener('click', () => {
      st[part] = b.dataset.v;
      $$('.sw', o).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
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
    $$('button', seg).forEach(x => { const on = x.dataset.pod === key; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
    moveThumb(); renderPodInfo(); renderAddons(); update(); preload(key); layoutStage();
  }
  $$('button', seg).forEach(b => b.addEventListener('click', () => setPod(b.dataset.pod)));
  addEventListener('resize', moveThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);

  // arrow keys inside radio groups
  $$('[role="radiogroup"]').forEach(g => g.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const r = $$('[role="radio"]', g), i = r.findIndex(x => x.getAttribute('aria-checked') === 'true');
    const n = r[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + r.length) % r.length];
    e.preventDefault(); n.focus(); n.click();
  }));
  renderPodInfo(); renderAddons(); update(); moveThumb();

  $('#saveBuild').addEventListener('click', () => {
    $('#podSelect').value = PODS[st.pod].name;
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
