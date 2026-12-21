/* NOL POD, interactive 3D model for the product page gallery.
   Built in code to the published footprint (260 x 92 cm). Units are meters, y is up, +z faces the viewer.
   Exports mount(stage) and setColors(pod, cabinets). Three.js is vendored in assets/vendor/three. */
import * as THREE from "../vendor/three/three.module.min.js";
import { OrbitControls } from "../vendor/three/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "../vendor/three/jsm/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "../vendor/three/jsm/lights/RectAreaLightUniformsLib.js";
import { EXRLoader } from "../vendor/three/jsm/loaders/EXRLoader.js";
import { RoomEnvironment } from "../vendor/three/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "../vendor/three/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "../vendor/three/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "../vendor/three/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "../vendor/three/jsm/postprocessing/OutputPass.js";
const HDR = (n) => import("../vendor/hdri/" + n + ".js").then((m) => m.default); // Poly Haven light maps (CC0) as EXR data URIs
const BG = 0xe9e8e3;

const SHADE = { gray: 0x2e3033, white: 0xeeece7 };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;

let root, renderer, scene, camera, controls, composer = null, running = false, last = 0;
let podGroup, dimGroup, dimLabels = [], tipEl, roof, struts = [], doors = [], podMats = [], cabMats = [], steelMats = [], ledMat, ledLight;
let EMBED = false, onScreen = true;
let roofOpen = true, roofT = 1, doorsOpen = false, idleSince = 0, userMoved = false;
const ROOF_OPEN = -1.72, ROOF_CLOSED = 0, HINGE = new THREE.Vector3(0, 1.4, .50), FLAP = .59;

