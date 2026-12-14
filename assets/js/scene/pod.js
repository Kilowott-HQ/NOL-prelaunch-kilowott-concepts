/* NOL POD, modelled in code. Units are feet. x = width, y = up, z = depth (front is +z).
   Floor at y = 0, POD centred on x. Three PODs: Premium, Signature, Exclusive.
   Adapted from the coded POD in the main NOL prototype. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';

/* The two colours, for the POD itself, the cabinet doors and the countertop */
export const SHADES = {
  pod:     { grey: new THREE.Color(0x34373a), white: new THREE.Color(0xe7e4dd) },
  inside:  { grey: new THREE.Color(0x2a2c2e), white: new THREE.Color(0xdedad2) },
  doors:   { grey: new THREE.Color(0x3a3d40), white: new THREE.Color(0xe6e1d8) },
  counter: { grey: new THREE.Color(0x45474a), white: new THREE.Color(0xf1efea) }
};

const CM = 1 / 30.48;
/* Dimensions from the prelaunch page. Premium's height is not published: it is drawn short. */
export const SPECS = {
  premium:   { id: 'premium',   W: 260 * CM, H: 200 * CM, D: 92 * CM, layout: ['sink', 'bbq', 'fridge'],
               weights: { sink: 3, bbq: 3, fridge: 2 }, hood: false, speakers: false, led: false },
  signature: { id: 'signature', W: 260 * CM, H: 235 * CM, D: 92 * CM, layout: ['sink', 'bbq', 'storage', 'fridge'],
               weights: { sink: 2.6, bbq: 3, storage: 1.4, fridge: 2 }, hood: true, speakers: false, led: true },
  exclusive: { id: 'exclusive', W: 320 * CM, H: 235 * CM, D: 92 * CM, layout: ['storage', 'sink', 'bbq', 'storage', 'fridge'],
               weights: { sink: 2.6, bbq: 3, storage: 1.5, fridge: 2 }, hood: true, speakers: true, led: true }
};

export function makeMaterials(){
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const steelMap = TX.brushed(), stoneMap = TX.stoneLight(), woodMap = TX.wood();
  return {
    faces:    std({ color: SHADES.doors.grey.clone(), roughness: .55, metalness: .05, envMapIntensity: .8 }),
    exterior: std({ color: SHADES.pod.grey.clone(), roughness: .45, metalness: .3, envMapIntensity: .9 }),
    interior: std({ color: SHADES.inside.grey.clone(), roughness: .7, metalness: .05, envMapIntensity: .6 }),
    profile:  std({ color: 0x141517, roughness: .38, metalness: .6, envMapIntensity: .9 }),
    body:     std({ color: 0x18191b, roughness: .6, metalness: .2, envMapIntensity: .6 }),
    seam:     std({ color: 0x0c0c0d, roughness: .9 }),
    counter:  std({ map: stoneMap, color: SHADES.counter.grey.clone(), roughness: .38, metalness: 0, envMapIntensity: .9 }),
    steel:    std({ map: steelMap, color: 0xffffff, roughness: .24, metalness: 1, envMapIntensity: 1.3 }),
    steelDim: std({ map: steelMap, color: 0xbfc3c8, roughness: .32, metalness: 1, envMapIntensity: 1 }),
    chrome:   std({ color: 0xf2f3f5, roughness: .08, metalness: 1, envMapIntensity: 1.5 }),
    black:    std({ color: 0x111112, roughness: .42, metalness: .3, envMapIntensity: .7 }),
    matte:    std({ color: 0x0d0d0e, roughness: .85, metalness: 0 }),
    basin:    std({ map: steelMap, color: 0x8e9297, roughness: .3, metalness: 1, envMapIntensity: 1 }),
    wood:     std({ map: woodMap, roughness: .62, metalness: 0, envMapIntensity: .5 }),
    ceramic:  std({ color: 0xf4f1ea, roughness: .35, metalness: 0, envMapIntensity: .8 }),
    terracotta: std({ color: 0xb4694a, roughness: .8 }),
    herb:     std({ color: 0x4d6b35, roughness: .8 }),
    lemon:    std({ color: 0xf0c430, roughness: .45 }),
    dial:     std({ color: 0xf5f3ee, roughness: .3 }),
    fabric:   std({ color: 0x1c1c1e, roughness: .95 }),
    glassG:   new THREE.MeshPhysicalMaterial({ color: 0x2f6a3e, roughness: .08, metalness: 0, transparent: true, opacity: .85, envMapIntensity: 1.2 }),
    glassA:   new THREE.MeshPhysicalMaterial({ color: 0x7a4a14, roughness: .08, metalness: 0, transparent: true, opacity: .9, envMapIntensity: 1.2 }),
    door:     new THREE.MeshPhysicalMaterial({ color: 0x1b2228, roughness: .03, metalness: 0, transparent: true, opacity: .18, envMapIntensity: 1.4 }),
    fridgeIn: std({ color: 0xf1f3f5, emissive: 0xdfeaff, emissiveIntensity: 0, roughness: .5 }),
    cans:     std({ map: TX.labels(), roughness: .25, metalness: .6, envMapIntensity: 1 })
  };
}

