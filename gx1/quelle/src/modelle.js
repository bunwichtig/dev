// 3D-Modelle aus einfachen Körpern mit Eckfarben. Baukasten übernommen aus G3 (Fester Boden).
// Maßstab: ein Feld ist 2,4 breit. y = 0 ist der Boden, vorne ist +z.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { T }; const PI = Math.PI;
export const GLSL = `varying vec3 vW;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const WELT = `#include <project_vertex>
 vec4 wp=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 #endif
 vW=(modelMatrix*wp).xyz;`;
export function stoff(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, flatShading: true, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', WELT);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <color_fragment>', `#include <color_fragment>
 diffuseColor.rgb*=.74+.3*n3(vW*vec3(7.,16.,7.))+.22*n3(vW*31.);`);
  };
  m.customProgramCacheKey = () => 'ding'; return m;
}

let zs = 1; const z = (a = 1, b = 0) => { zs = (zs * 16807) % 2147483647; return b + zs / 2147483647 * (a - b); }; const saat = s => { zs = (s * 7919 + 13) % 2147483646 + 1; };
const F = new T.Color();
class Bau {
  constructor() { this.g = []; this.f = []; }
  dazu(g, farbe, x = 0, y = 0, zz = 0, rx = 0, ry = 0, rz = 0, streu = .08) {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, zz), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    F.set(farbe).multiplyScalar(1 + z(streu, -streu)); const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = F.r; c[i * 3 + 1] = F.g; c[i * 3 + 2] = F.b; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); this.g.push(g); return this;
  }
  kasten(b, h, t, farbe, x, y, zz, rx, ry, rz, s) { return this.dazu(new T.BoxGeometry(b, h, t), farbe, x, y, zz, rx, ry, rz, s); }
  stamm(r, l, farbe, x, y, zz, achse = 'x', s = .12) { return this.dazu(new T.CylinderGeometry(r, r * 1.06, l, 7), farbe, x, y, zz, achse == 'z' ? PI / 2 : 0, 0, achse == 'x' ? PI / 2 : 0, s); }
  walze(r, r2, h, n, farbe, x, y, zz, s) { return this.dazu(new T.CylinderGeometry(r, r2, h, n), farbe, x, y + h / 2, zz, 0, 0, 0, s); }
  kegel(r, h, n, farbe, x, y, zz, s) { return this.dazu(new T.ConeGeometry(r, h, n), farbe, x, y + h / 2, zz, 0, n == 4 ? PI / 4 : 0, 0, s); }
  kugel(r, farbe, x, y, zz, sx = 1, sy = 1, sz = 1, d = 1) { return this.dazu(new T.IcosahedronGeometry(r, d).scale(sx, sy, sz), farbe, x, y, zz); }
  stein(r, farbe, x, y, zz) { return this.dazu(new T.DodecahedronGeometry(r, 0), farbe, x, y, zz, z(3), z(3), z(3), .14); }
  fenster(x, y, zz, ry = 0, b = .17, h = .19) { const g = new T.PlaneGeometry(b, h).toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x + Math.sin(ry) * .012, y, zz + Math.cos(ry) * .012)); this.f.push(g); return this; }
  fertig() { const a = mergeGeometries(this.g); a.computeVertexNormals(); return { a, f: this.f.length ? mergeGeometries(this.f) : null }; }
}
const REET = ['#b0935a', '#9d824d', '#bd9f64'], STEIN = '#8b867f', MARMOR = '#ece6d8', ZIEGEL = ['#b5532f', '#a34a2a', '#c05d36'], BACK = '#9c4f3b', SCHIEFER = ['#4d5866', '#434d5a', '#566272'], FELL = ['#a5764c', '#8f6440', '#b48458'], GOLD = '#e8a33d';
function dach(b, w, t, h, y, farbe, lagen = 5, ueber = .12, x = 0, zz = 0, giebel = '#7a5a3f') { // First entlang x
  const hw = t / 2 + ueber, win = Math.atan2(h, hw), lang = Math.hypot(h, hw), d = lang / lagen;
  for (const s of [1, -1]) for (let i = 0; i < lagen; i++) { const m = (i + .5) * d; b.kasten(w + ueber * 2, .06, d * 1.25, farbe[(i + (s > 0 ? 1 : 0)) % farbe.length], x, y + m * Math.sin(win) + .02, zz + s * (hw - m * Math.cos(win)), s * win, 0, 0, .07); }
  b.kasten(w + ueber * 2 + .04, .07, .09, farbe[1], x, y + h + .03, zz);
  const g = new T.Shape([new T.Vector2(-t / 2, 0), new T.Vector2(t / 2, 0), new T.Vector2(0, h * .9)]); for (const s of [1, -1]) b.dazu(new T.ShapeGeometry(g), giebel, x + s * (w / 2), y, zz, 0, s * PI / 2, 0);
}
const wand = (b, w, h, t, f, x = 0, zz = 0, y = 0) => b.kasten(w, h, t, f, x, y + h / 2, zz, 0, 0, 0, .03);
const sockel = (b, w, t, f = '#6d665c', x = 0, zz = 0) => b.kasten(w, .9, t, f, x, -.4, zz);
const tuer = (b, x, zz, ry = 0, h = .36, f = '#4a3222') => b.kasten(.22, h, .05, f, x, h / 2, zz, 0, ry, 0);
const pfosten = (b, x, zz, h, f = '#6b4d33', r = .035) => b.walze(r, r * 1.1, h, 6, f, x, 0, zz);
const saeule = (b, x, zz, h, y = 0, r = .055) => { b.walze(r, r * 1.12, h, 9, MARMOR, x, y, zz, .02); b.kasten(r * 3, .05, r * 3, MARMOR, x, y + h + .015, zz); b.kasten(r * 3, .04, r * 3, MARMOR, x, y + .02, zz); };
const stapel = (b, x, zz, n = 3, l = .6, r = .06) => { for (let j = 0; j < n; j++) for (let i = 0; i < n - j; i++) b.stamm(r, l, i % 2 ? '#8d6845' : '#9b7550', x, r + j * r * 1.75, zz + (i - (n - j - 1) / 2) * r * 2.05); };
const schlot = (b, x, zz, h, r = .1, f = BACK) => { b.walze(r * .8, r * 1.15, h, 10, f, x, 0, zz); b.walze(r * .95, r * .95, .07, 10, '#5a2f25', x, h - .05, zz); };
const fahne = (b, x, y, zz, h, f) => { b.walze(.018, .022, h, 5, '#5a4330', x, y, zz); b.kasten(.34, .2, .015, f, x + .18, y + h - .12, zz); };
const zahnrad = (b, x, y, zz, r, f) => { b.dazu(new T.CylinderGeometry(r, r, .07, 16), f, x, y, zz, PI / 2); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.kasten(r * .3, r * .3, .07, f, x + Math.cos(a) * r, y + Math.sin(a) * r, zz, 0, 0, a, .02); } b.dazu(new T.CylinderGeometry(r * .3, r * .3, .1, 10), '#3b3530', x, y, zz, PI / 2); };
const uhr = (b, x, y, zz, r, ry = 0) => { const s = Math.sin(ry), c = Math.cos(ry), p = (g, f, dx, dy, d) => b.dazu(g, f, x + c * dx + s * d, y + dy, zz - s * dx + c * d, 0, ry, 0, 0); p(new T.CylinderGeometry(r * 1.15, r * 1.15, .04, 18).rotateX(PI / 2), '#8a6a2f', 0, 0, 0); p(new T.CylinderGeometry(r, r, .05, 18).rotateX(PI / 2), '#f6eed8', 0, 0, .01); p(new T.BoxGeometry(r * .14, r * .75, .02), '#1d1a17', 0, r * .33, .045); p(new T.BoxGeometry(r * .6, r * .14, .02), '#1d1a17', r * .27, 0, .045); };
const feuer = (b, x, zz) => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.stein(.07, STEIN, x + Math.cos(a) * .2, .04, zz + Math.sin(a) * .2); } b.kegel(.11, .3, 6, '#ff9a3c', x, .03, zz); b.kegel(.07, .2, 6, '#ffd45e', x + .03, .05, zz + .05); };
const zelt = (b, x, zz, r, h, f) => { for (let i = 0; i < 8; i++) b.dazu(new T.ConeGeometry(r, h, 1, 1, true, i / 8 * PI * 2, PI / 4), f[i % f.length], x, h / 2, zz, 0, 0, 0, .05); for (let i = 0; i < 3; i++) b.dazu(new T.CylinderGeometry(.015, .015, .3, 5), '#6b4d33', x + (i - 1) * .04, h + .05, zz, 0, 0, (i - 1) * .4); b.kasten(.2, h * .42, .05, '#2c1e16', x, h * .2, zz + r * .8, -Math.atan2(r, h), 0, 0); };
const kiste = (b, x, zz, s = .2, f = '#8d6845') => b.kasten(s, s, s, f, x, s / 2, zz, 0, z(1), 0);

const M = {
  haus0(b) { b.kugel(.75, '#7b8177', -.1, .1, -.1, 1.1, .95, .9); b.kugel(.45, '#6d736a', .5, .1, .1); b.kugel(.32, '#17120f', -.05, .12, .42, 1, 1.05, .8); b.stein(.13, STEIN, -.4, .05, .7); b.stein(.12, STEIN, .32, .05, .68); feuer(b, .65, .72); return { rauch: [.65, .4, .72] }; },
  haus1(b) { zelt(b, -.35, -.2, .55, .95, FELL); zelt(b, .55, .25, .42, .75, FELL); feuer(b, -.2, .72); return { rauch: [-.2, .4, .72] }; },
  haus2(b) { sockel(b, 1.75, 1.35, '#cfc5ae'); wand(b, 1.5, .55, .75, '#f1ebdc', 0, -.2); dach(b, 1.5, .75, .3, .55, ZIEGEL, 4, .1, 0, -.2, '#f1ebdc'); b.kasten(1.6, .05, .46, ZIEGEL[1], 0, .52, .36, .22, 0, 0); for (const x of [-.68, -.34, .34, .68]) saeule(b, x, .5, .4); tuer(b, 0, .19); b.fenster(-.45, .32, .176); b.fenster(.45, .32, .176); b.walze(.09, .06, .2, 8, '#b5643c', .75, 0, .68); },
  haus3(b) {
    sockel(b, 1.35, 1.15); wand(b, 1.2, .62, .95, '#efe4cb'); dach(b, 1.2, .95, .75, .62, ['#8b4632', '#7c3e2c', '#96503a'], 6, .12, 0, 0, '#efe4cb'); const h = '#4a3323';
    for (const x of [-.6, -.2, .2, .6]) b.kasten(.05, .62, .05, h, x, .31, .48); for (const y of [.33, .6]) b.kasten(1.24, .05, .05, h, 0, y, .48); b.kasten(.05, .42, .04, h, -.4, .16, .485, 0, 0, .8); b.kasten(.05, .42, .04, h, .4, .16, .485, 0, 0, -.8);
    tuer(b, 0, .49); b.fenster(-.4, .46, .478, 0, .15, .15); b.fenster(.4, .46, .478, 0, .15, .15); b.fenster(.602, .4, 0, PI / 2); b.kasten(.18, .5, .18, STEIN, -.35, 1.25, -.2); stapel(b, .3, -.65, 3, .5); return { rauch: [-.35, 1.55, -.2] };
  },
  haus4(b) { sockel(b, 1.75, 1.05, '#55505a'); for (let i = 0; i < 3; i++) { const x = (i - 1) * .55; wand(b, .53, .95, .85, i % 2 ? '#a85a44' : BACK, x); dach(b, .53, .85, .32, .95, SCHIEFER, 3, .02, x, 0, BACK); tuer(b, x - .12, .43, 0, .34, ['#2f4b5e', '#4d2f2a', '#36523b'][i]); b.fenster(x + .12, .3, .426, 0, .13, .2); b.fenster(x - .12, .7, .426, 0, .13, .2); b.fenster(x + .12, .7, .426, 0, .13, .2); b.kasten(.15, .4, .15, '#7a3c2d', x + .15, 1.35, 0); } return { rauch: [.7, 1.6, 0] }; },
  kern0(b) { b.kugel(.9, '#5b6b4a', 0, -.1, 0, 1.1, .7, 1); feuer(b, 0, .95); fahne(b, 0, .4, 0, 1, GOLD); },
  kern1(b) { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .3; b.kasten(.24, .85 + z(.25), .18, '#9d978d', Math.cos(a) * .92, .42, Math.sin(a) * .92, 0, -a + PI / 2, z(.08, -.08)); } zelt(b, 0, -.05, .62, 1.2, REET); feuer(b, 0, .72); fahne(b, .35, 0, -.4, 1.9, GOLD); return { rauch: [0, .4, .72] }; },
  kern2(b) { sockel(b, 2.05, 1.7, '#d8cfb9'); b.kasten(1.95, .1, 1.6, MARMOR, 0, .08, 0); b.kasten(1.8, .1, 1.45, MARMOR, 0, .17, 0); wand(b, 1.1, .72, .8, '#e6dcc6', 0, 0, .2); for (const x of [-.75, -.45, -.15, .15, .45, .75]) for (const q of [-.58, .58]) saeule(b, x, q, .72, .22); for (const q of [-.2, .2]) for (const x of [-.75, .75]) saeule(b, x, q, .72, .22); b.kasten(1.8, .1, 1.4, MARMOR, 0, 1.04, 0); dach(b, 1.75, 1.35, .42, 1.09, ZIEGEL, 4, .06, 0, 0, MARMOR); tuer(b, 0, .41, 0, .6); fahne(b, .9, 1.1, 0, .8, GOLD); },
  kern3(b) { sockel(b, 1.95, 1.4); wand(b, 1.15, .85, 1, '#cfc4ad', .32); dach(b, 1.15, 1, .75, .85, SCHIEFER, 6, .1, .32, 0, '#cfc4ad'); wand(b, .62, 1.75, .62, '#c2b69e', -.58); b.kegel(.56, .85, 4, SCHIEFER[1], -.58, 1.73, 0); b.kasten(.72, .07, .72, '#a89c86', -.58, 1.74, 0); uhr(b, -.58, 1.35, .33, .19); b.fenster(-.58, .8, .311, 0, .12, .28); for (const x of [.05, .35, .65]) b.fenster(x, .5, .501, 0, .14, .32); tuer(b, -.58, .32, 0, .42); fahne(b, -.58, 2.5, 0, .5, GOLD); },
  kern4(b) { sockel(b, 2.1, 1.4, '#55505a'); wand(b, 1.95, .8, 1, BACK); dach(b, 1.95, 1, .4, .8, SCHIEFER, 4, .08, 0, 0, BACK); for (const x of [-.75, -.45, .45, .75]) b.fenster(x, .42, .501, 0, .18, .42); wand(b, .55, 1.9, .55, '#a85a44', 0, .3); b.kasten(.65, .08, .65, '#d9cdb4', 0, 1.9, .3); b.kegel(.45, .6, 4, SCHIEFER[1], 0, 1.92, .3); uhr(b, 0, 1.55, .59, .2); uhr(b, .285, 1.55, .3, .2, PI / 2); tuer(b, 0, .59, 0, .45); schlot(b, .75, -.55, 1.7, .1); fahne(b, 0, 2.4, .3, .5, GOLD); return { rauch: [.75, 1.8, -.55] }; },
  holz(b) { b.walze(.5, .62, .28, 12, '#6f4f35', .45, 0, -.35); b.walze(.44, .44, .03, 12, '#d6b27c', .45, .27, -.35); b.walze(.25, .25, .012, 12, '#bd955f', .45, .3, -.35); b.kasten(.04, .6, .04, '#a8834f', .55, .55, -.35, 0, 0, .6); b.kasten(.2, .12, .03, '#b9c0c4', .39, .78, -.35, 0, 0, .6); stapel(b, -.45, .45, 4, 1, .1); for (let i = 0; i < 3; i++) b.stamm(.11, .9, '#9b7550', .6, .11 + (i == 2 ? .19 : 0), .55 + (i == 2 ? .11 : i * .23)); for (const x of [-.95, -.2]) for (const q of [-.8, -.25]) pfosten(b, x, q, q < -.5 ? .95 : .72); b.kasten(1, .06, .8, REET[0], -.58, .86, -.52, .33, 0, 0); },
  jagd(b) { zelt(b, -.45, -.25, .65, 1.15, FELL); for (const x of [.3, .95]) pfosten(b, x, -.35, .85); b.stamm(.03, .8, '#6b4d33', .62, .84, -.35); b.kasten(.48, .55, .03, '#c39367', .62, .5, -.35); for (const x of [.25, .75]) for (const s of [-1, 1]) b.dazu(new T.CylinderGeometry(.02, .02, .5, 5), '#6b4d33', x, .22, .5, s * .3); b.stamm(.02, .65, '#6b4d33', .5, .43, .5); b.kugel(.12, '#8d3f2c', .5, .43, .5, 1.6, .8, .8); feuer(b, .5, .5); return { rauch: [.5, .6, .5] }; },
  grube(b) { b.walze(.95, 1.05, .16, 14, '#8a7048', 0, 0, 0); b.walze(.72, .72, .02, 14, '#4c3b2a', 0, .155, 0); b.walze(.5, .5, .02, 12, '#2f251d', .05, .17, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.stein(z(.17, .09), i % 2 ? '#3f4654' : '#565e6e', Math.cos(a) * .85, .18, Math.sin(a) * .85); } for (let i = 0; i < 6; i++) b.stein(.15, '#39404e', .5 + (i % 3) * .18, .2 + (i / 3 | 0) * .16, .55); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .5; b.dazu(new T.CylinderGeometry(.03, .035, 1.5, 6), '#6b4d33', Math.cos(a) * .3, .75, Math.sin(a) * .3, Math.sin(a) * -.4, 0, Math.cos(a) * .4); } b.walze(.012, .012, .7, 4, '#d1bf93', 0, .7, 0); b.kasten(.24, .2, .24, '#7d5a3c', 0, .62, 0); },
  bruch(b) { const k = (x, y, q, f = MARMOR) => b.kasten(.49, .39, .49, f, x, y, q, 0, 0, 0, .06); for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) k(-.8 + j * .5, .2 + i * .4, -.65); for (let j = 0; j < 2; j++) k(-.8, .2 + j * .4, -.15); for (const [x, y, q] of [[.1, .13, .6], [.5, .13, .55], [.3, .39, .58]]) b.kasten(.36, .25, .3, '#f7f3ea', x, y, q, 0, z(.2), 0, .02); b.stamm(.13, .8, '#f7f3ea', -.55, .13, .7); for (const x of [.45, 1]) pfosten(b, x, .05, 1.2); b.stamm(.04, .8, '#6b4d33', .72, 1.2, .05); b.walze(.012, .012, .5, 4, '#d1bf93', .72, .68, .05); b.kasten(.24, .2, .24, '#f7f3ea', .72, .58, .05); },
  werk(b) { sockel(b, 1.95, 1.4, '#cfc5ae'); wand(b, .95, .6, .85, '#efe6d2', -.42, -.15); dach(b, .95, .85, .32, .6, ZIEGEL, 4, .08, -.42, -.15, '#efe6d2'); tuer(b, -.42, .29); b.fenster(-.7, .35, .276); b.kugel(.42, '#b5714a', .58, .18, -.05, 1, 1.05, 1, 2); b.walze(.11, .15, .5, 9, '#a5623e', .58, .5, -.1); b.kugel(.17, '#ff9a3c', .58, .16, .26); const g = ['#58b3b0', '#3f8fb0', '#7fc6a4']; for (let i = 0; i < 5; i++) { const x = -.75 + i * .2, q = .52 + (i % 2) * .1; b.walze(.05, .08, .16, 8, g[i % 3], x, .05, q); b.walze(.02, .03, .09, 6, g[i % 3], x, .21, q); } return { rauch: [.58, 1.05, -.1] }; },
  hof(b) { for (let i = 0; i < 5; i++) { b.kasten(.95, .08, .2, '#6b4a2b', .55, .03, -.75 + i * .38); for (let j = 0; j < 7; j++) b.kegel(.055, .3, 4, i % 2 ? '#dcb544' : '#c9a033', .15 + j * .135, .05, -.75 + i * .38); } const w = '#efe4cb'; wand(b, .85, .6, 1.1, '#a5473a', -.55, -.15); dach(b, .85, 1.1, .55, .6, ['#5b4636', '#4e3c2e', '#66503e'], 5, .1, -.55, -.15, '#a5473a'); b.kasten(.4, .45, .04, w, -.55, .22, .42); b.kasten(.36, .41, .05, '#7c332a', -.55, .22, .425); for (const s of [1, -1]) b.kasten(.04, .52, .06, w, -.55, .22, .43, 0, 0, s * .8); for (const x of [-.8, -.35]) b.dazu(new T.CylinderGeometry(.17, .17, .22, 10), '#dcb544', x, .17, .82, 0, x, PI / 2); },
  labor(b) { sockel(b, 1.2, 1.2); b.walze(.52, .6, 1.5, 10, '#c5baa4', -.2, 0, -.1); b.walze(.62, .55, .1, 10, '#a89c86', -.2, 1.45, -.1); b.kegel(.68, .95, 10, '#3d7a72', -.2, 1.53, -.1); for (const y of [.55, 1.1]) for (const a of [0, .9, -.9]) b.fenster(-.2 + Math.sin(a) * .57, y, -.1 + Math.cos(a) * .57, a, .14, .26); tuer(b, -.2, .5, 0, .4); b.kasten(.7, .06, .4, '#7d5a3c', .7, .38, .35); for (const x of [.42, .98]) b.kasten(.05, .36, .35, '#6b4d33', x, .18, .35); b.kugel(.13, '#8e5fc0', .55, .53, .35); b.walze(.03, .04, .16, 7, '#c9b6e6', .55, .62, .35); b.kugel(.1, '#53b57e', .85, .5, .4); b.walze(.025, .03, .12, 7, '#bfe6cf', .85, .57, .4); b.kugel(.1, '#e8c65a', -.2, 2.5, -.1); },
  zeitwerk(b) { sockel(b, 2.05, 1.5, '#4d4853'); wand(b, 1, .85, 1.15, BACK, .42, -.1); for (let i = 0; i < 3; i++) { b.kasten(.36, .05, 1.2, SCHIEFER[i], .1 + i * .33, .98, -.1, 0, 0, .45); b.kasten(.03, .2, 1.12, '#efd58a', .24 + i * .33, .94, -.1); } wand(b, .82, 1.45, .82, '#5f5a72', -.55, .05); b.kasten(.92, .09, .92, '#c69a3f', -.55, 1.47, .05); b.kegel(.62, .45, 4, '#3c4257', -.55, 1.5, .05); uhr(b, -.55, .98, .48, .3); zahnrad(b, .2, .35, .6, .26, '#c69a3f'); zahnrad(b, .62, .5, .6, .18, '#4a8fd8'); schlot(b, .5, -.6, 2, .13); schlot(b, .88, -.5, 1.65, .11); return { rauch: [.5, 2.1, -.6], blau: 1 }; },
  speicher(b) { for (const [x, q, h] of [[-.5, -.3, 1], [.5, -.35, 1.2], [0, .45, .8]]) { b.walze(.42, .42, h, 12, '#cda873', x, 0, q); for (let k = 1; k < 4; k++) b.walze(.435, .435, .04, 12, '#8d6845', x, h * k / 4, q); b.kegel(.55, .45, 12, REET[1], x, h, q); } tuer(b, 0, .87); kiste(b, .6, .65); kiste(b, .85, .5, .16); b.kugel(.14, '#c9b182', -.55, .1, .6); },
  markt(b) { for (const [x, q, f] of [[-.5, -.35, '#c23f36'], [.55, -.3, '#2f77b5'], [-.05, .55, '#d99a2b']]) { for (const p of [-.35, .35]) { pfosten(b, x + p, q - .22, .85); pfosten(b, x + p, q + .22, .68); } for (let i = 0; i < 6; i++) b.kasten(.145, .04, .72, i % 2 ? '#f4eddc' : f, x - .36 + i * .145, .78, q, .3, 0, 0, .02); b.kasten(.72, .3, .3, '#8d6845', x, .15, q + .05); for (let i = 0; i < 5; i++) b.kugel(.065, ['#d9722e', '#7da23e', '#e3c367', '#b8443f'][i % 4], x - .26 + i * .13, .34, q + .08); } },
  burg(b) {
    sockel(b, 2.15, 2.1); const s = '#b3ab9d';
    for (const e of [-1, 1]) { b.kasten(1.7, .7, .16, s, 0, .35, e * .85); b.kasten(.16, .7, 1.7, s, e * .85, .35, 0); for (let i = 0; i < 6; i++) { b.kasten(.14, .11, .17, s, -.6 + i * .24, .75, e * .85); b.kasten(.17, .11, .14, s, e * .85, .75, -.6 + i * .24); } }
    for (const x of [-.85, .85]) for (const q of [-.85, .85]) { b.walze(.23, .26, 1.1, 9, '#bfb6a6', x, 0, q); b.kegel(.31, .5, 9, '#9c3f30', x, 1.1, q); }
    wand(b, .85, 1.6, .75, '#c2b9a9', 0, -.2); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { b.kasten(.12, .12, .1, s, -.36 + i * .24, 1.65, -.2 + e * .33); b.kasten(.1, .12, .1, s, e * .38, 1.65, -.45 + i * .17); }
    b.fenster(0, 1.1, .176, 0, .1, .24); b.fenster(-.25, .9, .176, 0, .1, .2); b.fenster(.25, .9, .176, 0, .1, .2); b.kasten(.4, .5, .2, '#3d2a1b', 0, .25, .86); fahne(b, 0, 1.6, -.2, .8, GOLD);
  },
  kaserne(b) { for (const x of [-.6, .15]) { dach(b, .62, .7, .7, .02, ['#d8cba8', '#c9bb95'], 3, .02, x, -.4, '#c2b48f'); b.kasten(.03, .5, .22, '#2c1e16', x + .325, .24, -.4); } fahne(b, .8, 0, -.5, 1.6, '#b3362c'); for (const x of [-.75, -.25]) { pfosten(b, x, .6, .55); b.kasten(.36, .05, .05, '#6b4d33', x, .42, .6); b.kugel(.09, '#c9b182', x, .62, .6); b.dazu(new T.CylinderGeometry(.15, .15, .03, 12), '#b3362c', x, .32, .65, PI / 2); } for (let i = 0; i < 4; i++) { b.dazu(new T.CylinderGeometry(.012, .012, 1, 5), '#8d6845', .5 + i * .12, .48, .55, -.18); b.kegel(.035, .12, 5, '#c5ccd0', .5 + i * .12, .95, .46); } b.stamm(.03, .55, '#6b4d33', .68, .62, .52); feuer(b, .55, .12); return { rauch: [.55, .4, .12] }; },
  geruest(b) { const h = .8; for (const x of [-h, 0, h]) for (const y of [-h, h]) b.walze(.03, .035, 1.3, 6, '#b08a5a', x, 0, y); for (const y of [.55, 1.1]) for (const q of [-h, h]) { b.stamm(.025, 1.7, '#bd9763', 0, y, q); b.stamm(.025, 1.7, '#bd9763', q, y, 0, 'z'); } b.kasten(1.6, .04, .3, '#c9a673', 0, 1.13, -.7); stapel(b, 0, .1, 3, .8); kiste(b, .5, .5); },
  // Bewuchs
  riese(b) { b.dazu(new T.CylinderGeometry(.09, .2, 1.5, 8), '#5b4331', 0, .75, 0); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = i ? .42 : 0; b.kugel(z(.42, .32), ['#2f6b3a', '#285d33', '#3b7a42'][i % 3], Math.cos(a) * r, 1.55 + (i % 3) * .16, Math.sin(a) * r, 1, .7, 1); } },
  farn(b) { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.dazu(new T.ConeGeometry(.07, .5, 4).rotateX(1).translate(0, .14, .2), i % 2 ? '#4d8f45' : '#3d7a3b', 0, 0, 0, 0, a, 0); } },
  mammut(b) { const f = '#6f4a33'; b.kugel(.42, f, 0, .56, 0, 1.25, 1, .85, 2); b.kugel(.28, '#7c5439', .52, .78, 0, 1, 1.1, .9); b.kugel(.2, '#644230', .42, 1.02, 0); for (const x of [-.3, .28]) for (const q of [.2, -.2]) b.walze(.095, .11, .42, 7, '#5d3d2a', x, 0, q); b.dazu(new T.CylinderGeometry(.05, .085, .55, 7), f, .82, .5, 0, 0, 0, .25); b.dazu(new T.CylinderGeometry(.035, .05, .2, 6), f, .83, .2, 0, 0, 0, -.5); for (const q of [-.13, .13]) { b.dazu(new T.CylinderGeometry(.03, .045, .35, 6), '#f2ead6', .85, .55, q, 0, 0, .9); b.dazu(new T.ConeGeometry(.03, .28, 6), '#f2ead6', 1.06, .56, q, 0, 0, -.5); b.kugel(.13, '#5d3d2a', .44, .82, q * 2, .9, 1.1, .25); } },
  kiefer(b) { b.walze(.04, .07, .6, 6, '#6b4a32', 0, 0, 0); for (let i = 0; i < 4; i++) b.kegel(.42 - i * .08, .5, 8, ['#5f7434', '#53682d', '#6b803b'][i % 3], 0, .35 + i * .3, 0); },
  fels(b) { for (let i = 0; i < 4; i++) b.stein(z(.32, .16), ['#9a8f80', '#877c6e', '#a89d8d'][i % 3], z(.35, -.35), .1, z(.35, -.35)); },
  gras(b) { for (let i = 0; i < 9; i++) { const h = z(.36, .2); b.dazu(new T.ConeGeometry(.02, h, 3), ['#d9b45c', '#c49c45', '#e3c374'][i % 3], z(.2, -.2), h / 2, z(.2, -.2), z(.35, -.35), 0, z(.35, -.35)); } },
  menhir(b) { for (const x of [-.32, .32]) b.kasten(.24, .85, .2, '#a39c90', x, .42, 0, 0, z(.2), z(.06, -.06)); b.kasten(1.05, .2, .26, '#938c80', 0, .92, 0, 0, .05, .03); },
  zypresse(b) { b.walze(.03, .04, .2, 5, '#5b4331', 0, 0, 0); b.kugel(.22, '#3f6340', 0, .75, 0, .8, 2.9, .8); },
  olive(b) { b.dazu(new T.CylinderGeometry(.04, .08, .5, 6), '#7a6650', 0, .25, 0, 0, 0, .12); for (let i = 0; i < 4; i++) { const a = i * 1.7; b.kugel(.24, ['#8fa06b', '#80925d'][i % 2], Math.cos(a) * .2, .62 + (i % 2) * .1, Math.sin(a) * .2, 1, .75, 1); } },
  ruine(b) { saeule(b, -.45, 0, .95, 0, .08); b.walze(.08, .09, .55, 9, MARMOR, 0, 0, -.05); saeule(b, .45, .02, .6, 0, .08); b.stamm(.08, .6, MARMOR, .1, .08, .4); b.kasten(.24, .16, .2, MARMOR, -.35, .08, .4, 0, .5, 0); },
  laubbaum(b) { b.walze(.05, .09, .6, 7, '#6b4d33', 0, 0, 0); for (let i = 0; i < 6; i++) { const a = i * 2.1, r = i ? .25 : 0; b.kugel(z(.34, .26), ['#6fa038', '#5f9030', '#82b045'][i % 3], Math.cos(a) * r, .85 + (i % 3) * .14, Math.sin(a) * r); } },
  acker(b) { for (let i = 0; i < 6; i++) { b.kasten(1.7, .07, .2, '#7a5531', 0, .02, -.7 + i * .28); for (let j = 0; j < 11; j++) b.kegel(.05, .27, 4, i % 2 ? '#e0bb4b' : '#cfa738', -.78 + j * .156, .04, -.7 + i * .28); } },
  schaf(b) { b.kugel(.15, '#f1ece0', 0, .2, 0, 1.4, 1, 1); b.kugel(.07, '#2d2724', .24, .27, 0); for (const p of [-.11, .11]) for (const q of [.07, -.07]) b.walze(.02, .02, .13, 5, '#3a2c22', p, 0, q); },
  fabrik(b) { wand(b, .8, .5, .6, BACK, -.2, 0); for (let i = 0; i < 2; i++) b.kasten(.42, .05, .64, SCHIEFER[i], -.4 + i * .4, .58, 0, 0, 0, .4); schlot(b, .45, 0, 1.3, .1); },
  gleis(b) { for (let i = 0; i < 9; i++) b.kasten(.09, .04, .5, '#4d3a2b', -.96 + i * .24, .02, 0); for (const q of [-.16, .16]) b.kasten(2.1, .05, .04, '#a8adb3', 0, .06, q); b.kasten(.6, .28, .4, '#3e4a58', .3, .27, 0); b.kasten(.52, .1, .32, '#26221f', .3, .42, 0); for (const x of [.12, .48]) for (const q of [-.18, .18]) b.dazu(new T.CylinderGeometry(.08, .08, .04, 10), '#23201e', x, .13, q, PI / 2); },
  kohle(b) { for (let i = 0; i < 9; i++) b.stein(z(.16, .08), i % 2 ? '#2b282c' : '#39353b', z(.3, -.3), .06 + (i > 5 ? .14 : 0), z(.3, -.3)); b.walze(.14, .14, .3, 10, '#7a4a32', .5, 0, .1); b.walze(.14, .14, .3, 10, '#4a5a66', .45, 0, -.25); },
  laterne(b) { b.walze(.02, .035, .85, 6, '#26292e', 0, 0, 0); b.kasten(.13, .16, .13, '#ffd98a', 0, .92, 0); b.kegel(.12, .1, 4, '#26292e', 0, 1, 0); },
  mensch(b) { b.walze(.045, .13, .32, 8, '#ffffff', 0, .06, 0, 0); b.dazu(new T.ConeGeometry(.085, .14, 8), '#dddddd', 0, .54, 0); b.kugel(.07, '#e5b891', 0, .45, .03); },
  heer(b) { for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * .3, q = (i / 3 | 0) * .35 - .2; b.walze(.05, .12, .32, 7, '#ffffff', x, .03, q, 0); b.kugel(.075, '#e5b891', x, .42, q); b.walze(.01, .01, .6, 4, '#6b4d33', x + .13, .1, q); } b.walze(.02, .02, 1.3, 5, '#5a4330', 0, 0, .3); b.kasten(.5, .3, .02, '#ffffff', .27, 1.13, .3); },
};
const fertig = {};
export function modell(n) { if (fertig[n]) return fertig[n]; let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 99991; saat(h); const b = new Bau(), e = M[n](b) || {}; return fertig[n] = Object.assign(b.fertig(), e); }
export const modellVon = (t, e) => t === 'haus' || t === 'kern' ? t + e : t;
