/* NOL store: shared by the homepage (index.html) and the product page (product.html). Every block checks its section exists. Plain JS, no libraries, so it drops into a Shopify theme as-is.
   Product data lives at the top: change a price or an option here and the whole page follows. */
(function(){
"use strict";

/* ---------- Product data ---------- */
var P = {
  name: "NOL Outdoor Kitchen POD",
  price: 12300,
  shades: [ { id:"gray", name:"Anthracite Grey", hex:"#3E4044" }, { id:"white", name:"White", hex:"#F1EFEA" } ],
  finish: [ { id:"pod", name:"POD", def:"gray" }, { id:"cabinets", name:"Cabinet doors", def:"white" } ],
  cooking: [
    { id:"bbq",     name:"BBQ",        full:"Stainless BBQ",        delta:0,   img:"assets/parts/bbq.jpg" },
    { id:"griddle", name:"Griddle",    full:"Stainless griddle",    delta:390, img:"assets/parts/griddle.jpg" },
    { id:"pizza",   name:"Pizza oven", full:"Stainless pizza oven", delta:590, img:"assets/parts/pizza-oven.jpg" },
    { id:"smoker",  name:"Smoker",     full:"Pellet smoker",        delta:790, img:"assets/parts/smoker.jpg" }
  ],
  fuels: [ { id:"propane", name:"Propane" } ],
  addons: [
    { id:"awning", name:"Awning",     price:690, desc:"Extra shade over the counter. Assembled onsite." },
    { id:"tv",     name:"TV bracket", price:149, desc:"Mount a TV inside the canopy. Assembled onsite." }
  ],
  included: ["Pod with a roof that hinges open on gas struts", "Sink cabinet with stainless sink, faucet, plumbing kit and gray water tank",
    "BBQ cabinet with doors", "Stainless steel propane BBQ", "Glass-door fridge, 110V", "One countertop", "20 ft power cord and propane extension hose"],
  utilities: [
    ["Power", "110V, 20A. 20 ft extension cord included"],
    ["Gas", "Propane only, with ball valve. Extension hose included"],
    ["Hot and cold water", "1/2 in PEX to the home supply"],
    ["Gray water", "2 in pipe to the gray water tank or a drain"],
    ["Garden hose (optional)", "Two 1/2 in PEX-to-hose connectors included"]
  ],
  specs: [
    ["Size (approx.)", "8 ft 6 in W x 3 ft D. Height to be confirmed"],
    ["Roof", "Lifts by hand on gas struts, closes weather-tight"],
    ["Countertop", "One countertop, over the fridge"],
    ["Colors", "Pod in Anthracite Grey or White. Cabinets in Anthracite Grey or White. Mix them as you like"],
    ["Materials", "Extruded aluminum pod and cabinets. Stainless steel grill, sink and fridge"],
    ["Setup", "Install it yourself, or book a recommended installation partner"],
    ["Clearance", "About 3 ft in front to open and cook"],
    ["Shipping", "Flat-packed on a pallet, appliances boxed separately"]
  ]
};

var FEATURES = [
  { k:"Lift-up roof", t:"Opens into a canopy", img:"assets/frames/29.webp", dark:true, d:"The roof swings up on gas struts by hand and becomes a canopy over the whole counter. Shade at lunch, shelter in a shower." },
  { k:"Sink cabinet", t:"Running water, outside", img:"assets/parts/sink-cabinet.jpg", d:"Stainless sink with a quality faucet. The plumbing kit and gray water tank hide behind two doors." },
  { k:"Built-in grill", t:"A proper BBQ, not a cart", img:"assets/parts/bbq.jpg", d:"Stainless steel BBQ on propane, set into a vented cabinet." },
  { k:"Glass-door fridge", t:"Drinks within reach", img:"assets/parts/fridge.jpg", d:"Stainless with tempered glass and adjustable shelves. Runs on the same 110V circuit as everything else." },
    { k:"Closed", t:"Tidy when you're done", img:"assets/frames/00.webp", dark:true, d:"Close the roof and the kitchen disappears into one clean, weather-tight shape. No covers to wrestle with." }
];
var DETAILS = [
  { img:"assets/photos/life-1.jpg", t:"Warm light on the counter after dark" },
  { img:"assets/photos/build.jpg", t:"Sits naturally on a patio, deck or lawn edge" },
  { img:"assets/photos/life-2.jpg", t:"The roof doubles as shelter from sun and showers" },
  { img:"assets/frames/14.webp", t:"Gas struts hold the roof at any height on the way up", dark:true }
];
var STEPS = [
  { n:"01", k:"Order now", t:"Place your order", img:"assets/pods/good.jpg", d:"Choose your pod and cabinet colors, then order online. Payment is taken in full when you order." },
  { n:"02", k:"Order confirmation", t:"We confirm the details", img:"assets/photos/closed-lawn.jpg", d:"We confirm your order and send a spec sheet and utilities checklist. Need help? Reply to the confirmation and we'll get back to you." },
  { n:"03", k:"Delivery", t:"Flat-packed to your door", img:"assets/photos/delivery.jpg", d:"It ships flat-packed, with the appliances boxed separately." },
  { n:"04", k:"Setup and cook", t:"Set it up and light it", img:"assets/photos/life-3.jpg", d:"Put it together yourself or book a recommended installer. Connect at the rear panel, lift the roof and cook." }
];
var MEDIA = [
  { src:"assets/pods/good.jpg", label:"The POD", fit:true },
  { m3d:true, label:"3D view" },
  { video:true, src:"assets/video/hero-poster.jpg", label:"In the garden" },
  { src:"assets/photos/life-3.jpg", label:"On the patio" },
  { src:"assets/photos/life-1.jpg", label:"After dark" },
  { plan:true, label:"Footprint" }
];

/* ---------- Helpers ---------- */
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
function money(v){ return "$" + Number(v).toLocaleString("en-US"); }
var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Units: feet for US visitors, metres elsewhere (by browser region; on Shopify this can read the visitor's country instead). ?units=m or ?units=ft overrides. */
var METRIC = (function(){
  try {
    var q = /[?&]units=(m|ft)\b/.exec(location.search); if (q) return q[1] === "m";
    var r = new Intl.Locale(navigator.language || "en-US").maximize().region;
    return ["US", "LR", "MM"].indexOf(r) < 0;
  } catch (e){ return false; }
})();
function units(t){
  if (!METRIC || !t) return t;
  return t.replace(/(\d+) ft (\d+) in\b/g, function(_, f, i){ return Math.round((f * 12 + +i) * 2.54 / 5) * 5 + " cm"; })
          .replace(/\b3 ft (D\b|deep)/g, "92 cm $1").replace(/x 3 ft\b/g, "x 92 cm")
          .replace(/(\d+(?:\.\d+)?) ft\b/g, function(_, n){ var m = n * .3048; return m < 1.5 ? Math.round(m * 20) * 5 + " cm" : parseFloat(m.toFixed(m < 1 ? 1 : 2)) + " m"; })
          .replace(/(\d{2,}) in\b/g, function(_, n){ return Math.round(n * 2.54) + " cm"; });
}
function unitsIn(root){
  if (!METRIC) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
  while ((n = w.nextNode())) if (/\d (ft|in)\b/.test(n.nodeValue)) n.nodeValue = units(n.nodeValue);
  Array.prototype.forEach.call(root.querySelectorAll("[aria-label]"), function(el){ var a = el.getAttribute("aria-label"); if (/\d (ft|in)\b/.test(a)) el.setAttribute("aria-label", units(a)); });
}
window.dataLayer = window.dataLayer || [];
function track(e, p){ var o = { event:e }; for (var k in p) o[k] = p[k]; window.dataLayer.push(o); }
function stickH(){ var sn = $("#subnav"); return $("#hd").offsetHeight + (sn ? sn.offsetHeight : 0); }
var ICO = function(id){ return '<svg class="ico"><use href="#' + id + '"/></svg>'; };

$$("[data-price]").forEach(function(el){ el.textContent = money(P.price); });

/* ---------- Card rails ---------- */
if ($("#featCards")){
$("#featCards").innerHTML = FEATURES.map(function(f, i){
  return '<article class="fcard' + (f.dark ? " dark" : "") + '"><div class="fc-top"><p class="eyebrow">' + f.k + '</p><h3>' + f.t + '</h3></div>' +
    '<img src="' + f.img + '" alt="" loading="lazy">' +
    '<button type="button" class="fc-more" aria-expanded="false" aria-controls="fd' + i + '"><span class="sr-only">More about ' + f.k + '</span></button>' +
    '<div class="fc-detail" id="fd' + i + '"><p class="eyebrow">' + f.k + '</p><h3>' + f.t + '</h3><p>' + f.d + '</p></div></article>';
}).join("");
$("#featCards").addEventListener("click", function(e){
  var b = e.target.closest(".fc-more"); if (!b) return;
  var c = b.closest(".fcard"), open = !c.classList.contains("open");
  c.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open));
  if (open) track("feature_card_open", { card: $(".eyebrow", c).textContent });
});
}
if ($("#detCards")) $("#detCards").innerHTML = DETAILS.map(function(d){
  return '<figure class="dcard' + (d.dark ? " dark" : "") + '"><img src="' + d.img + '" alt="" loading="lazy"><figcaption>' + d.t + '</figcaption></figure>';
}).join("");
if ($("#stepCards")) $("#stepCards").innerHTML = STEPS.map(function(s){
  return '<article class="scard" data-rise><span class="chip"><i>' + s.n + '</i>' + s.k + '</span><h3>' + s.t + '</h3><p>' + s.d + '</p></article>';
}).join("");
$$(".arrows").forEach(function(a){
  var rail = document.getElementById(a.dataset.for); if (!rail) return;
  function sync(){
    $("[data-dir='-1']", a).disabled = rail.scrollLeft < 8;
    $("[data-dir='1']", a).disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  }
  a.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return;
    var card = rail.firstElementChild, step = card ? card.getBoundingClientRect().width + 16 : 300;
    rail.scrollBy({ left: +b.dataset.dir * step, behavior: reduce ? "auto" : "smooth" });
  });
  rail.addEventListener("scroll", sync, { passive:true }); addEventListener("resize", sync); sync();
});