/* ---------- procedural textures (generated once, tileable, sized in meters through world-space UVs) ---------- */
function canvasTex(n, paint, color){
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), img = x.createImageData(n, n); paint(img.data, n); x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t;
}
function hash(i){ i = (i ^ 61) ^ (i >>> 16); i = i + (i << 3); i = i ^ (i >>> 4); i = Math.imul(i, 0x27d4eb2d); return ((i ^ (i >>> 15)) >>> 0) / 4294967296; }
function smoothNoise(n, cell, seed){ // tileable value noise
  const g = n / cell, v = new Float32Array(n * n), at = (i, j) => hash(((i % g + g) % g) * 7919 + ((j % g + g) % g) * 104729 + seed);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const fx = x / cell, fy = y / cell, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, w = fy - j;
    const su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w);
    v[y * n + x] = (at(i, j) * (1 - su) + at(i + 1, j) * su) * (1 - sw) + (at(i, j + 1) * (1 - su) + at(i + 1, j + 1) * su) * sw;
  }
  return v;
}
let TEX;
function textures(){
  if (TEX) return TEX;
  const N = 512;
  // brushed stainless: long horizontal grain
  const lines = new Float32Array(N); for (let y = 0; y < N; y++) lines[y] = hash(y * 31 + 7);
  const brushed = canvasTex(N, (d, n) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const k = (y * n + x) * 4, g = .5 + (lines[y] - .5) * .55 + (hash(y * 977 + (x >> 5)) - .5) * .15; const v = Math.max(0, Math.min(255, g * 255));
    d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; } });
  // powder coat: fine orange-peel
  const peel = smoothNoise(N, 4, 11), peel2 = smoothNoise(N, 16, 5);
  const powder = canvasTex(N, (d, n) => { for (let i = 0; i < n * n; i++){ const v = (peel[i] * .7 + peel2[i] * .3) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } });
  // dark quartz counter: soft clouds plus fine light and dark speckle
  const cloud = smoothNoise(N, 64, 3), cloud2 = smoothNoise(N, 16, 9);
  const stone = canvasTex(N, (d, n) => { for (let i = 0; i < n * n; i++){
    let v = 40 + (cloud[i] - .5) * 10 + (cloud2[i] - .5) * 6; const h = hash(i * 13 + 1);
    if (h > .985) v += 55 * (h - .985) / .015 + 20; else if (h < .02) v -= 14;
    d[i * 4] = v; d[i * 4 + 1] = v + 1; d[i * 4 + 2] = v + 3; d[i * 4 + 3] = 255; } }, true);
  // pale limestone paving, 60 cm tiles (one tile per texture), grout at the edge
  const fc = smoothNoise(N, 128, 21), ff = smoothNoise(N, 8, 4);
  const paving = canvasTex(N, (d, n) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const i = y * n + x, e = Math.min(x, y, n - 1 - x, n - 1 - y); let v = 214 + (fc[i] - .5) * 16 + (ff[i] - .5) * 7;
    if (hash(i * 7 + 3) > .993) v -= 18; if (e < 2) v = 150; else if (e < 4) v -= 22;
    d[i * 4] = v + 3; d[i * 4 + 1] = v + 1; d[i * 4 + 2] = v - 4; d[i * 4 + 3] = 255; } }, true);
  const pavingRough = canvasTex(N, (d, n) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
    const i = y * n + x, e = Math.min(x, y, n - 1 - x, n - 1 - y); const v = e < 4 ? 255 : 190 + (ff[i] - .5) * 60;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } });
  const rep = (t, r) => { t = t.clone(); t.repeat.set(r, r); t.needsUpdate = true; return t; };
  TEX = { brushed: rep(brushed, 1.6), brushedR: rep(brushed, 1.6), powder: rep(powder, 6), stone: rep(stone, 1.4), stoneB: rep(cloud2Tex(), 1.4), paving: rep(paving, 1 / .6), pavingR: rep(pavingRough, 1 / .6) };
  function cloud2Tex(){ return canvasTex(N, (d, n) => { for (let i = 0; i < n * n; i++){ const v = cloud2[i] * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } }); }
  return TEX;
}
// project UVs from world size along each face's dominant axis, so textures keep their scale on every part
function worldUV(g){
  const p = g.attributes.position, nrm = g.attributes.normal; if (!nrm) g.computeVertexNormals();
  const n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++){
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v; if (ay >= ax && ay >= az){ u = p.getX(i); v = p.getZ(i); } else if (ax >= az){ u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}

/* ---------- materials ---------- */
function mats(){
  const T = textures();
  const powder = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .58, metalness: .15, bumpMap: T.powder, bumpScale: .35, clearcoat: .08, clearcoatRoughness: .5 });
  const m = {
    pod: powder(SHADE.gray),
    door: new THREE.MeshPhysicalMaterial({ color: SHADE.white, roughness: .4, metalness: .05, bumpMap: T.powder, bumpScale: .25, clearcoat: .15, clearcoatRoughness: .45 }),
    steel: new THREE.MeshPhysicalMaterial({ color: 0xb4c0ce, metalness: 1, roughness: .3, roughnessMap: T.brushedR, bumpMap: T.brushed, bumpScale: .08, anisotropy: .85, anisotropyRotation: 0 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x86909c, roughness: .4, metalness: 1 }),
    black: new THREE.MeshPhysicalMaterial({ color: 0x0e0f10, roughness: .38, metalness: .5, clearcoat: .2 }),
    blackMatte: new THREE.MeshStandardMaterial({ color: 0x141516, roughness: .75, metalness: .2 }),
    top: new THREE.MeshPhysicalMaterial({ map: T.stone, roughness: .3, roughnessMap: T.stoneB, metalness: 0, clearcoat: .35, clearcoatRoughness: .25 }),
    inside: new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: .9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: 0, transparent: true, opacity: .1, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false }),
    fridgeIn: new THREE.MeshStandardMaterial({ color: 0xf3e6d2, emissive: 0xffd7a3, emissiveIntensity: .6, roughness: .6, side: THREE.BackSide }),
    wire: new THREE.MeshStandardMaterial({ color: 0xcfd1d3, roughness: .3, metalness: 1 }),
    green: new THREE.MeshPhysicalMaterial({ color: 0x4f6d2c, roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x24320f, emissiveIntensity: .3 }),
    amber: new THREE.MeshPhysicalMaterial({ color: 0xb87a30, roughness: .05, clearcoat: 1, clearcoatRoughness: .05, emissive: 0x5a3610, emissiveIntensity: .35 }),
    label: new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: .8 }),
    can: new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .22, metalness: 1 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: .9 }),
    led: new THREE.MeshStandardMaterial({ color: 0xffe2b8, emissive: 0xffc982, emissiveIntensity: 2.2 })
  };
  podMats = [m.pod]; cabMats = [m.door]; steelMats = [m.steel, m.steelDark, m.wire, m.can]; ledMat = m.led;
  m.pod.envMapIntensity = .75; m.door.envMapIntensity = .85; m.top.envMapIntensity = .8;
  return m;
}

