// Idesa – Konzept-Renderer (Standbilder). Welt: x Ost, y oben, z Süd; Gierwinkel von Nord im Uhrzeigersinn.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, W / H, 0.05, 2000);
const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);

let loaded = false; THREE.DefaultLoadingManager.onLoad = () => { loaded = true; };
const TL = new THREE.TextureLoader();
const tex = (n, rep = 1, srgb = false) => { const t = TL.load('tex/' + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const pbr = (n, o = {}) => new THREE.MeshStandardMaterial({ map: tex(n + '_a.jpg', 1, true), normalMap: tex(n + '_n.jpg'), roughnessMap: tex(n + '_r.jpg'), roughness: 1, metalness: 0, normalScale: new THREE.Vector2(1, 1), ...o });
const MAT = { brick: pbr('brick'), plaster: pbr('plaster'), white: pbr('white'), wood: pbr('wood'), roof: pbr('roof'), roofdark: pbr('roofdark'),
  road: pbr('road'), pave: pbr('pave'), grass: pbr('grass'), sand: pbr('sand'), bark: pbr('bark'), drygrass: pbr('grass', { color: 0xd8c890 }) };
const TS = { brick: 3, plaster: 4, white: 4, wood: 3, roof: 2.5, roofdark: 2.5, road: 2, pave: 2, grass: 5, sand: 5, drygrass: 5 }; // Meter je Kachel

// Licht: später Nachmittag, Sonne aus Südwest
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 28), THREE.MathUtils.degToRad(215 + 180 - 180));
function setSun(elev, az) { // az: Grad von Nord im Uhrzeigersinn
  const e = THREE.MathUtils.degToRad(elev), a = THREE.MathUtils.degToRad(az);
  sunDir.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}
const sky = new Sky(); sky.scale.setScalar(4000); scene.add(sky);
const su = sky.material.uniforms; su.turbidity.value = 1.6; su.rayleigh.value = 2.8; su.mieCoefficient.value = 0.0025; su.mieDirectionalG.value = 0.85;
const sun = new THREE.DirectionalLight(0xfff1dc, 3.2); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
const sc = sun.shadow.camera; sc.left = sc.bottom = -90; sc.right = sc.top = 90; sc.near = 1; sc.far = 400;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xbcd4f0, 0x4a5a30, 0.55); scene.add(hemi);
scene.fog = new THREE.FogExp2(0xb9c9da, 0.0035);

// Szene laden
const S = await (await fetch('scene.json')).json();
const solid = []; // für Decals und Strahlen

// Boden nach Klassen
{
  const V = S.gv, cm = { 0: 'grass', 1: 'drygrass', 2: 'sand', 3: 'road' };
  for (const [c, tris] of Object.entries(S.g)) {
    const pos = [], uv = [], m = cm[c], s = TS[m];
    for (const t of tris) for (const i of t) { const v = V[i]; pos.push(v[0], v[1], v[2]); uv.push(v[0] / s, -v[2] / s); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, MAT[m]); mesh.receiveShadow = true; scene.add(mesh); solid.push(mesh);
  }
  // fernes Umland: große Wiese als Ring
  const far = new THREE.Mesh(new THREE.RingGeometry(99, 1500, 64).rotateX(-Math.PI / 2).translate(0, 8.6, 0), new THREE.MeshStandardMaterial({ color: 0x55703a, roughness: 1 }));
  far.receiveShadow = true; scene.add(far);
}
// Gebäude
const UNDER = new THREE.MeshStandardMaterial({ color: 0x3b2e24, roughness: 0.9, side: THREE.BackSide });
const up = new THREE.Vector3(0, 1, 0);
function triGeo(arr, kind, base, s) {
  const pos = [], uv = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < arr.length; i += 9) {
    a.fromArray(arr, i); b.fromArray(arr, i + 3); c.fromArray(arr, i + 6);
    n.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    let U, Vv;
    if (kind === 'wall') { U = new THREE.Vector3(-n.z, 0, n.x).normalize(); if (U.lengthSq() < 0.5) U.set(1, 0, 0); }
    else { U = new THREE.Vector3().crossVectors(up, n).normalize(); if (U.lengthSq() < 0.5) U.set(1, 0, 0); Vv = new THREE.Vector3().crossVectors(n, U).normalize(); }
    for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); uv.push(p.dot(U) / s, kind === 'wall' ? (p.y - base) / s : p.dot(Vv) / s); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
