/* NOL prelaunch: scroll choreography.
   One master timeline, scrubbed by the long #world section, animates the camera (S),
   the three PODs (P) and the text beats. Everything after #world is ordinary page. */
import { createWorld } from './scene/world.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gsap = window.gsap, ST = window.ScrollTrigger;
gsap.registerPlugin(ST);
ST.config({ ignoreMobileResize: true });

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 980;
const root = document.documentElement;
if (reduce) root.classList.add('no-motion');

const bar = $('#loaderBar');
const progress = (k) => { bar.style.transform = `scaleX(${k})`; };
progress(.25);

/* ---------- Smooth scroll ---------- */
let lenis = null;
if (!reduce && window.Lenis){
  lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .9, touchMultiplier: 1.4 });
  lenis.on('scroll', ST.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (y, quick) => lenis ? lenis.scrollTo(y, { duration: quick ? .01 : 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) }) : scrollTo_(y);
const scrollTo_ = (y) => window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });

/* ---------- 3D world ---------- */
let W = null;
try { W = createWorld($('#gl'), { small: small(), reduce }); }
catch (e){ console.warn('WebGL unavailable', e); root.classList.add('no-webgl'); }
progress(.6);

/* Camera shots. Signature sits at x = 0, Premium and Exclusive either side. */
const X = W ? W.X : { premium: -14.5, signature: 0, exclusive: 15.5 };
const SH = {
  hero:     { cx: 7.5, cy: 3.6, cz: 31, tx: .4, ty: 4.4, tz: 0, ox: .1,  oy: 0 },
  approach: { cx: 3,   cy: 4.4, cz: 22.5, tx: 0, ty: 4.3, tz: 0, ox: 0,  oy: 0 },
  front:    { cx: 0,   cy: 5.3, cz: 27, tx: 0, ty: 4.9, tz: 0, ox: 0,  oy: 0 },
  tourA:    { cx: -4.6, cy: 5.3, cz: 10.5, tx: -1.8, ty: 3.4, tz: 0, ox: .08, oy: 0 },
  tourB:    { cx: 5.2, cy: 4.6, cz: 10, tx: 2.4, ty: 3.1, tz: 0, ox: .08, oy: 0 },
  back:     { cx: -7,  cy: 4.2, cz: 27, tx: 0, ty: 4.2, tz: 0, ox: 0, oy: 0 },
  facts:    { cx: -11, cy: 6.6, cz: 37, tx: 1, ty: 3.4, tz: 0, ox: 0, oy: .1 },
  wide:     { cx: .5,  cy: 6.2, cz: 52, tx: .5, ty: 4.2, tz: 0, ox: 0, oy: -.16 },
  premium:  { cx: X.premium + 3, cy: 5.0, cz: 24, tx: X.premium, ty: 3.4, tz: 0, ox: -.2, oy: 0, card: 1 },
  signature:{ cx: X.signature + 3, cy: 5.2, cz: 25, tx: X.signature, ty: 3.9, tz: 0, ox: .2, oy: 0, card: 1 },
  exclusive:{ cx: X.exclusive - 3, cy: 5.2, cz: 28, tx: X.exclusive, ty: 3.9, tz: 0, ox: -.2, oy: 0, card: 1 },
  colors:   { cx: -3.8, cy: 5.4, cz: 29.5, tx: 0, ty: 4.0, tz: 0, ox: -.2, oy: 0, card: 1 }
};
const shot = (k) => {
  const s = { fov: 30, ...SH[k] }; delete s.card;
  if (small()){ s.ox = 0; if (SH[k].card) s.oy = .24; if (k === 'hero') s.oy = .08; if (k === 'facts') s.oy = .2; if (k === 'wide'){ s.oy = -.06; s.cz = 34; s.fov = 50; } }
  return s;
};

/* ---------- Master timeline ---------- */
const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true });
const S = W ? W.S : {}, P = W ? W.P : { premium: {}, signature: {}, exclusive: {} };
if (W) Object.assign(S, shot('hero'), { exposure: .9, fov: 30, co: 0 });