/* ---------- Pinned sections: vertical scroll drives the cards sideways ---------- */
(function(){
  var secs = $$(".hs").map(function(sec){
    var track = $(".hs-track", sec), n = track.children.length;
    $(".hs-all", sec).textContent = (n < 10 ? "0" : "") + n;
    return { sec:sec, track:track, n:n, bar:$(".hs-bar span", sec), now:$(".hs-now", sec), travel:0 };
  });
  if (reduce || !secs.length) return; // falls back to swipeable rows
  document.documentElement.classList.add("hs-on");
  var stick = 0, ticking = false;
  function measure(){
    stick = stickH();
    document.documentElement.style.setProperty("--stick", stick + "px");
    secs.forEach(function(o){
      o.travel = Math.max(0, o.track.scrollWidth - innerWidth);
      o.sec.style.height = (innerHeight - stick + o.travel) + "px";
    });
    update();
  }
  function update(){
    ticking = false;
    secs.forEach(function(o){
      var r = o.sec.getBoundingClientRect(), span = r.height - (innerHeight - stick);
      var p = span > 0 ? Math.max(0, Math.min(1, (stick - r.top) / span)) : 0;
      o.track.style.transform = "translate3d(" + (-o.travel * p).toFixed(1) + "px,0,0)";
      o.bar.style.transform = "scaleX(" + p + ")";
      var i = Math.min(o.n, Math.round(p * (o.n - 1)) + 1); o.now.textContent = (i < 10 ? "0" : "") + i;
    });
  }
  addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive:true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  measure();
})();

/* ---------- POD showcase, pinned and driven by scroll:
   1. the wordmark sinks away  2. a white line sketch of the POD draws itself, then its parts are named
   3. the photo takes its place  4. it grows to full screen  5. the feature card and title appear.
   Scrolling never zooms. Picking a feature on the card zooms the photo to it; picking it again,
   "Show the whole POD", Esc or a click on the photo pulls back. ---------- */