const winTex = tex('window.jpg', 1, true);
const winMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.25, metalness: 0.1, envMapIntensity: 1.4 });
const winGeo = new THREE.PlaneGeometry(1.15, 1.45);
const allWin = S.b.flatMap(b => b.win);
const wins = new THREE.InstancedMesh(winGeo, winMat, allWin.length); wins.receiveShadow = true;
{ const o = new THREE.Object3D(); allWin.forEach((w, i) => { o.position.set(w[0], w[1], w[2]); o.rotation.set(0, w[3], 0); o.updateMatrix(); wins.setMatrixAt(i, o.matrix); }); scene.add(wins); }
for (const b of S.b) {
  for (const [k, m] of [['wall', b.wm], ['roof', b.rm]]) {
    if (!b[k].length) continue;
    const geo = triGeo(b[k], k, b.base, TS[m]);
    const mesh = new THREE.Mesh(geo, MAT[m]); mesh.material.side = k === 'wall' ? THREE.DoubleSide : THREE.FrontSide;
    mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); solid.push(mesh);
    if (k === 'roof') { const u = new THREE.Mesh(geo, UNDER); u.receiveShadow = true; scene.add(u); }
  }
}
// Bäume: Stamm + Äste + Blattkarten
const leafTex = tex('leaf.png', 1, true);
const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: 0xffffff });
const cards = [], cardCol = [], trunks = [];
const tmp = new THREE.Object3D(), col = new THREE.Color();
function crown(x, y0, z, h, r, n, hue) {
  for (let i = 0; i < n; i++) {
    // Punkte in Ellipsoid, außen dichter
    let u = rng() * 2 - 1, v = rng() * 2 - 1, w = rng() * 2 - 1; const l = Math.hypot(u, v, w); if (l > 1 || l < 0.05) { i--; continue; }
    const k = Math.pow(l, 0.35) / l; u *= k; v *= k; w *= k;
    tmp.position.set(x + u * r, y0 + h / 2 + v * h / 2, z + w * r);
    tmp.rotation.set(rng() * 3, rng() * 3, rng() * 3); const s = 1.1 + rng() * 0.9; tmp.scale.set(s, s, s); tmp.updateMatrix();
    cards.push(tmp.matrix.clone());
    const light = 0.75 + 0.35 * (v * 0.5 + 0.5); col.setHSL(hue + (rng() - 0.5) * 0.04, 0.45, 0.38 * light); cardCol.push(col.clone());
  }
}
for (const [x, z, g, bot, top, rad] of S.trees) {
  const th = bot + (top - bot) * 0.45, tr = Math.max(0.12, rad * 0.07);
  trunks.push(new THREE.CylinderGeometry(tr * 0.6, tr, th, 9).translate(x, g + th / 2 - 0.2, z));
  for (let k = 0; k < 5; k++) { // Hauptäste
    const a = rng() * 6.28, len = rad * (0.6 + rng() * 0.4), br = new THREE.CylinderGeometry(tr * 0.25, tr * 0.45, len, 6);
    br.translate(0, len / 2, 0); br.rotateZ(0.6 + rng() * 0.5); br.rotateY(a); br.translate(x, g + bot + (top - bot) * (0.15 + rng() * 0.25), z); trunks.push(br);
  }
  crown(x, g + bot, z, top - bot, rad, Math.min(900, Math.round(rad * rad * (top - bot) * 1.6)), 0.24 + (rng() - 0.5) * 0.05);
}
for (const [x, z, g, h] of S.bushes) crown(x, g, z, h, Math.max(0.6, h * 0.55), Math.round(10 + h * 14), 0.25);
{
  const geo = new THREE.PlaneGeometry(1, 1); const im = new THREE.InstancedMesh(geo, leafMat, cards.length);
  cards.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cardCol[i]); }); im.castShadow = im.receiveShadow = true; scene.add(im);
  const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  const tm = new THREE.Mesh(mergeGeometries(trunks.map(t => t.toNonIndexed())), MAT.bark); tm.castShadow = tm.receiveShadow = true; scene.add(tm); solid.push(tm);
}