/* ---------- geometry helpers ---------- */
function shade(o){ o.traverse((n) => { if (n.isMesh){ n.castShadow = true; n.receiveShadow = true; } }); return o; }
// box from extents
function B(x1, x2, y1, y2, z1, z2, mat, r = .003){
  const w = x2 - x1, h = y2 - y1, d = z2 - z1;
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)) : new THREE.BoxGeometry(w, h, d);
  g.translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); worldUV(g); g.translate(-(x1 + x2) / 2, -(y1 + y2) / 2, -(z1 + z2) / 2);
  const mesh = new THREE.Mesh(g, mat); mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  return shade(mesh);
}
function tag(o, name){ o.traverse((n) => { n.userData.part = name; }); return o; }
function cyl(r, len, mat, seg = 24){ return shade(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat)); }
function between(mesh, a, b){ // orient a y-axis cylinder from a to b
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  mesh.scale.set(1, len, 1); mesh.position.copy(a).addScaledVector(d, .5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}

/* ---------- the POD ---------- */
function build(m){
  const pod = new THREE.Group();
  const PL = .07, CT = .79, TOP = .81, FZ = .43;

  // frame: side panels, plinth, back, back posts
  pod.add(B(-1.30, -1.21, 0, 1.0, -.46, .46, m.pod, .006), B(1.21, 1.30, 0, 1.0, -.46, .46, m.pod, .006));
  pod.add(B(-1.21, 1.21, 0, PL, -.40, .46, m.pod), B(-1.21, 1.21, 0, .02, -.46, -.40, m.pod, 0));
  pod.add(B(-1.21, 1.21, PL, 1.40, -.46, -.42, m.pod, .002));
  [[-1.25, -.4], [1.25, -.4], [-1.25, .4], [1.25, .4]].forEach(([x, z]) => { const f = cyl(.022, .012, m.rubber); f.position.set(x, -.002, z); pod.add(f); });
  // four corner posts on the side panels carry the fixed roof
  [-1, 1].forEach((sx) => [[-.46, -.38], [.38, .46]].forEach(([z1, z2]) => pod.add(tag(B(sx > 0 ? 1.21 : -1.30, sx > 0 ? 1.30 : -1.21, .99, 1.40, z1, z2, m.pod, .004), "Roof post"))));
  // open cabinet boxes behind the doors: floor, back and partitions
  pod.add(B(-1.21, .556, PL, PL + .015, -.42, FZ, m.inside, 0), B(-1.21, .556, PL, CT, -.42, -.41, m.inside, 0));
  pod.add(B(-.29, -.282, PL, CT, -.41, FZ, m.inside, 0), B(.556, .561, PL, CT, -.41, FZ, m.inside, 0));

  // counter with cut-outs for sink and grill
  const s = new THREE.Shape(); const P = (x, z) => [x, -z];
  s.moveTo(...P(-1.21, -.42)); s.lineTo(...P(1.21, -.42)); s.lineTo(...P(1.21, .472)); s.lineTo(...P(-1.21, .472)); s.closePath();
  const hole = (x1, x2, z1, z2) => { const h = new THREE.Path(); h.moveTo(...P(x1, z1)); h.lineTo(...P(x1, z2)); h.lineTo(...P(x2, z2)); h.lineTo(...P(x2, z1)); h.closePath(); return h; };
  s.holes.push(hole(-1.06, -.66, -.30, .20), hole(-.27, .44, -.38, .13));
  const cg = new THREE.ExtrudeGeometry(s, { depth: TOP - CT, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 2 }); cg.rotateX(-Math.PI / 2); worldUV(cg);
  const counter = shade(new THREE.Mesh(cg, m.top)); counter.position.y = CT; pod.add(tag(counter, "Countertop"));

  // sink: stainless basin and rim, black gooseneck faucet
  const sink = new THREE.Group();
  const bx1 = -1.05, bx2 = -.67, bz1 = -.29, bz2 = .19, by = .62;
  sink.add(B(bx1, bx2, by, by + .006, bz1, bz2, m.steel, 0));
  sink.add(B(bx1, bx1 + .004, by, TOP, bz1, bz2, m.steel, 0), B(bx2 - .004, bx2, by, TOP, bz1, bz2, m.steel, 0));
  sink.add(B(bx1, bx2, by, TOP, bz1, bz1 + .004, m.steel, 0), B(bx1, bx2, by, TOP, bz2 - .004, bz2, m.steel, 0));
  const rs = new THREE.Shape(); rs.moveTo(...P(-1.075, -.32)); rs.lineTo(...P(-.645, -.32)); rs.lineTo(...P(-.645, .225)); rs.lineTo(...P(-1.075, .225)); rs.closePath();
  rs.holes.push(hole(-1.05, -.67, -.29, .19));
  const rg = new THREE.ExtrudeGeometry(rs, { depth: .004, bevelEnabled: false }); rg.rotateX(-Math.PI / 2);
  const rim = shade(new THREE.Mesh(rg, m.steel)); rim.position.y = TOP; sink.add(rim);
  const drain = cyl(.022, .004, m.steelDark); drain.position.set(-.86, by + .007, -.05); sink.add(drain);
  const fx = -.86, fz = -.36;
  const neck = new THREE.CatmullRomCurve3([[fx, TOP, fz], [fx, 1.0, fz], [fx, 1.07, fz + .03], [fx, 1.08, fz + .1], [fx, 1.05, fz + .17], [fx, .99, fz + .19]].map((p) => new THREE.Vector3(...p)));
  sink.add(shade(new THREE.Mesh(new THREE.TubeGeometry(neck, 64, .011, 16), m.black)));
  const base = cyl(.022, .03, m.black); base.position.set(fx, TOP + .015, fz); sink.add(base);
  const lever = cyl(.007, .07, m.black); lever.rotation.z = Math.PI / 2.4; lever.position.set(fx + .04, .9, fz); sink.add(lever);
  pod.add(tag(sink, "Stainless sink and faucet"));

  // grill: control panel, knobs, hood with handle and thermometer
  const grill = new THREE.Group();
  grill.add(B(-.282, .45, .58, TOP + .002, .1, .462, m.steel, .004));
  grill.add(B(-.27, .44, .70, TOP + .004, -.38, .13, m.steel, 0));
  grill.add(B(-.282, .45, .555, .58, .1, .455, m.blackMatte, 0));
  [-.161, -.003, .151, .306].forEach((x) => {
    const k = cyl(.03, .035, m.steel, 32); k.rotation.x = Math.PI / 2; k.position.set(x, .675, .48); grill.add(k);
    const ring = cyl(.036, .004, m.steelDark, 32); ring.rotation.x = Math.PI / 2; ring.position.set(x, .675, .463); grill.add(ring);
  });
  const prof = new THREE.Shape(); const Q = (z, y) => [-z, y];
  prof.moveTo(...Q(-.37, TOP)); prof.lineTo(...Q(-.37, .95));
  prof.quadraticCurveTo(...Q(-.36, 1.04), ...Q(-.2, 1.04)); prof.lineTo(...Q(.02, 1.04));
  prof.quadraticCurveTo(...Q(.17, 1.04), ...Q(.17, .93)); prof.lineTo(...Q(.17, .835)); prof.lineTo(...Q(.15, TOP)); prof.closePath();
  const hg = new THREE.ExtrudeGeometry(prof, { depth: .69, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 28 });
  hg.rotateY(Math.PI / 2); worldUV(hg);
  const hood = shade(new THREE.Mesh(hg, m.steel)); hood.position.x = -.263; grill.add(hood);
  const bar = cyl(.011, .62, m.steel); bar.rotation.z = Math.PI / 2; bar.position.set(.083, .875, .225); grill.add(bar);
  [-.18, .35].forEach((x) => { const so = cyl(.008, .06, m.steel); so.rotation.x = Math.PI / 2; so.position.set(x, .875, .2); grill.add(so); });
  const th = cyl(.026, .012, m.steel, 32); th.rotation.x = Math.PI / 2 - .5; th.position.set(.083, .99, .135); grill.add(th);
  const face = cyl(.021, .002, m.label, 32); face.rotation.x = Math.PI / 2 - .5; face.position.set(.083, .993, .141); grill.add(face);
  pod.add(tag(grill, "Built-in propane BBQ"));

  // filler beside the grill (cabinet color)
  pod.add(tag(B(.452, .556, .555, .79, FZ, .452, m.door, .003), "BBQ cabinet"));

  // fridge: black frame, lit interior, shelves, bottles and cans, glass door
  const fr = new THREE.Group();
  fr.add(B(.561, .618, .071, CT, .40, .46, m.black, .003), B(1.142, 1.21, .071, CT, .40, .46, m.black, .003));
  fr.add(B(.618, 1.142, .071, .151, .40, .46, m.black, 0), B(.618, 1.142, .712, CT, .40, .46, m.black, 0));
  fr.add(B(.60, 1.17, .085, .118, .459, .466, m.blackMatte, 0));
  for (let x = .62; x < 1.16; x += .022) fr.add(B(x, x + .01, .09, .113, .462, .468, m.inside, 0));
  const inner = new THREE.Mesh(new THREE.BoxGeometry(.52, .57, .5), m.fridgeIn); inner.position.set(.88, .43, .17); fr.add(inner);
  [.31, .51].forEach((y) => { for (let z = -.05; z < .4; z += .03) fr.add(B(.62, 1.14, y, y + .004, z, z + .004, m.wire, 0)); fr.add(B(.62, 1.14, y, y + .006, .39, .4, m.wire, 0)); });
  const bottle = (mat, h) => {
    const pts = [[0, 0], [.03, 0], [.032, .005], [.032, h * .55], [.026, h * .68], [.012, h * .82], [.011, h * .97], [.013, h], [0, h]].map((p) => new THREE.Vector2(p[0], p[1]));
    const g = new THREE.Group(); g.add(shade(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat)));
    const lab = shade(new THREE.Mesh(new THREE.CylinderGeometry(.0325, .0325, h * .22, 24, 1, true), m.label)); lab.position.y = h * .3; g.add(lab);
    return g;
  };
  [.68, .81, .94, 1.07].forEach((x) => { const b = bottle(m.green, .22); b.position.set(x, .515, .2); fr.add(b); });
  [.68, .81, .94, 1.07].forEach((x) => { const b = bottle(m.amber, .19); b.position.set(x, .12, .2); fr.add(b); });
  [.7, .79, .88].forEach((x) => { const c = cyl(.032, .12, m.can, 24); c.position.set(x, .375, .22); fr.add(c); });
  fr.add(B(.618, 1.142, .151, .712, .462, .466, m.glass, 0));
  const fh = cyl(.008, .52, m.steel); fh.position.set(.59, .43, .485); fr.add(fh);
  [.2, .66].forEach((y) => { const so = cyl(.005, .03, m.steel); so.rotation.x = Math.PI / 2; so.position.set(.59, y, .472); fr.add(so); });
  pod.add(tag(fr, "Glass-door fridge"));

  // doors: hinged groups so they can swing open
  const door = (x1, x2, y1, y2, hingeLeft, hy, hl, name) => {
    const g = new THREE.Group(), w = x2 - x1;
    g.position.set(hingeLeft ? x1 : x2, 0, FZ);
    const panel = B(0, w, y1, y2, 0, .022, m.door, .004); panel.position.x = hingeLeft ? w / 2 : -w / 2; g.add(panel);
    const hx = hingeLeft ? w - .035 : -w + .035;
    const h = B(hx - .007, hx + .007, hy - hl / 2, hy + hl / 2, .036, .048, m.black, .005); g.add(h);
    [hy - hl / 2 + .015, hy + hl / 2 - .015].forEach((y) => { const so = cyl(.004, .016, m.black); so.rotation.x = Math.PI / 2; so.position.set(hx, y, .03); g.add(so); });
    g.userData = { hingeLeft, open: 0, target: 0 };
    g.traverse((n) => { n.userData.door = g; n.userData.part = name; });
    doors.push(g); pod.add(g);
  };
  door(-1.205, -.738, .074, .765, true, .47, .22, "Sink cabinet"); door(-.734, -.287, .074, .765, false, .47, .22, "Sink cabinet");
  door(-.281, .129, .074, .553, true, .35, .17, "BBQ cabinet"); door(.133, .556, .074, .553, false, .35, .17, "BBQ cabinet");

  // fixed roof over the back, LED strip under its front edge
  const fixed = new THREE.Group();
  fixed.add(B(-1.37, 1.37, 1.40, 1.445, -.48, .50, m.pod, .008), B(-1.3, 1.3, 1.394, 1.40, -.44, .46, m.blackMatte, 0));
  pod.add(tag(fixed, "Fixed roof"));
  pod.add(tag(B(-1.15, 1.15, 1.388, 1.396, .40, .412, m.led, 0), "LED light strip"));
  ledLight = new THREE.RectAreaLight(0xffc98a, 5, 2.3, .06); ledLight.position.set(0, 1.385, .40); ledLight.rotation.x = -Math.PI / 2; pod.add(ledLight);
  // the shutter: hinged at the front edge of the roof, hangs down to the countertop when closed
  roof = new THREE.Group(); roof.position.copy(HINGE);
  roof.add(B(-1.37, 1.37, -FLAP, 0, 0, .035, m.pod, .006), B(-1.3, 1.3, -FLAP + .03, -.02, -.004, 0, m.blackMatte, 0));
  [-1, 1].forEach((sx) => roof.add(B(sx * 1.13 - .02, sx * 1.13 + .02, -.03, .0, -.012, 0, m.black, .003)));
  pod.add(tag(roof, "Lift-up shutter"));
  [-1, 1].forEach((sx) => {
    const body = cyl(.012, 1, m.black, 16), rod = cyl(.005, 1, m.steel, 12);
    const top = new THREE.Object3D(); top.position.set(sx * 1.185, -.40, -.02); roof.add(top);
    struts.push({ body, rod, a: new THREE.Vector3(sx * 1.185, .92, 0), top }); pod.add(tag(body, "Gas strut"), tag(rod, "Gas strut"));
  });
  // rear utility panel: every connection comes in at one place on the back
  const brass = new THREE.MeshStandardMaterial({ color: 0xb98a3e, metalness: 1, roughness: .32 });
  const pvc = new THREE.MeshStandardMaterial({ color: 0x55595d, roughness: .55, metalness: 0 });
  const red = new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: .5 }), blue = new THREE.MeshStandardMaterial({ color: 0x1f5fae, roughness: .5 });
  const up = new THREE.Group(), BZ = -.462;
  up.add(tag(B(-.27, .27, .11, .31, BZ - .006, BZ, m.steel, .004), "Utility panel"));
  const stub = (x, r, len, mat, name, ring) => {
    const g = new THREE.Group();
    const c = cyl(r, len, mat, 28); c.rotation.x = Math.PI / 2; c.position.set(x, .2, BZ - .006 - len / 2); g.add(c);
    const nut = cyl(r * 1.45, .012, mat === pvc ? pvc : m.steelDark, 6); nut.rotation.x = Math.PI / 2; nut.position.set(x, .2, BZ - .012); g.add(nut);
    if (ring){ const rg = cyl(r * 1.08, .008, ring, 28); rg.rotation.x = Math.PI / 2; rg.position.set(x, .2, BZ - .006 - len * .6); g.add(rg); }
    up.add(tag(g, name));
  };
  const inlet = new THREE.Group();
  inlet.add(B(-.225, -.155, .165, .235, BZ - .03, BZ - .006, m.black, .006));
  const lid = B(-.222, -.158, .168, .232, BZ - .034, BZ - .03, m.blackMatte, .004); inlet.add(lid);
  up.add(tag(inlet, "Power inlet, 110V 20A"));
  stub(-.095, .013, .05, brass, "Gas, propane");
  stub(.01, .011, .045, m.steel, "Hot water", red);
  stub(.105, .011, .045, m.steel, "Cold water", blue);
  stub(.21, .03, .07, pvc, "Gray water drain");
  // printed labels under each port, like the spec drawing
  const lc = document.createElement("canvas"); lc.width = 1080; lc.height = 400;
  const cx = lc.getContext("2d"); cx.fillStyle = "#f4f4f2"; cx.font = "600 30px Inter, Arial, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
  [[-.19, "POWER"], [-.095, "GAS"], [.01, "HOT"], [.105, "COLD"], [.21, "GRAY"]].forEach(([x, t]) => cx.fillText(t, (-x + .27) * 2000, 350));
  cx.font = "700 26px Inter, Arial, sans-serif"; cx.fillText("UTILITY CONNECTIONS", 540, 48);
  const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(.54, .2), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: .6, metalness: 0 }));
  lp.rotation.y = Math.PI; lp.position.set(0, .21, BZ - .0068); up.add(tag(lp, "Utility panel"));
  pod.add(up);
  return pod;
}

