// Idesa in Babylon.js: die ganze Gemeinde Pinnow (18,8 km²) in 250-m-Kacheln, nachgeladen rund um den Spieler.
// Die Mitte (200 × 200 m um die Dorfstraße 2) kommt aus data/pinnow.json wie im Godot-Projekt, der Rest aus data/gemeinde/.
// Koordinaten wie in Godot: x = Ost, y = Höhe über NN (m), z = Süd. Dafür läuft die Szene rechtshändig.
"use strict";

const SPAWN = { x: 0.5, z: 27.7, yaw: 228 };   // Startpunkt, Blick von Nord im Uhrzeigersinn
// Im Menü gewählter Startpunkt (window.IDESA.start), sonst die Dorfstraße
const START = (() => {
  const s = window.IDESA && window.IDESA.start;
  return s && Number.isFinite(s.x) && Number.isFinite(s.z) ? { x: s.x, z: s.z } : SPAWN;
})();
const EYE = 1.65;
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");               // Standbild-Modus für Tests: spawn, blick, baeume, nah
let comicOn = params.get("comic") === "1";   // Comic-Look standardmäßig aus, Taste K schaltet um

const canvas = document.getElementById("canvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: !!SHOT, stencil: false, antialias: false });
const scene = new BABYLON.Scene(engine);
scene.useRightHandedSystem = true;
scene.clearColor = new BABYLON.Color4(0.62, 0.72, 0.82, 1);
scene.collisionsEnabled = true;
scene.skipPointerMovePicking = true;

// ---------------------------------------------------------------- Hilfen
let rngState = 12345;
function rand() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }
function randRange(a, b) { return a + (b - a) * rand(); }
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { return vnoise(x, y) * 0.55 + vnoise(x * 2.1, y * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3) * 0.15; }
const V3 = (x, y, z) => new BABYLON.Vector3(x, y, z);
const col3 = (r, g, b) => new BABYLON.Color3(r, g, b);

function mat(name, color, opts = {}) {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = opts.spec || col3(0, 0, 0);
  if (opts.tex) m.diffuseTexture = opts.tex;
  m.backFaceCulling = opts.cull ?? false;
  return m;
}

// Mesh aus rohen Arrays. Alle eigenen Meshes sind beidseitig, Normalen kommen aus den Daten.
function makeMesh(name, g, material) {
  const m = new BABYLON.Mesh(name, scene);
  const vd = new BABYLON.VertexData();
  vd.positions = g.pos; vd.normals = g.nrm; vd.indices = g.idx;
  if (g.uv && g.uv.length) vd.uvs = g.uv;
  if (g.col && g.col.length) vd.colors = g.col;
  vd.applyToMesh(m);
  m.material = material;
  if (g.col && g.col.length) m.useVertexColors = true;
  return m;
}
function geo() { return { pos: [], nrm: [], uv: [], col: [], idx: [] }; }
function addVert(g, p, n, uv, c) {
  g.pos.push(p.x, p.y, p.z); g.nrm.push(n.x, n.y, n.z);
  if (uv) g.uv.push(uv[0], uv[1]);
  if (c) g.col.push(c.r, c.g, c.b, 1);
  return g.pos.length / 3 - 1;
}
function addQuad(g, a, b, c, d, n, uvs, colr) {
  const i = addVert(g, a, n, uvs && uvs[0], colr), j = addVert(g, b, n, uvs && uvs[1], colr);
  const k = addVert(g, c, n, uvs && uvs[2], colr), l = addVert(g, d, n, uvs && uvs[3], colr);
  g.idx.push(i, j, k, i, k, l);
}

function canvasTexture(name, size, draw, opts = {}) {
  const t = new BABYLON.DynamicTexture(name, { width: size[0], height: size[1] }, scene, true);
  draw(t.getContext(), size[0], size[1]);
  t.update(true);
  t.wrapU = t.wrapV = opts.clamp ? BABYLON.Texture.CLAMP_ADDRESSMODE : BABYLON.Texture.WRAP_ADDRESSMODE;
  t.anisotropicFilteringLevel = 8;
  if (opts.alpha) t.hasAlpha = true;
  return t;
}