// Lattenzäune
{
  const fenceMat = new THREE.MeshStandardMaterial({ map: tex('wood_a.jpg', 1, true), color: 0x8a7a6a, roughness: 0.9 });
  const pick = [], o = new THREE.Object3D();
  for (const [ax, az, bx, bz] of S.fence) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.13), ang = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, gy = groundAt(x, z), post = i % 17 === 0;
      const h = post ? 1.25 : 1.0 + (rng() - 0.5) * 0.04;
      o.position.set(x, gy + h / 2, z); o.rotation.set((rng() - 0.5) * 0.03, ang, (rng() - 0.5) * 0.04); o.scale.set(post ? 0.09 : 0.075, h, post ? 0.09 : 0.022); o.updateMatrix(); pick.push(o.matrix.clone());
    }
    for (const ry of [0.25, 0.8]) { const mx = (ax + bx) / 2, mz = (az + bz) / 2; o.position.set(mx, groundAt(mx, mz) + ry, mz); o.rotation.set(0, ang, 0); o.scale.set(0.03, 0.07, L); o.updateMatrix(); pick.push(o.matrix.clone()); }
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0), fenceMat, pick.length);
  pick.forEach((m, i) => { m.multiply(new THREE.Matrix4()); im.setMatrixAt(i, m); }); im.castShadow = im.receiveShadow = true; scene.add(im);
}
const grassMat = new THREE.MeshStandardMaterial({ map: tex('grass.png', 1, true), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
function grassAround(cx, cz, R = 32, n = 26000) {
  const grassMeshes = solid.slice(0, 4).filter(m => m.material === MAT.grass || m.material === MAT.drygrass);
  const r = new THREE.Raycaster(), mats = [], cols = [], o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = rng() * 6.28, d = Math.sqrt(rng()) * R, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (Math.abs(x) > 98 || Math.abs(z) > 98 || clsAt(x, z) > 1) continue;
    const s = 0.22 + rng() * 0.28; o.position.set(x, groundAt(x, z) + s * 0.48, z); o.rotation.set(0, rng() * 3.14, 0); o.scale.set(s * 1.1, s, s); o.updateMatrix(); mats.push(o.matrix.clone());
    c.setHSL(0.2 + (rng() - 0.5) * 0.06, 0.45, 0.55 + rng() * 0.15); cols.push(c.clone());
  }
  const geo = new THREE.PlaneGeometry(1, 1); const g2 = geo.clone().rotateY(Math.PI / 2);
  const { mergeGeometries } = await_merge; const gg = mergeGeometries([geo, g2]);
  const im = new THREE.InstancedMesh(gg, grassMat, mats.length); mats.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, cols[i]); }); im.receiveShadow = true; scene.add(im);
}
const await_merge = await import('three/addons/utils/BufferGeometryUtils.js');