(function(){
  var sec = $("#pod"); if (!sec || !$(".sage-pin", sec)) return;
  var pin = $(".sage-pin", sec), media = $(".sage-media", sec), art = $(".sage-art", sec), photo = $("img", art), sketch = $(".sage-sketch", sec),
      groups = $$(".sage-sketch g[data-g]", sec), dims = $(".sk-dims", sec), labs = $$(".sk-lab", sec), word = $(".sage-word", sec), top = $(".sage-top", sec),
      shade = $(".sage-shade", sec), ui = $(".pod-ui", sec), card = $(".pod-card", sec), items = $$(".pc-list li", sec), back = $(".pc-back", sec),
      foot = $(".pod-foot", sec), cta = $("a", foot), dot = $(".pod-dot", sec);
  var IW = 2000, IH = 857, SK = .905, L = {}, ticking = false, sel = -1, shown = false; // photo pixels; the sketch is drawn at SK of them
  // focus points in photo pixels, and how far to zoom
  var SPOTS = [ { fx:1372, fy:360, s:1.7 }, { fx:733, fy:450, s:1.8 }, { fx:1028, fy:505, s:1.7 }, { fx:1262, fy:620, s:1.7 } ];
  var OV = { fx:IW / 2, fy:IH / 2, s:1, ov:1 }, cam = OV, anim = null;
  var END = .68; // the timeline's last step (.64) lands at 94% of the pinned scroll
  var DRAW = [ [.04, .12], [.08, .16], [.12, .2], [.17, .24] ], LAB = .24, PHOTO = [.33, .41], GROW = [.41, .55], UI = [.57, .64];
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(a, b, p){ var t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function measure(){
    var W = pin.clientWidth, H = pin.clientHeight;
    word.style.fontSize = "100px";
    var size = 100 * (W - 2 * Math.max(12, W * .02)) / word.offsetWidth;
    size = Math.min(size, H * .5 / .74);
    word.style.fontSize = size.toFixed(1) + "px";
    // the drawing, its labels and dimension lines (about 1000 x 670 photo px around 995, 530) fit the space under the headline
    var zone = top.offsetTop + top.offsetHeight + 20, aw = Math.min(W * .86, W - 32), ah = H - zone - 20;
    var u = Math.min(aw / 1000, ah / 670);
    sketch.style.setProperty("--lf", Math.max(21, 10.5 / (u * SK)).toFixed(1) + "px"); // labels stay readable on small screens
    L = { W:W, H:H, capH:size * .72, u:u, x:W / 2 - 995 * u, y:zone + ah / 2 - 530 * u, w:IW * u, h:IH * u, mob:W < 860 };
    // phones: the wide photo settles at the top, tall enough to show the whole POD; the card sits below on a dark panel
    L.fh = L.mob ? Math.min(H - 300, Math.round(W * IH / 760)) : H;
    var sinkT = $("text", labs[1]); // on a phone the sink label starts right of the roof post instead of centring on the tap
    sinkT.setAttribute("x", L.mob ? 222 : 297); sinkT.setAttribute("text-anchor", L.mob ? "start" : "middle");
    // overview: on desktop the POD sits right of centre, clear of the card
    OV.fx = L.mob ? 1000 : 880;
    if (sel < 0 && !anim) cam = OV;
    update();
  }
  function progress(){
    var r = sec.getBoundingClientRect(), stick = stickH(), span = r.height - (innerHeight - stick);
    return span > 0 ? clamp((stick - r.top) / span) : 0;
  }
  // camera moves only on a click, over ~0.9 s
  function go(to){
    var from = cam, t0 = performance.now(), D = 900;
    if (anim) cancelAnimationFrame(anim);
    (function step(now){
      var t = clamp((now - t0) / D); t = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      cam = { fx:mix(from.fx, to.fx, t), fy:mix(from.fy, to.fy, t), s:mix(from.s, to.s, t), ov:mix(from.ov || 0, to.ov || 0, t), k:t };
      update();
      anim = t < 1 ? requestAnimationFrame(step) : null;
    })(t0);
  }
  function pick(i){
    if (i === sel) i = -1;
    sel = i;
    items.forEach(function(li, j){ li.classList.toggle("on", j === i); $("button", li).setAttribute("aria-expanded", String(j === i)); });
    ui.classList.toggle("zoom", i >= 0);
    art.style.cursor = i >= 0 ? "zoom-out" : "";
    go(i >= 0 ? SPOTS[i] : OV);
  }
  items.forEach(function(li, i){ $("button", li).addEventListener("click", function(){ pick(i); }); });
  back.addEventListener("click", function(){ pick(sel); });
  media.addEventListener("click", function(){ if (sel >= 0 && shown) pick(sel); });
  addEventListener("keydown", function(e){ if (e.key === "Escape" && sel >= 0) pick(sel); });
  function update(){
    ticking = false;
    var stat = sec.classList.contains("static"), q = stat ? 1 : progress() * END; // the timeline below runs to .64, so the card is in place just before the section unpins
    // 1. wordmark sinks before anything is drawn, so the two never overlap
    var w = ease(0, .05, q);
    word.style.transform = "translate(-50%," + (w * L.capH * 1.1).toFixed(1) + "px)";
    word.style.opacity = (1 - ease(.01, .045, q)).toFixed(3);
    // 2. sketch, then its labels and sizes
    groups.forEach(function(gr, i){ gr.style.setProperty("--d", (1 - ease(DRAW[i][0], DRAW[i][1], q)).toFixed(4)); });
    labs.forEach(function(el, i){ var a = LAB + i * .012, v = ease(a, a + .025, q); el.style.opacity = v.toFixed(3); el.style.transform = "translateY(" + (8 * (1 - v)).toFixed(1) + "px)"; });
    dims.style.opacity = ease(.25, .29, q).toFixed(3);
    // 3. photo replaces the drawing; headline leaves
    var ph = ease(PHOTO[0], PHOTO[1], q);
    photo.style.opacity = ph.toFixed(3);
    sketch.style.opacity = (1 - ease(PHOTO[0] + .02, PHOTO[1], q)).toFixed(3);
    media.classList.toggle("lit", ph > .02);
    var t = ease(.3, .34, q);
    top.style.opacity = (1 - t).toFixed(3); top.style.transform = "translateY(" + (-24 * t).toFixed(1) + "px)";
    // 4. grow to full screen
    var g = ease(GROW[0], GROW[1], q), mw = L.w + (L.W - L.w) * g, mh = L.h + (L.fh - L.h) * g;
    media.style.left = (L.x * (1 - g)).toFixed(1) + "px";
    media.style.top = (L.y * (1 - g)).toFixed(1) + "px";
    media.style.width = mw.toFixed(1) + "px";
    media.style.height = mh.toFixed(1) + "px";
    media.style.borderRadius = (8 * (1 - g)).toFixed(1) + "px";
    // 5. feature card and title
    var e = ease(UI[0], UI[1], q), on = e > .5;
    // fade the card and the title row themselves: an ancestor fading in would switch off the card's backdrop blur until it reached 1
    card.style.opacity = foot.style.opacity = e.toFixed(3);
    card.style.setProperty("--cy", (20 * (1 - e)).toFixed(1) + "px");
    shade.style.opacity = e.toFixed(3);
    pin.style.background = L.mob && g > 0 ? "rgb(" + [139, 147, 140].map(function(c, i){ return Math.round(mix(c, [24, 24, 22][i], g)); }).join(",") + ")" : "";
    if (on !== shown){
      shown = on; ui.classList.toggle("on", on); ui.setAttribute("aria-hidden", String(!on));
      items.forEach(function(li){ $("button", li).tabIndex = on ? 0 : -1; }); back.tabIndex = cta.tabIndex = on ? 0 : -1;
      if (!on && sel >= 0){ pick(sel); return; } // scrolled back up: pull out of any close-up
    }
    // camera (only a click moves it)
    var k = Math.max(mw / IW, mh / IH), aw = IW * k, ah = IH * k, ax = (mw - aw) / 2, ay = (mh - ah) / 2;
    var X = L.mob ? mw * .5 : mw * .66, Y = mh * .5;
    X = mix(X, ax + aw / 2, cam.ov); Y = mix(Y, ay + ah / 2, cam.ov);
    var fx = cam.fx + (IW / 2 - OV.fx) * (1 - g) * cam.ov; // the overview's shift to the right only applies once full screen
    var tx = X - ax - cam.s * fx * k, ty = Y - ay - cam.s * cam.fy * k;
    if (g > 0){ tx = Math.min(-ax, Math.max(mw - ax - cam.s * aw, tx)); ty = Math.min(-ay, Math.max(mh - ay - cam.s * ah, ty)); }
    art.style.left = ax.toFixed(1) + "px"; art.style.top = ay.toFixed(1) + "px";
    art.style.width = aw.toFixed(1) + "px"; art.style.height = ah.toFixed(1) + "px";
    art.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + cam.s.toFixed(4) + ")";
    sketch.style.strokeWidth = (1.5 * IW / (aw * cam.s * SK)).toFixed(3); // a steady 1.5 px line at any size
    // marker on the chosen feature
    var vis = sel >= 0 ? clamp(((cam.k == null ? 1 : cam.k) - .55) / .45) : 0;
    if (sel >= 0){
      var sp = SPOTS[sel], px = ax + tx + cam.s * sp.fx * k, py = ay + ty + cam.s * sp.fy * k;
      dot.style.left = px.toFixed(1) + "px"; dot.style.top = py.toFixed(1) + "px";
    }
    dot.style.opacity = vis.toFixed(3);
  }
  if (reduce) sec.classList.add("static");
  else addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive:true });
  addEventListener("resize", measure);
  addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

/* ---------- Product page: gallery and configurator ---------- */
var st = { cook:"bbq", fuel:"propane", addons:{}, total:P.price };
P.finish.forEach(function(f){ st[f.id] = f.def; });
function byId(list, id){ for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; }
var kv = function(rows){ return rows.map(function(r){ return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join(""); };
if ($("#specList")) $("#specList").innerHTML = kv(P.specs.concat(P.utilities));
if ($("#miniPrice")) $("#miniPrice").textContent = "From " + money(P.price);
/* "In the box" cards on the product page; the cooking card follows the buy box choice */
function renderIncluded(){
  var g = $("#incGrid"); if (!g) return;
  var ck = byId(P.cooking, st.cook);
  var items = [
    { img:"assets/frames/00.webp", dark:true, t:"Pod with hinged roof", d:"Anthracite Grey or White. The roof hinges open by hand on gas struts." },
    { img:"assets/parts/sink-cabinet.jpg", t:"Sink cabinet", d:"Stainless sink, faucet, plumbing kit and gray water tank." },
    { img:"assets/parts/bbq-cabinet.jpg", t:"BBQ cabinet", d:"Vented cooking slot with doors underneath." },
    { img:ck.img, t:ck.full, d:"Stainless steel, on propane, set into a vented cabinet." },
    { img:"assets/parts/fridge.jpg", t:"Glass-door fridge", d:"Glass door, adjustable shelves. 110V." }
  ];
  g.innerHTML = items.map(function(it){
    return '<article class="inc' + (it.dark ? " dark" : "") + '"><img src="' + it.img + '" alt="" loading="lazy"><h3>' + it.t + '</h3><p>' + it.d + '</p></article>';
  }).join("");
}
if ($("#stage")){
var stage = $("#stage"), thumbs = $("#thumbs"), cur = 0, mod3d = null;
function load3d(){ return mod3d || (mod3d = import(new URL("assets/js/pod3d.js", document.baseURI).href)); }
function plan(){
  return '<svg class="plan" viewBox="0 0 600 420" role="img" aria-label="Top-down footprint: 8 ft 6 in wide, 3 ft deep, with 3 ft clear in front">' +
    '<rect x="100" y="120" width="400" height="160" rx="4" fill="#141414"/>' +
    '<rect x="100" y="280" width="400" height="120" rx="4" fill="#141414" fill-opacity=".05" stroke="#141414" stroke-opacity=".4" stroke-dasharray="6 6"/>' +
    '<g font-family="Google Sans Flex, sans-serif" font-size="16" text-anchor="middle"><text x="300" y="205" fill="#fff">NOL POD</text>' +
    '<text x="300" y="345" fill="#141414">About 3 ft to open and cook</text><text x="300" y="100" fill="#77736b">8 ft 6 in wide</text>' +
    '<text x="520" y="205" fill="#77736b" text-anchor="start">3 ft deep</text></g></svg>';
}
var plan0 = plan; plan = function(){ return units(plan0()); };
function show(i, user){
  cur = (i + MEDIA.length) % MEDIA.length;
  var m = MEDIA[cur];
  $$("img,video,svg.plan,.p3d,.p3d-load", stage).forEach(function(n){ n.remove(); });
  stage.classList.toggle("dark", !!m.dark);
  stage.classList.toggle("is3d", !!m.m3d);
  if (m.plan) stage.insertAdjacentHTML("afterbegin", plan());
  else if (m.m3d){
    stage.insertAdjacentHTML("afterbegin", '<p class="p3d-load">Loading 3D view</p>');
    load3d().then(function(mod){
      $$(".p3d-load", stage).forEach(function(n){ n.remove(); });
      if (MEDIA[cur].m3d){ mod.mount(stage); mod.setColors(st.pod, st.cabinets); mod.setLabels(units("8 ft 6 in wide"), units("3 ft deep")); }
    }).catch(function(){ $$(".p3d-load", stage).forEach(function(n){ n.textContent = "The 3D view could not load."; }); });
  }
  else if (m.video){
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.poster = m.src;
    v.innerHTML = '<source src="assets/video/hero.webm" type="video/webm"><source src="assets/video/hero.mp4" type="video/mp4">';
    stage.insertBefore(v, stage.firstChild); if (!reduce){ var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); }
  } else {
    var im = new Image(); im.src = m.src; im.alt = P.name + ": " + m.label; stage.insertBefore(im, stage.firstChild);
    if (m.fit){ im.className = "fit"; var bg = new Image(); bg.src = m.src; bg.alt = ""; bg.className = "fill"; bg.setAttribute("aria-hidden", "true"); stage.insertBefore(bg, im); }
  }
  $("#stageBadge").textContent = m.label;
  $$(".thumb", thumbs).forEach(function(t, j){ t.setAttribute("aria-pressed", String(j === cur)); });
  if (user) track("gallery_view", { item: m.label });
}
thumbs.innerHTML = MEDIA.map(function(m, i){
  var inner = m.m3d ? '<svg class="t3d" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 13l15 8.5v17L30 47l-15-8.5v-17z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 21.5L30 30l15-8.5M30 30v17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><b class="t3d-l">3D</b>'
    : m.plan ? '<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#fff"/><rect x="10" y="18" width="40" height="14" fill="#141414"/><rect x="10" y="32" width="40" height="12" fill="none" stroke="#141414" stroke-dasharray="2 2" stroke-opacity=".5"/></svg>'
    : '<img src="' + m.src + '" alt="" loading="lazy">' + (m.video ? '<span class="play">' + ICO("i-play") + '</span>' : "");
  return '<button type="button" class="thumb' + (m.dark ? " dark" : "") + '" aria-label="' + m.label + '">' + inner + '</button>';
}).join("");
thumbs.addEventListener("click", function(e){ var b = e.target.closest(".thumb"); if (b) show($$(".thumb", thumbs).indexOf(b), true); });
$$(".snav", stage).forEach(function(b){ b.addEventListener("click", function(){ show(cur + +b.dataset.step, true); }); });
show(0);

/* Lightbox: click the stage to view the photos large, with the others on the side */
var LB = MEDIA.map(function(m, i){ return i; }).filter(function(i){ return !MEDIA[i].m3d; });
var lb = document.createElement("div"), lbCur = 0, lbBack = null;
lb.className = "lb"; lb.hidden = true;
lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Image viewer");
lb.innerHTML = '<div class="lb-main"><div class="lb-fig"></div>' +
  '<button class="lb-nav prev" type="button" data-step="-1" aria-label="Previous image">' + ICO("i-left") + '</button>' +
  '<button class="lb-nav next" type="button" data-step="1" aria-label="Next image">' + ICO("i-arrow") + '</button>' +
  '<p class="lb-cap" aria-live="polite"></p></div>' +
  '<div class="lb-side">' + LB.map(function(i){ var m = MEDIA[i];
    var inner = m.plan ? '<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#fff"/><rect x="10" y="18" width="40" height="14" fill="#141414"/><rect x="10" y="32" width="40" height="12" fill="none" stroke="#141414" stroke-dasharray="2 2" stroke-opacity=".5"/></svg>'
      : '<img src="' + m.src + '" alt="" loading="lazy">' + (m.video ? '<span class="play">' + ICO("i-play") + '</span>' : "");
    return '<button type="button" class="lb-thumb" aria-label="' + m.label + '">' + inner + '</button>'; }).join("") + '</div>' +
  '<button class="lb-close" type="button" aria-label="Close viewer">' + ICO("i-x") + '</button>';
document.body.appendChild(lb);
var lbFig = $(".lb-fig", lb);
function lbShow(k){
  lbCur = (k + LB.length) % LB.length;
  var m = MEDIA[LB[lbCur]];
  if (m.plan) lbFig.innerHTML = plan();
  else if (m.video){
    lbFig.innerHTML = '<video muted loop playsinline controls poster="' + m.src + '"><source src="assets/video/hero.webm" type="video/webm"><source src="assets/video/hero.mp4" type="video/mp4"></video>';
    var v = $("video", lbFig); if (!reduce){ var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); }
  } else lbFig.innerHTML = '<img src="' + m.src + '" alt="' + P.name + ": " + m.label + '">';
  $(".lb-cap", lb).textContent = m.label + "  " + (lbCur + 1) + " / " + LB.length;
  $$(".lb-thumb", lb).forEach(function(b, j){ b.setAttribute("aria-current", String(j === lbCur)); if (j === lbCur && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
}
function lbOpen(){
  var k = LB.indexOf(cur); if (k < 0) return;
  lbBack = document.activeElement; lb.hidden = false; document.documentElement.classList.add("lb-lock");
  lbShow(k); $(".lb-close", lb).focus(); track("gallery_zoom", { item: MEDIA[cur].label });
}
function lbClose(){
  lb.hidden = true; lbFig.innerHTML = ""; document.documentElement.classList.remove("lb-lock");
  if (LB[lbCur] !== cur) show(LB[lbCur]);
  if (lbBack && lbBack.focus) lbBack.focus();
}
stage.addEventListener("click", function(e){
  if (e.target.closest("button,.p3d,.p3d-load,.badge")) return;
  if (!MEDIA[cur].m3d) lbOpen();
});
$(".lb-close", lb).addEventListener("click", lbClose);
$$(".lb-nav", lb).forEach(function(b){ b.addEventListener("click", function(){ lbShow(lbCur + +b.dataset.step); }); });
$(".lb-side", lb).addEventListener("click", function(e){ var b = e.target.closest(".lb-thumb"); if (b) lbShow($$(".lb-thumb", lb).indexOf(b)); });
lb.addEventListener("click", function(e){ if (e.target === lb || e.target.classList.contains("lb-main")) lbClose(); });
document.addEventListener("keydown", function(e){
  if (lb.hidden) return;
  if (e.key === "Escape") lbClose();
  else if (e.key === "ArrowRight") lbShow(lbCur + 1);
  else if (e.key === "ArrowLeft") lbShow(lbCur - 1);
  else if (e.key === "Tab"){
    var f = $$("button", lb).filter(function(b){ return b.offsetParent !== null; }), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
  }
});
(function(){ var x0 = null, y0 = 0;
  lbFig.addEventListener("pointerdown", function(e){ if (e.pointerType !== "mouse"){ x0 = e.clientX; y0 = e.clientY; } });
  lbFig.addEventListener("pointerup", function(e){
    if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbShow(lbCur + (dx < 0 ? 1 : -1));
  });
})();

/* Configurator */

function renderOptions(){
  $("#finish").innerHTML = P.finish.map(function(f){
    return '<div class="fin-row" role="radiogroup" aria-label="' + f.name + '"><p class="fin-name"><span>' + f.name + '</span><small>' + byId(P.shades, st[f.id]).name + '</small></p><div class="sw">' +
      P.shades.map(function(s){ return '<button type="button" role="radio" aria-checked="' + (st[f.id] === s.id) + '" data-k="' + f.id + '" data-v="' + s.id + '" style="--c:' + s.hex + '"><i aria-hidden="true"></i>' + s.name + '</button>'; }).join("") + '</div></div>';
  }).join("");
  if ($("#cook")) $("#cook").innerHTML = P.cooking.map(function(c){
    return '<button type="button" role="radio" aria-checked="' + (st.cook === c.id) + '" data-k="cook" data-v="' + c.id + '"><img src="' + c.img + '" alt="" loading="lazy"><b>' + c.name + '</b><small>' + (c.delta ? "+" + money(c.delta) : "Included") + '</small></button>';
  }).join("");
  if ($("#cookName")) $("#cookName").textContent = byId(P.cooking, st.cook).full;
  if ($("#fuel")) $("#fuel").innerHTML = P.fuels.map(function(f){ return '<button type="button" role="radio" aria-checked="' + (st.fuel === f.id) + '" data-k="fuel" data-v="' + f.id + '">' + f.name + '</button>'; }).join("");
  if ($("#addons")) $("#addons").innerHTML = P.addons.map(function(a){
    var on = !!st.addons[a.id];
    return '<button type="button" role="checkbox" aria-checked="' + on + '" data-k="addon" data-v="' + a.id + '"><span class="ad-box">' + ICO("i-check") + '</span><span class="ad-t"><b>' + a.name + '</b><small>' + a.desc + '</small></span><span class="ad-p">+' + money(a.price) + '</span></button>';
  }).join("");
  var cook = byId(P.cooking, st.cook), total = P.price + cook.delta, extras = [];
  if (cook.delta) extras.push(cook.name + " +" + money(cook.delta));
  P.addons.forEach(function(a){ if (st.addons[a.id]){ total += a.price; extras.push(a.name + " +" + money(a.price)); } });
  $("#total").textContent = money(total);
  $("#lines").textContent = extras.length ? "Includes " + extras.join(", ") : "BBQ, sink and fridge included";
  $("#miniPrice").textContent = money(total);
  st.total = total;
  renderIncluded();
}
$("#info").addEventListener("click", function(e){
  var b = e.target.closest("[data-k]"); if (!b) return;
  var k = b.dataset.k, v = b.dataset.v;
  if (k === "addon"){ if (st.addons[v]) delete st.addons[v]; else st.addons[v] = true; track(st.addons[v] ? "add_to_cart" : "remove_from_cart", { item:v }); }
  else { st[k] = v; track("option_select", { option:k, value:v }); }
  renderOptions();
  if (mod3d && (k === "pod" || k === "cabinets")) mod3d.then(function(mod){ mod.setColors(st.pod, st.cabinets); });
  var again = $('[data-k="' + k + '"][data-v="' + v + '"]', $("#info")); if (again) again.focus({ preventScroll:true });
});
renderOptions();
$("#included").innerHTML = P.included.map(function(t){ return "<li>" + ICO("i-check") + t + "</li>"; }).join("");
$("#utilAcc").innerHTML = kv(P.utilities);
$("#reserveBtn").addEventListener("click", function(){
  $("#reserveMsg").textContent = "Prototype: this opens Shopify checkout for this setup.";
  track("begin_checkout", { value: st.total, cook: st.cook, fuel: st.fuel, pod: st.pod, cabinets: st.cabinets, addons: Object.keys(st.addons).join(",") });
});
}

/* ---------- Closer look: one feature open at a time. The pill grows into its card (size animated), the others move to make room,
   the image crossfades to that feature. Arrows step through; the close button goes back to the whole POD. ---------- */
(function(){
  var cx = $("#cx"); if (!cx) return;
  var items = $$(".fx", cx), imgs = $$(".cx-img", cx), arrows = $$(".cx-arrow", cx), cur = -1, EASE = "cubic-bezier(.45,0,.2,1)", DUR = reduce ? 0 : 460;
  function size(el){ var r = el.getBoundingClientRect(); return { w:r.width, h:r.height }; }
  // switch an item's state and animate its box from the old size to the new one
  function morph(el, open){
    var a = size(el);
    el.classList.toggle("open", open);
    $(".fx-pill", el).setAttribute("aria-expanded", String(open));
    var b = size(el);
    if (!DUR || !el.animate) return;
    el.classList.add(open ? "enter" : "leave");
    var an = el.animate([{ width:a.w + "px", height:a.h + "px" }, { width:b.w + "px", height:b.h + "px" }], { duration:DUR, easing:EASE });
    an.onfinish = function(){ el.classList.remove("enter", "leave"); };
  }
  function show(i){
    var key = i < 0 ? "overview" : String(i);
    imgs.forEach(function(im){ im.classList.toggle("on", im.dataset.k === key); });
  }
  function open(i){
    if (i === cur) return;
    if (cur >= 0) morph(items[cur], false);
    cur = i;
    if (i >= 0){ morph(items[i], true); track("feature_card_open", { card: $(".fx-pill", items[i]).textContent.trim() }); }
    cx.classList.toggle("is-open", i >= 0);
    arrows[0].disabled = i <= 0; arrows[1].disabled = i >= items.length - 1;
    show(i);
  }
  items.forEach(function(el, i){ $(".fx-pill", el).addEventListener("click", function(){ open(i); }); });
  arrows.forEach(function(b){ b.addEventListener("click", function(){ var n = cur + +b.dataset.step; if (n >= 0 && n < items.length) open(n); }); });
  $(".cx-close", cx).addEventListener("click", function(){ open(-1); });
  cx.addEventListener("keydown", function(e){ if (e.key === "Escape" && cur >= 0) open(-1); });
})();

/* ---------- Closer look, Finishes card: the two swatches switch the cabinet doors in the photo ---------- */
(function(){
  var sw = $("#cx .fx-sw"); if (!sw) return;
  var img = $('#cx .cx-img[data-k="0"]'), name = $("#cx [data-door-name]");
  var SRC = { white:"assets/closer/pod.webp", gray:"assets/closer/pod-anthracite.webp" }, NAME = { white:"White", gray:"Anthracite Grey" };
  (new Image()).src = SRC.gray;
  $$("button", sw).forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var k = b.dataset.door;
      $$("button", sw).forEach(function(o){ var on = o === b; o.classList.toggle("on", on); o.setAttribute("aria-pressed", String(on)); });
      if (img){ img.loading = "eager"; img.src = SRC[k]; }
      if (name) name.textContent = NAME[k];
      track("closer_door_color", { color: k });
    });
  });
})();