/* ---------- helpers ---------- */
function box(w, h, d, mat, r = .02){
  const g = r > 0 && Math.min(w, h, d) > r * 2.2 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(rt, rb, h, mat, seg = 28){
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m;
}
function sphere(r, mat, seg = 20){ const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2 | 0)), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x, y, z){ o.position.set(x, y, z); return o; }
const smooth = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));

function pull(len, M, vertical){
  const g = new THREE.Group();
  g.add(at(box(vertical ? .045 : len, vertical ? len : .045, .045, M.black, .018), 0, 0, .085));
  [-1, 1].forEach((s) => {
    const st = cyl(.016, .016, .07, M.black, 12); st.rotation.x = Math.PI / 2;
    g.add(at(st, vertical ? 0 : s * len * .4, vertical ? s * len * .4 : 0, .045));
  });
  return g;
}

/* ---------- cabinets ---------- */
const CAB_H = 2.62, CAB_D = 1.85;
function cabinet(kind, w, M){
  const g = new THREE.Group();
  const hollow = kind === 'fridge' ? 1.2 : 0;
  g.add(at(box(w - .02, CAB_H, CAB_D - hollow, M.body, .015), 0, CAB_H / 2, -hollow / 2));
  const fz = CAB_D / 2 + .022, gap = .03;
  const front = (fw, fh, x, y) => g.add(at(box(fw, fh, .05, M.faces, .012), x, y, fz));
  if (kind === 'sink'){
    const dw = w / 2 - gap * 1.5;
    [-1, 1].forEach((s) => { front(dw, CAB_H - .14, s * (dw / 2 + gap / 2), CAB_H / 2); g.add(at(pull(.9, M, true), s * .14, CAB_H * .62, fz)); });
  } else if (kind === 'bbq'){
    const dh = (CAB_H - .14 - gap) / 2;
    [0, 1].forEach((i) => { const y = .07 + dh / 2 + i * (dh + gap); front(w - gap * 2, dh, 0, y); g.add(at(pull(w * .48, M, false), 0, y + dh * .26, fz)); });
  } else if (kind === 'storage'){
    front(w - gap * 2, CAB_H - .14, 0, CAB_H / 2);
    g.add(at(pull(.9, M, true), w / 2 - .22, CAB_H * .62, fz));
  } else if (kind === 'fridge'){
    const iw = w - .34, ih = CAB_H - .6;
    g.add(at(box(w - .04, .18, .06, M.steel, .015), 0, CAB_H - .1, fz));
    g.add(at(box(.15, CAB_H - .1, .06, M.steel, .015), -w / 2 + .1, CAB_H / 2, fz));
    g.add(at(box(.15, CAB_H - .1, .06, M.steel, .015), w / 2 - .1, CAB_H / 2, fz));
    g.add(at(box(w - .04, .32, .05, M.matte, .01), 0, .16, fz));
    for (let i = 0; i < 9; i++) g.add(at(box(w - .3, .012, .02, M.steelDim, 0), 0, .06 + i * .028, fz + .03));
    g.add(at(box(iw, ih, .02, M.fridgeIn, 0), 0, .36 + ih / 2, fz - 1.1));
    g.add(at(box(.02, ih, 1.05, M.fridgeIn, 0), -iw / 2, .36 + ih / 2, fz - .57));
    g.add(at(box(.02, ih, 1.05, M.fridgeIn, 0), iw / 2, .36 + ih / 2, fz - .57));
    g.add(at(box(iw, .02, 1.1, M.fridgeIn, 0), 0, .36 + ih, fz - .57));
    g.add(at(box(iw, .02, 1.1, M.fridgeIn, 0), 0, .36, fz - .57));
    [.42, 1.08, 1.7].forEach((y) => g.add(at(box(iw, .015, 1.0, M.steelDim, 0), 0, y, fz - .57)));
    const per = Math.max(3, Math.floor(iw / .2));
    const bottles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.065, .07, .42, 14), M.glassG, per);
    const necks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.022, .045, .17, 10), M.glassG, per);
    const beer = new THREE.InstancedMesh(new THREE.CylinderGeometry(.055, .058, .36, 14), M.glassA, per);
    const cans = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .05, .2, 16), M.cans, per * 2);
    const d = new THREE.Object3D();
    for (let i = 0; i < per; i++){
      const x = -iw / 2 + .12 + i * ((iw - .24) / (per - 1));
      d.position.set(x, 1.7 + .21, fz - .35); d.updateMatrix(); bottles.setMatrixAt(i, d.matrix);
      d.position.set(x, 1.7 + .5, fz - .35); d.updateMatrix(); necks.setMatrixAt(i, d.matrix);
      d.position.set(x, 1.08 + .19, fz - .35); d.updateMatrix(); beer.setMatrixAt(i, d.matrix);
      for (let k = 0; k < 2; k++){ d.position.set(x, .42 + .11, fz - .3 - k * .28); d.rotation.y = i * 1.3 + k; d.updateMatrix(); cans.setMatrixAt(i * 2 + k, d.matrix); }
      d.rotation.y = 0;
    }
    [bottles, necks, beer, cans].forEach((m) => { m.castShadow = false; g.add(m); });
    g.add(at(box(w - .3, CAB_H - .5, .03, M.door, 0), 0, CAB_H / 2 + .1, fz + .02));
    g.add(at(pull(1.55, M, true), w / 2 - .2, CAB_H * .58, fz + .02));
  }
  return g;
}

