/* NOL prelaunch v2 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 640px)').matches;

  gsap.registerPlugin(ScrollTrigger);
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  ScrollTrigger.config({ ignoreMobileResize: true });

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: id === 'top' ? 0 : -20, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    closeMenu();
    goTo(a.dataset.go);
  });

  /* ---------- nav ---------- */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  function closeMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); } }
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
  });
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      const down = y > lastY && y > window.innerHeight * 0.6;
      nav.classList.toggle('is-hidden', down && menu.hidden);
      lastY = y;
    }
  });

  /* ---------- hero: line drawing reveals into the photo ---------- */
  const photo = $('#heroPhoto'), lines = $('#heroLines'), copy = $('#heroCopy');
  if (reduce) {
    photo.style.setProperty('--rv', 120);
    lines.style.opacity = 0;
  } else {
    const intro = gsap.timeline({ delay: 0.15 });
    intro.fromTo(lines, { '--ld': 0 }, { '--ld': 115, duration: 2.2, ease: 'power2.inOut' })
         .from(copy.children, { y: 26, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, 0.2);

    const ht = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
    });
    ht.to('#heroCue', { opacity: 0, duration: 0.08 }, 0)
      .fromTo(photo, { '--rv': 0 }, { '--rv': 125, ease: 'none', duration: 0.62 }, 0.04)
      .to(lines, { opacity: 0, ease: 'none', duration: 0.22 }, 0.5)
      .to('#heroStage', { scale: 1.06, yPercent: -2, ease: 'none', duration: 1, transformOrigin: '50% 70%' }, 0)
      .to(copy, { y: -60, opacity: 0, ease: 'power1.in', duration: 0.3 }, 0.7);
  }

  /* ---------- statement pill image ---------- */
  if (!reduce) {
    gsap.fromTo('#pillImg', { width: 0 }, {
      width: '2.3em', ease: 'none',
      scrollTrigger: { trigger: '.statement-h', start: 'top 85%', end: 'top 45%', scrub: 0.6 }
    });
  }

  /* ---------- film: frames scrubbed by scroll ---------- */
  const canvas = $('#filmCanvas'), ctx = canvas.getContext('2d');
  const FRAMES = 61, frames = new Array(FRAMES);
  let current = -1, wanted = 0;
  const src = (i) => `assets/media/film/f${String(i + 1).padStart(3, '0')}.webp`;
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    current = -1; draw(wanted);
  }
  function draw(i) {
    wanted = i;
    // nearest loaded frame
    let k = i;
    while (k >= 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
    if (k < 0 || k === current) return;
    const img = frames[k], cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    current = k;
  }
  function load(i) {
    if (frames[i]) return;
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { if (i <= wanted) { current = -1; draw(wanted); } };
    im.src = src(i);
    frames[i] = im;
  }
  load(0);
  // load the rest once the page is idle
  const loadAll = () => { for (let i = 1; i < FRAMES; i++) load(i); };
  ('requestIdleCallback' in window) ? requestIdleCallback(loadAll, { timeout: 1500 }) : setTimeout(loadAll, 800);
  sizeCanvas();
  window.addEventListener('resize', () => { clearTimeout(sizeCanvas.t); sizeCanvas.t = setTimeout(sizeCanvas, 150); });

  const steps = $$('.fstep'), idx = $$('#filmIndex li'), bar = $('#filmBar');
  let stepOn = 0;
  const setStep = (n) => {
    if (n === stepOn) return;
    stepOn = n;
    steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
    idx.forEach((s, i) => s.classList.toggle('is-on', i === n));
  };
  if (reduce) {
    const show = () => draw(FRAMES - 1);
    window.addEventListener('load', () => { loadAll(); setTimeout(show, 600); });
  } else {
    ScrollTrigger.create({
      trigger: '.film', start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        draw(Math.min(FRAMES - 1, Math.round(p * (FRAMES - 1))));
        bar.style.transform = `scaleX(${p})`;
        setStep(p < 0.34 ? 0 : p < 0.67 ? 1 : 2);
      }
    });
  }

  /* ---------- range: cards carousel + details ---------- */
  const PODS = {
    premium: {
      n: 'POD 1', name: 'Premium', tag: 'Compact. Functional. Timeless.', img: 'assets/media/card-lines.webp', sketch: true,
      feat: ['Short-height enclosure', 'Manual opening', '2 cabinets', 'Sink', 'BBQ', 'Fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    signature: {
      n: 'POD 2', name: 'Signature', tag: 'More features. More moments.', img: 'assets/media/card-signature.webp',
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '3 cabinets', 'Sink, BBQ and fridge'],
      dims: [['Length', '260 cm', 'about 8 ft 6 in'], ['Kitchen', '230 cm', 'about 7 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    },
    exclusive: {
      n: 'POD 3', name: 'Exclusive', tag: 'More space. More features. More together.', img: 'assets/media/card-lines.webp', sketch: true,
      feat: ['Full-height enclosure', 'Electronic opening', 'LED lighting, white or RGB', 'Exhaust fan', '4 cabinets', 'Bluetooth speakers', 'Sink, BBQ and fridge'],
      dims: [['Length', '320 cm', 'about 10 ft 6 in'], ['Kitchen', '290 cm', 'about 9 ft 6 in'], ['Height', '235 cm', 'about 7 ft 9 in'], ['Depth', '92 cm', 'about 3 ft']]
    }
  };
  const cardsEl = $('#cards'), cards = $$('.card', cardsEl), listLinks = $$('#rangeList a');
  const prev = $('#cardsPrev'), next = $('#cardsNext');
  const cardStep = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const activeCard = () => Math.round(cardsEl.scrollLeft / cardStep());
  const setActive = (i) => listLinks.forEach((a, k) => a.classList.toggle('is-on', k === i));
  const updNav = () => {
    const max = cardsEl.scrollWidth - cardsEl.clientWidth - 4;
    prev.disabled = cardsEl.scrollLeft <= 4;
    next.disabled = cardsEl.scrollLeft >= max;
    if (max > 4) setActive(activeCard());
  };
  prev.addEventListener('click', () => cardsEl.scrollBy({ left: -cardStep(), behavior: 'smooth' }));
  next.addEventListener('click', () => cardsEl.scrollBy({ left: cardStep(), behavior: 'smooth' }));
  cardsEl.addEventListener('scroll', updNav, { passive: true });
  window.addEventListener('resize', updNav);
  updNav(); setActive(1);
  cards.forEach((c, i) => c.addEventListener('mouseenter', () => setActive(i)));
  listLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const i = +a.dataset.card;
    cardsEl.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' });
    setActive(i);
  }));

  const drawer = $('#drawer'), drawerBody = $('#drawerBody');
  function openDrawer(key) {
    const p = PODS[key];
    drawerBody.innerHTML = '';
    const fig = document.createElement('div');
    fig.className = 'drawer-img' + (p.sketch ? ' is-sketch' : '');
    const im = document.createElement('img'); im.src = p.img; im.alt = p.name + ' POD';
    fig.append(im);
    const c = document.createElement('div'); c.className = 'drawer-c';
    const n = document.createElement('p'); n.className = 'num'; n.textContent = p.n + (p.sketch ? ' · Photo coming soon' : '');
    const h = document.createElement('h3'); h.id = 'drawerTitle'; h.textContent = p.name;
    const t = document.createElement('p'); t.className = 'tagline'; t.textContent = p.tag;
    const ul = document.createElement('ul'); ul.className = 'feat';
    p.feat.forEach(f => { const li = document.createElement('li'); li.textContent = f; ul.append(li); });
    const dl = document.createElement('dl'); dl.className = 'dims';
    p.dims.forEach(([k, v, s]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      const sm = document.createElement('small'); sm.textContent = s; dd.append(sm);
      d.append(dt, dd); dl.append(d);
    });
    const cta = document.createElement('a'); cta.href = '#launch'; cta.className = 'pill pill-dark';
    cta.textContent = 'Get first access to ' + p.name;
    cta.addEventListener('click', (e) => { e.preventDefault(); $('#podSelect').value = p.name; closeDrawer(); setTimeout(() => goTo('launch'), 350); });
    const note = document.createElement('p'); note.className = 'fine';
    note.textContent = 'Dimensions are approximate. Final specifications and pricing will be published at launch.';
    c.append(n, h, t, ul, dl, cta, note);
    drawerBody.append(fig, c);
    drawer.showModal();
    lenis && lenis.stop();
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-in')));
  }
  function closeDrawer() {
    drawer.classList.remove('is-in');
    setTimeout(() => { drawer.close(); lenis && lenis.start(); }, reduce ? 0 : 450);
  }
  $$('[data-details]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.details)));
  $('#drawerClose').addEventListener('click', closeDrawer);
  drawer.addEventListener('cancel', (e) => { e.preventDefault(); closeDrawer(); });
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });

  /* ---------- customiser ---------- */
  // image index by POD color / doors / countertop (g = Anthracite Grey, w = White)
  const COMBO = { gwg: 0, ggg: 1, gww: 2, ggw: 3, www: 4, wwg: 5, wgg: 6, wgw: 7 };
  const NAME = { g: 'Anthracite Grey', w: 'White' };
  const ADDONS = [
    { id: 'zip', name: 'Zip screen', d: 'Closes the front of the POD in place of the roof door.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'ledw', name: 'LED kit, warm white', d: 'Included on Signature and Exclusive.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'ledrgb', name: 'LED kit, RGB', d: 'Included on Signature and Exclusive.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'open', name: 'Electronic opening', d: 'Upgrade for Premium. Included on Signature and Exclusive.', s: { premium: 'add', signature: 'inc', exclusive: 'inc' } },
    { id: 'spk', name: 'Speaker kit', d: 'Bluetooth speakers. Included on Exclusive.', s: { premium: 'na', signature: 'add', exclusive: 'inc' } },
    { id: 'tools', name: 'BBQ tool kit', d: 'The tools for the grill, in a case.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'lamp', name: 'Solar lamp', d: 'Lantern light with no wiring.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'plant', name: 'Faux plant', d: 'Green that never needs watering.', s: { premium: 'add', signature: 'add', exclusive: 'add' } },
    { id: 'mat', name: 'Soft working mat', d: 'A forgiving surface for prep.', s: { premium: 'add', signature: 'add', exclusive: 'add' } }
  ];
  const POD_NAME = { premium: 'Premium', signature: 'Signature', exclusive: 'Exclusive' };
  const st = { pod: 'signature', frame: 'g', doors: 'w', top: 'g', add: new Set() };
  const stack = $('#buildStack'), addonsEl = $('#addons');
  const desc = document.createElement('p'); desc.className = 'ad-desc'; desc.setAttribute('aria-live', 'polite');
  addonsEl.after(desc);

  const imgs = { 0: $('img', stack) };
  function showImage(i) {
    let im = imgs[i];
    const swap = () => $$('img', stack).forEach(x => x.classList.toggle('is-on', x === im));
    if (!im) {
      im = new Image(); im.alt = ''; im.dataset.i = i; im.width = 1800; im.height = 1005;
      im.src = `assets/media/pod-${i}.webp`;
      imgs[i] = im; stack.append(im);
      im.decode ? im.decode().then(swap, swap) : (im.onload = swap);
    } else swap();
  }
  const preloadColours = () => { for (let i = 1; i < 8; i++) { const p = new Image(); p.src = `assets/media/pod-${i}.webp`; } };
  ScrollTrigger.create({ trigger: '#build', start: 'top 160%', once: true, onEnter: preloadColours });

  function renderAddons() {
    addonsEl.innerHTML = '';
    ADDONS.forEach(a => {
      const s = a.s[st.pod];
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ad'; b.dataset.id = a.id;
      b.textContent = a.name;
      if (s === 'inc') {
        st.add.delete(a.id);
        b.classList.add('is-inc'); b.setAttribute('aria-disabled', 'true');
        const em = document.createElement('em'); em.textContent = 'Included'; b.append(' ', em);
      } else if (s === 'na') {
        st.add.delete(a.id);
        b.disabled = true; b.title = 'Not available on ' + POD_NAME[st.pod];
      } else {
        b.setAttribute('aria-pressed', String(st.add.has(a.id)));
      }
      b.addEventListener('mouseenter', () => { desc.textContent = a.d; });
      b.addEventListener('focus', () => { desc.textContent = a.d; });
      b.addEventListener('click', () => {
        if (s !== 'add') { desc.textContent = s === 'inc' ? `${a.name} is included on ${POD_NAME[st.pod]}.` : a.d; return; }
        st.add.has(a.id) ? st.add.delete(a.id) : st.add.add(a.id);
        b.setAttribute('aria-pressed', String(st.add.has(a.id)));
        desc.textContent = a.d;
        update();
      });
      li.append(b); addonsEl.append(li);
    });
  }
  function summary() {
    const extras = ADDONS.filter(a => st.add.has(a.id)).map(a => a.name);
    return `${POD_NAME[st.pod]}, ${NAME[st.frame]} POD, ${NAME[st.doors]} doors, ${NAME[st.top]} countertop` +
      (extras.length ? `. Add-ons: ${extras.join(', ')}.` : '.');
  }
  function update() {
    showImage(COMBO[st.frame + st.doors + st.top]);
    $('#buildCap').textContent = `${NAME[st.frame]} POD, ${NAME[st.doors]} doors, ${NAME[st.top]} countertop`;
    $$('.opt[data-part]').forEach(o => { $('[data-val]', o).textContent = NAME[st[o.dataset.part]]; });
    const n = st.add.size;
    $('#addonCount').textContent = n ? `${n} selected` : 'None selected';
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
  $$('#segPod button').forEach(b => b.addEventListener('click', () => {
    st.pod = b.dataset.pod;
    $$('#segPod button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    renderAddons(); update();
  }));
  // arrow keys inside radio groups
  $$('[role="radiogroup"]').forEach(g => g.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const r = $$('[role="radio"]', g), i = r.findIndex(x => x.getAttribute('aria-checked') === 'true');
    const n = r[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + r.length) % r.length];
    e.preventDefault(); n.focus(); n.click();
  }));
  renderAddons(); update();

  $('#saveBuild').addEventListener('click', () => {
    $('#podSelect').value = POD_NAME[st.pod];
    $('#formBuild').hidden = false;
    $('#formBuildTxt').textContent = summary();
    $('#buildField').value = summary();
    goTo('launch');
    setTimeout(() => { const f = $('#form input[name="first_name"]'); f && f.focus({ preventScroll: true }); }, 1400);
  });

  /* ---------- north: card grows to full screen ---------- */
  if (!reduce) {
    const start = () => mobile() ? 'inset(18vh 6vw round 24px)' : 'inset(14vh 14vw round 32px)';
    const nt = gsap.timeline({
      scrollTrigger: { trigger: '.north', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true }
    });
    nt.fromTo('#northFrame', { clipPath: start }, { clipPath: 'inset(0vh 0vw round 0px)', ease: 'none', duration: 0.6 }, 0)
      .fromTo('#northFrame img', { scale: 1.15 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo('#northCopy', { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.3 }, 0.35);
  }

  /* ---------- reveals ---------- */
  if (!reduce) {
    ScrollTrigger.batch('[data-rv]', {
      start: 'top 88%', once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, overwrite: true })
    });
    gsap.from('#tbl tbody tr', {
      opacity: 0, y: 16, duration: 0.7, ease: 'power2.out', stagger: 0.06,
      scrollTrigger: { trigger: '#tbl', start: 'top 80%', once: true }
    });
    gsap.from('.cards .card', {
      opacity: 0, y: 60, duration: 1.1, ease: 'power3.out', stagger: 0.12,
      scrollTrigger: { trigger: '#cards', start: 'top 85%', once: true }
    });
  }

  /* ---------- forms (front end only) ---------- */
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  $('#stayForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#stayEmail'), msg = $('#stayMsg');
    if (!emailOk(inp.value.trim())) { inp.setAttribute('aria-invalid', 'true'); msg.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
    inp.removeAttribute('aria-invalid');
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

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