// ---------------------------------------------------------------- Daten
let sun, shadowGen;
function makeEnvironment() {
  BABYLON.Effect.ShadersStore.skyVertexShader = `precision highp float;
    attribute vec3 position; uniform mat4 worldViewProjection; varying vec3 vDir;
    void main(){ vDir = position; gl_Position = worldViewProjection * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
  BABYLON.Effect.ShadersStore.skyFragmentShader = `precision highp float;
    varying vec3 vDir; uniform vec3 sunDir;
    void main(){
      vec3 d = normalize(vDir);
      vec3 top = vec3(0.30, 0.50, 0.78), hor = vec3(0.78, 0.82, 0.86), gnd = vec3(0.66, 0.72, 0.72);
      vec3 c = d.y > 0.0 ? mix(hor, top, pow(d.y, 0.55)) : mix(hor, gnd, min(-d.y * 4.0, 1.0));
      float s = max(dot(d, sunDir), 0.0);
      c += vec3(1.0, 0.9, 0.7) * (pow(s, 600.0) * 2.0 + pow(s, 12.0) * 0.18);
      gl_FragColor = vec4(c, 1.0);
    }`;
  // Sonne aus Süd-Südwest (200°), 35° hoch – wie im Godot-Projekt
  const az = BABYLON.Tools.ToRadians(200), el = BABYLON.Tools.ToRadians(35);
  const toSun = V3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  const skyMat = new BABYLON.ShaderMaterial("sky", scene, { vertex: "sky", fragment: "sky" },
    { attributes: ["position"], uniforms: ["worldViewProjection", "sunDir"] });
  skyMat.setVector3("sunDir", toSun);
  skyMat.backFaceCulling = false;
  skyMat.disableDepthWrite = true;
  const sky = BABYLON.MeshBuilder.CreateSphere("himmel", { diameter: 3000, segments: 24, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
  sky.material = skyMat;
  sky.infiniteDistance = true;
  sky.isPickable = false;
  sky.renderingGroupId = 0;

  const hemi = new BABYLON.HemisphericLight("himmelslicht", V3(0, 1, 0), scene);
  hemi.intensity = 0.85;
  hemi.diffuse = col3(0.80, 0.88, 1.0);
  hemi.groundColor = col3(0.42, 0.45, 0.36);

  sun = new BABYLON.DirectionalLight("sonne", toSun.scale(-1), scene);
  sun.position = toSun.scale(150);
  sun.intensity = 1.25;
  sun.diffuse = col3(1.0, 0.92, 0.78);

  shadowGen = new BABYLON.CascadedShadowGenerator(2048, sun);
  shadowGen.numCascades = 4;
  shadowGen.shadowMaxZ = 110;
  shadowGen.lambda = 0.85;
  shadowGen.stabilizeCascades = true;
  shadowGen.usePercentageCloserFiltering = true;
  shadowGen.filteringQuality = BABYLON.ShadowGenerator.QUALITY_MEDIUM;
  shadowGen.bias = 0.004;
  shadowGen.normalBias = 0.02;
  shadowGen.darkness = 0.0;
  shadowGen.transparencyShadow = false;
  shadowGen.cascadeBlendPercentage = 0.1;

  scene.fogMode = BABYLON.Scene.FOGMODE_EXP;
  scene.fogDensity = 0.003;
  scene.fogColor = col3(0.74, 0.80, 0.86);

  const ip = scene.imageProcessingConfiguration;
  ip.contrast = 1.05;
  ip.exposure = 1.0;
}

function receiveAndCast(m, cast = true) {
  m.receiveShadows = true;
  if (cast) shadowGen.addShadowCaster(m, false);
}

// ---------------------------------------------------------------- Gelände
// ---------------------------------------------------------------- Welt: ganze Gemeinde Pinnow in 250-m-Kacheln
// Daten aus Farbball Pinnow (pinnowwalk, tools/build_gemeinde.py): Gelände 2-m-Raster (cm, int16), Bodenart je Punkt,
// LoD2-Häuser, Bäume und Büsche aus dem nDOM, Straßen aus OSM, Gemeindegrenze. Ursprung und Höhenbezug wie pinnow.json.
// Die Mitte (200 × 200 m um die Dorfstraße 2) kommt weiter aus data/pinnow.json: Häuser mit Fenstern, Zäune, Straßen, Bäume.
const GRASS = 0, MEADOW = 1, FIELD = 2, SAND = 3, PAVED = 4, FOREST = 5, WATER = 6, REED = 7, GREENFIELD = 8, NONE = 255;
const hex3 = (h) => col3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
const SOIL = [0x5d7f38, 0x86924f, 0x9a8460, 0xb0a488, 0x8f8b84, 0x4a5f2e, 0x3d6680, 0x6f8240, 0x6e9440].map(hex3);
const ROAD_COLS = [col3(0.36, 0.36, 0.37), col3(0.50, 0.48, 0.45), col3(0.62, 0.56, 0.45), col3(0.50, 0.43, 0.32)];
const CORE_ROAD = { asphalt: 0, cobble: 1, paving_stones: 1 };
const WALL_COLOR = col3(0.70, 0.66, 0.58), ROOF_COLOR = col3(0.55, 0.25, 0.18);
const FLOOR_H = 2.8, WIN_W = 1.1, WIN_H = 1.3, WIN_SILL = 0.95, WIN_STEP = 2.6, DOOR_W = 1.05, DOOR_H = 2.1;
const CORE = 100;                       // Mitte aus pinnow.json: |x|, |z| < 100
const inCore = (x, z) => Math.abs(x) < CORE && Math.abs(z) < CORE;
const VIEW = 1000;                      // Sichtweite (m), dahinter ist alles im Dunst
const LOD_D = [220, 450, 800];          // Geländeraster 2 m / 4 m / 8 m / 16 m
const HOUSE_D = 750, WINDOW_D = 220, TREE_D = 750, ROAD_D = 450, GRASS_D = 42;

let meta, TS, ST, NP, NWX, NWZ;
const tiles = new Map();
let border = [], bandMap = new Map(), bbox;
const BAND = 50;
let lastH = 9;

function mulberry(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  return f;
}

async function loadMeta() {
  meta = await (await fetch("data/gemeinde/meta.json")).json();
  TS = meta.tile; ST = meta.step; NP = meta.n; [NWX, NWZ] = meta.nw;
  for (const [i, j, ins] of meta.tiles) tiles.set(i + "_" + j, { i, j, inside: ins, x: NWX + i * TS, z: NWZ + j * TS, state: "none" });
  border = meta.border;
  const bx = border.map((p) => p[0]), bz = border.map((p) => p[1]);
  bbox = [Math.min(...bx), Math.max(...bx), Math.min(...bz), Math.max(...bz)];
  border.forEach((a, k) => {
    const b = border[(k + 1) % border.length];
    for (let s = Math.floor(Math.min(a[1], b[1]) / BAND); s <= Math.floor(Math.max(a[1], b[1]) / BAND); s++) {
      if (!bandMap.has(s)) bandMap.set(s, []);
      bandMap.get(s).push([a[0], a[1], b[0], b[1]]);
    }
  });
}
function inside(x, z) {
  if (x < bbox[0] || x > bbox[1] || z < bbox[2] || z > bbox[3]) return false;
  let c = false;
  for (const [xa, za, xb, zb] of bandMap.get(Math.floor(z / BAND)) || [])
    if ((za > z) !== (zb > z) && x < ((xb - xa) * (z - za)) / (zb - za) + xa) c = !c;
  return c;
}
const tileAt = (x, z) => tiles.get(Math.floor((x - NWX) / TS) + "_" + Math.floor((z - NWZ) / TS));
function sampleTile(t, x, z, what) {
  const fx = (x - t.x) / ST, fz = (z - t.z) / ST;
  const c = Math.min(NP - 2, Math.max(0, Math.floor(fx))), r = Math.min(NP - 2, Math.max(0, Math.floor(fz)));
  const u = fx - c, v = fz - r;
  if (what === "c") return t.c[(r + (v > 0.5 ? 1 : 0)) * NP + c + (u > 0.5 ? 1 : 0)];
  const h = t.h, k = r * NP + c;
  const h00 = h[k], h10 = h[k + 1], h01 = h[k + NP], h11 = h[k + NP + 1];
  // gleiche Dreiecksteilung wie das Geländenetz
  const y = u + v < 1 ? h00 + (h10 - h00) * u + (h01 - h00) * v : h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
  return y / 100;
}
function heightAt(x, z) {
  const t = tileAt(x, z);
  if (!t || !t.h) return lastH;
  return (lastH = sampleTile(t, x, z, "h"));
}
const ground = heightAt;
function classAt(x, z) {
  const t = tileAt(x, z);
  return t && t.c ? sampleTile(t, x, z, "c") : NONE;
}
function groundNormal(x, z) {
  const e = 1.0;
  return V3(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize();
}

// Räumliche Tabellen für Gras, Türen und Kollision
const CELL = 8;
const cellKey = (x, z) => Math.floor(x / CELL) * 100000 + Math.floor(z / CELL);
const roadHash = new Map(), footHash = new Map(), trunkHash = new Map();
function hashPut(map, x, z, o, owner) {
  const k = cellKey(x, z);
  if (!map.has(k)) map.set(k, []);
  map.get(k).push(o);
  if (owner) (owner.keys || (owner.keys = [])).push([map, k, o]);
}
function hashNear(map, x, z, r = 1) {
  const out = [], ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
    const g = map.get(i * 100000 + j);
    if (g) for (const o of g) out.push(o);
  }
  return out;
}
function onRoad(x, z, margin) {
  for (const r of hashNear(roadHash, x, z)) { const dx = r[0] - x, dz = r[1] - z, m = r[2] + margin; if (dx * dx + dz * dz < m * m) return true; }
  return false;
}
function pointInPoly(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function underHouse(x, z, margin) {
  for (const f of hashNear(footHash, x, z, 0)) {
    const b = f.box;
    if (x < b[0] - margin || x > b[2] + margin || z < b[1] - margin || z > b[3] + margin) continue;
    if (f.poly && pointInPoly(x, z, f.poly)) return true;
    if (f.t) for (const t of f.t) {
      const d = (t[3] - t[5]) * (t[0] - t[4]) + (t[4] - t[2]) * (t[1] - t[5]);
      if (Math.abs(d) < 1e-9) continue;
      const l1 = ((t[3] - t[5]) * (x - t[4]) + (t[4] - t[2]) * (z - t[5])) / d;
      const l2 = ((t[5] - t[1]) * (x - t[4]) + (t[0] - t[4]) * (z - t[5])) / d;
      if (l1 >= 0 && l2 >= 0 && l1 + l2 <= 1) return true;
    }
  }
  return false;
}
function addFoot(f, owner) {
  const b = f.box;
  for (let i = Math.floor(b[0] / CELL); i <= Math.floor(b[2] / CELL); i++)
    for (let j = Math.floor(b[1] / CELL); j <= Math.floor(b[3] / CELL); j++)
      hashPut(footHash, i * CELL + 0.5, j * CELL + 0.5, f, owner);
}

// ---------------------------------------------------------------- Kacheln laden
let busy = 0;
async function loadTile(t) {
  t.state = "loading"; busy++;
  try {
    const d = await (await fetch(`data/gemeinde/t_${t.i}_${t.j}.json`)).json();
    const raw = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
    t.h = new Int16Array(raw(d.h).buffer);
    t.c = raw(d.c);
    t.d = d;
    const r = mulberry(t.i * 1000 + t.j);
    // Straßen (außerhalb der Mitte) verdichtet für Gras und Türen
    t.roads = [];
    for (const [w, surf, , pts] of d.roads) {
      const dense = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const [x0, z0] = pts[k], [x1, z1] = pts[k + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5));
        for (let i = 0; i < n; i++) dense.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]);
      }
      dense.push(pts[pts.length - 1]);
      t.roads.push({ w, surf, dense });
      for (const [x, z] of dense) if (!inCore(x, z)) hashPut(roadHash, x, z, [x, z, w / 2], t);
    }
    // Häuser außerhalb der Mitte
    t.houses = d.houses.filter((h) => {
      let cx = 0, cz = 0;
      for (const [x, z] of h.foot) { cx += x; cz += z; }
      return !inCore(cx / h.foot.length, cz / h.foot.length);
    });
    for (const h of t.houses) {
      const xs = h.foot.map((p) => p[0]), zs = h.foot.map((p) => p[1]);
      addFoot({ box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], poly: h.foot }, t);
    }
    // Bäume und Büsche
    t.trees = [];
    for (const [x, z, g, bottom, top, rad] of d.trees) {
      if (inCore(x, z)) continue;
      const roll = r(), hh = Math.max(1.5, top - bottom);
      const conifer = roll < 0.22 && top > 9;
      const tr = { x, z, g, bottom, top, rad: conifer ? rad * 0.7 : rad, hh, conifer, tint: r(), v: Math.floor(r() * 3) };
      t.trees.push(tr);
      hashPut(trunkHash, x, z, [x, z, 0.12 + top * 0.012], t);
    }
    t.bushes = d.bushes.filter((b) => !inCore(b[0], b[1])).map(([x, z, g, h]) => ({ x, z, g, hh: Math.max(0.7, h), tint: r(), v: Math.floor(r() * 3) }));
    t.state = "data";
  } catch (err) {
    console.warn("Kachel", t.i, t.j, err);
    t.state = "error";
  }
  busy--;
}
function dropTile(t) {
  dropMeshes(t);
  for (const [map, k, o] of t.keys || []) {
    const arr = map.get(k);
    if (arr) { const i = arr.indexOf(o); if (i >= 0) arr.splice(i, 1); }
  }
  t.keys = null; t.h = t.c = t.d = t.trees = t.bushes = t.houses = t.roads = null;
  t.state = "none";
}
function disposeMeshes(list) {
  for (const m of list || []) { shadowGen.removeShadowCaster(m, false); m.dispose(); }
}
function dropMeshes(t) {
  for (const k of ["groundM", "houseM", "treeM", "roadM", "curtainM"]) { disposeMeshes(t[k]); t[k] = null; }
  t.lod = 0; t.win = false;
}

// ---------------------------------------------------------------- Gelände
let groundMat, waterMat, roadMat = [], curtainMat;
function makeWorldMaterials() {
  const tex = canvasTexture("wiese", [512, 512], (ctx, w, hh) => {
    const img = ctx.createImageData(w, hh);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      const a = x / w * Math.PI * 2, b = y / hh * Math.PI * 2;
      const nx = Math.cos(a) * 3, ny = Math.sin(a) * 3, nz = Math.cos(b) * 3, nw = Math.sin(b) * 3;
      const f = fbm(nx * 2 + nz * 1.3, ny * 2 + nw * 1.7) * 0.6 + hash2(x, y) * 0.4;
      const k = (x + y * w) * 4;
      img.data[k] = 200 + f * 55; img.data[k + 1] = 205 + f * 50; img.data[k + 2] = 190 + f * 50; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  groundMat = mat("gelaende", col3(1, 1, 1), { tex, cull: false });
  waterMat = mat("wasser", col3(0.26, 0.45, 0.58), { spec: col3(0.5, 0.55, 0.6) });
  waterMat.specularPower = 64;
  waterMat.zOffset = -1;
  const belag = canvasTexture("belag", [256, 256], (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = 215 + hash2(i % w, Math.floor(i / w)) * 40;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  roadMat = ROAD_COLS.map((c, i) => { const m = mat("strasse" + i, c, { tex: belag }); m.zOffset = -1; return m; });
  // Asphalt und Pflaster mit den Texturen des Prototyps (UV der Straßen: Meter / 3, Kachel 2 m)
  for (const [i, name] of [[0, "road"], [1, "pave"]]) { roadMat[i] = texMat(name, 2 / 3); roadMat[i].zOffset = -1; roadMat[i].backFaceCulling = false; }
  curtainMat = mat("grenze", col3(1, 0.4, 0.25));
  curtainMat.emissiveColor = col3(1, 0.45, 0.3);
  curtainMat.disableLighting = true;
  curtainMat.alpha = 0.35;
  curtainMat.diffuseTexture = canvasTexture("streifen", [64, 64], (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,1)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, w / 2, h);
  }, { alpha: true });
  curtainMat.useAlphaFromDiffuseTexture = true;
  curtainMat.fogEnabled = false;
}

function buildGround(t, s) {
  const idx = [];
  for (let k = 0; k < NP - 1; k += s) idx.push(k);
  idx.push(NP - 1);
  const m = idx.length, g = geo(), w = geo();
  const keep = new Uint8Array(m * m), wet = new Uint8Array(m * m);
  for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
    const k = idx[a] * NP + idx[b], v = a * m + b;
    const x = t.x + idx[b] * ST, z = t.z + idx[a] * ST, y = t.h[k] / 100;
    const cl = t.c[k];
    keep[v] = cl !== NONE ? 1 : 0;
    wet[v] = cl === WATER ? 1 : 0;
    const base = SOIL[cl === NONE ? MEADOW : cl], n = fbm(x * 0.03, z * 0.03);
    const c = col3(base.r * (0.9 + n * 0.2), base.g * (0.9 + n * 0.2), base.b * (0.92 + n * 0.16));
    addVert(g, V3(x, y, z), V3(0, 1, 0), [x / 9, z / 9], c);
  }
  for (let a = 0; a < m - 1; a++) for (let b = 0; b < m - 1; b++) {
    const v00 = a * m + b, v10 = v00 + 1, v01 = v00 + m, v11 = v01 + 1;
    if (!keep[v00] || !keep[v10] || !keep[v01] || !keep[v11]) continue;
    if (wet[v00] && wet[v10] && wet[v01] && wet[v11]) {
      for (const v of [v00, v01, v10, v11, v10, v01]) w.idx.push(v);
      continue;
    }
    g.idx.push(v00, v01, v10, v11, v10, v01);
  }
  // Normalen aus dem Netz
  const nrm = [];
  BABYLON.VertexData.ComputeNormals(g.pos, g.idx, nrm);
  for (let i = 1; i < nrm.length; i += 3) if (nrm[i] < 0) { nrm[i - 1] *= -1; nrm[i] *= -1; nrm[i + 1] *= -1; }
  g.nrm = nrm;
  // Schürzen an den Kachelkanten gegen Spalten zwischen fein und grob gezeichneten Kacheln
  const skirt = (va, vb) => {
    if (!keep[va] || !keep[vb]) return;
    const base = g.pos.length / 3;
    for (const v of [va, vb]) for (const dy of [0, -3]) {
      g.pos.push(g.pos[v * 3], g.pos[v * 3 + 1] + dy, g.pos[v * 3 + 2]);
      g.nrm.push(0, 1, 0);
      g.uv.push(g.uv[v * 2], g.uv[v * 2 + 1]);
      g.col.push(g.col[v * 4], g.col[v * 4 + 1], g.col[v * 4 + 2], 1);
    }
    g.idx.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
  };
  for (let k = 0; k < m - 1; k++) {
    skirt(k + 1, k); skirt((m - 1) * m + k, (m - 1) * m + k + 1);
    skirt(k * m, (k + 1) * m); skirt((k + 1) * m + m - 1, k * m + m - 1);
  }
  const out = [];
  if (g.idx.length) {
    const mesh = makeMesh(`boden_${t.i}_${t.j}`, g, groundMat);
    mesh.metadata = { paint: "decal" };
    receiveAndCast(mesh, false);
    out.push(mesh);
  }
  if (w.idx.length) {
    w.pos = g.pos.slice(0, m * m * 3).map((v, i) => (i % 3 === 1 ? v + 0.03 : v));
    w.nrm = new Array(m * m * 3).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0));
    const mesh = makeMesh(`wasser_${t.i}_${t.j}`, w, waterMat);
    mesh.receiveShadows = true;
    mesh.metadata = { paint: "disc" };
    out.push(mesh);
  }
  return out;
}

// Straßen als Bänder knapp über dem Gelände
function roadStrip(g, dense, half, lift, widthUV) {
  const L = [], R = [];
  for (let k = 0; k < dense.length; k++) {
    const a = dense[Math.max(0, k - 1)], b = dense[Math.min(dense.length - 1, k + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
    const [x, z] = dense[k], yc = heightAt(x, z);
    for (const [side, arr] of [[1, L], [-1, R]]) {
      const px = x - dz * side * half, pz = z + dx * side * half;
      arr.push(V3(px, Math.max(heightAt(px, pz), yc) + lift, pz));
    }
  }
  let along = 0;
  for (let k = 0; k < dense.length - 1; k++) {
    const seg = BABYLON.Vector3.Distance(L[k], L[k + 1]);
    addQuad(g, L[k], R[k], R[k + 1], L[k + 1], groundNormal(dense[k][0], dense[k][1]),
      [[0, along / 3], [widthUV, along / 3], [widthUV, (along + seg) / 3], [0, (along + seg) / 3]]);
    along += seg;
  }
}
function buildRoads(t) {
  const groups = [geo(), geo(), geo(), geo()];
  for (const r of t.roads) {
    // Abschnitte in der Mitte überspringen (dort liegen die Straßen aus pinnow.json)
    let run = [];
    const flush = () => { if (run.length > 1) roadStrip(groups[r.surf], run, r.w / 2, r.surf >= 2 ? 0.05 : 0.07, r.w / 3); run = []; };
    for (const p of r.dense) { if (inCore(p[0], p[1])) flush(); else run.push(p); }
    flush();
  }
  const out = [];
  groups.forEach((g, s) => {
    if (!g.idx.length) return;
    const m = makeMesh(`strasse_${t.i}_${t.j}`, g, roadMat[s]);
    m.metadata = { paint: "decal" };
    receiveAndCast(m, false);
    out.push(m);
  });
  return out;
}

// Grenze: leuchtender Vorhang, dahinter geht es nicht weiter
function buildCurtain(t) {
  const g = geo(), H = 3.2;
  border.forEach((a, k) => {
    const b = border[(k + 1) % border.length];
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (mx < t.x || mx >= t.x + TS || mz < t.z || mz >= t.z + TS) return;
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (let i = 0; i < n; i++) {
      const x0 = a[0] + (b[0] - a[0]) * i / n, z0 = a[1] + (b[1] - a[1]) * i / n;
      const x1 = a[0] + (b[0] - a[0]) * (i + 1) / n, z1 = a[1] + (b[1] - a[1]) * (i + 1) / n;
      const p0 = V3(x0, heightAt(x0, z0) - 0.3, z0), p1 = V3(x1, heightAt(x1, z1) - 0.3, z1);
      const u0 = (x0 + z0) / 4, u1 = (x1 + z1) / 4;
      addQuad(g, p0, p1, p1.add(V3(0, H, 0)), p0.add(V3(0, H, 0)), V3(0, 1, 0), [[u0, 1], [u1, 1], [u1, 0], [u0, 0]]);
    }
  });
  if (!g.idx.length) return [];
  const m = makeMesh(`grenze_${t.i}_${t.j}`, g, curtainMat);
  m.isPickable = false;
  return [m];
}

// ---------------------------------------------------------------- Bäume als Thin Instances
let treeTpl;
function makeTreeTemplates() {
  // 3 Wolkenkronen (Einheitsgröße), ein Kegel für Nadelbäume, ein Stamm
  const r = mulberry(77);
  const crowns = [];
  for (let v = 0; v < 3; v++) {
    const parts = [];
    const blobs = [[V3(0, 0, 0), 0.62]];
    for (let i = 0; i < 9; i++) {
      const d = V3(r.range(-1, 1), r.range(-0.8, 1), r.range(-1, 1));
      if (d.length() > 1) d.normalize();
      blobs.push([d.scale(0.55), r.range(0.38, 0.52)]);
    }
    for (const [c, s] of blobs) {
      const b = BABYLON.MeshBuilder.CreateIcoSphere("blatt", { radius: 1, subdivisions: 2 }, scene);
      const p = b.getVerticesData("position"), nr = [], cols = [], seed = r() * 100;
      for (let i = 0; i < p.length; i += 3) {
        const nx = p[i], ny = p[i + 1], nz = p[i + 2];
        const bump = 0.85 + 0.3 * vnoise(nx * 2.3 + seed, nz * 2.3 + ny * 1.7 + seed);
        p[i] = c.x + nx * s * bump; p[i + 1] = c.y + ny * s * bump * 0.9; p[i + 2] = c.z + nz * s * bump;
        const shade = Math.min(Math.max(0.72 + 0.28 * p[i + 1] + 0.12 * vnoise(nx * 6 + seed, nz * 6), 0.5), 1.15);
        cols.push(shade, shade, shade, 1);
      }
      b.setVerticesData("position", p); b.setVerticesData("color", cols);
      BABYLON.VertexData.ComputeNormals(p, b.getIndices(), nr); b.setVerticesData("normal", nr);
      parts.push(b);
    }
    const m = BABYLON.Mesh.MergeMeshes(parts, true, true);
    m.name = "krone" + v; m.setEnabled(false);
    crowns.push(m);
  }
  const cone = BABYLON.MeshBuilder.CreateCylinder("kegel", { diameterTop: 0, diameterBottom: 2, height: 2, tessellation: 8 }, scene);
  cone.setEnabled(false);
  const trunk = BABYLON.MeshBuilder.CreateCylinder("stamm", { diameterTop: 1.4, diameterBottom: 2, height: 1, tessellation: 7 }, scene);
  trunk.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.5, 0));
  trunk.setEnabled(false);
  const leaf = mat("laub", col3(1, 1, 1)), bark = mat("rinde", col3(0.33, 0.27, 0.22));
  for (const m of crowns) { m.material = leaf; m.useVertexColors = true; }
  cone.material = leaf; trunk.material = bark;
  treeTpl = { crowns, cone, trunk };
}
const CROWN_HSV = [[88, 0.56, 0.56], [80, 0.6, 0.6], [95, 0.55, 0.5], [72, 0.58, 0.62], [100, 0.5, 0.48], [85, 0.62, 0.58]];
function instanced(tpl, name, list, pickable) {
  if (!list.length) return null;
  const m = tpl.clone(name);
  m.makeGeometryUnique();
  m.setEnabled(true);
  const buf = new Float32Array(list.length * 16), cols = new Float32Array(list.length * 4);
  list.forEach(([mtx, c], i) => { mtx.copyToArray(buf, i * 16); cols[i * 4] = c.r; cols[i * 4 + 1] = c.g; cols[i * 4 + 2] = c.b; cols[i * 4 + 3] = 1; });
  m.thinInstanceSetBuffer("matrix", buf, 16, true);
  m.thinInstanceSetBuffer("color", cols, 4, true);
  if (pickable) { m.thinInstanceEnablePicking = true; m.metadata = { paint: "disc" }; } else m.isPickable = false;
  receiveAndCast(m);
  return m;
}
// trees: {x, z, g, bottom, top, rad, hh, conifer, tint, v}, bushes: {x, z, g, hh, tint, v}
function buildTrees(name, trees, bushes) {
  const crowns = [[], [], []], cones = [], trunks = [];
  const Q = BABYLON.Quaternion.Identity();
  for (const tr of trees) {
    const cy = tr.g + tr.bottom + tr.hh * 0.5, hsv = CROWN_HSV[Math.floor(tr.tint * CROWN_HSV.length)];
    if (tr.conifer) {
      cones.push([BABYLON.Matrix.Compose(V3(tr.rad, tr.hh * 0.5, tr.rad), Q, V3(tr.x, cy, tr.z)), BABYLON.Color3.FromHSV(110, 0.45, 0.36 + tr.tint * 0.08)]);
    } else {
      const yaw = BABYLON.Quaternion.FromEulerAngles(0, tr.tint * 40, 0);
      crowns[tr.v].push([BABYLON.Matrix.Compose(V3(tr.rad * 1.05, tr.hh * 0.52, tr.rad * 1.05), yaw, V3(tr.x, cy, tr.z)), BABYLON.Color3.FromHSV(...hsv)]);
    }
    const r = 0.12 + tr.top * 0.012, th = tr.bottom + tr.hh * (tr.conifer ? 0.3 : 0.45) + 0.2;
    trunks.push([BABYLON.Matrix.Compose(V3(r, th, r), Q, V3(tr.x, tr.g - 0.2, tr.z)), col3(1, 1, 1)]);
  }
  for (const b of bushes) {
    const hsv = CROWN_HSV[Math.floor(b.tint * CROWN_HSV.length)];
    crowns[b.v].push([BABYLON.Matrix.Compose(V3(1.0, b.hh * 0.5, 1.0), BABYLON.Quaternion.FromEulerAngles(0, b.tint * 40, 0), V3(b.x, b.g + b.hh * 0.5, b.z)),
      BABYLON.Color3.FromHSV(hsv[0], hsv[1], hsv[2] * 0.85)]);
  }
  return [...crowns.map((c, i) => instanced(treeTpl.crowns[i], name + "_krone", c, true)),
    instanced(treeTpl.cone, name + "_kegel", cones, true), instanced(treeTpl.trunk, name + "_stamm", trunks, true)].filter(Boolean);
}

// ---------------------------------------------------------------- Häuser der Kacheln
const WALL_TONES = { brick: hex3(0xc27a60), plaster: hex3(0xe3d8c2), timber: hex3(0x7a6550) };
const ROOF_TONES = { grey: hex3(0x8a8f96), tile: hex3(0xb0603f), dark: hex3(0x5d6166), moss: hex3(0x7f7b5e) };
function buildTileHouses(t, windows) {
  const tris = [], tones = [];
  t.houses.forEach((h, k) => {
    for (const [arr, roof] of [[h.wall, 0], [h.roof, 1]])
      for (let i = 0; i + 8 < arr.length; i += 9) tris.push([...arr.slice(i, i + 9), k * 2 + roof]);
    tones.push(h);
  });
  if (!tris.length) return [];
  const roads = [];
  for (const r of t.roads) for (const p of r.dense) roads.push(p);
  return buildHouses(tris, {
    name: `haus_${t.i}_${t.j}`, roads, windows,
    tint: (id) => {
      const h = tones[id], k = hash2(id + t.i * 31, t.j);
      const wallMat = h.wallTone === "brick" ? "brick" : h.wallTone === "timber" ? "wood" : k < 0.25 ? "white" : "plaster";
      const roofMat = h.roofTone === "tile" || h.roofTone === "moss" ? "roof" : "roofdark";
      const wt = h.roofTone === "moss" ? col3(0.85, 0.9, 0.75) : col3(1, 1, 1);
      return { wallMat, roofMat, wall: col3(1, 1, 1).scale(0.9 + k * 0.15), roof: wt.scale(0.9 + hash2(id, 1.7) * 0.2) };
    },
  }).meshes;
}

// ---------------------------------------------------------------- Mitte aus pinnow.json
let coreRoadPts = [];
function buildCore(data) {
  // Straßen
  const groups = [geo(), geo(), geo(), geo()];
  for (const r of data.roads) {
    const s = CORE_ROAD[r[1]] ?? 3, p = r[2], dense = [];
    for (let i = 0; i < p.length; i += 2) dense.push([p[i], p[i + 1]]);
    for (const [x, z] of dense) { coreRoadPts.push([x, z, r[0] / 2]); hashPut(roadHash, x, z, [x, z, r[0] / 2]); }
    roadStrip(groups[s], dense, r[0] / 2, 0.06, r[0] / 3);
  }
  groups.forEach((g, s) => {
    if (!g.idx.length) return;
    const m = makeMesh("strasse_mitte", g, roadMat[s]);
    m.metadata = { paint: "decal" };
    receiveAndCast(m, false);
  });
  // Häuser mit Fenstern, Türen, Ziegeln
  const res = buildHouses(data.tris, {
    name: "haus_mitte", roads: coreRoadPts, windows: true,
    tint: (id) => {
      const k = hash2(id, 7.1);
      return { wallMat: k < 0.3 ? "brick" : k < 0.45 ? "white" : "plaster", roofMat: hash2(id, 5.5) < 0.8 ? "roof" : "roofdark",
        wall: col3(1, 1, 1).scale(0.9 + hash2(id, 3.3) * 0.15), roof: col3(1, 1, 1).scale(0.9 + hash2(id, 1.7) * 0.2) };
    },
  });
  for (const f of res.foot) addFoot(f);
  // Bäume: [x, z, Bodenhöhe, Kronendurchmesser, Höhe, ?]
  const r = mulberry(4711), trees = [];
  for (const [x, z, , crownD, height] of data.trees) {
    const bottom = Math.min(Math.max(height * 0.32, 1.6), height - crownD * 0.6);
    trees.push({ x, z, g: heightAt(x, z), bottom, top: height, rad: crownD / 2, hh: height - bottom, conifer: false, tint: r(), v: Math.floor(r() * 3) });
    hashPut(trunkHash, x, z, [x, z, 0.12 + height * 0.012]);
  }
  buildTrees("baum_mitte", trees, []);
  if (data.fences) makeFences(data.fences);
}

// ---------------------------------------------------------------- Gras: Halmbüschel in 16-m-Feldern rund um den Spieler
const GRASSY = { [GRASS]: 1, [MEADOW]: 0.9, [GREENFIELD]: 0.8, [REED]: 1, [FOREST]: 0.25, [FIELD]: 0.12 };
const grassChunks = new Map();
let grassProto;
function makeGrassProto() {
  const g = geo(), blades = 7, r = mulberry(99);
  for (let i = 0; i < blades; i++) {
    const a = r() * Math.PI * 2, rr = r() * 0.16, h = r.range(0.18, 0.38), w = 0.035;
    const ox = Math.cos(a) * rr, oz = Math.sin(a) * rr, ba = r() * Math.PI;
    const dx = Math.cos(ba) * w, dz = Math.sin(ba) * w;
    const lx = r.range(-0.08, 0.08), lz = r.range(-0.08, 0.08);
    const up = V3(0, 1, 0), dark = col3(0.72, 0.76, 0.62), mid = col3(0.9, 0.92, 0.78), tip = col3(1.0, 1.0, 0.82);
    const i0 = addVert(g, V3(ox - dx, 0, oz - dz), up, null, dark), i1 = addVert(g, V3(ox + dx, 0, oz + dz), up, null, dark);
    const i2 = addVert(g, V3(ox + dx * 0.6 + lx * 0.5, h * 0.55, oz + dz * 0.6 + lz * 0.5), up, null, mid);
    const i3 = addVert(g, V3(ox - dx * 0.6 + lx * 0.5, h * 0.55, oz - dz * 0.6 + lz * 0.5), up, null, mid);
    const i4 = addVert(g, V3(ox + lx * 1.4, h, oz + lz * 1.4), up, null, tip);
    g.idx.push(i0, i1, i2, i0, i2, i3, i3, i2, i4);
  }
  grassProto = makeMesh("gras", g, mat("gras", col3(0.30, 0.37, 0.20)));
  grassProto.setEnabled(false);
}
const GC = 16, GSTEP = 0.55;
function buildGrassChunk(cx, cz) {
  const mats = [], cols = [];
  for (let z = cz; z < cz + GC; z += GSTEP) for (let x = cx; x < cx + GC; x += GSTEP) {
    const px = x + (hash2(x, z) - 0.5) * GSTEP, pz = z + (hash2(z, x) - 0.5) * GSTEP;
    const dens = GRASSY[classAt(px, pz)];
    if (!dens || hash2(px * 1.3, pz * 0.7) > dens) continue;
    if (fbm(px * 0.08, pz * 0.08) < 0.3) continue;
    if (onRoad(px, pz, 0.4) || underHouse(px, pz, 0.3)) continue;
    const s = 0.7 + hash2(px * 3, pz * 3) * 0.7;
    mats.push(BABYLON.Matrix.Compose(V3(s, s * (0.8 + hash2(pz, px * 2) * 0.5), s),
      BABYLON.Quaternion.FromEulerAngles(0, hash2(px, pz * 5) * 6.28, 0), V3(px, heightAt(px, pz) - 0.02, pz)));
    const v = fbm(px * 0.03, pz * 0.03);
    cols.push(0.85 + v * 0.3, 0.9 + v * 0.2, 0.85 + v * 0.15, 1);
  }
  if (!mats.length) return null;
  const c = grassProto.clone("gras");
  c.makeGeometryUnique();
  c.setEnabled(true);
  const buf = new Float32Array(mats.length * 16);
  mats.forEach((mm, i) => mm.copyToArray(buf, i * 16));
  c.thinInstanceSetBuffer("matrix", buf, 16, true);
  c.thinInstanceSetBuffer("color", new Float32Array(cols), 4, true);
  c.receiveShadows = true;
  c.isPickable = false;
  return c;
}
function grassJob(px, pz) {
  // nächstes fehlendes Feld bauen, ferne entfernen
  let best = null, bestD = Infinity;
  const r = Math.ceil(GRASS_D / GC) + 1;
  const ci = Math.floor(px / GC), cj = Math.floor(pz / GC);
  for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
    const key = i + "_" + j;
    const d = Math.hypot((i + 0.5) * GC - px, (j + 0.5) * GC - pz);
    if (d < GRASS_D && !grassChunks.has(key)) {
      const t = tileAt((i + 0.5) * GC, (j + 0.5) * GC);
      if (t && t.state === "data" && d < bestD) { best = [i, j, key]; bestD = d; }
    }
  }
  for (const [key, m] of grassChunks) {
    const [i, j] = key.split("_").map(Number);
    if (Math.hypot((i + 0.5) * GC - px, (j + 0.5) * GC - pz) > GRASS_D + 25) { if (m) m.dispose(); grassChunks.delete(key); }
  }
  if (best) grassChunks.set(best[2], buildGrassChunk(best[0] * GC, best[1] * GC));
  return !!best;
}

// ---------------------------------------------------------------- Nachladen und Zeichnen rund um den Spieler
const distTo = (t, x, z) => Math.hypot(Math.max(t.x - x, 0, x - t.x - TS), Math.max(t.z - z, 0, z - t.z - TS));
const lodFor = (d) => (d < LOD_D[0] ? 1 : d < LOD_D[1] ? 2 : d < LOD_D[2] ? 4 : 8);
function worldJob(px, pz) {
  const loadR = VIEW + 150, want = [];
  for (const t of tiles.values()) {
    t.dist = distTo(t, px, pz);
    if (t.state === "none" && t.dist < loadR) want.push(t);
    else if (t.state === "data" && t.dist > loadR + 400) dropTile(t);
  }
  want.sort((a, b) => a.dist - b.dist);
  for (const t of want) { if (busy >= 4) break; loadTile(t); }
  let job = null, jobD = Infinity;
  for (const t of tiles.values()) {
    if (t.state !== "data") continue;
    const d = t.dist;
    if (d > VIEW + 40) { if (t.groundM) dropMeshes(t); continue; }
    const need = t.lod !== lodFor(d) || (d < ROAD_D && !t.roadM) || (d < HOUSE_D && (!t.houseM || (d < WINDOW_D && !t.win))) || (d < TREE_D && !t.treeM);
    if (need && d < jobD) { job = t; jobD = d; }
    if (t.houseM && (d > HOUSE_D + 60 || (t.win && d > WINDOW_D + 80))) { disposeMeshes(t.houseM); t.houseM = null; t.win = false; }
    if (t.treeM && d > TREE_D + 60) { disposeMeshes(t.treeM); t.treeM = null; }
    if (t.roadM && d > ROAD_D + 60) { disposeMeshes(t.roadM); t.roadM = null; }
  }
  if (!job) return false;
  const t = job, d = jobD;
  if (t.lod !== lodFor(d)) {
    disposeMeshes(t.groundM);
    t.groundM = buildGround(t, lodFor(d));
    t.lod = lodFor(d);
    if (!t.curtainM && t.inside) t.curtainM = buildCurtain(t);
  } else if (d < ROAD_D && !t.roadM) t.roadM = buildRoads(t);
  else if (d < HOUSE_D && (!t.houseM || (d < WINDOW_D && !t.win))) {
    disposeMeshes(t.houseM);
    t.win = d < WINDOW_D;
    t.houseM = buildTileHouses(t, t.win);
  } else if (d < TREE_D && !t.treeM) t.treeM = buildTrees(`baum_${t.i}_${t.j}`, t.trees, t.bushes);
  return true;
}
async function preload(x, z, r) {
  const list = [...tiles.values()].filter((t) => distTo(t, x, z) < r && t.state === "none");
  await Promise.all(list.map(loadTile));
}

// Häuser aus Dreiecken [x,y,z ×3, flag], flag = Haus-Nr. × 2 + (1 = Dach).
// opts: tint(id) → {wall, roof}, roads: [[x, z, halbe Breite], …] für die Tür, windows: Fenster/Türen/Sockel bauen
function buildHouses(tris, opts) {
  const M = houseMaterials();
  // Schwerpunkt je Gebäude, damit Wand-Normalen nach außen zeigen
  const centers = {};
  for (const t of tris) {
    const id = Math.floor(t[9] / 2), c = centers[id] || (centers[id] = [0, 0, 0]);
    c[0] += (t[0] + t[3] + t[6]) / 3; c[1] += (t[2] + t[5] + t[8]) / 3; c[2]++;
  }
  const faces = [];
  for (const t of tris) {
    let a = V3(t[0], t[1], t[2]), b = V3(t[3], t[4], t[5]), c = V3(t[6], t[7], t[8]);
    let nrm = BABYLON.Vector3.Cross(b.subtract(a), c.subtract(a)).normalize();
    const roof = t[9] % 2 === 1, id = Math.floor(t[9] / 2), ce = centers[id];
    const mid = a.add(b).add(c).scale(1 / 3);
    const out = V3(mid.x - ce[0] / ce[2], 0, mid.z - ce[1] / ce[2]);
    if (roof ? nrm.y < 0 : BABYLON.Vector3.Dot(nrm, out) < 0) { const tmp = b; b = c; c = tmp; nrm = nrm.scale(-1); }
    faces.push({ a, b, c, n: nrm, roof, id });
  }
  // Ebenen je Gebäude: gleiche Normale und gleicher Abstand
  const planes = {};
  for (const f of faces) {
    const key = [f.id, f.roof ? 1 : 0, Math.round(f.n.x * 20), Math.round(f.n.y * 20), Math.round(f.n.z * 20),
      Math.round(BABYLON.Vector3.Dot(f.n, f.a) * 2)].join("|");
    (planes[key] || (planes[key] = { faces: [], roof: f.roof, id: f.id, n: f.n })).faces.push(f);
  }
  const tint = {};
  for (const id in centers) tint[id] = opts.tint(+id);
  const walls = {}, roofs = {}, win = geo(), plinth = geo();
  const gOf = (map, k) => map[k] || (map[k] = geo());
  const footprint = {};
  const wallPlanes = [];
  for (const key in planes) {
    const pl = planes[key], n = pl.n;
    if (pl.roof) {
      let hx = V3(0, 1, 0).cross(n);
      if (hx.length() < 0.05) hx = V3(1, 0, 0); else hx.normalize();
      let up = n.cross(hx).normalize(); if (up.y < 0) up = up.scale(-1);
      let vmin = Infinity;
      for (const f of pl.faces) for (const p of [f.a, f.b, f.c]) vmin = Math.min(vmin, BABYLON.Vector3.Dot(p, up));
      for (const f of pl.faces) {
        for (const p of [f.a, f.b, f.c])
          addVert(gOf(roofs, tint[pl.id].roofMat || "roof"), p, n, [BABYLON.Vector3.Dot(p, hx), BABYLON.Vector3.Dot(p, up) - vmin], tint[pl.id].roof);
        const rg = gOf(roofs, tint[pl.id].roofMat || "roof"), i = rg.pos.length / 3; rg.idx.push(i - 3, i - 2, i - 1);
        const fp = footprint[pl.id] || (footprint[pl.id] = { box: [Infinity, Infinity, -Infinity, -Infinity], t: [] });
        fp.t.push([f.a.x, f.a.z, f.b.x, f.b.z, f.c.x, f.c.z]);
        for (const p of [f.a, f.b, f.c]) {
          fp.box[0] = Math.min(fp.box[0], p.x); fp.box[1] = Math.min(fp.box[1], p.z);
          fp.box[2] = Math.max(fp.box[2], p.x); fp.box[3] = Math.max(fp.box[3], p.z);
        }
      }
    } else {
      const side = Math.hypot(n.x, n.z) > 0.05 ? V3(0, 1, 0).cross(V3(n.x, 0, n.z)).normalize() : V3(1, 0, 0);
      let umin = Infinity, umax = -Infinity, ymin = Infinity, ymax = -Infinity;
      for (const f of pl.faces) for (const p of [f.a, f.b, f.c]) {
        const u = BABYLON.Vector3.Dot(p, side);
        umin = Math.min(umin, u); umax = Math.max(umax, u); ymin = Math.min(ymin, p.y); ymax = Math.max(ymax, p.y);
      }
      for (const f of pl.faces) {
        for (const p of [f.a, f.b, f.c])
          addVert(gOf(walls, tint[pl.id].wallMat || "plaster"), p, n, [BABYLON.Vector3.Dot(p, side) - umin, p.y - ymin], tint[pl.id].wall);
        const wg = gOf(walls, tint[pl.id].wallMat || "plaster"), i = wg.pos.length / 3; wg.idx.push(i - 3, i - 2, i - 1);
      }
      // nur senkrechte Wände bekommen Sockel, Fenster und Türen
      if (Math.hypot(n.x, n.z) > 0.7 && isFinite(umin)) wallPlanes.push({ pl, side, umin, umax, ymin, ymax, n });
    }
  }

  // Punkt (u, y) liegt auf der Wandebene?
  function onPlane(wp, u, y) {
    for (const f of wp.pl.faces) {
      const P = [f.a, f.b, f.c].map(p => [BABYLON.Vector3.Dot(p, wp.side), p.y]);
      const d = (P[1][1] - P[2][1]) * (P[0][0] - P[2][0]) + (P[2][0] - P[1][0]) * (P[0][1] - P[2][1]);
      if (Math.abs(d) < 1e-6) continue;
      const l1 = ((P[1][1] - P[2][1]) * (u - P[2][0]) + (P[2][0] - P[1][0]) * (y - P[2][1])) / d;
      const l2 = ((P[2][1] - P[0][1]) * (u - P[2][0]) + (P[0][0] - P[2][0]) * (y - P[2][1])) / d;
      if (l1 >= -1e-3 && l2 >= -1e-3 && l1 + l2 <= 1.001) return true;
    }
    return false;
  }
  const rectOnPlane = (wp, u0, y0, u1, y1) => onPlane(wp, u0, y0) && onPlane(wp, u1, y0) && onPlane(wp, u0, y1) && onPlane(wp, u1, y1);
  function planePoint(wp, u, y, off) {
    // Punkt auf der Wand: Ebene n·p = d, entlang side und senkrecht
    const d = BABYLON.Vector3.Dot(wp.n, wp.pl.faces[0].a);
    const nh = V3(wp.n.x, 0, wp.n.z);
    const base = wp.side.scale(u).add(V3(0, y, 0));
    const t = (d - BABYLON.Vector3.Dot(wp.n, base)) / BABYLON.Vector3.Dot(wp.n, nh.normalize());
    return base.add(nh.normalize().scale(t + off));
  }
  function quadOnWall(g, wp, u0, y0, u1, y1, off, uvRect) {
    const [s0, t0, s1, t1] = uvRect;
    addQuad(g, planePoint(wp, u0, y0, off), planePoint(wp, u1, y0, off), planePoint(wp, u1, y1, off), planePoint(wp, u0, y1, off),
      wp.n, [[s0, t1], [s1, t1], [s1, t0], [s0, t0]]);
  }
  // Tür: je Haus auf der Wand, deren Mitte einer Straße am nächsten liegt
  const doorOf = {};
  for (const wp of wallPlanes) {
    if (wp.umax - wp.umin < 2.4 || wp.ymax - wp.ymin < 2.4) continue;
    const mid = planePoint(wp, (wp.umin + wp.umax) / 2, wp.ymin + 1, 0);
    let best = Infinity;
    for (const r of opts.roads) {
      const dx = r[0] - mid.x, dz = r[1] - mid.z;
      if (dx * wp.n.x + dz * wp.n.z <= 0) continue;   // Straße muss vor der Wand liegen
      best = Math.min(best, Math.hypot(dx, dz));
    }
    if (!doorOf[wp.pl.id] || best < doorOf[wp.pl.id].d) doorOf[wp.pl.id] = { wp, d: best };
  }
  for (const wp of opts.windows ? wallPlanes : []) {
    const width = wp.umax - wp.umin;
    // Sockel
    quadOnWall(plinth, wp, wp.umin, wp.ymin, wp.umax, wp.ymin + 0.45, 0.012, [0, 0, width / 2, 0.2]);
    const door = doorOf[wp.pl.id] && doorOf[wp.pl.id].wp === wp ? (wp.umin + wp.umax) / 2 : null;
    if (door !== null) quadOnWall(win, wp, door - DOOR_W / 2, wp.ymin + 0.05, door + DOOR_W / 2, wp.ymin + 0.05 + DOOR_H, 0.03, [0.5, 0, 1, 1]);
    const cols = Math.floor((width - 0.8) / WIN_STEP) + 1;
    if (cols < 1) continue;
    const start = (wp.umin + wp.umax) / 2 - (cols - 1) * WIN_STEP / 2;
    for (let fl = 0; fl < 6; fl++) {
      const y0 = wp.ymin + fl * FLOOR_H + WIN_SILL, y1 = y0 + WIN_H;
      if (y1 > wp.ymax) break;
      for (let c = 0; c < cols; c++) {
        const u = start + c * WIN_STEP;
        if (door !== null && fl === 0 && Math.abs(u - door) < (WIN_W + DOOR_W) / 2 + 0.3) continue;
        if (!rectOnPlane(wp, u - WIN_W / 2 - 0.1, y0 - 0.1, u + WIN_W / 2 + 0.1, y1 + 0.1)) continue;
        quadOnWall(win, wp, u - WIN_W / 2, y0, u + WIN_W / 2, y1, 0.03, [0, 0, 0.5, 1]);
      }
    }
  }
  const out = [];
  const add = (g, m, cast, coll) => {
    if (!g.idx.length) return;
    const mesh = makeMesh(opts.name || "haeuser", g, m);
    mesh.metadata = { paint: "decal" };
    receiveAndCast(mesh, cast);
    if (coll) { mesh.checkCollisions = true; mesh.subdivide(Math.min(32, Math.ceil(g.idx.length / 300))); }
    out.push(mesh);
  };
  for (const k in walls) add(walls[k], M[k], true, true);
  for (const k in roofs) add(roofs[k], M[k], true, true);
  add(win, M.win, false, false);
  add(plinth, M.plinth, false, false);
  return { meshes: out, foot: Object.values(footprint) };
}

let houseMats = null;
// Material aus tex/<name>_a.jpg (Farbe) und tex/<name>_n.jpg (Normalen), UV in Metern, size = Meter je Kachel
function texMat(name, size) {
  const m = new BABYLON.StandardMaterial(name, scene);
  const a = new BABYLON.Texture(`tex/${name}_a.jpg`, scene);
  const n = new BABYLON.Texture(`tex/${name}_n.jpg`, scene);
  for (const t of [a, n]) { t.uScale = t.vScale = 1 / size; t.anisotropicFilteringLevel = 8; }
  m.diffuseTexture = a; m.bumpTexture = n; n.level = name === "plaster" || name === "white" ? 0.45 : 0.9;
  m.specularColor = col3(0.04, 0.04, 0.04);
  m.backFaceCulling = false;
  return m;
}
function houseMaterials() {
  if (houseMats) return houseMats;
  const wallTex = canvasTexture("putz", [256, 256], (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = x / w * Math.PI * 2, b = y / h * Math.PI * 2;
      const f = fbm(Math.cos(a) * 4 + Math.cos(b) * 2, Math.sin(a) * 4 + Math.sin(b) * 2);
      const v = 238 + f * 10 + hash2(x, y) * 7, k = (x + y * w) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.min(v, 255); img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  // Biberschwanz: 4 Ziegel × 2 Reihen je Kachel (0,96 × 0,64 m), versetzt
  const roofTex = canvasTexture("ziegel", [256, 256], (ctx, w, h) => {
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
    const rowH = h / 2, tileW = w / 4;
    for (let r = 0; r < 2; r++) {
      const y0 = h - (r + 1) * rowH;
      const grad = ctx.createLinearGradient(0, y0 + rowH, 0, y0);
      grad.addColorStop(0, "#d2d2d2"); grad.addColorStop(0.5, "#fff"); grad.addColorStop(1, "#fff");
      ctx.fillStyle = grad; ctx.fillRect(0, y0, w, rowH);
      ctx.fillStyle = "#3a1810";
      ctx.fillRect(0, y0 + rowH - 6, w, 6);
      for (let i = 0; i <= 4; i++) {
        const x = (i + (r % 2) * 0.5) * tileW, j = hash2(i, r);
        ctx.fillRect(((x % w) + w) % w - 2, y0 + rowH * (0.05), 4, rowH * (0.55 - j * 0.2));
        if (x > w - 3) ctx.fillRect(x - w - 2, y0 + rowH * 0.05, 4, rowH * (0.55 - j * 0.2));
      }
    }
  });
  // Fenster (linke Hälfte) und Haustür (rechte Hälfte)
  const winTex = canvasTexture("fenster", [512, 512], (ctx, w, h) => {
    const W = w / 2;
    ctx.fillStyle = "#f4f1ea"; ctx.fillRect(0, 0, W, h);
    const g = ctx.createLinearGradient(0, 0, W, h);
    g.addColorStop(0, "#9fc4dc"); g.addColorStop(0.45, "#5f88a8"); g.addColorStop(1, "#2f4c66");
    const fr = 26;
    ctx.fillStyle = g; ctx.fillRect(fr, fr, W - 2 * fr, h - 2 * fr - 20);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath(); ctx.moveTo(fr + 20, fr); ctx.lineTo(fr + 70, fr); ctx.lineTo(fr, fr + 110); ctx.lineTo(fr, fr + 60); ctx.fill();
    ctx.fillStyle = "#f4f1ea"; ctx.fillRect(W / 2 - 9, fr, 18, h - 2 * fr); ctx.fillRect(fr, h * 0.42, W - 2 * fr, 16);
    ctx.fillStyle = "#cfc8b8"; ctx.fillRect(0, h - fr - 20, W, fr + 20);
    ctx.strokeStyle = "#1a1418"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, h - 8);
    // Tür
    ctx.fillStyle = "#6e3f22"; ctx.fillRect(W, 0, W, h);
    ctx.fillStyle = "#5a321b";
    for (const [x, y, ww, hh] of [[W + 34, 40, W - 68, h * 0.3], [W + 34, h * 0.45, W * 0.38, h * 0.46], [W + W * 0.55, h * 0.45, W * 0.38, h * 0.46]]) ctx.fillRect(x, y, ww, hh);
    ctx.fillStyle = "#9fc4dc"; ctx.fillRect(W + 54, 60, W - 108, h * 0.3 - 40);
    ctx.fillStyle = "#d9b44a"; ctx.beginPath(); ctx.arc(W + W - 40, h * 0.55, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = "#1a1418"; ctx.lineWidth = 8; ctx.strokeRect(W + 4, 4, W - 8, h - 8);
  }, { clamp: true });

  // Fenster nach dem Foto-Fenster des Prototyps (tex/window.jpg) in die linke Hälfte
  const img = new Image();
  img.onload = () => { const ctx = winTex.getContext(); ctx.drawImage(img, 0, 0, 256, 512); winTex.update(true); };
  img.src = "tex/window.jpg";
  houseMats = {
    plaster: texMat("plaster", 4), brick: texMat("brick", 3), wood: texMat("wood", 3), white: texMat("white", 4),
    roof: texMat("roof", 2.5), roofdark: texMat("roofdark", 2.5),
    win: mat("fenster", col3(1, 1, 1), { tex: winTex }),
    plinth: mat("sockel", col3(0.45, 0.41, 0.37), { tex: wallTex }),
  };
  houseMats.win.zOffset = -2; houseMats.plinth.zOffset = -1;
  return houseMats;
}

const FENCE_COLORS = [col3(0.93, 0.92, 0.86), col3(0.52, 0.34, 0.2), col3(0.36, 0.52, 0.3), col3(0.62, 0.45, 0.28)];
function makeFences(fences) {
  const picket = BABYLON.MeshBuilder.CreateBox("latte", { width: 0.08, height: 1.0, depth: 0.025 }, scene);
  picket.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.5, 0));
  const rail = BABYLON.MeshBuilder.CreateBox("riegel", { width: 1, height: 0.06, depth: 0.035 }, scene);
  picket.material = mat("zaun", col3(1, 1, 1)); rail.material = picket.material;
  const pm = [], pc = [], rm = [], rc = [], col = geo();
  fences.forEach((f, fi) => {
    const c = FENCE_COLORS[Math.floor(hash2(fi, 2.2) * 4)];
    for (let i = 0; i + 3 < f.length; i += 2) {
      const x0 = f[i], z0 = f[i + 1], x1 = f[i + 2], z1 = f[i + 3];
      const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.05) continue;
      const yaw = Math.atan2(-(z1 - z0), x1 - x0);
      const q = BABYLON.Quaternion.FromEulerAngles(0, yaw, 0);
      const n = Math.max(1, Math.round(len / 0.15));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
        const hgt = 0.95 + (k % 2) * 0.08;
        pm.push(BABYLON.Matrix.Compose(V3(1, hgt, 1), q, V3(x, ground(x, z) - 0.05, z))); pc.push(c.r, c.g, c.b, 1);
      }
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, gy = ground(mx, mz);
      const slope = Math.atan2(ground(x1, z1) - ground(x0, z0), len);
      const qr = BABYLON.Quaternion.FromEulerAngles(0, yaw, 0).multiply(BABYLON.Quaternion.FromEulerAngles(0, 0, slope));
      for (const hy of [0.3, 0.75]) { rm.push(BABYLON.Matrix.Compose(V3(len, 1, 1), qr, V3(mx, gy + hy, mz))); rc.push(c.r * 0.85, c.g * 0.85, c.b * 0.85, 1); }
      // Kollision: senkrechte Fläche 1,1 m
      const a = V3(x0, ground(x0, z0) - 0.2, z0), b = V3(x1, ground(x1, z1) - 0.2, z1);
      addQuad(col, a, b, b.add(V3(0, 1.3, 0)), a.add(V3(0, 1.3, 0)), V3(0, 1, 0));
    }
  });
  const set = (m, mats, cols) => {
    const buf = new Float32Array(mats.length * 16); mats.forEach((mm, i) => mm.copyToArray(buf, i * 16));
    m.thinInstanceSetBuffer("matrix", buf, 16, true); m.thinInstanceSetBuffer("color", new Float32Array(cols), 4, true);
    m.thinInstanceEnablePicking = true; m.metadata = { paint: "disc" }; receiveAndCast(m);
  };
  set(picket, pm, pc); set(rail, rm, rc);
  const cm = makeMesh("zaun_kollision", col, null);
  cm.isVisible = false; cm.isPickable = false; cm.checkCollisions = true; cm.subdivide(32);
}

// ---------------------------------------------------------------- Comic-Nachbearbeitung
function makePost(camera) {
  BABYLON.Effect.ShadersStore.comicFragmentShader = `precision highp float;
    varying vec2 vUV;
    uniform sampler2D textureSampler;
    uniform sampler2D depthSampler;
    uniform vec2 screenSize;
    uniform vec2 depthValues;   // minZ, minZ + maxZ
    uniform float comic;
    const float blur_near = 30.0, blur_far = 140.0, blur_px = 2.2, line_px = 1.3;
    const float depth_edge = 0.02, color_edge = 0.2, line_fade_near = 50.0, line_fade_far = 160.0;
    const float lift = 0.3, bands = 3.0, band_soft = 0.3;
    const vec3 ink = vec3(0.06, 0.05, 0.07);
    float dist(vec2 uv) { return texture2D(depthSampler, uv).r * depthValues.y - depthValues.x; }
    float blurAmt(float d) { return smoothstep(blur_near, blur_far, d); }
    float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
    void main() {
      vec2 px = 1.0 / screenSize * (screenSize.y / 720.0);
      float dc = dist(vUV);
      bool sky = dc > 900.0;
      vec3 c = texture2D(textureSampler, vUV).rgb;
      float r = blurAmt(dc) * blur_px;
      if (r > 0.2) {
        vec3 sum = c; float wsum = 1.0;
        for (int i = 0; i < 8; i++) {
          float a = float(i) * 2.39996 + 0.5, rr = sqrt((float(i) + 0.5) / 8.0);
          vec2 uv = vUV + vec2(cos(a), sin(a)) * rr * r * px;
          float w = clamp(blurAmt(dist(uv)) * blur_px / r, 0.0, 1.0);
          sum += texture2D(textureSampler, uv).rgb * w; wsum += w;
        }
        c = sum / wsum;
      }
      if (comic < 0.5) {
        float l = luma(c);
        gl_FragColor = vec4(mix(vec3(l), c, 1.12), 1.0);
        return;
      }
      vec2 o = px * line_px;
      float dl = dist(vUV - vec2(o.x, 0.0)), dr = dist(vUV + vec2(o.x, 0.0));
      float dd = dist(vUV - vec2(0.0, o.y)), du = dist(vUV + vec2(0.0, o.y));
      float e = max(dl + dr - 2.0 * dc, dd + du - 2.0 * dc) / max(dc, 0.1);
      float line = smoothstep(depth_edge, depth_edge * 2.0, e);
      float lc = luma(texture2D(textureSampler, vUV).rgb), ce = 0.0;
      ce = max(ce, abs(luma(texture2D(textureSampler, vUV - vec2(o.x, 0.0)).rgb) - lc));
      ce = max(ce, abs(luma(texture2D(textureSampler, vUV + vec2(o.x, 0.0)).rgb) - lc));
      ce = max(ce, abs(luma(texture2D(textureSampler, vUV - vec2(0.0, o.y)).rgb) - lc));
      ce = max(ce, abs(luma(texture2D(textureSampler, vUV + vec2(0.0, o.y)).rgb) - lc));
      line = max(line, smoothstep(color_edge, color_edge * 1.6, ce) * 0.8);
      line *= 1.0 - smoothstep(line_fade_near, line_fade_far, dc) * 0.75;
      if (sky) line = 0.0;
      float l = luma(c);
      c = mix(vec3(l), c, 1.45);
      c = clamp(c + lift * (1.0 - c) * (1.0 - smoothstep(0.0, 0.6, l)), 0.0, 1.0);
      if (!sky) {
        l = luma(c);
        float s = l * bands;
        float q = (floor(s) + smoothstep(0.5 - band_soft, 0.5 + band_soft, fract(s))) / bands;
        q = max(q, 0.6 / bands);
        c = clamp(c * (q / max(l, 0.001)), 0.0, 1.0);
      }
      gl_FragColor = vec4(mix(c, ink, line), 1.0);
    }`;
  const depth = scene.enableDepthRenderer(camera, false, true);
  const pp = new BABYLON.PostProcess("comic", "comic", ["screenSize", "depthValues", "comic"], ["depthSampler"], 1.0, camera);
  pp.samples = 4;   // MSAA 4×
  pp.onApply = (effect) => {
    effect.setTexture("depthSampler", depth.getDepthMap());
    effect.setFloat2("screenSize", pp.width, pp.height);
    effect.setFloat2("depthValues", camera.minZ, camera.minZ + camera.maxZ);
    effect.setFloat("comic", comicOn ? 1 : 0);
  };
}

// ---------------------------------------------------------------- Spieler
const player = { pos: V3(0, 0, 0), vel: V3(0, 0, 0), yaw: 0, pitch: 0, grounded: false, fly: false, body: null };
const keys = {};
let camera;
function makePlayer() {
  camera = new BABYLON.UniversalCamera("kamera", V3(0, 10, 0), scene);
  camera.fov = BABYLON.Tools.ToRadians(75);
  camera.fovMode = BABYLON.Camera.FOVMODE_VERTICAL_FIXED;
  camera.minZ = 0.05; camera.maxZ = 2500;
  camera.inputs.clear();
  const body = BABYLON.MeshBuilder.CreateBox("spieler", { size: 0.1 }, scene);
  body.isVisible = false; body.isPickable = false;
  body.ellipsoid = V3(0.35, 0.78, 0.35);
  body.ellipsoidOffset = V3(0, 0.92, 0);
  player.body = body;
  respawn();
}
function respawn() {
  if (START !== SPAWN) { placeAt([0, 12]); return; }
  player.pos.set(SPAWN.x, ground(SPAWN.x, SPAWN.z), SPAWN.z);
  player.vel.set(0, 0, 0);
  player.yaw = BABYLON.Tools.ToRadians(SPAWN.yaw);
  player.pitch = 0;
  player.body.position.copyFrom(player.pos);
}
// Fliegen nur beim Allein-Üben (oder ohne Startmenü)
const canFly = () => !window.IDESA || !window.IDESA.role || window.IDESA.role === "solo";
function lookDir(yaw, pitch) {
  return V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
}
function updatePlayer(dt) {
  const fwd = V3(Math.sin(player.yaw), 0, -Math.cos(player.yaw)), right = V3(Math.cos(player.yaw), 0, Math.sin(player.yaw));
  let wish = V3(0, 0, 0);
  if (keys.KeyW) wish.addInPlace(fwd); if (keys.KeyS) wish.subtractInPlace(fwd);
  if (keys.KeyD) wish.addInPlace(right); if (keys.KeyA) wish.subtractInPlace(right);
  if (wish.lengthSquared() > 0) wish.normalize();
  const run = keys.ShiftLeft || keys.ShiftRight;
  const speed = player.fly ? (run ? 30 : 12) : run ? 8.0 : 4.5;
  const acc = player.grounded || player.fly ? 14 : 3;
  const k = 1 - Math.exp(-acc * dt);
  player.vel.x += (wish.x * speed - player.vel.x) * k;
  player.vel.z += (wish.z * speed - player.vel.z) * k;
  if (player.fly) {
    // Fliegen: Leertaste hoch, C oder Strg runter, keine Schwerkraft
    const up = (keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft || keys.ControlRight ? 1 : 0);
    player.vel.y += (up * speed * 0.8 - player.vel.y) * k;
  } else {
    if (keys.Space && player.grounded) { player.vel.y = 5.0; player.grounded = false; }
    player.vel.y -= 14 * dt;
  }
  // waagrecht gegen Häuser, Zäune und Stämme
  const b = player.body;
  b.position.copyFrom(player.pos);
  b.moveWithCollisions(V3(player.vel.x * dt, 0, player.vel.z * dt));
  const moved = b.position.subtract(player.pos);
  let nx = b.position.x, nz = b.position.z;
  // Baumstämme: aus dem Kreis schieben
  for (const [tx, tz, tr] of hashNear(trunkHash, nx, nz)) {
    const dx = nx - tx, dz = nz - tz, d = Math.hypot(dx, dz), min = tr + 0.35;
    if (d < min && d > 1e-4) { nx = tx + dx / d * min; nz = tz + dz / d * min; }
  }
  // Gemeindegrenze: dahinter geht es nicht weiter
  if (inside(nx, nz)) { player.pos.x = nx; player.pos.z = nz; }
  b.position.x = player.pos.x; b.position.z = player.pos.z;
  if (dt > 0) { player.vel.x = moved.x / dt * 0.999 + player.vel.x * 0.001; player.vel.z = moved.z / dt * 0.999 + player.vel.z * 0.001; }
  // senkrecht: Schwerkraft auf das Gelände (beim Fliegen mit Kollision gegen Dächer)
  if (player.fly) {
    b.position.copyFrom(player.pos);
    b.moveWithCollisions(V3(0, player.vel.y * dt, 0));
    player.pos.y = Math.min(b.position.y, ground(player.pos.x, player.pos.z) + 400);
  } else player.pos.y += player.vel.y * dt;
  const gy = ground(player.pos.x, player.pos.z);
  if (player.pos.y <= gy) { player.pos.y = gy; player.vel.y = 0; player.grounded = true; }
  else player.grounded = player.pos.y - gy < 0.05;
}

// ---------------------------------------------------------------- Farbbälle
const balls = [], splats = [];
// Farbe aus dem Startmenü (window.IDESA), sonst zufällig
let ballColor = window.IDESA && window.IDESA.color ? BABYLON.Color3.FromHexString(window.IDESA.color) : BABYLON.Color3.FromHSV(randRange(0, 360), 0.85, 1.0);
let splatTex, ballProto;
const paints = new Map();   // Farbe (#rrggbb) → Materialien für Ball und Klecks
function paintOf(hex) {
  let p = paints.get(hex);
  if (p) return p;
  const c = BABYLON.Color3.FromHexString(hex);
  const ball = mat("ball", c, { cull: true, spec: col3(0.6, 0.6, 0.6) });
  ball.emissiveColor = c.scale(0.25);
  const splat = mat("klecks", c, { tex: splatTex });
  splat.useAlphaFromDiffuseTexture = true;
  splat.emissiveColor = c.scale(0.35);
  splat.zOffset = -4;
  splat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST;
  splat.alphaCutOff = 0.5;
  paints.set(hex, p = { ball, splat });
  return p;
}
function makePaint() {
  ballProto = BABYLON.MeshBuilder.CreateSphere("ball", { diameter: 0.14, segments: 8 }, scene);
  ballProto.isPickable = false; ballProto.setEnabled(false);
  splatTex = canvasTexture("klecks", [256, 256], (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = "#fff";
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2, r = w * (0.28 + 0.08 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 11));
      const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const a = rand() * 6.28, d = w * randRange(0.36, 0.46), r = w * randRange(0.02, 0.05);
      ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, r, 0, 7); ctx.fill();
    }
  }, { alpha: true, clamp: true });
}
// drop = Farbspritzer: nur fürs Auge, hinterlässt nichts
function addBall(pos, vel, color, mine, drop = false) {
  const m = ballProto.clone("ball"); m.material = paintOf(color).ball; m.setEnabled(true);
  m.position.copyFrom(pos);
  balls.push({ m, vel, color, mine, drop, life: drop ? 0.9 : GROW.on ? 9 : 4 });   // von oben fliegen Bälle länger
}
function shoot() {
  const dir = lookDir(player.yaw, player.pitch);
  const start = camera.position.add(dir.scale(0.4)), vel = dir.scale(32).add(player.vel.scale(0.5));
  addBall(start, vel, ballColor.toHexString(), true);
  if (net) net.send({ k: "b", o: [r2(start.x), r2(start.y), r2(start.z)], v: [r2(vel.x), r2(vel.y), r2(vel.z)] });
}
const paintable = (mesh) => mesh.isPickable && mesh.isEnabled() && mesh.metadata && mesh.metadata.paint;
function updateBalls(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.vel.y -= 9.81 * dt;
    const step = b.vel.scale(dt), len = step.length();
    b.life -= dt;
    if (b.drop) {
      if (b.life <= 0) { b.m.dispose(); balls.splice(i, 1); } else b.m.position.addInPlace(step);
      continue;
    }
    if (!(len > 0)) continue;
    const dir = step.scale(1 / len);
    const hit = scene.pickWithRay(new BABYLON.Ray(b.m.position, dir, len), paintable, false);
    // Figuren zählen nur, wenn keine Wand davor ist
    const fig = net ? ballHitsMate(b, dir, len) : null;
    if (fig && fig.t < (hit && hit.hit ? hit.distance : Infinity)) {
      b.m.dispose(); balls.splice(i, 1);
      if (b.mine) claimHit(fig.id);
    } else if (hit && hit.hit) {
      splat(hit, dir, paintOf(b.color).splat);
      b.m.dispose(); balls.splice(i, 1);
    } else if (b.life <= 0) { b.m.dispose(); balls.splice(i, 1); }
    else b.m.position.addInPlace(step);
  }
}
function splat(hit, dir, splatMat) {
  let n = hit.getNormal(true, true) || dir.scale(-1);
  if (BABYLON.Vector3.Dot(n, dir) > 0) n = n.scale(-1);
  const size = randRange(0.7, 1.0);
  let s;
  if (hit.pickedMesh.metadata.paint === "decal") {
    s = BABYLON.MeshBuilder.CreateDecal("klecks", hit.pickedMesh, { position: hit.pickedPoint, normal: n, size: V3(size, size, 0.6), angle: rand() * 6.28 });
  } else {
    s = BABYLON.MeshBuilder.CreateDisc("klecks", { radius: size * 0.5, tessellation: 12, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
    s.position = hit.pickedPoint.add(n.scale(0.02));
    s.lookAt(hit.pickedPoint.add(n));
    s.rotate(BABYLON.Axis.Z, rand() * 6.28, BABYLON.Space.LOCAL);
    s.scaling.set(1, 1, 1);
  }
  s.material = splatMat; s.isPickable = false; s.receiveShadows = true;
  splats.push(s);
  if (splats.length > 300) splats.shift().dispose();
}

// ---------------------------------------------------------------- Mitspieler (Kugeln), Treffer und Punkte
// Läuft über die offene Verbindung aus der Lobby (window.IDESA). Nachrichten:
//   p = Position, b = Farbball geworfen, h = Treffer gemeldet (vom Werfer), s = Punktestand (nur vom Gastgeber)
// Der Werfer entscheidet, ob er getroffen hat (er sieht den Ball), der Gastgeber zählt.
const MP = {
  points: 1,        // Punkte pro Treffer
  protect: 2500,    // ms Schutz nach einem Treffer
  sendEvery: 66,    // ms zwischen zwei Positionsmeldungen
  gone: 10000,      // ms ohne Meldung, dann wird jemand ausgeblendet (Verbindung weg)
  delay: 130,       // ms, um die Mitspieler verzögert (dafür ruckelfrei) gezeigt werden
  startR: [6, 25],  // m um den Startpunkt: erster Start
  backR: [25, 70],  // m um den Startpunkt: Wiedereinstieg nach einem Treffer
};
// Die Figur: zwei Kugeln, [Höhe der Mitte, Radius]
const BODY = [0.62, 0.55], HEAD = [1.45, 0.34], BALL_R = 0.07;
const TALL = HEAD[0] + HEAD[1];          // normale Höhe (m)
// Wachsen (Schalter im Menü): nach einem Treffer bleibt die Größe, der Getroffene wächst erst nach einer Pause weiter (D., 27.12.2026)
const GROW = {
  on: !!(window.IDESA && window.IDESA.grow),
  wait: 15,                // s ohne Wachsen nach dem Start und nachdem man getroffen wurde
  time: 45,                // s Wachsen bis zur vollen Höhe (mit wait zusammen 1 Minute)
  height: 100,             // m: volle Höhe
};
const grow = { grown: 0, hold: 0, t: 0, scale: 1 };   // grown = s gewachsen, hold = Pause bis, t = zuletzt gerechnet (0 = noch nicht gestartet)
// Gleichmäßig wirkendes Wachstum: pro Sekunde immer derselbe Faktor (nach 15 s 1,8 m, 37 s 13 m, 60 s 100 m)
const growScale = (sec) => Math.pow(GROW.height / TALL, Math.min(sec / GROW.time, 1));
function updateGrow() {
  if (!GROW.on) return;
  const now = performance.now();
  if (!grow.t) {
    if (net && !mates.size) return;        // allein im Raum läuft die Zeit noch nicht
    grow.t = now; holdGrow();
  }
  grow.grown = Math.min(grow.grown + Math.max(0, now - Math.max(grow.t, grow.hold)) / 1000, GROW.time);
  grow.t = now;
  grow.scale = growScale(grow.grown);
}
function holdGrow() { grow.hold = performance.now() + GROW.wait * 1000; }
const net = window.IDESA && (window.IDESA.role === "host" || window.IDESA.role === "guest") ? window.IDESA : null;
const mates = new Map();                 // id → Mitspieler im Bild
const scores = new Map(), safeUntil = new Map();
let respawnNo = 0;
const isNum = (v, max) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= max;
const isVec = (a, max) => Array.isArray(a) && a.length === 3 && a.every((v) => isNum(v, max));
const r2 = (v) => Math.round(v * 100) / 100;
const personOf = (id) => net.players.find((p) => p.id === id);

const dryAt = (x, z) => { const c = classAt(x, z); return c !== WATER && c !== NONE && inside(x, z); };
const freeAt = (x, z) => dryAt(x, z) && !underHouse(x, z, 0.6) && !hashNear(trunkHash, x, z).some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + 0.5);
// Freie Stelle rund um den Startpunkt, am liebsten auf Straßen und Wegen, nach einem Treffer möglichst weit weg von den anderen
function randomSpawn([rMin, rMax]) {
  // Riesen brauchen mehr Abstand, sonst stecken sie ineinander
  const wide = BODY[1] * (grow.scale + Math.max(1, ...[...mates.values()].map((m) => m.scale)) - 2);
  if (rMin > 0) { rMin += wide * 0.5; rMax += wide * 2; }
  const near = (x, z) => { const d = Math.hypot(x - START.x, z - START.z); return d >= rMin && d <= rMax; };
  let free = hashNear(roadHash, START.x, START.z, Math.ceil(rMax / CELL)).filter(([x, z]) => near(x, z) && freeAt(x, z));
  // zu wenig Weg in der Nähe (Wald, Feld, Strand): beliebige freie Stellen, notfalls weiter draußen
  for (let r = rMax; free.length < 15 && r < 400; r *= 1.5) {
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * 6.283, d = rMin + (r - rMin) * Math.sqrt(Math.random());
      const x = START.x + Math.cos(a) * d, z = START.z + Math.sin(a) * d;
      if (freeAt(x, z)) free.push([x, z]);
    }
  }
  let best = null, bestD = -1;
  for (let i = 0; i < 12 && free.length; i++) {
    const p = free[Math.floor(Math.random() * free.length)];   // nicht rand(): das liefert bei allen dieselbe Folge
    let d = 40 + wide * 1.5;
    for (const [, m] of mates) if (m.snaps.length) d = Math.min(d, Math.hypot(m.pos.x - p[0], m.pos.z - p[1]));
    if (d > bestD) { bestD = d; best = p; }
  }
  return best ? { x: best[0], z: best[1] } : START;
}
function placeAt(range) {
  const s = randomSpawn(range);
  player.pos.set(s.x, ground(s.x, s.z), s.z);
  player.vel.set(0, 0, 0);
  player.yaw = s === SPAWN ? BABYLON.Tools.ToRadians(SPAWN.yaw) : Math.atan2(START.x - s.x, -(START.z - s.z));   // Blick zum Startpunkt
  player.pitch = 0;
  player.body.position.copyFrom(player.pos);
  respawnNo++;
}

function makeMate(p) {
  const root = new BABYLON.TransformNode("mitspieler" + p.id, scene);
  const color = BABYLON.Color3.FromHexString(p.color);
  const skin = mat("mitspieler", color, { cull: true, spec: col3(0.35, 0.35, 0.35) });
  skin.emissiveColor = color.scale(0.22);
  const eyeMat = mat("auge", col3(0.05, 0.05, 0.07), { cull: true, spec: col3(0.8, 0.8, 0.8) });
  const ball = (name, r, parent, x, y, z, m) => {
    const s = BABYLON.MeshBuilder.CreateSphere(name, { diameter: r * 2, segments: GROW.on ? 32 : 16 }, scene);
    s.parent = parent; s.position.set(x, y, z); s.material = m; s.isPickable = false;
    return s;
  };
  const head = new BABYLON.TransformNode("kopf", scene);
  head.parent = root; head.position.y = HEAD[0];
  const meshes = [ball("koerper", BODY[1], root, 0, BODY[0], 0, skin), ball("kopf", HEAD[1], head, 0, 0, 0, skin)];
  meshes.forEach((m) => receiveAndCast(m));
  if (GROW.on) skin.fogEnabled = false;   // Riesen sollen auch von weitem zu sehen sein
  // Augen zeigen, wohin jemand schaut (vorn = −z)
  for (const x of [-0.13, 0.13]) meshes.push(ball("auge", 0.07, head, x, 0.06, -0.3, eyeMat));
  const tagTex = new BABYLON.DynamicTexture("name", { width: 512, height: 96 }, scene, true);
  tagTex.hasAlpha = true;
  const tagMat = mat("name", col3(0, 0, 0), { tex: tagTex });
  tagMat.useAlphaFromDiffuseTexture = true; tagMat.disableLighting = true; tagMat.emissiveTexture = tagTex; tagMat.emissiveColor = col3(1, 1, 1);
  tagMat.fogEnabled = false;
  const tag = BABYLON.MeshBuilder.CreatePlane("name", { width: 1.9, height: 0.356, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
  tag.parent = root; tag.position.y = 2.1; tag.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL; tag.material = tagMat; tag.isPickable = false;
  root.setEnabled(false);
  return { id: p.id, name: "", color: p.color, root, head, meshes, tag, tagTex, mats: [skin, eyeMat, tagMat], snaps: [], pos: V3(0, 0, 0), scale: 1, spawn: -1, hidden: false, safe: 0 };
}
function nameTag(m, name) {
  m.name = name;
  const ctx = m.tagTex.getContext();
  ctx.clearRect(0, 0, 512, 96);
  ctx.font = "600 52px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = 10; ctx.lineJoin = "round"; ctx.strokeStyle = "#14161f"; ctx.strokeText(name, 256, 50, 490);
  ctx.fillStyle = "#fff"; ctx.fillText(name, 256, 50, 490);
  m.tagTex.update(true);
}
function dropMate(m) {
  m.meshes.slice(0, 2).forEach((s) => shadowGen.removeShadowCaster(s));
  m.tagTex.dispose(); m.mats.forEach((x) => x.dispose()); m.root.dispose();
  mates.delete(m.id);
}
function mate(id) {
  let m = mates.get(id);
  if (m || id === net.id) return m;
  const p = personOf(id);
  if (!p) return null;
  m = makeMate(p); nameTag(m, p.name); mates.set(id, m);
  if (net.role === "host") sendScores();   // wer später dazukommt, bekommt den Stand
  board();
  return m;
}

function onNet(from, d) {
  if (!d || typeof d !== "object" || from === net.id) return;
  if (d.k === "p") {
    if (!isVec(d.p, 1e5) || !isNum(d.y, 1e4) || !isNum(d.h, 2) || !Number.isInteger(d.r)) return;
    const m = mate(from);
    if (!m) return;
    if (d.r !== m.spawn) { m.snaps.length = 0; m.spawn = d.r; m.hidden = false; }   // neu eingestiegen: hinsetzen statt gleiten
    m.snaps.push({ t: performance.now(), p: d.p, y: d.y, h: d.h, g: GROW.on && isNum(d.g, 200) && d.g >= 1 ? d.g : 1 });
    if (m.snaps.length > 20) m.snaps.shift();
  } else if (d.k === "b") {
    const m = mate(from);
    if (!m || !isVec(d.o, 1e5) || !isVec(d.v, 200) || balls.length > 200) return;
    addBall(V3(...d.o), V3(...d.v), m.color, false);
  } else if (d.k === "h") { if (net.role === "host") countHit(from, d.to); }
  else if (d.k === "s" && from === 0) {
    if (!Array.isArray(d.s)) return;
    scores.clear();
    for (const e of d.s) if (Array.isArray(e) && Number.isInteger(e[0]) && isNum(e[1], 1e9)) scores.set(e[0], e[1]);
    if (Array.isArray(d.hit)) showHit(d.hit[0], d.hit[1]);
    board();
  }
}
const sendScores = (hit) => net.send({ k: "s", s: [...scores], hit });
// Nur beim Gastgeber: Treffer zählen und allen melden
function countHit(by, to) {
  const now = performance.now();
  if (by === to || !personOf(by) || !personOf(to) || (safeUntil.get(to) || 0) > now) return;
  safeUntil.set(to, now + MP.protect);
  scores.set(by, (scores.get(by) || 0) + MP.points);
  sendScores([by, to]);
  showHit(by, to);
  board();
}
function showHit(by, to) {
  const a = personOf(by), b = personOf(to);
  if (!a || !b) return;
  feed(a, b);
  const m = mates.get(to);
  if (m) {
    burst(m.pos, a.color, m.scale);
    m.hidden = true; m.safe = performance.now() + MP.protect;   // taucht mit der nächsten Position wieder auf
  }
  if (to === net.id) {
    updateGrow(); holdGrow();
    placeAt(MP.backR);
    sendPos();
    flash(a);
  }
}
// Farbspritzer, wo jemand getroffen wurde
function burst(pos, color, scale) {
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * 6.28, s = 1.5 + Math.random() * 3;
    addBall(pos.add(V3(0, scale, 0)), V3(Math.cos(a) * s, 1 + Math.random() * 4, Math.sin(a) * s), color, false, true);
  }
}
function sendPos() {
  const p = player.pos;
  updateGrow();   // auch hier, damit man im Hintergrund-Tab weiterwächst
  net.send({ k: "p", g: r2(grow.scale), p: [r2(p.x), r2(p.y), r2(p.z)], y: r2(player.yaw), h: r2(player.pitch), r: respawnNo });
}

function updateMates() {
  const now = performance.now(), t = now - MP.delay;
  for (const [, m] of mates) {
    const s = m.snaps;
    if (!s.length) { m.root.setEnabled(false); continue; }
    if (now - s[s.length - 1].t > MP.gone) { s.length = 0; m.root.setEnabled(false); continue; }
    while (s.length > 2 && s[1].t <= t) s.shift();
    const a = s[0], b = s[1] || a;
    const u = b === a ? 1 : Math.min(Math.max((t - a.t) / (b.t - a.t || 1), 0), 1);
    const mix = (x, y) => x + (y - x) * u;
    m.pos.set(mix(a.p[0], b.p[0]), mix(a.p[1], b.p[1]), mix(a.p[2], b.p[2]));
    m.scale = mix(a.g, b.g);
    m.root.position.copyFrom(m.pos);
    m.root.scaling.setAll(m.scale);
    m.root.rotation.y = -mix(a.y, b.y);
    m.head.rotation.x = mix(a.h, b.h);
    // nach einem Treffer kurz blinken = geschützt
    m.root.setEnabled(!m.hidden && (now > m.safe || Math.floor(now / 120) % 2 === 0));
  }
}
// Erster Treffer der Strecke p + dir·[0, len] mit einer der beiden Kugeln, sonst Infinity
function hitFigure(p, dir, len, feet, scale) {
  let best = Infinity;
  for (const [h, r] of [BODY, HEAD]) {
    const ox = p.x - feet.x, oy = p.y - feet.y - h * scale, oz = p.z - feet.z, R = r * scale + BALL_R;
    const b = ox * dir.x + oy * dir.y + oz * dir.z, c = ox * ox + oy * oy + oz * oz - R * R;
    if (c <= 0) return 0;
    const q = b * b - c;
    if (q < 0) continue;
    const t = -b - Math.sqrt(q);
    if (t >= 0 && t <= len) best = Math.min(best, t);
  }
  return best;
}
// Wen trifft der Ball auf diesem Stück? Fremde Bälle verschwinden nur, gezählt wird beim Werfer.
function ballHitsMate(b, dir, len) {
  let best = { t: Infinity, id: -1 };
  for (const [id, m] of mates) {
    if (m.hidden || !m.snaps.length || (!b.mine && m.color === b.color)) continue;
    const t = hitFigure(b.m.position, dir, len, m.pos, m.scale);
    if (t < best.t) best = { t, id };
  }
  if (!b.mine) { const t = hitFigure(b.m.position, dir, len, player.pos, grow.scale); if (t < best.t) best = { t, id: net.id }; }
  return best;
}
function claimHit(id) {
  if (mates.get(id).safe > performance.now()) return;
  if (net.role === "host") countHit(net.id, id); else net.send({ k: "h", to: id });
}

// Anzeige: Punkteliste, Meldungen, eigener Treffer
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
const tallText = () => { const h = TALL * grow.scale; return (h < 10 ? h.toFixed(1).replace(".", ",") : Math.round(h)) + " m groß"; };
function board() {
  const box = document.getElementById("score");
  box.replaceChildren(...net.players.map((p) => ({ ...p, n: scores.get(p.id) || 0 })).sort((a, b) => b.n - a.n || a.id - b.id).map((p) => {
    const li = el("li", p.id === net.id ? "me" : ""), dot = el("span", "dot"), m = mates.get(p.id);
    dot.style.background = p.color;
    const far = p.id === net.id ? (grow.scale > 1.05 ? `du, ${tallText()}` : "du") : m && m.snaps.length ? Math.round(BABYLON.Vector3.Distance(m.pos, player.pos)) + " m" : "lädt …";
    li.append(dot, el("span", "nm", p.name), el("span", "far", far), el("b", "", String(p.n)));
    return li;
  }));
  box.classList.remove("hidden");
}
function feed(a, b) {
  const box = document.getElementById("feed"), li = el("li"), an = el("b", "", a.name), bn = el("b", "", b.name);
  an.style.color = a.color; bn.style.color = b.color;
  li.append(an, " trifft ", bn);
  box.append(li);
  while (box.children.length > 5) box.firstChild.remove();
  setTimeout(() => li.remove(), 5000);
}
function flash(by) {
  const f = document.getElementById("hitflash");
  f.textContent = "Getroffen von " + by.name;
  f.style.background = by.color + "aa";
  f.classList.add("on");
  clearTimeout(flash.t);
  flash.t = setTimeout(() => f.classList.remove("on"), 900);
}
function setupNet() {
  if (!net) return;
  placeAt(MP.startR);
  net.onMessage = onNet;
  // Zeitgeber statt Bildtakt: läuft (langsamer) weiter, wenn der Tab im Hintergrund ist
  setInterval(sendPos, MP.sendEvery);
  setInterval(() => {
    const list = net.players;
    for (const [id, m] of [...mates]) {
      const p = list.find((q) => q.id === id);
      if (!p) { dropMate(m); scores.delete(id); safeUntil.delete(id); } else if (p.name !== m.name) nameTag(m, p.name);
    }
    board();
  }, 500);
}

// ---------------------------------------------------------------- Eingabe
function setupInput() {
  const hint = document.getElementById("hint");
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "KeyK") comicOn = !comicOn;
    if (e.code === "KeyF" && canFly()) { player.fly = !player.fly; player.vel.y = 0; }
    if (e.code === "KeyR") { if (net) placeAt(MP.startR); else { grow.grown = grow.t = 0; respawn(); } }
    if (e.code === "Space") e.preventDefault();
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });
  // pointerdown statt mousedown: Babylon verhindert bei pointerdown das Standardverhalten, dann kommt kein mousedown
  // mehr an (Maus wurde nie gefangen, Umsehen ging nicht). Babylons eigene Zeiger-Eingabe brauchen wir nicht.
  scene.detachControl();
  scene.preventDefaultOnPointerDown = false;
  document.addEventListener("pointerlockerror", () => console.warn("Maus konnte nicht gefangen werden"));
  canvas.addEventListener("pointerdown", (e) => {
    if (document.pointerLockElement !== canvas) {
      const r = canvas.requestPointerLock();
      if (r && r.catch) r.catch(() => {});
      return;
    }
    if (e.button === 0) shoot();
  });
  document.addEventListener("pointerlockchange", () => {
    hint.style.display = document.pointerLockElement === canvas ? "none" : "flex";
    if (document.pointerLockElement !== canvas) for (const k in keys) keys[k] = false;
  });
  document.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== canvas) return;
    player.yaw += e.movementX * 0.0022;
    player.pitch = Math.min(Math.max(player.pitch - e.movementY * 0.0022, -1.5), 1.5);
  });
}

// ---------------------------------------------------------------- Start
async function main() {
  const loading = document.getElementById("loading");
  const data = await (await fetch("data/pinnow.json")).json();
  await loadMeta();
  makeEnvironment();
  makeWorldMaterials();
  makeTreeTemplates();
  makeGrassProto();
  loading.textContent = "Gemeinde Pinnow wird geladen …";
  await preload(SPAWN.x, SPAWN.z, START === SPAWN ? 450 : 150);   // die Mitte braucht ihr Gelände immer
  if (START !== SPAWN) await preload(START.x, START.z, 450);
  if (SHOT && SHOTS[SHOT]) await preload(SHOTS[SHOT][0], SHOTS[SHOT][1], 450);
  let tc = performance.now();
  buildCore(data);
  console.log("Mitte", Math.round(performance.now() - tc), "ms");
  makePlayer();
  makePaint();
  makePost(camera);
  setupInput();
  if (SHOT) setupShot();
  setupNet();
  const focus = () => (SHOT ? camera.position : player.pos);
  // alles in der Nähe vor dem Start bauen
  let t0 = performance.now(), n = 0;
  for (; n < 300 && worldJob(focus().x, focus().z); n++);
  console.log("Welt-Jobs", n, Math.round(performance.now() - t0), "ms");
  t0 = performance.now(); n = 0;
  for (; n < 60 && grassJob(focus().x, focus().z); n++);
  console.log("Gras-Felder", n, Math.round(performance.now() - t0), "ms");
  const info = document.getElementById("info");
  let infoT = 0;
  scene.onBeforeRenderObservable.add(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    if (!SHOT) {
      updatePlayer(dt);
      updateGrow();
      camera.position.set(player.pos.x, player.pos.y + EYE * grow.scale, player.pos.z);
      camera.setTarget(camera.position.add(lookDir(player.yaw, player.pitch)));
    }
    updateMates();
    updateBalls(dt);
    const f = focus();
    worldJob(f.x, f.z);
    grassJob(f.x, f.z);
    infoT += dt;
    if (infoT > 0.5) {
      infoT = 0;
      const loaded = [...tiles.values()].filter((t) => t.state === "data").length;
      info.textContent = `${engine.getFps().toFixed(0)} FPS · Comic ${comicOn ? "an" : "aus"} (K)` +
        (canFly() ? ` · Fliegen ${player.fly ? "an" : "aus"} (F)` : "") + (GROW.on && !net ? ` · ${tallText()}` : "") + ` · ${loaded} Kacheln`;
    }
  });
  await scene.whenReadyAsync();
  loading.style.display = "none";
  document.getElementById("cross").style.display = "block";
  if (!SHOT) document.getElementById("hint").style.display = "flex";
  engine.runRenderLoop(() => scene.render());
  window.addEventListener("resize", () => engine.resize());
  window.IDESA_BABYLON = { scene, engine, player, shoot, respawn, tiles, step: updatePlayer, mates, scores, balls, grow };
}

// Standbilder für Tests: [x, z, Höhe über Gelände, Blick von Nord im Uhrzeigersinn, Neigung]
const SHOTS = {
  spawn: [SPAWN.x, SPAWN.z, EYE, 228, -3],
  blick: [30, 40, 12, 300, -18],
  baeume: [-30, -55, EYE, 330, 2],
  nah: [SPAWN.x, SPAWN.z, EYE, 275, -4],
  weit: [150, 150, 60, 315, -12],
  godern: [-260, -1600, EYE, 200, 0],
  rand: [-60, 260, EYE, 180, -2],
};
// Standbilder wie tools/screenshot.gd im Godot-Projekt
function setupShot() {
  document.getElementById("hint").style.display = "none";
  document.getElementById("info").style.display = "none";
  const s0 = SHOTS[SHOT] || SHOTS.spawn;
  const s = [s0[0], ground(s0[0], s0[1]) + s0[2], s0[1], s0[3], s0[4]];
  camera.position.set(s[0], s[1], s[2]);
  camera.setTarget(camera.position.add(lookDir(BABYLON.Tools.ToRadians(s[3]), BABYLON.Tools.ToRadians(s[4]))));
  player.yaw = BABYLON.Tools.ToRadians(s[3]); player.pitch = BABYLON.Tools.ToRadians(s[4]);
  const nShots = +(params.get("shoot") || 0);
  let frames = 0;
  scene.onAfterRenderObservable.add(() => {
    frames++;
    if (frames > 2 && frames <= 2 + nShots) {
      const y = player.yaw, p = player.pitch;
      player.yaw += randRange(-0.5, 0.5); player.pitch += randRange(-0.25, 0.15);
      shoot(); player.yaw = y; player.pitch = p;
    }
    if (frames === 60 + (nShots ? 120 : 0)) document.title = "READY";
  });
}

main().catch((e) => {
  document.getElementById("loading").textContent = "Fehler: " + e.message;
  console.error(e);
});