/* ---------- stainless BBQ ---------- */
function bbq(w, M, flame){
  const g = new THREE.Group(), aw = Math.min(w * .86, 3.0);
  g.add(at(box(aw, .5, 1.4, M.steel, .03), 0, .25, 0));
  const panel = box(aw - .02, .34, .08, M.steelDim, .02); panel.rotation.x = -.32;
  g.add(at(panel, 0, .28, .72));
  const n = aw > 2.4 ? 5 : 4;
  for (let i = 0; i < n; i++){
    const x = -aw * .34 + i * (aw * .68 / (n - 1));
    const bez = cyl(.1, .1, .02, M.chrome, 28); bez.rotation.x = Math.PI / 2 - .32; g.add(at(bez, x, .28, .785));
    const k = cyl(.065, .07, .08, M.black, 24); k.rotation.x = Math.PI / 2 - .32; g.add(at(k, x, .285, .82));
    const glow = cyl(.11, .11, .01, flame, 24); glow.rotation.x = Math.PI / 2 - .32; glow.castShadow = false; g.add(at(glow, x, .28, .775));
  }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, aw - .02, 48, 1, false, 0, Math.PI), M.steel);
  lid.rotation.z = Math.PI / 2; lid.scale.set(1, 1, 1.32); lid.castShadow = true; lid.receiveShadow = true;
  g.add(at(lid, 0, .5, 0));
  const handle = pull(aw * .7, M, false); handle.children.forEach((c) => c.material = M.chrome);
  handle.rotation.x = -.5; g.add(at(handle, 0, .76, .6));
  const dialRim = cyl(.13, .13, .03, M.chrome, 32); dialRim.rotation.x = Math.PI / 2 - .55; g.add(at(dialRim, 0, .9, .42));
  const dial = cyl(.11, .11, .032, M.dial, 32); dial.rotation.x = Math.PI / 2 - .55; g.add(at(dial, 0, .905, .43));
  return g;
}

