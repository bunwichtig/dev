// 3D-Darstellung mit three.js: das Dorf als Stufenland und die Region. Liest den Spielstand, ändert ihn nie.
// Höhe ist Zeit: Jede Epoche liegt eine Stufe über der älteren.
import { T, stoff, modell, modellVon, GLSL, WELT } from './modelle.js';
import { N, EP } from './daten.js';
import { X, Y, risse, wirkung, zufall } from './kern.js';
export const Z = 2.4, STUFE = .78, FUSS = .34, B = N * Z;
const PI = Math.PI, grob = matchMedia('(pointer:coarse)').matches, Q = grob ? 10 : 12, V = (N + 2) * Q + 1;
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, weichS = t => t * t * (3 - 2 * t);
const h2 = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const rausch = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = weichS(x - a), g = weichS(y - b), h = (u, v) => h2(u + v * 57, 3); return mix(mix(h(a, b), h(a + 1, b), f), mix(h(a, b + 1), h(a + 1, b + 1), f), g); };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
const BODEN = ['#3c6b37', '#c49a52', '#cdb98c', '#7ea63a', '#77707e'].map(lin), FELS = ['#4b5a48', '#8f6a3c', '#b5a888', '#7a6440', '#4b4653'].map(h => new T.Color(h));

export function szene(wirt) {
  const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); let px = Math.min(devicePixelRatio, grob ? 1.75 : 2), bz = 0;
  ren.setPixelRatio(px); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = !grob; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12;
  const el = ren.domElement; el.id = 'bild'; el.tabIndex = 0; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'Dorf. Pfeiltasten wählen ein Feld, Plus und Minus verschieben es in der Zeit.'); wirt.append(el);
  const cam = new T.PerspectiveCamera(34, 1, .5, 260), NEBEL = '#bcd0d3';
  const buehne = () => { const s = new T.Scene(); s.background = new T.Color(NEBEL); s.fog = new T.Fog(NEBEL, 60, 150); s.add(new T.HemisphereLight('#dfeaf2', '#8a7a5c', 1.75)); const l = new T.DirectionalLight('#fff0d6', 3); l.castShadow = true; l.shadow.mapSize.setScalar(grob ? 1024 : 2048); l.shadow.bias = -.0005; l.shadow.normalBias = .04; s.add(l, l.target); s.licht = l; return s; };
  const sc = buehne(), rs = buehne(), mat = stoff(), fmat = new T.MeshStandardMaterial({ color: '#4a6072', roughness: .25, metalness: .1, emissive: '#ffbf66', emissiveIntensity: .25 });
  // Wasser
  const wt = new T.CanvasTexture((() => { const c = document.createElement('canvas'), n = 128; c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n), h = (i, j) => { let v = 0; for (const [a, b, p] of [[1, 2, 0], [2, -1, 1], [3, 2, 2], [-2, 3, 4], [4, -3, 1.7], [1, 5, 3]]) v += Math.sin((a * i + b * j) / n * 2 * PI + p) / Math.hypot(a, b); return v; }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; d.data[k] = 128 + (h(i - 1, j) - h(i + 1, j)) * 120; d.data[k + 1] = 128 + (h(i, j - 1) - h(i, j + 1)) * 120; d.data[k + 2] = 255; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); return c; })()); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(60, 60);
  const wmat = new T.MeshPhongMaterial({ color: '#2d6f7c', specular: '#cfe3e6', shininess: 70, normalMap: wt, normalScale: new T.Vector2(.55, .55), transparent: true, opacity: .87 });
  for (const s of [sc, rs]) { const m = new T.Mesh(new T.PlaneGeometry(420, 420).rotateX(-PI / 2), wmat); m.position.set(B / 2, 0, B / 2); m.receiveShadow = true; s.add(m); }

  // ---- Stufenland
  const U = { uMark: { value: null }, uZeit: { value: 0 }, uGitter: { value: 0 }, uFels: { value: FELS } };
  const md = new Uint8Array(N * N * 4), mtex = new T.DataTexture(md, N, N, T.RGBAFormat); mtex.magFilter = mtex.minFilter = T.NearestFilter; U.uMark.value = mtex;
  const bmat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); bmat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE;varying float vE;varying vec3 vW;varying vec3 vN2;').replace('#include <project_vertex>', WELT + 'vN2=normal;vE=aE;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uMark;uniform float uZeit,uGitter;uniform vec3 uFels[5];varying float vE;varying vec3 vN2;` + GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 float a=n3(vW*vec3(.9,.5,.9)),b=n3(vW*4.3),c=n3(vW*vec3(17.,9.,17.));
 float oben=smoothstep(.72,.93,normalize(vN2).y);
 vec3 col=diffuseColor.rgb*(.66+.34*a+.2*b+.24*c);
 float e4=smoothstep(3.6,3.9,vE),e2=smoothstep(1.6,1.9,vE)*(1.-smoothstep(2.1,2.4,vE)),e1=smoothstep(.6,.9,vE)*(1.-smoothstep(1.1,1.4,vE)),e3=smoothstep(2.6,2.9,vE)*(1.-smoothstep(3.1,3.4,vE)),e0=1.-smoothstep(.1,.5,vE);
 vec2 zg=vec2(vW.x*3.+step(1.,mod(vW.z*4.,2.))*.5,vW.z*4.),fu=abs(fract(zg)-.5);col*=1.-e4*.34*smoothstep(.38,.47,max(fu.x,fu.y))+e4*.2*(h3(vec3(floor(zg),1.))-.5);
 vec2 pl=vW.xz*1.25,fp=abs(fract(pl)-.5);col*=1.-e2*.17*smoothstep(.455,.485,max(fp.x,fp.y))+e2*.13*(h3(vec3(floor(pl),2.))-.5);
 col*=1.+e1*.09*sin(vW.x*5.+vW.z*9.+a*9.);col=mix(col,vec3(.16,.27,.06),e3*.35*smoothstep(.55,.8,c));col=mix(col,vec3(.03,.09,.03),e0*.55*smoothstep(.45,.75,b));
 float lv=clamp(ceil((vW.y-${FUSS})/${STUFE}),0.,4.);vec3 fe=uFels[int(lv)]*(.6+.45*b+.25*c)*(1.-.42*smoothstep(.35,.75,sin(vW.y*24.+a*7.)));
 col=mix(fe,col,oben);col=mix(col,vec3(.62,.53,.36),1.-smoothstep(.02,.2,vW.y));
 vec2 ze=vW.xz/${Z.toFixed(1)};if(ze.x>0.&&ze.y>0.&&ze.x<${N}.&&ze.y<${N}.){vec4 mk=texture2D(uMark,(floor(ze)+.5)/${N}.);vec2 fr=abs(fract(ze)-.5);float rd=max(fr.x,fr.y);
  float streif=mk.a>.9?.35+.4*step(0.,sin((vW.x+vW.z)*5.-uZeit*3.)):mk.a*.7;float an=step(.01,mk.a)*max(streif*step(rd,.47),smoothstep(.435,.45,rd)*.95);
  col=mix(col,mk.rgb,an*step(rd,.485));col=mix(col,vec3(1.),uGitter*.4*smoothstep(.478,.492,rd));}
 diffuseColor.rgb=col;`); };
  const geo = new T.PlaneGeometry(1, 1, V - 1, V - 1).rotateX(-PI / 2), P = geo.attributes.position, NO = geo.attributes.normal, FA = new Float32Array(V * V * 3), AE = new Float32Array(V * V); geo.setAttribute('color', new T.BufferAttribute(FA, 3)); geo.setAttribute('aE', new T.BufferAttribute(AE, 1));
  const land = new T.Mesh(geo, bmat); land.castShadow = land.receiveShadow = true; land.frustumCulled = false; sc.add(land);
  const eh = new Float32Array(N * N + 1).fill(0); eh[N * N] = -2.4; // angezeigte Stufe je Feld, letztes Feld ist das Meer
  const feld = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? N * N : y * N + x, bi = [0, 0, 0, 0], bw = [0, 0, 0, 0];
  function basis(px, py) { const x = px + (rausch(px * 1.7 + 5, py * 1.7) - .5) * .34 + (rausch(px * 5, py * 5 + 9) - .5) * .08 - .5, y = py + (rausch(px * 1.7, py * 1.7 + 31) - .5) * .34 + (rausch(px * 5 + 3, py * 5) - .5) * .08 - .5, a = Math.floor(x), b = Math.floor(y), s = weichS(kl((x - a - .37) / .26)), t = weichS(kl((y - b - .37) / .26)); bi[0] = feld(a, b); bi[1] = feld(a + 1, b); bi[2] = feld(a, b + 1); bi[3] = feld(a + 1, b + 1); bw[0] = (1 - s) * (1 - t); bw[1] = s * (1 - t); bw[2] = (1 - s) * t; bw[3] = s * t; }
  const VI = new Uint16Array(V * V * 4), VW = new Float32Array(V * V * 4), VR = new Float32Array(V * V);
  for (let v = 0; v < V; v++) for (let u = 0; u < V; u++) { const k = v * V + u, px = u / Q - 1, py = v / Q - 1; basis(px, py); for (let j = 0; j < 4; j++) { VI[k * 4 + j] = bi[j]; VW[k * 4 + j] = bw[j]; } VR[k] = (rausch(px * 2.3, py * 2.3 + 70) - .5) * .13; P.setX(k, px * Z); P.setZ(k, py * Z); }
  const stufeH = l => FUSS + l * STUFE;
  const hoehe = (x, z) => { basis(x / Z, z / Z); let l = 0; for (let j = 0; j < 4; j++) l += eh[bi[j]] * bw[j]; return stufeH(l) + (rausch(x / Z * 2.3, z / Z * 2.3 + 70) - .5) * .13; };
  function boden() {
    const p = P.array, n = NO.array, d = Z / Q;
    for (let k = 0; k < V * V; k++) { const o = k * 4; let l = 0; for (let j = 0; j < 4; j++) l += eh[VI[o + j]] * VW[o + j]; p[k * 3 + 1] = stufeH(l) + VR[k]; const q = kl(l, 0, 4), a = Math.min(3, q | 0), t = weichS(q - a), A = BODEN[a], C = BODEN[a + 1]; AE[k] = q; FA[k * 3] = mix(A[0], C[0], t); FA[k * 3 + 1] = mix(A[1], C[1], t); FA[k * 3 + 2] = mix(A[2], C[2], t); }
    for (let v = 0; v < V; v++) for (let u = 0; u < V; u++) { const k = v * V + u, l = p[(u ? k - 1 : k) * 3 + 1], r = p[(u < V - 1 ? k + 1 : k) * 3 + 1], o = p[(v ? k - V : k) * 3 + 1], w = p[(v < V - 1 ? k + V : k) * 3 + 1], nx = l - r, nz = o - w, ny = 2 * d, g = 1 / Math.hypot(nx, ny, nz); n[k * 3] = nx * g; n[k * 3 + 1] = ny * g; n[k * 3 + 2] = nz * g; }
    P.needsUpdate = NO.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.aE.needsUpdate = true;
  }

  // ---- Bewuchs, Gebäude, Leute
  const inst = (s, n, name, schatten = true) => { const o = new T.InstancedMesh(modell(name).a, mat, n); o.castShadow = schatten; o.receiveShadow = true; o.frustumCulled = false; o.count = 0; s.add(o); return o; };
  const PFL = {}; for (const [n, z, s] of [['riese', 300], ['farn', 420, false], ['mammut', 50], ['kiefer', 420], ['fels', 260], ['gras', 620, false], ['zypresse', 420], ['olive', 260], ['ruine', 60], ['laubbaum', 420], ['schaf', 200], ['gleis', 60], ['kohle', 160], ['laterne', 160, false]]) PFL[n] = inst(sc, z, n, s);
  const leuteM = inst(sc, 20, 'mensch'), D = new T.Object3D(), FQ = new T.Color(), dyn = new T.Group(); sc.add(dyn);
  const platte = new T.InstancedMesh(new T.CylinderGeometry(1.36, 1.42, .44, 4, 1).rotateY(PI / 4), new T.MeshStandardMaterial({ roughness: 1 }), N * N); platte.receiveShadow = true; platte.frustumCulled = false; sc.add(platte);
  const rissM = new T.InstancedMesh(new T.BoxGeometry(1, .2, .22), new T.MeshBasicMaterial({ color: '#8fdcff' }), 1600); rissM.count = 0; rissM.frustumCulled = false; sc.add(rissM); const rissD = new T.InstancedMesh(new T.BoxGeometry(1, .34, .08), new T.MeshBasicMaterial({ color: '#0b1a26' }), 1600); rissD.count = 0; rissD.frustumCulled = false; sc.add(rissD);
  const PLAN = [
    [['riese', 3], ['farn', 2]], [['riese', 2], ['farn', 3]], [['mammut', 1], ['farn', 2]], [['riese', 1], ['farn', 4]], [['riese', 2], ['farn', 1]],
    [['kiefer', 3]], [['fels', 1], ['gras', 4]], [['gras', 6]], [['kiefer', 1], ['gras', 3]], [['fels', 2], ['kiefer', 1]],
    [['zypresse', 4]], [['ruine', 1]], [['olive', 3]], [['zypresse', 2], ['olive', 1]], [['olive', 1]],
    [['laubbaum', 3]], [['schaf', 4]], [['laubbaum', 2], ['schaf', 1]], [['laubbaum', 1]], [['laubbaum', 2]],
    [['kohle', 1], ['laterne', 1]], [['gleis', 1]], [['laterne', 2]], [['kohle', 2]], [['laterne', 1]]];
  let S = null, zeit = 0, tiere = [], bewegt = false;
  function pflanzen() {
    const n = {}; tiere = []; for (let i = 0; i < N * N; i++) {
      const f = S.f[i]; if (f.b) continue; let k = 0; const cx = (X(i) + .5) * Z, cz = (Y(i) + .5) * Z, dreh = h2(i, 1) * 6;
      for (const [name, zahl] of PLAN[f.e * 5 + f.d % 5]) for (let q = 0; q < zahl; q++, k++) {
        const o = PFL[name], j = n[name] = n[name] || 0; if (j >= o.instanceMatrix.count) continue; const allein = zahl === 1 && k === 0, a = dreh + k * 2.4, r = allein ? .1 : .42 + .36 * h2(i, k + 5), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, s = .82 + h2(i, k + 9) * .4, ry = name === 'gleis' ? 0 : h2(i, k + 13) * 6.28;
        D.position.set(x, hoehe(x, z) - .03, z); D.rotation.set(0, ry, 0); D.scale.setScalar(name === 'ruine' || name === 'gleis' ? 1 : s); D.updateMatrix(); o.setMatrixAt(j, D.matrix); n[name] = j + 1; if (name === 'mammut' || name === 'schaf') tiere.push({ o, j, x, z, s, ry, i: i * 7 + k });
      }
    }
    for (const k in PFL) { PFL[k].count = n[k] || 0; PFL[k].instanceMatrix.needsUpdate = true; }
  }
  const haus = new Map();
  function haeuser() {
    const da = new Set(); let np = 0; S.f.forEach((f, i) => {
      const b = f.b; if (!b) return; da.add(i); const x = (X(i) + .5) * Z, z = (Y(i) + .5) * Z, y = stufeH(eh[i]), art = b.l ? modellVon(b.t, f.e) : '-'; let o = haus.get(i);
      if (!o || o.art !== art) { if (o) dyn.remove(o); o = new T.Group(); o.art = art; if (b.l) { const m = modell(art), k = new T.Mesh(m.a, mat); k.castShadow = k.receiveShadow = true; o.add(k); if (m.f) { const w = new T.Mesh(m.f, fmat); o.add(w); } o.rauch = m.rauch; o.blau = m.blau; } o.pop = 0; dyn.add(o); haus.set(i, o); }
      const bau = S.bau.some(q => q.i === i); if (bau && !o.g) { o.g = new T.Mesh(modell('geruest').a, mat); o.g.castShadow = true; o.add(o.g); } else if (!bau && o.g) { o.remove(o.g); o.g = null; }
      o.position.set(x, y + .06, z); o.gr = .9 + Math.min(10, b.l) * .022; o.eff = b.l ? wirkung(S, i) : 0;
      D.position.set(x, y - .2, z); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); platte.setMatrixAt(np, D.matrix); platte.setColorAt(np, FQ.set(['#4d4a2e', '#8a6a3e', '#c9bb98', '#8d7a4a', '#4f4a55'][f.e])); np++;
    });
    for (const [i, o] of haus) if (!da.has(i)) { dyn.remove(o); haus.delete(i); }
    platte.count = np; platte.instanceMatrix.needsUpdate = true; if (platte.instanceColor) platte.instanceColor.needsUpdate = true;
  }
  function rissBild() {
    let n = 0; for (const [a, b] of risse(S)) { const quer = b - a === 1, x = (X(b) + (quer ? 0 : .5)) * Z, z = (Y(b) + (quer ? .5 : 0)) * Z, p = []; for (let k = 0; k <= 8; k++) { const u = (k / 8 - .5) * Z * .96, v = (k % 2 ? .06 : -.06) + (h2(a * 9 + k, b) - .5) * .1, px = x + (quer ? v : u), pz = z + (quer ? u : v); p.push(new T.Vector3(px, hoehe(px, pz) + .07, pz)); } for (let k = 0; k < 8 && n < 1600; k++) { const u = p[k], v = p[k + 1]; D.position.copy(u).add(v).multiplyScalar(.5); D.scale.set(1, 1, 1); D.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), v.clone().sub(u).normalize()); D.scale.x = u.distanceTo(v) * 1.08; D.updateMatrix(); rissM.setMatrixAt(n, D.matrix); rissD.setMatrixAt(n++, D.matrix); } }
    rissM.count = rissD.count = n; rissM.instanceMatrix.needsUpdate = rissD.instanceMatrix.needsUpdate = true; D.quaternion.identity();
  }
  // Rauch, Staub, Ringe
  const wolke = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 34 * Math.sqrt(i / 26), px = 64 + Math.cos(a) * r, py = 64 + Math.sin(a) * r, q = 26 - r * .3, g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new T.CanvasTexture(c); })();
  const rauch = [], ringe = []; for (let i = 0; i < 90; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: wolke, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; sc.add(s); rauch.push(s); } let ri = 0;
  const puff = (x, y, z, g, f, o, l = 3) => { const s = rauch[ri = (ri + 1) % rauch.length]; s.position.set(x, y, z); s.l = 0; s.m = l; s.gr = g; s.o = o; s.material.color.set(f); s.material.rotation = Math.random() * 6; s.visible = true; };
  function welle(i, f = '#ffd27a') { const r = new T.Mesh(new T.RingGeometry(.86, 1, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: f, transparent: true, depthTest: false })); r.renderOrder = 6; r.position.set((X(i) + .5) * Z, stufeH(S.f[i].e) + .3, (Y(i) + .5) * Z); r.t = 0; sc.add(r); ringe.push(r); for (let k = 0; k < 7; k++) { const a = k * .9; puff(r.position.x + Math.cos(a) * 1.1, r.position.y, r.position.z + Math.sin(a) * 1.1, 1.3, '#cdbb98', .5, 1.6); } }
  const menschen = [], KLEID = ['#b0503a', '#3f6f9c', '#d0a13d', '#5f8a4c', '#8a5b9c'].map(c => new T.Color(c));
  function leute(dt, platz) {
    const h = [...haus.keys()].filter(i => S.f[i].b?.l), soll = h.length < 2 ? 0 : Math.min(18, 2 + platz / 3 | 0), wahl = () => h[Math.random() * h.length | 0]; while (menschen.length < soll) { const i = wahl(); menschen.push({ x: (X(i) + .5) * Z, z: (Y(i) + .95) * Z, zu: wahl(), v: .5 + Math.random() * .35, n: Math.random() * 9 }); } menschen.length = Math.min(menschen.length, soll);
    menschen.forEach((m, k) => { const zx = (X(m.zu) + .5) * Z + (k % 3 - 1) * .5, zz = (Y(m.zu) + .97) * Z, dx = zx - m.x, dz = zz - m.z, d = Math.hypot(dx, dz); if (d < .2 || !S.f[m.zu].b) m.zu = wahl(); else { m.x += dx / d * m.v * dt; m.z += dz / d * m.v * dt; } D.position.set(m.x, hoehe(m.x, m.z) + Math.abs(Math.sin(zeit * 8 + m.n)) * .04, m.z); D.rotation.set(0, Math.atan2(dx, dz), Math.sin(zeit * 8 + m.n) * .06); D.scale.setScalar(1.15); D.updateMatrix(); leuteM.setMatrixAt(k, D.matrix); leuteM.setColorAt(k, KLEID[k % 5]); });
    leuteM.count = menschen.length; leuteM.instanceMatrix.needsUpdate = true; if (leuteM.instanceColor) leuteM.instanceColor.needsUpdate = true;
  }

  // ---- Region
  const RM = B / 2, RR = 14.5, rgrp = new T.Group(); rs.add(rgrp); const rort = d => [RM + d.x * RR, RM + d.y * RR], heere = []; let rSeed = null;
  const rh = (x, z) => { const d = Math.hypot(x - RM, z - RM) / 19 + (rausch(x * .16 + 3, z * .16) - .5) * .3; return mix(1.1 + (rausch(x * .22, z * .22 + 8) - .4) * 1.1, -1.6, weichS(kl((d - .8) / .28))); };
  function regionBauen() {
    if (rSeed === S.seed) return; rSeed = S.seed; rgrp.clear(); const g = new T.PlaneGeometry(54, 54, 120, 120).rotateX(-PI / 2); g.translate(RM, 0, RM); const p = g.attributes.position, c = new Float32Array(p.count * 3), A = lin('#7fa143'), W = lin('#a98f55'), M = lin('#5d7f38'); for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), y = rh(x, z), t = kl((y - .15) / .5), q = rausch(x * .5, z * .5 + 4); p.setY(k, y); for (let j = 0; j < 3; j++) c[k * 3 + j] = mix(W[j], mix(A[j], M[j], q), t); } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, stoff({ flatShading: false })); m.receiveShadow = true; rgrp.add(m);
    const r = zufall(S.seed + 5), art = ['kiefer', 'laubbaum', 'fels'].map(n => { const o = new T.InstancedMesh(modell(n).a, mat, 130); o.count = 0; o.castShadow = true; o.frustumCulled = false; rgrp.add(o); return o; }), frei = (x, z) => Math.hypot(x - RM, z - RM) > 2.8 && S.doerfer.every(d => { const [a, b] = rort(d); return Math.hypot(a - x, b - z) > 2.4; });
    for (let k = 0; k < 520; k++) { const x = RM + (r() - .5) * 40, z = RM + (r() - .5) * 40, y = rh(x, z), q = r() * 2.2 | 0; if (y < .5 || rausch(x * .3 + 9, z * .3) < .45 || !frei(x, z)) continue; const o = art[q]; if (o.count >= 130) continue; D.position.set(x, y - .04, z); D.rotation.set(0, r() * 6, 0); D.scale.setScalar(.8 + r() * .5); D.updateMatrix(); o.setMatrixAt(o.count++, D.matrix); }
    const weg = new T.InstancedMesh(new T.CylinderGeometry(.13, .13, .05, 8), new T.MeshStandardMaterial({ color: '#e8d6a4', roughness: 1 }), 400); let n = 0; weg.frustumCulled = false; for (const d of S.doerfer) for (let k = 3; k < 29 && n < 400; k++) { const [x, z] = bahn(d, k / 32); D.position.set(x, rh(x, z) + .05, z); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); weg.setMatrixAt(n++, D.matrix); } weg.count = n; rgrp.add(weg);
    rgrp.orte = S.doerfer.concat([null]).map(() => { const o = new T.Group(); rgrp.add(o); return o; }); rgrp.ring = new T.Mesh(new T.RingGeometry(1.75, 1.95, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#f0a04b', depthTest: false, transparent: true })); rgrp.ring.renderOrder = 5; rgrp.add(rgrp.ring); heere.length = 0;
  }
  function bahn(d, u) { const [x, z] = rort(d), cx = (RM + x) / 2 + d.y * 1.6, cz = (RM + z) / 2 - d.x * 1.6, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return [a * RM + b * cx + c * x, a * RM + b * cz + c * z]; }
  function regionBild(wahl) {
    S.doerfer.concat([null]).forEach((d, i) => { const o = rgrp.orte[i], e = d ? d.e : S.f[S.kern].e, art = 'kern' + e; if (o.art !== art) { o.clear(); const m = modell(art), k = new T.Mesh(m.a, mat); k.castShadow = k.receiveShadow = true; o.add(k); if (m.f) o.add(new T.Mesh(m.f, fmat)); o.art = art; } const [x, z] = d ? rort(d) : [RM, RM]; o.position.set(x, rh(x, z), z); o.scale.setScalar(d ? 1.05 : 1.45); });
    rgrp.ring.visible = wahl >= 0; if (wahl >= 0) { const [x, z] = rort(S.doerfer[wahl]); rgrp.ring.position.set(x, rh(x, z) + .2, z); }
    while (heere.length < S.zuege.length) { const m = new T.Mesh(modell('heer').a, stoff()); m.castShadow = true; m.scale.setScalar(1.5); rgrp.add(m); heere.push(m); }
    heere.forEach((m, k) => { const q = S.zuege[k]; m.visible = !!q; if (!q) return; let u = 1 - q.rest / q.ges; const hin = q.meins && q.hin; if (!hin) u = 1 - u; const [x, z] = bahn(S.doerfer[q.d], u), [x2, z2] = bahn(S.doerfer[q.d], u + (hin ? .02 : -.02)); m.position.set(x, rh(x, z) + .03, z); m.rotation.y = Math.atan2(x2 - x, z2 - z); m.material.color.set(q.meins ? '#6fb2ff' : '#ff5a48'); });
  }

  // ---- Kamera
  const blick = { x: RM, y: RM, d: 24, w: .5, zx: RM, zy: RM, zd: 24, zw: .5, h: 1, ab: 0, zab: 0 }, rb = { ...blick, w: .08, zw: .08 }; let region = false; const v3 = new T.Vector3();
  const akt = () => region ? rb : blick;
  const boxH = (x, z) => region ? Math.max(0, rh(x, z)) : hoehe(kl(x, .1, B - .1), kl(z, .1, B - .1));
  function kamera(dt) {
    const k = akt(), f = Math.min(1, dt * 9); for (const n of ['x', 'y', 'd', 'w', 'ab']) k[n] += (k['z' + n] - k[n]) * f; const nei = mix(.66, 1.0, kl((k.d - 9) / 32)); k.h += (boxH(k.x, k.y) - k.h) * Math.min(1, dt * 5);
    cam.position.set(k.x + Math.sin(k.w) * Math.cos(nei) * k.d, k.h + Math.sin(nei) * k.d, k.y + Math.cos(k.w) * Math.cos(nei) * k.d); cam.lookAt(k.x, k.h + .3, k.y); cam.setViewOffset(innerWidth, innerHeight, 0, k.ab, innerWidth, innerHeight); cam.updateMatrixWorld();
    const s = region ? rs : sc, l = s.licht, q = kl(k.d * .85, 12, 30); l.position.set(k.x - 16, 26, k.y + 9); l.target.position.set(k.x, 0, k.y); const c = l.shadow.camera; if (Math.abs(c.right - q) > .6) { c.left = -q; c.right = q; c.top = q; c.bottom = -q; c.near = 1; c.far = 75; c.updateProjectionMatrix(); } s.fog.near = 30 + k.d; s.fog.far = 95 + k.d * 1.6;
  }
  const strahlR = new T.Raycaster(); const strahl = (px, py) => { strahlR.setFromCamera(new T.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), cam); return strahlR.ray; };
  return {
    ren, blick, el, hoehe, welle, Z, akt, rort, stufeH, get region() { return region; }, zeigeRegion(an) { if (an && !region) { rb.d = rb.zd = innerWidth < innerHeight ? 88 : 46; rb.x = rb.zx = rb.y = rb.zy = RM; } region = an; if (an) regionBauen(); },
    neu(s) { S = s; region = false; rSeed = null; for (const [, o] of haus) dyn.remove(o); haus.clear(); menschen.length = 0; for (let i = 0; i < N * N; i++) eh[i] = S.f[i].e; boden(); this.frisch(); const x = (X(S.kern) + .5) * Z, y = (Y(S.kern) + .5) * Z; Object.assign(blick, { x, y, zx: x, zy: y, h: stufeH(S.f[S.kern].e) }); },
    frisch() { pflanzen(); haeuser(); rissBild(); bewegt = true; },
    marken(fn) { for (let i = 0; i < N * N; i++) { const m = fn(i); if (m) { FQ.set(m[0]); md[i * 4] = FQ.r * 255; md[i * 4 + 1] = FQ.g * 255; md[i * 4 + 2] = FQ.b * 255; md[i * 4 + 3] = m[1] * 255; } else md[i * 4 + 3] = 0; } mtex.needsUpdate = true; },
    gitter(an) { U.uGitter.value = an ? 1 : 0; },
    groesse() { ren.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = innerWidth < innerHeight ? 42 : 32; cam.updateProjectionMatrix(); },
    groeber() { if (px <= 1) return; px = Math.max(1, px - .25); ren.setPixelRatio(px); },
    treffer(px, py) { const { origin: o, direction: d } = strahl(px, py); for (let t = 3; t < 160; t += .12) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < -.2) return -1; if (x < 0 || z < 0 || x >= B || z >= B || y > 7) continue; const i = (z / Z | 0) * N + (x / Z | 0), b = S.f[i].b; if (y <= hoehe(x, z) || (b?.l && y < stufeH(eh[i]) + 1.1 && Math.abs(x / Z % 1 - .5) < .4 && Math.abs(z / Z % 1 - .5) < .4)) return i; } return -1; },
    dorfTreffer(px, py) { let best = -1, w = 46; S.doerfer.forEach((d, i) => { const [x, z] = rort(d), [a, b] = this.schirm(x, rh(x, z) + .7, z), r = Math.hypot(a - px, b - py); if (r < w) { w = r; best = i; } }); return best; },
    schirm(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z < 1]; },
    feldPunkt: (i, hoch = 0) => [(X(i) + .5) * Z, stufeH(eh[i]) + hoch, (Y(i) + .5) * Z], dorfPunkt: d => { const [x, z] = d ? rort(d) : [RM, RM]; return [x, rh(x, z), z]; },
    ebene(px, py) { const { origin: o, direction: d } = strahl(px, py), t = (akt().h - o.y) / d.y; return [o.x + d.x * t, o.z + d.z * t]; },
    bild(dt, wahlDorf, platz, ruhig) {
      zeit += dt; U.uZeit.value = ruhig ? 0 : zeit; wt.offset.set(zeit * .004, zeit * .003); kamera(dt || .016);
      if (region) { regionBild(wahlDorf); if (grob) ren.shadowMap.needsUpdate = bz++ % 3 === 0; ren.render(rs, cam); return; }
      let an = false; for (let i = 0; i < N * N; i++) { const z = S.f[i].e, d = z - eh[i]; if (d) { an = true; eh[i] = Math.abs(d) < .012 ? z : eh[i] + d * Math.min(1, dt * 5); } } if (an || bewegt) { boden(); if (an) { pflanzen(); haeuser(); rissBild(); } bewegt = an; }
      for (const [i, o] of haus) { o.pop = Math.min(1, o.pop + dt * 2.6); const p = 1 + .12 * Math.sin(o.pop * PI); o.scale.set(o.gr, o.gr * p, o.gr); if (!ruhig && o.rauch && o.eff && Math.random() < dt * 1.1) { const [x, y, z] = o.rauch; puff(o.position.x + x * o.gr, o.position.y + y * o.gr, o.position.z + z * o.gr, o.blau ? .8 : .6, o.blau ? '#8fc4ff' : '#efeae2', o.blau ? .8 : .55); } }
      if (!ruhig) for (const t of tiere) { const a = t.ry + Math.sin(zeit * .13 + t.i) * 1.2, r = .28 * Math.sin(zeit * .21 + t.i); const x = t.x + Math.cos(a) * r, z = t.z - Math.sin(a) * r; D.position.set(x, hoehe(x, z) - .02, z); D.rotation.set(Math.sin(zeit * 2 + t.i) * .03, a, 0); D.scale.setScalar(t.s); D.updateMatrix(); t.o.setMatrixAt(t.j, D.matrix); t.o.instanceMatrix.needsUpdate = true; }
      leute(ruhig ? 0 : dt, platz); rissM.material.color.setScalar(ruhig ? 1 : .8 + .4 * Math.sin(zeit * 9)).multiply(FQ.set('#8fdcff'));
      for (const s of rauch) { if (!s.visible) continue; s.l += dt; const k = s.l / s.m; if (k >= 1) { s.visible = false; continue; } s.position.y += dt * .5; s.position.x += dt * .22; const g = s.gr * (.45 + k * 1.5); s.scale.set(g, g, 1); s.material.opacity = s.o * Math.min(1, k * 6) * (1 - k); }
      for (let k = ringe.length - 1; k >= 0; k--) { const r = ringe[k]; r.t += dt * 1.1; if (r.t >= 1) { sc.remove(r); r.geometry.dispose(); r.material.dispose(); ringe.splice(k, 1); continue; } r.scale.setScalar(.6 + 2.2 * (1 - (1 - r.t) ** 2)); r.material.opacity = 1 - r.t; }
      if (grob) ren.shadowMap.needsUpdate = bz++ % 3 === 0; ren.render(sc, cam);
    },
  };
}
// Kleine Bilder der Gebäude für die Bauliste, einmal gerendert
let klein = null;
export function bilder(namen) {
  if (klein) return klein; klein = {}; try {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setSize(150, 130); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; const s = new T.Scene(), c = new T.PerspectiveCamera(26, 150 / 130, .1, 50), l = new T.DirectionalLight('#fff0d6', 3); l.position.set(-4, 7, 5); s.add(l, new T.HemisphereLight('#dfeaf2', '#8a7a5c', 1.9)); c.position.set(2.7, 3.2, 5.2); c.lookAt(0, .55, 0); const m = stoff(), f = new T.MeshStandardMaterial({ color: '#4a6072', emissive: '#ffbf66', emissiveIntensity: .3 });
    for (const n of namen) { const g = new T.Group(), q = modell(n); g.add(new T.Mesh(q.a, m)); if (q.f) g.add(new T.Mesh(q.f, f)); s.add(g); r.render(s, c); klein[n] = r.domElement.toDataURL(); s.remove(g); } r.dispose(); r.forceContextLoss();
  } catch { } return klein;
}