/* ---------- dimension lines on the floor, labels follow them on screen ---------- */
function dims(){
  const g = new THREE.Group(), mat = new THREE.LineBasicMaterial({ color: 0x4a4e53, transparent: true, opacity: .85 });
  const seg = (pts) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((q) => new THREE.Vector3(q[0], .004, q[1]))), mat));
  const W = 1.30, D = .46, fz = .72, rx = 1.58, t = .04;
  seg([[-W, fz], [W, fz]]); seg([[-W, fz - t], [-W, fz + t]]); seg([[W, fz - t], [W, fz + t]]);
  seg([[-W, D + .04], [-W, fz + .02]]); seg([[W, D + .04], [W, fz + .02]]);
  seg([[rx, -D], [rx, D]]); seg([[rx - t, -D], [rx + t, -D]]); seg([[rx - t, D], [rx + t, D]]);
  seg([[W + .04, -D], [rx + .02, -D]]); seg([[W + .04, D], [rx + .02, D]]);
  const label = (x, z, text) => { const el = document.createElement("span"); el.className = "p3d-dim"; el.textContent = text; root.appendChild(el); dimLabels.push({ el, at: new THREE.Vector3(x, .004, z) }); };
  label(0, fz, "8 ft 6 in wide"); label(rx, 0, "3 ft deep");
  return g;
}
const tmpV = new THREE.Vector3(), occ = new THREE.Raycaster(), dir = new THREE.Vector3();
function hidden(at){
  dir.copy(at).sub(camera.position); const len = dir.length(); occ.set(camera.position, dir.normalize()); occ.far = len - .03;
  return occ.intersectObject(podGroup, true).some((h) => h.object.isMesh && h.object.visible);
}
function placeLabels(){
  if (!dimLabels.length) return;
  const w = root.clientWidth, h = root.clientHeight, on = dimGroup.visible;
  dimLabels.forEach((d) => {
    tmpV.copy(d.at).project(camera);
    const vis = on && tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1 && !hidden(d.at);
    d.el.style.opacity = vis ? 1 : 0;
    if (vis) d.el.style.transform = "translate(" + ((tmpV.x + 1) / 2 * w).toFixed(1) + "px," + ((1 - tmpV.y) / 2 * h).toFixed(1) + "px) translate(-50%,-50%)";
  });
}