/* ---------- the POD ---------- */
export function buildPod(spec, M){
  const { W, H, D } = spec, t = .16;
  const root = new THREE.Group(); root.name = 'pod-' + spec.id;
  // Per-POD lights, so each POD can glow on its own
  const glow = (c) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: c, emissiveIntensity: 0, roughness: .6, toneMapped: false });
  const L = { strip: glow(0xffc98a), front: glow(0xffc98a), flame: glow(0x3d6bff), spot: glow(0xfff0d8) };

  root.add(at(box(W - .1, .3, D - .3, M.profile, .02), 0, .15, -.1));
  root.add(at(box(W - .5, .03, .03, L.strip, 0), 0, .25, D / 2 - .24));

  const shellY = .3 + (H - .3) / 2, shellH = H - .3;
  root.add(at(box(W, shellH, t, M.exterior, .015), 0, shellY, -D / 2 + t / 2));
  [-1, 1].forEach((s) => {
    root.add(at(box(t, shellH, D, M.exterior, .015), s * (W / 2 - t / 2), shellY, 0));
    root.add(at(box(.2, shellH, .2, M.profile, .02), s * (W / 2 - .1), shellY, D / 2 - .1));
    root.add(at(box(.2, shellH, .2, M.profile, .02), s * (W / 2 - .1), shellY, -D / 2 + .1));
    root.add(at(box(.035, H - .75, D - t - .25, M.interior, 0), s * (W / 2 - t - .02), .4 + (H - .75) / 2, t / 2 - .05));
    // vertical LED in the front profile
    root.add(at(box(.03, shellH - .4, .03, L.strip, 0), s * (W / 2 - .02), shellY, D / 2 - .1));
  });
  root.add(at(box(W - 2 * t - .04, H - .75, .035, M.interior, 0), 0, .4 + (H - .75) / 2, -D / 2 + t + .02));
  for (let x = -W / 2 + 2.6; x < W / 2 - 1; x += 2.4) root.add(at(box(.025, H - .75, .01, M.seam, 0), x, .4 + (H - .75) / 2, -D / 2 + t + .04));

  const inner = W - 2 * t - .12;
  const sum = spec.layout.reduce((s, k) => s + spec.weights[k], 0), k = inner / sum;
  const zc = -D / 2 + t + .06 + CAB_D / 2;
  const run = []; let x = -inner / 2, bbqX = 0, sinkX = 0, fridgeX = 0, fridgeW = 2, bbqW = 3;
  spec.layout.forEach((kind) => {
    const w = spec.weights[kind] * k, cx = x + w / 2;
    const g = cabinet(kind, w, M); g.position.set(cx, .3, zc); g.userData.kind = kind;
    root.add(g); run.push(g);
    if (kind === 'bbq'){ bbqX = cx; bbqW = w; } if (kind === 'sink') sinkX = cx; if (kind === 'fridge'){ fridgeX = cx; fridgeW = w; }
    x += w;
  });
  const topY = .3 + CAB_H + .13;

  root.add(at(box(inner + .08, .13, CAB_D + .16, M.counter, .02), 0, topY - .065, zc + .06));
  root.add(at(box(1.5, .015, .98, M.basin, 0), sinkX, topY + .002, zc + .12));
  root.add(at(box(1.38, .012, .86, M.matte, 0), sinkX, topY + .006, zc + .12));
  root.add(at(cyl(.07, .07, .01, M.chrome, 20), sinkX, topY + .014, zc + .12));
  const fx = sinkX, fz = zc - .48;
  root.add(at(cyl(.07, .08, .12, M.black), fx, topY + .06, fz));
  const fp = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fx, topY + .1, fz), new THREE.Vector3(fx, topY + 1.15, fz), new THREE.Vector3(fx, topY + 1.42, fz + .26),
    new THREE.Vector3(fx, topY + 1.22, fz + .56), new THREE.Vector3(fx, topY + .95, fz + .6)]);
  const spout = new THREE.Mesh(new THREE.TubeGeometry(fp, 60, .045, 14), M.black); spout.castShadow = true; root.add(spout);
  const lever = box(.04, .04, .32, M.black, .015); lever.rotation.x = .5; root.add(at(lever, fx + .1, topY + .62, fz - .05));

  const board = box(.8, .06, 1.1, M.wood, .025); board.rotation.x = -1.3;
  root.add(at(board, fridgeX + Math.min(.3, fridgeW * .2), topY + .53, zc - .7));
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.24, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.ceramic);
  bowl.rotation.x = Math.PI; bowl.castShadow = true; root.add(at(bowl, fridgeX - .2, topY + .23, zc + .15));
  [[-.08, .03], [.08, .05], [0, -.09]].forEach(([dx, dz]) => root.add(at(sphere(.08, M.lemon, 16), fridgeX - .2 + dx, topY + .19, zc + .15 + dz)));
  [0, 1].forEach((i) => root.add(at(cyl(.06, .075, .5 - i * .08, i ? M.wood : M.black, 20), sinkX + .9 + i * .2, topY + .25 - i * .04, zc - .5)));

  const grill = bbq(bbqW, M, L.flame); grill.position.set(bbqX, topY - .02, zc + .06); root.add(grill);

  let hood = null;
  if (spec.hood){
    const hy = H - 2.25, hz = -D / 2 + t + .72;
    hood = new THREE.Group();
    hood.add(at(box(2.4, .32, 1.3, M.steel, .03), bbqX, hy, hz));
    const taper = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.2, .5, 4, 1), M.steel);
    taper.rotation.y = Math.PI / 4; taper.scale.set(1.32, 1, .66); taper.castShadow = true; hood.add(at(taper, bbqX, hy + .41, hz - .14));
    hood.add(at(box(.85, H - .45 - (hy + .66), .55, M.steel, .015), bbqX, (H - .45 + hy + .66) / 2, -D / 2 + t + .33));
    for (let i = 0; i < 4; i++) hood.add(at(box(.46, .02, 1.05, M.steelDim, 0), bbqX - .78 + i * .52, hy - .165, hz));
    [-.7, .7].forEach((dx) => hood.add(at(cyl(.07, .07, .02, L.spot, 20), bbqX + dx, hy - .17, hz + .4)));
    root.add(hood);
  }
  const shelfY = topY + 1.9, sz = -D / 2 + t + .33;
  [[sinkX, 0], [fridgeX, 1]].forEach(([sx, n]) => {
    root.add(at(box(n ? Math.min(2.1, fridgeW + .5) : 2.1, .09, .55, M.wood, .02), sx, shelfY, sz));
    if (n === 0){
      root.add(at(cyl(.055, .07, .5, M.glassG, 18), sx - .65, shelfY + .3, sz));
      root.add(at(cyl(.02, .03, .14, M.glassG, 10), sx - .65, shelfY + .62, sz));
      [0, 1, 2].forEach((i) => root.add(at(cyl(.06, .06, .2, M.ceramic, 18), sx - .2 + i * .17, shelfY + .14, sz)));
      root.add(at(cyl(.14, .1, .24, M.terracotta, 20), sx + .6, shelfY + .16, sz));
      for (let i = 0; i < 9; i++){ const a = i * 2.4; root.add(at(sphere(.085 + (i % 3) * .015, M.herb, 10), sx + .6 + Math.cos(a) * .09, shelfY + .34 + (i % 3) * .07, sz + Math.sin(a) * .09)); }
    } else {
      root.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.2, .13, .13, 28), M.ceramic), sx - .35, shelfY + .11, sz));
      root.add(at(cyl(.065, .065, .3, M.steelDim, 20), sx + .2, shelfY + .2, sz));
      root.add(at(cyl(.065, .065, .22, M.wood, 20), sx + .42, shelfY + .16, sz));
    }
  });

  if (spec.speakers){
    [-1, 1].forEach((s) => {
      const sp = cyl(.32, .32, .08, M.fabric, 36); sp.rotation.x = Math.PI / 2;
      root.add(at(sp, s * (W / 2 - 1.05), H - 1.25, -D / 2 + t + .08));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.32, .025, 10, 40), M.black);
      root.add(at(rim, s * (W / 2 - 1.05), H - 1.25, -D / 2 + t + .12));
    });
  }

  // Fixed roof with LED strips under the front and back edges
  root.add(at(box(W + .34, .3, D + .34, M.profile, .03), 0, H + .15, 0));
  root.add(at(box(W + .26, .03, D + .26, M.exterior, .01), 0, H + .31, 0));
  root.add(at(box(W - .5, .03, .03, L.strip, 0), 0, H - .07, D / 2 - .14));
  root.add(at(box(W - .5, .03, .03, L.strip, 0), 0, H - .34, -D / 2 + t + .07));

  // The roof door: hinged at the roof's front edge. Closed it covers the kitchen; open it is the canopy.
  const gh = H - .55, gw = W - .08;
  const pivot = new THREE.Group(); pivot.position.set(0, H - .02, D / 2 + .1);
  const gate = new THREE.Group(); gate.position.set(0, -gh / 2, .06); pivot.add(gate);
  gate.add(box(gw, gh, .08, M.profile, .015));
  const ribs = Math.floor(gw / .3);
  const ribMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(.2, gh - .14, .07, 3, .03), M.exterior, ribs);
  const d = new THREE.Object3D();
  for (let i = 0; i < ribs; i++){ d.position.set(-gw / 2 + .2 + i * ((gw - .4) / (ribs - 1)), 0, .07); d.updateMatrix(); ribMesh.setMatrixAt(i, d.matrix); }
  ribMesh.castShadow = true; ribMesh.receiveShadow = true; gate.add(ribMesh);
  gate.add(at(box(gw - .3, gh - .3, .02, M.interior, 0), 0, 0, -.05));
  // LED perimeter on the underside of the canopy
  gate.add(at(box(gw - .4, .035, .035, L.front, 0), 0, -gh / 2 + .16, -.08));
  gate.add(at(box(gw - .4, .035, .035, L.front, 0), 0, gh / 2 - .16, -.08));
  [-1, 1].forEach((s) => gate.add(at(box(.035, gh - .32, .035, L.front, 0), s * (gw / 2 - .2), 0, -.08)));
  root.add(pivot);

  const struts = [-1, 1].map((s) => {
    const body = cyl(.045, .045, 1, M.black, 14), rod = cyl(.022, .022, 1, M.chrome, 10);
    root.add(body, rod); return { body, rod, s };
  });
  const A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();

  const lamp = new THREE.PointLight(0xffcf96, 0, 14, 2); lamp.position.set(0, H - 1.0, .9); root.add(lamp);
  const lampFridge = new THREE.PointLight(0xdfeaff, 0, 4, 2); lampFridge.position.set(fridgeX, .3 + CAB_H * .55, zc + .8); root.add(lampFridge);

  const find = (kind) => run.find((g) => g.userData.kind === kind);
  const anchors = {
    sink:    () => root.localToWorld(new THREE.Vector3(sinkX, topY + .05, zc + .5)),
    bbq:     () => grill.localToWorld(new THREE.Vector3(0, 1.0, .3)),
    fridge:  () => find('fridge').localToWorld(new THREE.Vector3(0, CAB_H * .72, CAB_D / 2)),
    storage: () => (find('storage') || find('bbq')).localToWorld(new THREE.Vector3(0, CAB_H * .5, CAB_D / 2)),
    hood:    () => root.localToWorld(new THREE.Vector3(bbqX, H - 2.1, -D / 2 + t + 1.3)),
    roof:    () => root.localToWorld(new THREE.Vector3(-W * .3, H + .3, D / 2)),
    top:     () => root.localToWorld(new THREE.Vector3(0, H + .6, 0)),
    centre:  () => root.localToWorld(new THREE.Vector3(0, H * .5, 0))
  };
  const points = { sinkX, bbqX, fridgeX, topY, zc, W, H, D };

  const col = new THREE.Color(), white = new THREE.Color(0xffc98a);
  /* st: { roof 0..1, lights 0..1, hue -1 (warm white) or 0..1 (RGB) } */
  function update(st){
    const r = smooth(st.roof);
    pivot.rotation.x = -1.66 * r;
    const lv = clamp01(st.lights), led = spec.led ? 1 : .0;
    if (st.hue >= 0) col.setHSL(st.hue % 1, .95, .55); else col.copy(white);
    L.strip.emissive.copy(col); L.front.emissive.copy(col);
    L.strip.emissiveIntensity = 2.0 * lv * led;
    L.front.emissiveIntensity = 2.2 * lv * led * clamp01(r * 1.4 - .3);
    L.spot.emissiveIntensity = 1.6 * lv * r;
    L.flame.emissiveIntensity = 2.4 * clamp01(st.flame || 0);
    lamp.color.copy(st.hue >= 0 ? col.clone().lerp(white, .5) : white);
    lamp.intensity = (spec.led ? 3.2 : 2.4) * lv * r;
    lampFridge.intensity = 1.2 * lv;
    struts.forEach(({ body, rod, s }) => {
      A.set(s * (W / 2 - .32), Math.max(1.8, H - 2.2), D / 2 - .12); root.localToWorld(A);
      B.set(s * (gw / 2 - .3), -gh / 2 + gh * .55, -.08); gate.localToWorld(B);
      const dir = B.clone().sub(A), len = dir.length(); q.setFromUnitVectors(up, dir.clone().normalize());
      const mid = A.clone().addScaledVector(dir, .3), mid2 = A.clone().addScaledVector(dir, .78);
      root.worldToLocal(mid); root.worldToLocal(mid2);
      body.position.copy(mid); body.scale.set(1, len * .6, 1); body.quaternion.copy(q);
      rod.position.copy(mid2); rod.scale.set(1, len * .44, 1); rod.quaternion.copy(q);
      body.visible = rod.visible = r > .04;
    });
  }
  return { root, update, anchors, spec, points };
}