/* ---------- Statement: while pinned, each word and frame comes out of a blur in reading order ---------- */
(function(){
  var sec = $("#said"); if (!sec) return;
  var bits = $$(".said-h .w, .said-h .m", sec), link = $(".said-link", sec), vids = $$("video", sec), n = bits.length, ticking = false;
  // clips load only when the section is close
  new IntersectionObserver(function(en, o){
    if (!en[0].isIntersecting) return; o.disconnect();
    vids.forEach(function(v){ v.src = v.dataset.src; if (!reduce){ var pr = v.play(); if (pr && pr.catch) pr.catch(function(){}); } });
  }, { rootMargin:"60% 0px" }).observe(sec);
  if (reduce){ sec.classList.add("static"); return; }
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function draw(){
    ticking = false;
    var r = sec.getBoundingClientRect(), stick = stickH(), span = r.height - (innerHeight - stick);
    // start a little before the pin so the first words are already forming as the section arrives
    var p = clamp(((stick - r.top) / span) * 1.25 + .06), head = p * (n + 3);
    bits.forEach(function(el, i){
      var t = clamp((head - i) / 3), e = t * t * (3 - 2 * t);
      el.style.opacity = (.08 + .92 * e).toFixed(3);
      el.style.filter = e > .995 ? "none" : "blur(" + (14 * (1 - e)).toFixed(2) + "px)";
      el.style.transform = "translateY(" + (.18 * (1 - e)).toFixed(3) + "em)";
    });
    var l = clamp((head - n) / 2);
    link.style.opacity = l.toFixed(3); link.style.transform = "translateY(" + (12 * (1 - l)).toFixed(1) + "px)";
  }
  addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(draw); } }, { passive:true });
  addEventListener("resize", draw);
  draw();
})();