const show = (sel, at, d = .55) => tl.fromTo(sel, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: d, ease: 'power2.out', immediateRender: false }, at);
const hide = (sel, at, d = .45) => tl.fromTo(sel, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -22, duration: d, ease: 'power1.in', immediateRender: false }, at);
const cam = (k, at, d, ease) => W && tl.to(S, { ...shot(k), duration: d, ease: ease || 'power2.inOut' }, at);
const pod = (id, props, at, d = 1.2, ease) => W && tl.to(P[id], { ...props, duration: d, ease: ease || 'power2.inOut' }, at);
const word = (sel) => $$(sel).forEach((el) => { el.innerHTML = el.innerHTML.replace(/(<em>.*?<\/em>|[^\s<]+)/g, '<span class="wd">$1</span>'); });
word('.say');
const sayIn = (beat, at) => { tl.set(beat, { autoAlpha: 1, y: 0 }, at); tl.fromTo(`${beat} .wd`, { autoAlpha: 0, y: 22, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', stagger: .05, duration: .5, ease: 'power2.out', immediateRender: false }, at); };

// 1. Hero leaves, camera approaches the closed POD
tl.addLabel('top', 0);
tl.fromTo('.b-hero', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -60, duration: .6, ease: 'power1.in', immediateRender: false }, .25);
cam('approach', 0, 1.8);
sayIn('.b-say-1', .9); hide('.b-say-1', 2.0);

// 2. The reveal: roof lifts, LEDs come on, the terrace lights up
tl.addLabel('reveal', 2.2);
cam('front', 2.2, 2.2);
pod('signature', { roof: 1 }, 2.4, 1.8, 'power2.inOut');
pod('signature', { lights: 1 }, 3.0, 1.1, 'power1.inOut');
W && tl.to(S, { garden: 1, duration: 1.4, ease: 'power1.inOut' }, 3.1);
sayIn('.b-say-2', 3.3); hide('.b-say-2', 4.4);

// 3. Tour along the counter, labels pinned to the model
tl.addLabel('tour', 4.5);
cam('tourA', 4.5, 1.0);
cam('tourB', 5.5, 2.2, 'sine.inOut');
pod('signature', { flame: 1 }, 5.4, .8);
W && tl.to(S, { co: 1, duration: .5, ease: 'power1.out' }, 5.0);
show('.b-tour', 5.1); hide('.b-tour', 7.2);
W && tl.to(S, { co: 0, duration: .4, ease: 'power1.in' }, 7.2);

// 4. Close it
tl.addLabel('close', 7.4);
cam('back', 7.4, 1.8);
pod('signature', { roof: 0, flame: 0 }, 7.6, 1.5);
pod('signature', { lights: .35 }, 8.2, .9);
sayIn('.b-say-3', 8.0); hide('.b-say-3', 9.0);

// 5. Facts
cam('facts', 9.1, 1.4);
show('.b-facts', 9.6); hide('.b-facts', 10.9);

// 6. The range: two more PODs rise through the terrace, roofs open in a cascade
tl.addLabel('range', 11.0);
W && tl.to(S, { row: 1, duration: 1.7, ease: 'power3.inOut' }, 11.0);
cam('wide', 11.0, 2.0);
pod('premium', { roof: 1, lights: 1 }, 12.2, 1.2);
pod('signature', { roof: 1, lights: 1 }, 12.45, 1.2);
pod('exclusive', { roof: 1, lights: 1 }, 12.7, 1.2);
show('.b-range', 12.0); tl.addLabel('rangeText', 12.6); hide('.b-range', 13.7);

// 7. Premium, Signature, Exclusive
const countUp = (card) => $$(`${card} [data-n]`).forEach((b) => { const n = +b.dataset.n; const o = { v: n * .6 }; gsap.to(o, { v: n, duration: 1.1, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); } }); });
tl.addLabel('premium', 13.8);
cam('premium', 13.8, 1.6);
show('[data-beat="premium"]', 14.9); tl.call(countUp, ['[data-beat="premium"]'], 15.0); hide('[data-beat="premium"]', 16.3);