function updateStruts(){
  const b = new THREE.Vector3();
  struts.forEach((s) => {
    s.top.getWorldPosition(b); const mid = new THREE.Vector3().lerpVectors(s.a, b, .58);
    between(s.body, s.a, mid); between(s.rod, mid, b);
  });
}

/* ---------- floor: limestone paving fading into the backdrop, plus a soft contact shadow ---------- */
function floor(){
  const g = new THREE.Group();
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .3, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -.008; sh.receiveShadow = true; g.add(sh);
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  const grd = x.createRadialGradient(128, 128, 6, 128, 128, 128); grd.addColorStop(0, "rgba(0,0,0,.7)"); grd.addColorStop(.45, "rgba(0,0,0,.3)"); grd.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = grd; x.fillRect(0, 0, 256, 256);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  ao.rotation.x = -Math.PI / 2; ao.position.y = -.004; ao.renderOrder = -1; g.add(ao);
  return g;
}

/* ---------- UI overlay ---------- */
function ui(){
  const bar = document.createElement("div"); bar.className = "p3d-ui";
  bar.innerHTML =
    '<button type="button" class="p3d-btn" data-a="roof" aria-pressed="true">Close shutter</button>' +
    '<button type="button" class="p3d-btn" data-a="doors" aria-pressed="false">Open doors</button>' +
    '<button type="button" class="p3d-btn" data-a="dims" aria-pressed="true">Hide sizes</button>' +
    '<button type="button" class="p3d-btn" data-a="rear">Connections</button>' +
    '<button type="button" class="p3d-btn p3d-ico" data-a="reset" aria-label="Reset view"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>';
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.a === "roof"){ roofOpen = !roofOpen; b.textContent = roofOpen ? "Close shutter" : "Open shutter"; b.setAttribute("aria-pressed", String(roofOpen)); }
    if (b.dataset.a === "doors"){ doorsOpen = !doorsOpen; doors.forEach((d) => { d.userData.target = doorsOpen ? 1 : 0; }); syncDoorBtn(); }
    if (b.dataset.a === "reset") resetView(true);
    if (b.dataset.a === "rear") rearView();
    if (b.dataset.a === "dims"){ dimGroup.visible = !dimGroup.visible; b.textContent = dimGroup.visible ? "Hide sizes" : "Show sizes"; b.setAttribute("aria-pressed", String(dimGroup.visible)); }
    kick();
  });
  const hint = document.createElement("p"); hint.className = "p3d-hint";
  hint.textContent = EMBED ? (touch ? "Swipe sideways to turn. Tap a door to open it." : "Drag to turn. Point at a part to name it. Click a door to open it.") : touch ? "Drag to turn. Pinch to zoom. Tap a part to name it." : "Drag to turn. Scroll to zoom. Right-drag to move. Point at a part to name it. Click a door to open it.";
  tipEl = document.createElement("span"); tipEl.className = "p3d-tip"; tipEl.setAttribute("role", "status");
  root.append(bar, hint, tipEl);
}
function syncDoorBtn(){
  const any = doors.some((d) => d.userData.target === 1); doorsOpen = any;
  const b = root.querySelector('[data-a="doors"]'); b.textContent = any ? "Close doors" : "Open doors"; b.setAttribute("aria-pressed", String(any));
}