/* ---------- Specs: a line drawing of the POD in 3D. Scroll draws it, shows the rear utility panel,
   turns it to the front and explodes it into its parts. Plain SVG, rebuilt each frame from simple boxes. ---------- */
(function(){
  var sec = $("#specs"); if (!sec || !$("#xpSvg")) return;
  var svg = $("#xpSvg"), steps = $$("#xpSteps li"), bar = $("#xpBar"), ticking = false, NS = "http://www.w3.org/2000/svg";
  function clamp(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(a, b, p){ var t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }
  function mix(a, b, t){ return a + (b - a) * t; }
  var R = Math.PI / 180, E = 24 * R;

  /* parts: boxes in inches (x across, d front to back, z up), how far each one moves when exploded, and line details per face */
  function box(id, x0, x1, d0, d1, z0, z1, off, det){ return { id:id, b:[x0, x1, d0, d1, z0, z1], off:off, det:det || {} }; }
  var slats = [], i;
  for (i = 6; i < 120; i += 6) slats.push([i, 2, i, 78]);
  var roofLines = [];
  for (i = 8; i < 58; i += 8) roofLines.push([0, i, 124, i]);
  var PARTS = [
    box("plinth", 4, 116, 6, 38, 0, 4, [0, 0, -10]),
    box("postL", 0, 4, 0, 40, 4, 84, [-18, 0, 0]),
    box("postR", 116, 120, 0, 40, 4, 84, [18, 0, 0]),
    box("wall", 4, 116, 34, 40, 4, 84, [0, 30, 4], { front:slats,
      back:{ rects:[[40, 12, 64, 24]], circles:[[44, 18, 1.6], [49, 18, 1.6], [54, 18, 1.6], [59, 18, 1.6], [62, 14.5, 1]] } }),
    box("sinkCab", 6, 42, 8, 33, 4, 36, [-10, -16, 0], { front:{ rects:[[1, 1, 17.5, 31], [18.5, 1, 35, 31]], lines:[[16, 17, 16, 26], [20.5, 17, 20.5, 26]] } }),
    box("bbqCab", 42, 80, 8, 33, 4, 36, [0, -16, 0], { front:{ rects:[[1, 1, 18.5, 31], [19.5, 1, 37, 31]], lines:[[17, 17, 17, 26], [21.5, 17, 21.5, 26]] } }),
    box("fridge", 80, 114, 8, 33, 4, 36, [10, -16, 0], { front:{ rects:[[4, 5, 31, 30]], lines:[[2.5, 9, 2.5, 26], [5, 13.5, 30, 13.5], [5, 21.5, 30, 21.5], [6, 2.2, 29, 2.2], [6, 3.4, 29, 3.4]] } }),
    box("counter", 4, 116, 6, 34, 36, 38, [0, 0, 20], { top:{ rects:[[10, 6, 32, 21], [12, 8, 30, 19]] } }),
    box("faucet", 20, 22, 26, 28, 38, 47, [0, 0, 20]),
    box("bbq", 46, 76, 12, 30, 38, 48, [0, 0, 36], { front:{ lines:[[0, 6.5, 30, 6.5], [4, 8.2, 26, 8.2]], circles:[[6, 3.2, 1.5], [12, 3.2, 1.5], [18, 3.2, 1.5], [24, 3.2, 1.5]] }, top:{ circles:[[15, 9, 1.8]] } }),
    box("roof", -2, 122, -14, 44, 84, 88, [0, 0, 48], { top:{ lines:roofLines } })
  ];
  /* rear connections: port on the panel, then out behind the POD to a label on the ground */
  var PIPES = [
    { x:76, z:22, lx:122, ld:70, ty:6, label:"Power" }, { x:71, z:22, lx:92, ld:70, ty:15, label:"Gas" }, { x:66, z:22, lx:62, ld:70, ty:6, label:"Hot water" },
    { x:61, z:22, lx:32, ld:70, ty:15, label:"Cold water" }, { x:58, z:18.5, lx:2, ld:70, ty:6, label:"Gray water" }
  ];
  /* exploded callouts: point on the part, which side the label sits */
  var CALLS = [
    { part:"roof", p:[100, -14, 88], t:"Lift-up roof", side:1 },
    { part:"wall", p:[112, 34, 70], t:"Slatted back wall", side:1 },
    { part:"bbq", p:[46, 12, 44], t:"Built-in BBQ", side:-1 },
    { part:"counter", p:[8, 6, 38], t:"Countertop", side:-1 },
    { part:"sinkCab", p:[6, 8, 22], t:"Sink cabinet", side:-1 },
    { part:"fridge", p:[114, 20, 30], t:"Glass-door fridge", side:1 },
    { part:"bbqCab", p:[44, 8, 8], t:"BBQ cabinet", side:-1 }
  ];
  /* overall sizes, drawn once the outline is complete (rear view: back, right side and top face the camera).
     Each: the measured line, two extension lines from the POD to it, the label and where it sits in screen px. */
  var DIMS = [
    { a:[0, 60, 0], b:[120, 60, 0], ext:[[[0, 46, 0], [0, 64, 0]], [[120, 46, 0], [120, 64, 0]]], t:units("8 ft 6 in wide"), dx:0, dy:18, anchor:"middle" },
    { a:[138, -14, 0], b:[138, 44, 0], ext:[[[124, -14, 0], [142, -14, 0]], [[124, 44, 0], [142, 44, 0]]], t:units("3 ft deep"), dx:-12, dy:4, anchor:"end" }
  ];
  var BY = {}; PARTS.forEach(function(pt){ BY[pt.id] = pt; });

  var cam, rv, uv;
  function setCam(th){
    var s = Math.sin(th), c = Math.cos(th);
    cam = [s * Math.cos(E), -c * Math.cos(E), Math.sin(E)];
    rv = [c, s, 0];
    uv = [-s * Math.sin(E), c * Math.sin(E), Math.cos(E)];
  }
  function P(p){ return [p[0] * rv[0] + p[1] * rv[1], -(p[0] * uv[0] + p[1] * uv[1] + p[2] * uv[2])]; }
  function far(p){ return -(p[0] * cam[0] + p[1] * cam[1] + p[2] * cam[2]); }
  // a face: plane mapping from face coords (u, v) to the world, its normal and size
  function faces(b){
    var x0 = b[0], x1 = b[1], d0 = b[2], d1 = b[3], z0 = b[4], z1 = b[5];
    return [
      { k:"front", n:[0, -1, 0], w:x1 - x0, h:z1 - z0, m:function(u, v){ return [x0 + u, d0, z0 + v]; } },
      { k:"back",  n:[0, 1, 0],  w:x1 - x0, h:z1 - z0, m:function(u, v){ return [x1 - u, d1, z0 + v]; } },
      { k:"right", n:[1, 0, 0],  w:d1 - d0, h:z1 - z0, m:function(u, v){ return [x1, d0 + u, z0 + v]; } },
      { k:"left",  n:[-1, 0, 0], w:d1 - d0, h:z1 - z0, m:function(u, v){ return [x0, d1 - u, z0 + v]; } },
      { k:"top",   n:[0, 0, 1],  w:x1 - x0, h:d1 - d0, m:function(u, v){ return [x0 + u, d0 + v, z1]; } }
    ];
  }
  function pt(p){ var s = P(p); return s[0].toFixed(2) + " " + s[1].toFixed(2); }
  function poly(m, pts){ return "M" + pts.map(function(q){ return pt(m(q[0], q[1])); }).join("L") + "Z"; }
  function line(m, a){ return "M" + pt(m(a[0], a[1])) + "L" + pt(m(a[2], a[3])); }
  function circ(m, c){ var s = "", k; for (k = 0; k <= 24; k++){ var a = k / 24 * 2 * Math.PI; s += (k ? "L" : "M") + pt(m(c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2])); } return s + "Z"; }
  function moved(pt0, ex){ var o = pt0.off; return pt0.b.map(function(v, j){ return v + o[j >> 1] * ex; }); }
  function addOff(p, part, ex){ var o = BY[part].off; return [p[0] + o[0] * ex, p[1] + o[1] * ex, p[2] + o[2] * ex]; }

  function state(p){
    return { draw:ease(0, .17, p), dim:ease(.15, .21, p) - ease(.28, .31, p), panel:ease(.3, .38, p) - ease(.46, .52, p), th:mix(150, 32, ease(.5, .64, p)) * R, ex:ease(.66, .88, p), call:ease(.86, .94, p) };
  }
  /* paint order: if two boxes are apart along some axis, the one on the far side from the camera goes first.
     Comparing centres alone fails for long parts (the back wall would cover the cabinets in front of it). */
  function behind(a, b){
    for (var k = 0; k < 3; k++){
      var c = cam[k]; if (Math.abs(c) < 1e-6) continue;
      if (a.b[k * 2 + 1] <= b.b[k * 2] + .01) return c > 0 ? 1 : -1;   // a on the low side of b
      if (b.b[k * 2 + 1] <= a.b[k * 2] + .01) return c > 0 ? -1 : 1;   // a on the high side of b
    }
    return 0;
  }
  function depthOrder(items){
    var n = items.length, before = items.map(function(){ return []; }), deg = items.map(function(){ return 0; }), i, j;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++){
      var r = behind(items[i], items[j]);
      if (r > 0){ before[i].push(j); deg[j]++; } else if (r < 0){ before[j].push(i); deg[i]++; }
    }
    var out = [], left = items.map(function(_, k){ return k; });
    while (left.length){
      // among parts with nothing left behind them, take the farthest; break any cycle the same way
      var ready = left.filter(function(k){ return deg[k] === 0; }), pool = ready.length ? ready : left;
      pool.sort(function(x, y){ return items[y].f - items[x].f; });
      var k0 = pool[0]; out.push(items[k0]); left.splice(left.indexOf(k0), 1);
      before[k0].forEach(function(t){ deg[t]--; }); deg[k0] = -1;
    }
    return out;
  }
  function build(s){
    setCam(s.th);
    var out = [], list = PARTS.map(function(pt0, idx){ var b = moved(pt0, s.ex); return { pt:pt0, b:b, idx:idx, f:far([(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2]) }; });
    list = depthOrder(list);
    list.forEach(function(it){
      var t = ease(0, 1, s.draw * 1.6 - it.idx / PARTS.length * .6), d = (1 - t).toFixed(3), det = it.pt.det;
      faces(it.b).forEach(function(f){
        if (f.n[0] * cam[0] + f.n[1] * cam[1] + f.n[2] * cam[2] <= .02) return;
        out.push('<path class="xf" style="fill-opacity:' + (t * t).toFixed(3) + ';stroke-dashoffset:' + d + '" pathLength="1" d="' + poly(f.m, [[0, 0], [f.w, 0], [f.w, f.h], [0, f.h]]) + '"/>');
        var dd = det[f.k]; if (!dd || t < .6) return;
        var o = clamp((t - .6) / .4).toFixed(3), segs = Array.isArray(dd) ? { lines:dd } : dd, path = "";
        (segs.lines || []).forEach(function(a){ path += line(f.m, a); });
        (segs.rects || []).forEach(function(r){ path += poly(f.m, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); });
        (segs.circles || []).forEach(function(c){ path += circ(f.m, c); });
        var cls = it.pt.id === "wall" && f.k === "back" ? "xd xpanel" : "xd";
        out.push('<path class="' + cls + '" style="opacity:' + o + '" d="' + path + '"/>');
      });
    });
    // overall sizes
    if (s.dim > .01){
      var u = 1 / FIT, gd = '<g class="xdims" style="opacity:' + Math.min(1, s.dim * 1.5).toFixed(3) + '">';
      DIMS.forEach(function(m, k){
        var len = clamp(s.dim * 1.5 - k * .15), A = P(m.a), B = P(m.b), Bx = [A[0] + (B[0] - A[0]) * len, A[1] + (B[1] - A[1]) * len];
        m.ext.forEach(function(e){ gd += '<path class="xext" d="M' + pt(e[0]) + "L" + pt(e[1]) + '"/>'; });
        gd += '<path d="M' + A[0].toFixed(2) + " " + A[1].toFixed(2) + "L" + Bx[0].toFixed(2) + " " + Bx[1].toFixed(2) + '"/>';
        // end ticks, angled across the line
        [A, B].forEach(function(q, e){ if (e && len < 1) return; gd += '<path d="M' + (q[0] - 4 * u).toFixed(2) + " " + (q[1] + 4 * u).toFixed(2) + "L" + (q[0] + 4 * u).toFixed(2) + " " + (q[1] - 4 * u).toFixed(2) + '"/>'; });
        var mid = P([(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2, (m.a[2] + m.b[2]) / 2]);
        gd += '<text x="' + (mid[0] + m.dx * u).toFixed(2) + '" y="' + (mid[1] + m.dy * u).toFixed(2) + '" text-anchor="' + m.anchor + '" style="opacity:' + clamp(len * 2 - 1).toFixed(3) + '">' + m.t + "</text>";
      });
      out.push(gd + "</g>");
    }
    // rear connections
    if (s.panel > .01){
      var g = '<g class="xpipes" style="opacity:' + s.panel.toFixed(3) + '">';
      PIPES.forEach(function(q, k){
        var a = addOff([q.x, 40, q.z], "wall", s.ex), b = addOff([q.x, 52, q.z], "wall", s.ex), c = addOff([q.lx, q.ld, 0], "wall", s.ex);
        var len = clamp(s.panel * 1.4 - k * .08);
        g += '<path pathLength="1" style="stroke-dashoffset:' + (1 - len).toFixed(3) + '" d="M' + pt(a) + "L" + pt(b) + "L" + pt([c[0], c[1], q.z]) + "L" + pt(c) + '"/>';
        var cs = P(c);
        g += '<circle cx="' + cs[0].toFixed(2) + '" cy="' + cs[1].toFixed(2) + '" r=".9"/><text x="' + cs[0].toFixed(2) + '" y="' + (cs[1] + q.ty).toFixed(2) + '" text-anchor="middle" style="opacity:' + clamp(len * 2 - 1).toFixed(3) + '">' + q.label + "</text>";
      });
      out.push(g + "</g>");
    }
    return out;
  }
  // fixed frame: the union of the drawing's bounds over the whole sequence, plus room for labels
  var VB;
  // frame what is on screen now: the parts (and the pipe labels while they show), scaled to fill the stage,
  // with fixed room in screen pixels for the labels at the sides
  var VB, FIT = 3, FMIN = 0, FW = 0;
  function frame(s, probe){
    setCam(s.th);
    var mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
    function add(q){ mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mny = Math.min(mny, q[1]); mxy = Math.max(mxy, q[1]); }
    PARTS.forEach(function(pt0){ var b = moved(pt0, s.ex);
      [0, 1].forEach(function(a){ [2, 3].forEach(function(c){ [4, 5].forEach(function(e){ add(P([b[a], b[c], b[e]])); }); }); });
    });
    var box0 = [mnx, mny, mxx, mxy];
    PIPES.forEach(function(q){ var c = P(addOff([q.lx, q.ld, 0], "wall", s.ex)); add([c[0] - 9, c[1]]); add([c[0] + 9, c[1] + q.ty + 2]); });
    var t = clamp(s.panel * 3), bx = [mix(box0[0], mnx, t), mix(box0[1], mny, t), mix(box0[2], mxx, t), mix(box0[3], mxy, t)];
    // make room for the size lines and their labels while they show
    var td = clamp(s.dim * 3);
    if (td > 0){
      var dm = box0.slice();
      DIMS.forEach(function(m){ [m.a, m.b].concat(m.ext.map(function(e){ return e[1]; })).forEach(function(q){ var v = P(q); dm[0] = Math.min(dm[0], v[0]); dm[1] = Math.min(dm[1], v[1]); dm[2] = Math.max(dm[2], v[0]); dm[3] = Math.max(dm[3], v[1] + 10); }); });
      var nar = innerWidth < 860; dm[0] -= nar ? 46 : 18; dm[2] += nar ? 52 : 20; // label room either side (labels keep their screen size, so phones need more)
      bx = [Math.min(bx[0], mix(box0[0], dm[0], td)), Math.min(bx[1], mix(box0[1], dm[1], td)), Math.max(bx[2], mix(box0[2], dm[2], td)), Math.max(bx[3], mix(box0[3], dm[3], td))];
    }
    var W = svg.clientWidth || 800, H = svg.clientHeight || 600, mob = innerWidth < 860;
    var padX = mob ? 8 : mix(40, 170, s.call), padY = mob ? 12 : 48, gw = bx[2] - bx[0], gh = bx[3] - bx[1];
    var f = Math.min((W - 2 * padX) / gw, (H - 2 * padY) / gh);
    if (probe) return f;
    // the most cramped stage sets the base zoom; others may zoom in a little, never more than 20%
    if (FW !== W + "x" + H){ FW = W + "x" + H; FMIN = 1e9; for (var q = 0; q <= 1.0001; q += .04) FMIN = Math.min(FMIN, frame(state(q), true)); }
    FIT = Math.min(f, FMIN * 1.2);
    var vw = W / FIT, vh = H / FIT, cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2;
    VB = [cx - vw / 2, cy - vh / 2, vw, vh];
    svg.setAttribute("viewBox", VB.map(function(v){ return v.toFixed(2); }).join(" "));
    svg.style.setProperty("--u", (1 / FIT).toFixed(4) + "px");
  }
  function callouts(s){
    if (s.call < .01) return "";
    setCam(s.th);
    var g = '<g class="xcall" style="opacity:' + s.call.toFixed(3) + '">', u = 1 / FIT, L = VB[0] + 4 * u, Rr = VB[0] + VB[2] - 4 * u, GAP = 30 * u;
    [-1, 1].forEach(function(side){
      var cs = CALLS.filter(function(c){ return c.side === side; }).map(function(c){ return { c:c, a:P(addOff(c.p, c.part, s.ex)) }; });
      cs.sort(function(m, n){ return m.a[1] - n.a[1]; });
      // labels keep their part's height where they can, pushed apart to at least GAP
      var ys = cs.map(function(o){ return o.a[1]; });
      for (var k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + GAP);
      cs.forEach(function(o, k){
        var a = o.a, y = ys[k], tx = side < 0 ? L : Rr, ex = side < 0 ? L + 130 * u : Rr - 130 * u;
        g += '<circle cx="' + a[0].toFixed(2) + '" cy="' + a[1].toFixed(2) + '" r=".9"/><path d="M' + a[0].toFixed(2) + " " + a[1].toFixed(2) + "L" + (ex + side * -12 * u).toFixed(2) + " " + y.toFixed(2) + "L" + ex.toFixed(2) + " " + y.toFixed(2) + '"/>' +
          '<text x="' + tx.toFixed(2) + '" y="' + (y + 4.5 * u).toFixed(2) + '" text-anchor="' + (side < 0 ? "start" : "end") + '">' + o.c.t + "</text>";
      });
    });
    return g + "</g>";
  }
  function progress(){
    var r = sec.getBoundingClientRect(), stick = stickH(), span = r.height - (innerHeight - stick);
    return span > 0 ? clamp((stick - r.top) / span) : 1;
  }
  // scroll sets a target; the drawing glides toward it every frame, so wheel steps never show as jumps
  function lead(){ var r = sec.getBoundingClientRect(); return clamp((innerHeight - r.top) / Math.max(1, innerHeight - stickH())); }
  var cur = null, last = 0;
  function render(p, l){
    var s = state(p);
    // one continuous line drawing from the moment the section enters until it is fully drawn
    s.draw = clamp(ease(0, 1, l) * .45 + ease(0, .17, p) * .55);
    frame(s);
    svg.innerHTML = build(s).join("") + callouts(s);
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    var k = p < .3 ? 0 : p < .5 ? 1 : 2;
    steps.forEach(function(li, j){ li.classList.toggle("on", j === k); });
  }
  function draw(now){
    ticking = false;
    if (sec.classList.contains("static")){ render(1, 1); return; }
    var tp = progress(), tl = lead();
    now = now || performance.now();
    if (!cur){ cur = { p:tp, l:tl }; last = now; }
    var dt = Math.min(64, now - last); last = now;
    var a = 1 - Math.exp(-dt / 110);
    cur.p += (tp - cur.p) * a; cur.l += (tl - cur.l) * a;
    if (Math.abs(tp - cur.p) < 1e-4) cur.p = tp;
    if (Math.abs(tl - cur.l) < 1e-4) cur.l = tl;
    render(cur.p, cur.l);
    if (cur.p !== tp || cur.l !== tl) kick();
  }
  function kick(){ if (!ticking){ ticking = true; requestAnimationFrame(draw); } }
  if (reduce) sec.classList.add("static");
  else addEventListener("scroll", kick, { passive:true });
  addEventListener("resize", function(){ cur = null; draw(); });
  draw();
})();

/* ---------- Sticky subnav: active section ---------- */
var links = $$(".subnav a"), secs = links.map(function(a){ return document.getElementById(a.getAttribute("href").slice(1)); });
function activeSec(){
  var y = innerHeight * .35, on = -1;
  secs.forEach(function(s, i){ if (s && s.getBoundingClientRect().top < y) on = i; });
  links.forEach(function(a, i){ a.classList.toggle("on", i === on); });
  var a = links[on]; if (a && a.scrollIntoView && innerWidth < 760) a.parentNode.scrollTo({ left: a.offsetLeft - 16 });
}

/* ---------- Mini buy box: appears once the POD showcase has scrolled by (the buy box on the product page), then stays ---------- */
var mini = $("#mini"), miniLink = mini && $("a", mini), anchor = $("#pod") || $("#buy");
function onScroll(){
  $("#hd").classList.toggle("solid", scrollY > 10);
  var show = anchor ? anchor.getBoundingClientRect().bottom < innerHeight * .5 : scrollY > innerHeight;
  if (mini){ mini.classList.toggle("show", show); mini.setAttribute("aria-hidden", String(!show)); miniLink.tabIndex = show ? 0 : -1; }
  activeSec();
}
addEventListener("scroll", onScroll, { passive:true }); onScroll();

/* ---------- In-page links ---------- */
document.addEventListener("click", function(e){
  var a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute("href").length < 2) return;
  var t = document.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  if (a.dataset.cta) track("cta_click", { cta: a.dataset.cta });
});