tl.addLabel('signature', 16.4);
cam('signature', 16.4, 1.6);
show('[data-beat="signature"]', 17.4); tl.call(countUp, ['[data-beat="signature"]'], 17.5);
W && tl.set(P.signature, { hue: 0 }, 17.6);
pod('signature', { hue: 1.35 }, 17.6, 1.2, 'none');
W && tl.set(P.signature, { hue: -1 }, 18.85);
hide('[data-beat="signature"]', 18.9);

tl.addLabel('exclusive', 19.0);
cam('exclusive', 19.0, 1.6);
show('[data-beat="exclusive"]', 20.0); tl.call(countUp, ['[data-beat="exclusive"]'], 20.1); hide('[data-beat="exclusive"]', 21.4);

// 8. Colors, live on the Signature
tl.addLabel('colors', 21.5);
cam('colors', 21.5, 1.6);
W && tl.to(S, { row: 0, duration: 1.4, ease: 'power2.in' }, 21.5);
show('.b-colors', 22.5);
tl.addLabel('colorsText', 23.0);
tl.to({}, { duration: 1.6 }, 23.0);

const UNITS = tl.duration();
const world = $('#world');
const setWorldH = () => { world.style.setProperty('--world-h', `${Math.round(UNITS * (small() ? 52 : 58) + 100)}vh`); };
setWorldH();

/* Chapter rail and progress */
const rail = $('.rail'), railItems = $$('.rail li'), prog = $('#progress');
const chapter = (t) => t < tl.labels.range ? 0 : t < tl.labels.colors ? 1 : 2;
let lastCh = -1;

const master = ST.create({
  trigger: world, start: 'top top', end: 'bottom bottom', animation: tl, scrub: reduce ? true : .7,
  onUpdate: (self) => {
    prog.style.transform = `scaleX(${self.progress})`;
    const t = self.progress * UNITS;
    rail.classList.toggle('on', t > .6);
    const ch = chapter(t);
    if (ch !== lastCh){ railItems.forEach((li, i) => li.classList.toggle('on', i === ch)); lastCh = ch; }
    $('.b-colors').style.pointerEvents = t > tl.labels.colors + 1 ? 'auto' : 'none';
  }
});
// Stop rendering once the film has scrolled away
ST.create({ trigger: world, start: 'top bottom', end: 'bottom top', onToggle: (self) => { if (!W) return; self.isActive ? W.start() : W.stop(); } });

/* Labels pinned to the model */
const cos = $$('.co').map((el) => ({ el, pod: el.dataset.pod, a: el.dataset.anchor }));
if (W){
  W.onFrame = () => {
    const op = Math.max(0, Math.min(1, S.co));
    cos.forEach(({ el, pod, a }) => {
      if (op < .01){ el.style.visibility = 'hidden'; return; }
      const p = W.project(pod, a);
      el.style.visibility = p.visible ? 'visible' : 'hidden';
      el.style.opacity = op;
      el.style.transform = `translate3d(${p.x - 4}px, ${p.y - 4}px, 0)`;
    });
  };
  W.run();
}