// Farbkleckse als Decals
const splatTex = tex('splat.png');
const ray = new THREE.Raycaster();
function splat(from, to, color, size = 1.2) {
  ray.set(from, to.clone().sub(from).normalize()); const hit = ray.intersectObjects(solid, false)[0]; if (!hit) return null;
  const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  const o = new THREE.Object3D(); o.position.copy(hit.point); o.lookAt(hit.point.clone().add(n));
  // Läufer nach unten: Decal so drehen, dass Bild-unten = Welt-unten
  if (Math.abs(n.y) < 0.7) o.rotateZ(0); else o.rotateZ(rng() * 6.28);
  const m = new THREE.MeshStandardMaterial({ color, alphaMap: splatTex, transparent: true, roughness: 0.25, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false });
  const s = size * (0.8 + rng() * 0.5);
  const dm = new THREE.Mesh(new DecalGeometry(hit.object, hit.point, o.rotation, new THREE.Vector3(s, s, s)), m); dm.receiveShadow = true; scene.add(dm); return hit;
}
// Figur (Gegner/Mitspieler)
function person(x, z, yaw, jacket, opts = {}) {
  const g = new THREE.Group(), y = groundAt(x, z);
  const skin = new THREE.MeshStandardMaterial({ color: 0xc9967a, roughness: 0.7 }), jm = new THREE.MeshStandardMaterial({ color: jacket, roughness: 0.75 }), pm = new THREE.MeshStandardMaterial({ color: 0x2b2f3a, roughness: 0.85 });
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 12), m);
  const crouch = opts.crouch ? 0.35 : 0;
  const lh = 0.85 - crouch;
  for (const s of [-1, 1]) { const leg = cap(0.085, lh - 0.17, pm); leg.position.set(s * 0.11, lh / 2, 0); g.add(leg); }
  const torso = cap(0.19, 0.42, jm); torso.position.y = lh + 0.32; torso.rotation.x = opts.crouch ? 0.35 : 0; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), skin); head.position.set(0, lh + 0.78 - crouch * 0.1, opts.crouch ? 0.12 : 0); g.add(head);
  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.06), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.3 })); mask.position.set(0, head.position.y + 0.02, head.position.z + 0.1); g.add(mask);
  const armA = cap(0.065, 0.5, jm); armA.position.set(-0.27, lh + 0.32, 0.08); armA.rotation.set(-0.5, 0, 0.15); g.add(armA);
  const armB = cap(0.065, 0.5, jm); armB.position.set(0.27, lh + 0.5, 0.05); armB.rotation.set(opts.throw ? -2.4 : -0.7, 0, -0.3); g.add(armB);
  if (opts.throw) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.9, 8), MAT.bark); st.position.set(0.33, lh + 1.0, -0.15); st.rotation.x = 0.4; g.add(st); }
  g.position.set(x, y, z); g.rotation.y = -THREE.MathUtils.degToRad(yaw) + Math.PI;
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(g); g.updateMatrixWorld(true);
  if (opts.paint) for (const [dx, dy, c] of opts.paint) { // Farbe auf Kleidung
    const p = new THREE.Vector3(dx, dy, 0.6).applyMatrix4(g.matrixWorld), t = new THREE.Vector3(dx, dy, 0).applyMatrix4(g.matrixWorld);
    const tg = []; g.traverse(o => o.isMesh && tg.push(o)); const r = new THREE.Raycaster(p, t.sub(p).normalize()); const h = r.intersectObjects(tg)[0];
    if (h) { const o = new THREE.Object3D(); o.position.copy(h.point); o.lookAt(p); const m = new THREE.MeshStandardMaterial({ color: c, alphaMap: splatTex, transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false }); scene.add(new THREE.Mesh(new DecalGeometry(h.object, h.point, o.rotation, new THREE.Vector3(0.45, 0.45, 0.45)), m)); }
  }
  return g;
}
function gridAt(arr, x, z) { const G = S.grid, fx = x - G.x0, fz = z - G.x0, i = Math.floor(fx), j = Math.floor(fz), n = G.n;
  const at = (a, b) => arr[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))];
  const u = fx - i, w = fz - j; return at(i, j) * (1 - u) * (1 - w) + at(i + 1, j) * u * (1 - w) + at(i, j + 1) * (1 - u) * w + at(i + 1, j + 1) * u * w; }
