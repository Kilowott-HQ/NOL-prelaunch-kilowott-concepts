/* The NOL world: a terrace above the sea at dusk, the three PODs in a row, and a camera
   driven by plain numbers in S. The scroll timeline (main.js) only animates S and P;
   render() turns them into the picture every frame. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildPod, makeMaterials, SPECS, SHADES } from './pod.js';
import * as TX from './textures.js';

export function createWorld(canvas, opts = {}){
  const small = opts.small, reduce = opts.reduce;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .3, 5000);

  /* ---------- Dusk sky: a custom gradient dome, sun just set behind the PODs ---------- */
  const sunDir = new THREE.Vector3(.1, .02, -1).normalize();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: sunDir }, glow: { value: 1 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 1.)).xyz - cameraPosition); vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 sun; uniform float glow;
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        float az = max(dot(normalize(d.xz), normalize(sun.xz)), 0.);
        vec3 zenith = vec3(.035, .05, .11), mid = vec3(.16, .14, .25);
        vec3 horizA = vec3(.55, .30, .32), horizB = vec3(.95, .44, .22);
        vec3 horiz = mix(horizA, horizB, pow(az, 3.));
        vec3 c = mix(horiz, mid, smoothstep(0., .16, h));
        c = mix(c, zenith, smoothstep(.14, .6, h));
        float s = max(dot(d, normalize(sun)), 0.);
        c += vec3(1.4, .62, .3) * pow(s, 26.) * .32 * glow * smoothstep(-.05, .1, h + .05);
        c = mix(c, vec3(.05, .05, .08), smoothstep(0., -.08, h));
        gl_FragColor = vec4(c, 1.);
      }`
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), skyMat); sky.frustumCulled = false; scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat));
  const card = new THREE.Mesh(new THREE.PlaneGeometry(400, 80), new THREE.MeshBasicMaterial({ color: 0x5a5060, side: THREE.DoubleSide }));
  card.position.set(0, 40, 500); envScene.add(card);
  scene.environment = pmrem.fromScene(envScene, .03).texture;

  scene.fog = new THREE.Fog(0x5d4552, 380, 2600);

  /* ---------- Lights ---------- */
  const hemi = new THREE.HemisphereLight(0x9aa7c9, 0x2a2420, .55); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xd5dcff, 1.6);
  key.position.set(-26, 34, 40); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 18, bottom: -14, near: 10, far: 120 });
  key.shadow.bias = -.0003; key.shadow.normalBias = .04;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9f6e, .55); rim.position.copy(sunDir).multiplyScalar(80).setY(14); scene.add(rim);

  /* ---------- Terrace ---------- */
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const box = (w, h, d, mat, r = .04) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat); m.castShadow = m.receiveShadow = true; return m; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

  const floorMap = TX.porcelain(); floorMap.repeat.set(90 / 8, 60 / 8);
  const floorMat = std({ map: floorMap, color: 0x6f6b66, roughness: .5, metalness: .1, envMapIntensity: .45 });
  const floor = at(box(90, .4, 60, floorMat, 0), 0, -.2, 16); floor.castShadow = false; scene.add(floor);
  const coping = std({ color: 0x2b2a29, roughness: .5, metalness: .2 });
  scene.add(at(box(90, .45, .6, coping, .03), 0, -.02, -14));

  // Glass balustrade along the sea edge
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fb2c0, roughness: .05, metalness: 0, transparent: true, opacity: .14, envMapIntensity: 1.2 });
  const rail = std({ color: 0x111214, roughness: .4, metalness: .6 });
  scene.add(at(box(90, 3.4, .08, glass, 0), 0, 1.9, -14));
  scene.add(at(box(90, .12, .16, rail, .02), 0, 3.62, -14));

  // Sea far below, reflecting the sky
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), std({ color: 0x0a121c, roughness: .22, metalness: .8, envMapIntensity: .9 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -70; scene.add(sea);

  // Mountain ridges on the far shore
  function ridge(seed, z, y0, amp, color, span = 3200){
    let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const shape = new THREE.Shape(); const n = 60; shape.moveTo(-span / 2, y0 - 200);
    let h = amp * .5;
    for (let i = 0; i <= n; i++){
      h += (r() - .5) * amp * .55; h = Math.max(amp * .1, Math.min(amp, h));
      shape.lineTo(-span / 2 + span * i / n, y0 + h);
    }
    shape.lineTo(span / 2, y0 - 200);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color, fog: true }));
    m.position.z = z; scene.add(m); return m;
  }
  ridge(7, -1900, -70, 130, 0x2a2236);
  ridge(23, -1300, -70, 75, 0x161420);

  // Town lights along the far shore
  const townMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, toneMapped: false, fog: false });
  const townN = small ? 120 : 260;
  const town = new THREE.InstancedMesh(new THREE.SphereGeometry(1.1, 6, 4), townMat, townN);
  { const o = new THREE.Object3D(); let s = 99; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < townN; i++){
      o.position.set(-1100 + r() * 2200, -68 + r() * 5, -1280 + r() * 40); o.scale.setScalar(.6 + r() * .9); o.updateMatrix(); town.setMatrixAt(i, o.matrix);
    } }
  scene.add(town);

  // Planters, olive trees and garden bollards
  const planterMat = std({ color: 0x232426, roughness: .5, metalness: .3 });
  const leafMap = TX.leaves('#3f4a35'); leafMap.repeat.set(2, 2);
  const oliveMat = std({ map: leafMap, bumpMap: leafMap, bumpScale: 2, roughness: .9, envMapIntensity: .3, color: 0x9aa58a });
  const barkMat = std({ color: 0x4a4238, roughness: .95 });
  const uplight = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffc98a, emissiveIntensity: 0, toneMapped: false });
  const glowLights = [];
  function olive(x, z, sc = 1){
    const g = new THREE.Group();
    g.add(at(box(3.6, 2.4, 3.6, planterMat, .08), 0, 1.2, 0));
    const p = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.3, 0), new THREE.Vector3(.4, 4.5, .2), new THREE.Vector3(-.3, 6.6, -.1), new THREE.Vector3(.2, 8.2, .3)]);
    const tr = new THREE.Mesh(new THREE.TubeGeometry(p, 24, .24, 8), barkMat); tr.castShadow = true; g.add(tr);
    [[0, 8.8, 0, 2.4], [1.7, 8, .6, 1.8], [-1.6, 8.2, -.4, 1.9], [.5, 10, -.5, 1.6], [-.7, 7.4, 1.3, 1.4], [1.1, 8.7, -1.5, 1.5]].forEach(([x2, y, z2, r]) => {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), oliveMat); c.scale.y = .7; c.castShadow = true; g.add(at(c, x2, y, z2));
    });
    const up = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .05, 16), uplight); g.add(at(up, .9, 2.43, .9));
    const pl = new THREE.PointLight(0xffc98a, 0, 9, 2); pl.position.set(.6, 3, .6); g.add(pl); glowLights.push(pl);
    g.scale.setScalar(sc); g.position.set(x, 0, z); scene.add(g);
  }
  olive(-27, -6, 1.05); olive(30, -7, 1.1); olive(-44, 6, .95);

  const bollardMat = std({ color: 0x18191b, roughness: .4, metalness: .5 });
  [[-36, 4], [-36, 12], [38, 4], [38, 12]].forEach(([x, z]) => {
    scene.add(at(box(.4, 2.2, .4, bollardMat, .05), x, 1.1, z));
    scene.add(at(new THREE.Mesh(new THREE.BoxGeometry(.34, .5, .34), uplight), x, 1.6, z));
  });

  // Low lounge: a bench and side table to the right, dark wood
  const oak = std({ map: TX.wood(), color: 0x7a6a5a, roughness: .6 });
  const linen = std({ color: 0xbdb4a5, roughness: .95 });
  const lounge = new THREE.Group();
  lounge.add(at(box(9, 1.2, 3, planterMat, .1), 0, .6, 0));
  lounge.add(at(box(8.8, .6, 2.8, linen, .25), 0, 1.5, .05));
  lounge.add(at(box(8.8, 1.6, .7, linen, .3), 0, 2.4, -1.2));
  lounge.add(at(box(3, .2, 3, oak, .05), 7, 1.7, 0));
  lounge.add(at(box(.3, 1.6, .3, bollardMat, .02), 7, .8, 0));
  lounge.position.set(32, 0, 16); lounge.rotation.y = -.9; scene.add(lounge);

  /* ---------- The PODs ---------- */
  const M = makeMaterials();
  const X = { premium: -14.5, signature: 0, exclusive: 15.5 };
  const pods = {};
  Object.keys(X).forEach((id) => { const p = buildPod(SPECS[id], M); p.root.position.set(X[id], 0, 0); scene.add(p.root); pods[id] = p; });

  /* ---------- Post ---------- */
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: small ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .45, .35, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- State ---------- */
  const S = { cx: 0, cy: 3, cz: 90, tx: 0, ty: 3.5, tz: 0, fov: 30, ox: 0, oy: 0, exposure: 0, garden: 0, sway: 1, row: 0, intro: 0 };
  const P = {};
  Object.keys(X).forEach((id) => { P[id] = { roof: 0, lights: 0, hue: -1, flame: 0 }; });

  /* Colour: part = pod | doors | counter, shade = grey | white */
  const colorTo = {};
  function setColor(part, shade, instant){
    const targets = part === 'pod' ? [[M.exterior, SHADES.pod[shade]], [M.interior, SHADES.inside[shade]]]
      : part === 'doors' ? [[M.faces, SHADES.doors[shade]]] : [[M.counter, SHADES.counter[shade]]];
    targets.forEach(([m, c]) => { colorTo[m.uuid] = { m, c }; if (instant) m.color.copy(c); });
  }

  /* ---------- Resize ---------- */
  let W = 1, H = 1, aspect = 1;
  function resize(){
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; aspect = W / H;
    renderer.setSize(W, H, false); composer.setSize(W, H);
    bloom.setSize(Math.round(W / 2), Math.round(H / 2));
    camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  /* ---------- Projection for HTML labels ---------- */
  const v = new THREE.Vector3();
  function project(podId, anchor){
    v.copy(pods[podId].anchors[anchor]()).project(camera);
    return { x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H, visible: v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 };
  }

  /* ---------- Render ---------- */
  const clock = new THREE.Clock();
  let running = true, onFrame = null;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  if (!reduce) addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });

  function frame(){
    requestAnimationFrame(frame);
    if (!running) return;
    const t = clock.getElapsedTime();
    Object.keys(pods).forEach((id) => pods[id].update(P[id]));
    // The other two PODs rise through the terrace when the range is revealed
    ['premium', 'exclusive'].forEach((id) => {
      const p = pods[id], k = Math.max(0, Math.min(1, S.row));
      p.root.position.y = -(p.spec.H + 1) * (1 - k * k * (3 - 2 * k));
      p.root.visible = k > .001;
    });
    M.fridgeIn.emissiveIntensity = .9 * Math.max(P.premium.lights, P.signature.lights, P.exclusive.lights, .25 * S.garden);
    Object.values(colorTo).forEach(({ m, c }) => m.color.lerp(c, .12));
    uplight.emissiveIntensity = 2.6 * S.garden;
    glowLights.forEach((l) => { l.intensity = 6 * S.garden; });
    townMat.color.setRGB(1, .76, .48).multiplyScalar(.6 + .9 * S.garden);
    const ik = S.intro < .5 ? 4 * S.intro ** 3 : 1 - Math.pow(-2 * S.intro + 2, 3) / 2;
    renderer.toneMappingExposure = S.exposure * Math.pow(Math.min(1, S.intro * 1.25), 1.4);

    // Portrait screens: pull the camera back so the subject still fits
    const fit = aspect < 1 ? 1 + (1 / aspect - 1) * .75 : 1;
    mouse.sx += (mouse.x - mouse.sx) * .04; mouse.sy += (mouse.y - mouse.sy) * .04;
    const sw = reduce ? 0 : S.sway;
    let cx = S.tx + (S.cx - S.tx) * fit, cy = S.ty + (S.cy - S.ty) * Math.min(fit, 1.25), cz = S.tz + (S.cz - S.tz) * fit;
    // Opening move: from low and far, sliding in to the first shot
    cx += (-3 - cx) * (1 - ik); cy += (1.6 - cy) * (1 - ik); cz += (cz * 2.1 - cz) * (1 - ik);
    camera.position.set(
      cx + (Math.sin(t * .13) * .35 + mouse.sx * 1.6) * sw,
      cy + (Math.sin(t * .19) * .12 - mouse.sy * .7) * sw,
      cz + Math.cos(t * .11) * .3 * sw);
    if (camera.fov !== S.fov){ camera.fov = S.fov; camera.updateProjectionMatrix(); }
    camera.lookAt(S.tx, S.ty, S.tz);
    camera.setViewOffset(W, H, -S.ox * W, S.oy * H, W, H);
    composer.render();
    if (onFrame) onFrame(t);
  }

  return {
    S, P, pods, X, setColor, project, resize, start: () => { running = true; }, stop: () => { running = false; },
    run(){ frame(); }, set onFrame(f){ onFrame = f; }, renderer, scene, camera
  };
}