/* ---------- Colors ---------- */
const chosen = { pod: 'grey', doors: 'grey', counter: 'grey' };
const NAME = { grey: 'Anthracite Grey', white: 'White' };
$$('.sw-group').forEach((g) => g.addEventListener('click', (e) => {
  const b = e.target.closest('.sw'); if (!b) return;
  const part = g.dataset.part, shade = b.dataset.shade;
  chosen[part] = shade;
  $$('.sw', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  if (W) W.setColor(part, shade);
  $('#swCaption').textContent = `${NAME[chosen.pod]} POD, ${NAME[chosen.doors]} cabinet doors, ${NAME[chosen.counter]} countertop.`;
}));

/* ---------- Navigation ---------- */
const labelY = (label) => master.start + (tl.labels[label] / UNITS) * (master.end - master.start);
const TARGET = { top: () => 0, range: () => labelY('rangeText'), colors: () => labelY('colorsText') + 40 };
$$('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
  const k = a.dataset.go; e.preventDefault();
  const y = TARGET[k] ? TARGET[k]() : $('#' + k).getBoundingClientRect().top + scrollY - (k === 'launch' ? 0 : 40);
  if (a.dataset.pick) $('#podSelect').value = a.dataset.pick;
  closeMenu();
  scrollTo(y);
}));
const hdr = $('#hdr'), menuBtn = $('#menuBtn');
const closeMenu = () => { hdr.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
menuBtn.addEventListener('click', () => { const o = !hdr.classList.contains('open'); hdr.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', String(o)); });

/* Header colour follows the section under it */
$$('[data-theme]').forEach((sec) => ST.create({
  trigger: sec, start: 'top 40px', end: 'bottom 40px',
  onToggle: (self) => {
    if (!self.isActive) return;
    const light = sec.dataset.theme === 'light';
    hdr.classList.toggle('light', light); hdr.classList.toggle('solid-dark', !light);
  }
}));
ST.create({ trigger: world, start: 'top top', end: 'bottom 40px', onToggle: (self) => { if (self.isActive){ hdr.classList.remove('light', 'solid-dark'); } } });

/* ---------- Page sections ---------- */
if (!reduce){
  ST.batch('.rv', { start: 'top 88%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: .08 }) });
  gsap.from('.tbl tbody tr', { scrollTrigger: { trigger: '.tbl', start: 'top 80%' }, autoAlpha: 0, x: -24, duration: .8, ease: 'power3.out', stagger: .06 });
  // delivery line draws as you scroll
  const steps = $$('.step');
  ST.create({ trigger: '#steps', start: 'top 80%', end: 'bottom 55%', scrub: true, onUpdate: (s) => steps.forEach((el, i) => el.style.setProperty('--p', Math.max(0, Math.min(1, s.progress * 3 - i)))) });
  gsap.from('.num48', { scrollTrigger: { trigger: '#delivery', start: 'top 70%' }, textContent: 0, duration: 1.6, ease: 'power2.out', snap: { textContent: 1 } });
  // story image opens and drifts
  gsap.to('.north-img', { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.north-img', start: 'top 90%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.north-img img', { yPercent: -8 }, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.north-img', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('#marquee', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.launch-bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#launch', start: 'top bottom', end: 'bottom top', scrub: true } });
} else {
  $$('.rv').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
  $('.north-img').style.clipPath = 'none';
}

/* ---------- Launch form (front end only: connect to the email platform before launch) ---------- */
const form = $('#form'), msg = $('#formMsg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.first_name, email = form.email;
  const okName = name.value.trim().length > 0, okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  name.closest('.fld').classList.toggle('err', !okName); email.closest('.fld').classList.toggle('err', !okEmail);
  if (!okName || !okEmail){ msg.textContent = 'Please add your first name and a valid email.'; return; }
  form.classList.add('sent');
  msg.textContent = `Thank you, ${name.value.trim()}. You're on the list.`;
  form.querySelector('button').disabled = true;
});

/* ---------- Intro ---------- */
function intro(){
  progress(1);
  setTimeout(() => $('#loader').classList.add('done'), 350);
  setTimeout(() => $('#loader')?.remove(), 1600);
  if (W) gsap.to(S, { intro: 1, duration: reduce ? .01 : 3.6, ease: 'none', delay: .2 });
  const d = reduce ? 0 : 1;
  gsap.from('.hero-title .w', { yPercent: 110, duration: 1.4 * d, ease: 'power4.out', stagger: .12, delay: 1.3 * d });
  gsap.from('.b-hero .tag, .scroll-cue', { autoAlpha: 0, y: 14, duration: 1 * d, ease: 'power2.out', delay: 2.1 * d, stagger: .15 });
  gsap.from('.hdr', { autoAlpha: 0, duration: 1.2 * d, ease: 'power2.out', delay: 2.3 * d });
}
gsap.set('.b-hero', { autoAlpha: 1 });
const ready = Promise.all([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 400))]);
ready.then(() => { ST.refresh(); requestAnimationFrame(() => requestAnimationFrame(intro)); });

addEventListener('resize', () => { setWorldH(); ST.refresh(); });
if (location.hash){ history.replaceState(null, '', location.pathname); }