/* ---------- Forms ---------- */
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if ($("#cbForm")) $("#cbForm").addEventListener("submit", function(e){
  e.preventDefault(); var f = e.target, m = $(".msg", f);
  var bad = { name: f.name.value.trim().length < 2, email: !EMAIL.test(f.email.value.trim()), message: f.message.value.trim().length < 3 };
  Object.keys(bad).forEach(function(k){ f[k].closest(".fld").classList.toggle("bad", bad[k]); f[k].setAttribute("aria-invalid", String(bad[k])); });
  if (bad.name || bad.email || bad.message){ m.textContent = "Please add your name, a valid email and a short message."; (bad.name ? f.name : bad.email ? f.email : f.message).focus(); return; }
  m.textContent = "Thank you. We'll reply within one business day."; $("button", f).disabled = true; track("generate_lead", { form:"contact" });
});
$$("#cbForm input, #cbForm textarea").forEach(function(el){ el.addEventListener("input", function(){ el.closest(".fld").classList.remove("bad"); el.removeAttribute("aria-invalid"); }); });
if ($("#newsForm")) $("#newsForm").addEventListener("submit", function(e){
  e.preventDefault(); var m = $(".msg", e.target);
  if (!EMAIL.test($("#newsEmail").value)){ m.textContent = "Enter an email like name@example.com."; return; }
  m.textContent = "You're on the list."; track("newsletter_signup", {});
});
$$(".faq details").forEach(function(d){ d.addEventListener("toggle", function(){ if (d.open) track("faq_expand", { question: $("summary", d).textContent }); }); });