/* ---------- camera ---------- */
const HOME = { pos: new THREE.Vector3(2.5, 1.85, 5.6), target: new THREE.Vector3(0, .68, 0) };
let fly = null;
function fitDistance(){ const a = camera.aspect; return 1.12 * (a < 1 ? 1 + (1 - a) * 1.6 : a > 1.4 ? .85 : 1); }
function resetView(animate){
  const to = HOME.pos.clone().sub(HOME.target).multiplyScalar(fitDistance()).add(HOME.target);
  if (!animate){ camera.position.copy(to); controls.target.copy(HOME.target); return; }
  fly = { t: 0, p0: camera.position.clone(), p1: to, t0: controls.target.clone(), t1: HOME.target.clone() };
}
const REAR = { pos: new THREE.Vector3(.55, .62, -1.75), target: new THREE.Vector3(0, .22, -.46) };
function rearView(){
  userMoved = true; root.classList.add("used");
  const to = REAR.pos.clone().sub(REAR.target).multiplyScalar(camera.aspect < 1 ? 1.5 : 1).add(REAR.target);
  fly = { t: 0, p0: camera.position.clone(), p1: to, t0: controls.target.clone(), t1: REAR.target.clone() };
}

/* ---------- loop ---------- */
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function kick(){ if (!running && root.isConnected){ running = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now){
  if (!root.isConnected || !onScreen){ running = false; return; }
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  let busy = false;
  // roof
  const goal = roofOpen ? 1 : 0;
  if (Math.abs(roofT - goal) > .001){ roofT += Math.sign(goal - roofT) * dt / 1.4; roofT = Math.max(0, Math.min(1, roofT)); busy = true; }
  const k = ease(roofT);
  roof.rotation.x = ROOF_CLOSED + (ROOF_OPEN - ROOF_CLOSED) * k;
  ledMat.emissiveIntensity = 2.2 * k; ledLight.intensity = 5 * k;
  updateStruts();
  // doors
  doors.forEach((d) => {
    const u = d.userData; if (Math.abs(u.open - u.target) > .001){ u.open += Math.sign(u.target - u.open) * dt / .7; u.open = Math.max(0, Math.min(1, u.open)); busy = true; }
    d.rotation.y = (u.hingeLeft ? -1 : 1) * 1.75 * ease(u.open);
  });
  // camera fly-back
  if (fly){
    fly.t = Math.min(1, fly.t + dt / .9); const e = ease(fly.t);
    camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.t >= 1) fly = null; busy = true;
  }
  // slow turntable until the visitor takes over
  controls.autoRotate = !reduce && !userMoved;
  if (controls.update()) busy = true;
  if (controls.autoRotate) busy = true;
  draw();
  if (busy || now - idleSince < 400) requestAnimationFrame(tick); else running = false;
}