function groundAt(x, z) { return Math.abs(x) < 99 && Math.abs(z) < 99 ? gridAt(S.grid.h, x, z) : 8.6; }
function clsAt(x, z) { const G = S.grid, i = Math.round(x - G.x0), j = Math.round(z - G.x0); return G.c[Math.min(G.n - 1, Math.max(0, j)) * G.n + Math.min(G.n - 1, Math.max(0, i))]; }
// fliegender Ball mit Schweif
function ball(p, dir, color) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.2, emissive: color, emissiveIntensity: 0.25 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), m); b.position.copy(p); b.castShadow = true; scene.add(b);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.002, 0.7, 10, 1, true).translate(0, -0.35, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false }));
  tr.position.copy(p); tr.lookAt(p.clone().add(dir)); tr.rotateY(Math.PI); scene.add(tr);
}
// eigene Hand mit Stock (Ich-Perspektive), an der Kamera
function viewModel(color) {
  const g = new THREE.Group();
  const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.35, 6, 12), new THREE.MeshStandardMaterial({ color: 0x8a2c24, roughness: 0.8 }));
  sleeve.position.set(0.34, -0.42, -0.5); sleeve.rotation.set(1.25, 0.35, 0); g.add(sleeve);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc9967a, roughness: 0.7 })); hand.scale.set(1, 0.85, 1.25); hand.position.set(0.3, -0.3, -0.66); g.add(hand);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.7, 10), MAT.bark); stick.position.set(0.27, -0.16, -0.86); stick.rotation.set(-1.05, 0, 0.1); g.add(stick);
  const cup = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10, 0, 6.3, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.6, side: THREE.DoubleSide })); cup.position.set(0.25, -0.02, -1.15); cup.rotation.x = 0.7; g.add(cup);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 18, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.15, emissive: color, emissiveIntensity: 0.15 })); b.position.set(0.25, 0.01, -1.15); g.add(b);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  camera.add(g); scene.add(camera);
}

// Ansicht setzen
let comp = null, envDone = false;
function setView(v) {
  setSun(v.sunElev ?? 34, v.sunAz ?? 235);
  su.sunPosition.value.copy(sunDir);
  const tgt = new THREE.Vector3(v.x, 10, v.z);
  sun.position.copy(tgt).addScaledVector(sunDir, 200); sun.target.position.copy(tgt); sun.target.updateMatrixWorld();
  sun.color.set(0xffe9cc); sun.intensity = 3.2; renderer.toneMappingExposure = v.exp ?? 0.55;
  const pm = new THREE.PMREMGenerator(renderer); const env = new THREE.Scene(); env.add(sky.clone());
  scene.environment = pm.fromScene(env, 0, 1, 3000).texture; scene.environmentIntensity = 0.35;
  const y = v.y ?? groundAt(v.x, v.z) + 1.65;
  camera.position.set(v.x, y, v.z); camera.fov = v.fov ?? 70; camera.updateProjectionMatrix();
  look.yaw = v.yaw; look.pitch = v.pitch ?? 0; applyLook();
  document.getElementById('hud').classList.toggle('on', !!v.hud);
}
const look = { yaw: 0, pitch: 0 };
function applyLook() {
  const yaw = THREE.MathUtils.degToRad(look.yaw), pit = THREE.MathUtils.degToRad(look.pitch);
  camera.lookAt(camera.position.clone().add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit))));
}
function decorate(views) {
  for (const v of Object.values(views)) {
    for (const s of v.splats ?? []) splat(new THREE.Vector3(...s[0]), new THREE.Vector3(...s[1]), s[2], s[3]);
    for (const p of v.people ?? []) person(...p);
    for (const b of v.balls ?? []) ball(new THREE.Vector3(...b[0]), new THREE.Vector3(...b[1]), b[2]);
  }
}
function makeComposer(ao) {
  comp = new EffectComposer(renderer); comp.addPass(new RenderPass(scene, camera));
  if (ao) { const p = new GTAOPass(scene, camera, W, H); p.blendIntensity = 0.85; p.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1 }); comp.addPass(p); }
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.12, 0.4, 0.95)); comp.addPass(new OutputPass());
}