/* ---------- Hero title: TextRoll, run automatically every 4.5 s ----------
   Port of the supplied TextRoll component (stagger 35 ms from the centre, 0.3 s ease-in-out, y 0 to -100% and 100% to 0). */
(function(){
  var h = $("#h-hero"); if (!h || reduce) return;
  var text = h.textContent, STAGGER = 35, mid = (text.length - 1) / 2, k = 0, maxD = 0;
  h.setAttribute("aria-label", text);
  h.innerHTML = text.split(" ").map(function(w, wi){
    var start = k; k += w.length + 1;
    var letters = w.split("").map(function(c, i){
      var d = STAGGER * Math.abs(start + i - mid); maxD = Math.max(maxD, d);
      return '<span class="c" style="--d:' + d.toFixed(0) + 'ms">' + c + "</span>";
    }).join("");
    return '<span class="tr" aria-hidden="true"><span class="l1">' + letters + '</span><span class="l2">' + letters + "</span></span>";
  }).join(" ");
  var hero = $(".hero"), seen = true;
  function run(){
    if (!seen || document.hidden) return;
    h.classList.remove("roll"); void h.offsetWidth; h.classList.add("roll");
    // both copies are the same word, so dropping the class afterwards resets with no visible jump
    setTimeout(function(){ h.classList.remove("roll"); }, maxD + 360);
  }
  new IntersectionObserver(function(en){ seen = en[0].isIntersecting; }).observe(hero);
  setTimeout(run, 900); setInterval(run, 4500);
})();