function draw(){ if (composer) composer.render(); else renderer.render(scene, camera); placeLabels(); }

/* ---------- picking doors ---------- */
function partName(o, point){
  if (o.userData.part) return o.userData.part;
  const lp = podGroup.worldToLocal(point.clone());
  if (o.material && o.material.color && o.material.color.getHex() === 0x0b0b0b) return "Levelling foot";
  if (lp.y > 1.3) return "Fixed roof";
  if (Math.abs(lp.x) > 1.205) return "Side panel";
  if (lp.z < -.40) return "Back panel";
  if (lp.y < .072) return "Plinth";
  return "Cabinet interior";
}
function picker(){
  const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down = null, tipTimer = 0;
  const cast = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, camera);
    return ray.intersectObject(podGroup, true).find((h) => h.object.visible && h.object.isMesh);
  };
  const tip = (e, h) => {
    if (!h){ tipEl.classList.remove("on"); return; }
    const r = root.getBoundingClientRect();
    tipEl.textContent = partName(h.object, h.point);
    tipEl.style.transform = "translate(" + (e.clientX - r.left + 14).toFixed(0) + "px," + (e.clientY - r.top - 34).toFixed(0) + "px)";
    tipEl.classList.add("on");
  };
  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; tipEl.classList.remove("on"); });
  el.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const h = cast(e);
    if (touch){ tip(e, h); clearTimeout(tipTimer); tipTimer = setTimeout(() => tipEl.classList.remove("on"), 2200); }
    const d = h && h.object.userData.door; if (!d) return;
    d.userData.target = d.userData.target ? 0 : 1; syncDoorBtn(); kick();
  });
  if (!touch){
    el.addEventListener("pointermove", (e) => {
      if (e.buttons){ tipEl.classList.remove("on"); return; }
      const h = cast(e); tip(e, h); el.style.cursor = h && h.object.userData.door ? "pointer" : "grab";
    });
    el.addEventListener("pointerleave", () => tipEl.classList.remove("on"));
  }
}