const VIEWS = {
  strasse: { x: 0.52, z: 27.73, y: 10.42, yaw: 228.3, pitch: 5, fov: 48 },
  shooter: { x: 13, z: 20, yaw: 312, pitch: -2, fov: 70, hud: true,
    people: [[6, 13.5, 130, '#2b6fd8', { crouch: true, paint: [[0.1, 1.1, '#e8392f']] }], [-12, 0, 110, '#2b6fd8', { throw: true }], [-22, 57, 40, '#2b6fd8', { throw: true }]],
    splats: [[[13, 11.5, 20], [3, 10.5, 8], '#e8392f', 1.4], [[13, 11, 20], [0, 12, 4], '#e8392f', 1.1], [[13, 11, 20], [6, 9.5, 10], '#2b6fd8', 1.3], [[13, 11, 20], [9, 9.2, 14], '#2b6fd8', 0.9], [[13, 11, 20], [-2, 11, 2], '#f2c218', 1.2], [[13, 11.5, 20], [2, 13, 6], '#e8392f', 1.0], [[1, 19, 3], [-3, 15, 8], '#2b6fd8', 1.3], [[1, 19, 3], [-1, 14.5, 9], '#e8392f', 1.0]],
    balls: [[[9.5, 11.3, 16.0], [-0.6, 0.05, -0.7], '#e8392f']] },
  dach: { x: 1, z: 3, y: 19, yaw: 215, pitch: -12, fov: 70, hud: true },
  luft: { x: 70, z: 75, y: 62, yaw: 315, pitch: -30, fov: 55 }
};
while (!loaded) await new Promise(r => setTimeout(r, 100));
decorate(VIEWS);
grassAround(0, 0, 70, 70000);
viewModel('#e8392f');
const hand = camera.children[0];
const q = new URLSearchParams(location.search);
makeComposer(q.get('ao') !== '0');
setView(VIEWS[location.hash.slice(1)] || VIEWS.shooter);
hand.visible = !!(VIEWS[location.hash.slice(1)] || VIEWS.shooter).hud;
document.getElementById('loading')?.remove();

// Steuerung: Maus ziehen = umsehen, WASD = gehen, Shift = rennen, Leertaste/C = hoch/runter im Flugmodus (F)
const keys = {}; let fly = false;
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyF') fly = !fly; if (e.code === 'KeyH') { const h = document.getElementById('hud'); h.classList.toggle('on'); hand.visible = h.classList.contains('on'); } });
addEventListener('keyup', e => { keys[e.code] = false; });
let drag = null;
renderer.domElement.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, look.yaw, look.pitch]; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', e => { if (!drag) return; look.yaw = drag[2] - (e.clientX - drag[0]) * 0.15; look.pitch = Math.max(-85, Math.min(85, drag[3] + (e.clientY - drag[1]) * 0.15)); applyLook(); });
renderer.domElement.addEventListener('pointerup', () => { drag = null; });
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { const v = VIEWS[b.dataset.view]; setView(v); hand.visible = !!v.hud; history.replaceState(null, '', '#' + b.dataset.view); }));
let last = performance.now();
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  const sp = (keys.ShiftLeft || keys.ShiftRight ? 9 : 3.5) * dt, yaw = THREE.MathUtils.degToRad(look.yaw);
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  let mx = 0, mz = 0;
  if (keys.KeyW) { mx += fx; mz += fz; } if (keys.KeyS) { mx -= fx; mz -= fz; }
  if (keys.KeyA) { mx += fz; mz -= fx; } if (keys.KeyD) { mx -= fz; mz += fx; }
  if (mx || mz || fly) {
    camera.position.x += mx * sp; camera.position.z += mz * sp;
    if (fly) { if (keys.Space) camera.position.y += sp; if (keys.KeyC) camera.position.y -= sp; }
    else camera.position.y = groundAt(camera.position.x, camera.position.z) + 1.65;
    applyLook();
  }
  comp.render(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