/* ---------- Quiet reveal ---------- */
if (!reduce && "IntersectionObserver" in window){
  document.documentElement.classList.add("rise-on");
  var io = new IntersectionObserver(function(en){ en.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin:"0px 0px -8% 0px" });
  $$("[data-rise], .panel-fig").forEach(function(el){ io.observe(el); });
}
track("view_item", { value: P.price });

/* Back to top */
(function(){
  var b = document.createElement("button");
  b.type = "button"; b.className = "totop"; b.setAttribute("aria-label", "Back to top");
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  document.body.appendChild(b);
  b.addEventListener("click", function(){ scrollTo({ top:0, behavior: reduce ? "auto" : "smooth" }); });
  function upd(){ b.classList.toggle("show", scrollY > innerHeight * 1.5); }
  addEventListener("scroll", upd, { passive:true }); upd();
})();

/* Home: interactive 3D POD in place of a photo, loaded when it comes near the screen */
(function(){
  var el = $("[data-pod3d]"); if (!el) return;
  var go = function(){
    el.insertAdjacentHTML("afterbegin", '<p class="p3d-load">Loading 3D view</p>');
    import(new URL("assets/js/pod3d.js", document.baseURI).href).then(function(mod){
      $$(".p3d-load", el).forEach(function(n){ n.remove(); });
      mod.mount(el, { embed: true }); mod.setColors("gray", "white"); mod.setLabels(units("8 ft 6 in wide"), units("3 ft deep"));
      var fb = $("img", el); if (fb) fb.remove();
      track("home_3d_view", {});
    }).catch(function(){ $$(".p3d-load", el).forEach(function(n){ n.remove(); }); });
  };
  if (!("IntersectionObserver" in window)) return go();
  var io3 = new IntersectionObserver(function(en){ if (en[0].isIntersecting){ io3.disconnect(); go(); } }, { rootMargin: "300px 0px" });
  io3.observe(el);
})();

unitsIn(document.body);
})();