/* ---------- setup ---------- */
function init(){
  root = document.createElement("div"); root.className = "p3d";
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (e){
    root.innerHTML = '<p class="p3d-fail">3D view needs WebGL, which this browser has turned off.</p>'; return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(renderer.domElement);

  RectAreaLightUniformsLib.init();
  scene = new THREE.Scene();
  // backdrop in linear light, pushed above 1 so it lands on the page's warm off-white after AgX tone mapping
  const bgk = 1.42;
  scene.background = new THREE.Color().setRGB(.92 * bgk, .915 * bgk, .885 * bgk, THREE.LinearSRGBColorSpace);
  const pm = new THREE.PMREMGenerator(renderer);
  // soft studio light for the whole scene; a higher-contrast room for the stainless, so it reads as metal, not white
  // a built-in neutral room lights everything at once, so the model is never dark, even if a light map fails to load
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture;
  // the light maps are decoded in memory (no network fetch, which some embedded viewers block)
  const exr = new EXRLoader();
  const envFrom = (uri) => {
    const bin = atob(uri.slice(uri.indexOf(",") + 1)), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const d = exr.parse(buf.buffer), t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = false;
    t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true;
    const e = pm.fromEquirectangular(t).texture; t.dispose(); return e;
  };
  HDR("studio").then((u) => { scene.environment = envFrom(u); kick(); }).catch(() => {});
  HDR("warehouse").then((u) => { const e = envFrom(u); steelMats.forEach((mt) => { mt.envMap = e; mt.needsUpdate = true; }); kick(); }).catch(() => {});

  camera = new THREE.PerspectiveCamera(30, 1, .05, 60);
  const key = new THREE.DirectionalLight(0xfff3e4, 1.9); key.position.set(3.2, 6.5, 4.2); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .015;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, near: 1, far: 15 });
  scene.add(key, new THREE.HemisphereLight(0xf6f8ff, 0xcfc8bb, .35));

  const m = mats(); const pod = build(m); podGroup = pod; dimGroup = dims(); scene.add(pod, floor(), dimGroup);

  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, minDistance: 1.3, maxDistance: 9, maxPolarAngle: Math.PI / 2 - .04, autoRotateSpeed: .6, screenSpacePanning: true, panSpeed: .8 });
  if (EMBED){ controls.enableZoom = false; controls.enablePan = false; renderer.domElement.style.touchAction = "pan-y"; }
  controls.addEventListener("start", () => { userMoved = true; root.classList.add("used"); kick(); });
  controls.addEventListener("change", () => { idleSince = performance.now(); kick(); });

  // ambient occlusion darkens gaps, corners and the floor under the unit; phones skip it to stay smooth
  if (!touch){
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    const ao = new GTAOPass(scene, camera, 2, 2);
    ao.updateGtaoMaterial({ radius: .28, distanceExponent: 1.6, thickness: 1, scale: 1.15, samples: 16, distanceFallOff: 1 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
    ao.blendIntensity = .9;
    composer.addPass(ao); composer.addPass(new OutputPass());
  }
  const ro = new ResizeObserver(() => {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer){ composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
    if (!userMoved) resetView(false);
    draw(); kick();
  });
  ro.observe(root);
  ui(); picker();
}

export function mount(stage, opts){
  if (!root){
    EMBED = !!(opts && opts.embed); init();
    if ("IntersectionObserver" in window) new IntersectionObserver((en) => { onScreen = en[0].isIntersecting; if (onScreen) kick(); }).observe(root);
  }
  stage.insertBefore(root, stage.firstChild);
  kick();
}
export function setLabels(width, depth){
  if (dimLabels[0]) dimLabels[0].el.textContent = width;
  if (dimLabels[1]) dimLabels[1].el.textContent = depth;
}
export function setColors(pod, cab){
  if (!root || !renderer) return;
  podMats.forEach((mt) => mt.color.setHex(SHADE[pod] || SHADE.gray));
  cabMats.forEach((mt) => mt.color.setHex(SHADE[cab] || SHADE.white));
  kick();
}
