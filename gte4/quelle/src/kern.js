// Rechenkern ohne Grafik: Welt, Leute, Wege, Wirtschaft, Jahr, Dorfrat. Läuft im Browser und in Node.
import { TAG, JAHR, KARTE, ZELLE, N, WARE, ESSEN, RANG, BAU, HINTERHOF, FRUCHT, AMT, AMT_PAUSE, RATION, STUFE, OMEN, WETTER, RAT, VOR, NACH, GERICHT, SCHONUNG, FUND, SELTEN, SUCHE, MOND, HAIN, GABE } from './daten.js';

export const VERSION = 3, SCHRITT = .25;
const klemm = (v, a, b) => v < a ? a : v > b ? b : v, abst = (a, b, c, d) => Math.hypot(a - c, b - d);
export const zelle = (x, z) => klemm(x / ZELLE | 0, 0, N - 1) + N * klemm(z / ZELLE | 0, 0, N - 1);

/* ---------- Zufall und Rauschen (ganzzahlig, damit alle Mitspieler dieselbe Welt bekommen) ---------- */
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function rausch(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
}
const fbm = (x, y, s, o = 4) => { let r = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { r += a * rausch(x * f, y * f, s + i * 17); a *= .5; f *= 2.03; } return r / (1 - Math.pow(.5, o)); };

/* ---------- Welt aus dem Saatkorn (wird nie gespeichert, nur der Seed) ---------- */
export function welt(seed) {
  const W = { seed }, p1 = hash(1, 2, seed) * 400, start = W.start = { x: KARTE * .36, z: KARTE * .5 };
  // Flusslauf aus Rauschen statt sin(): in jedem Browser gleich
  const lauf = new Float32Array(N + 1); for (let j = 0; j <= N; j++) lauf[j] = KARTE * .62 + (fbm((j * ZELLE + p1) / 75, 3.3, seed + 5, 2) - .5) * 110;
  W.flussX = z => { const j = klemm(z / ZELLE, 0, N - .001), i = j | 0; return lauf[i] + (lauf[Math.min(N, i + 1)] - lauf[i]) * (j - i); };
  W.breite = z => 7 + 3 * rausch(z / 30, 7.7, seed + 9);
  W.uferAbst = (x, z) => Math.abs(x - W.flussX(z)) - W.breite(z);       // <0 im Wasser
  W.hoehe = (x, z) => {
    const u = W.uferAbst(x, z), rand = Math.max(0, Math.max(Math.abs(x - KARTE / 2), Math.abs(z - KARTE / 2)) - KARTE * .36) / 60;
    const h = (fbm(x / 95, z / 95, seed + 2) - .35) * 22 + fbm(x / 22, z / 22, seed + 3, 3) * 2.4 + rand * rand * 16;
    const nah = klemm(1 - abst(x, z, start.x, start.z) / 60, 0, 1), tal = klemm(u / 45, 0, 1), e = h * tal * tal * (1 - nah * .75) + 1.2 * klemm(u / 6, 0, 1);
    return u < 0 ? Math.max(-3.2, u * .55) : e;
  };
  W.dichte = (x, z) => klemm((fbm(x / 48, z / 48, seed + 11, 3) - .47) * 5.5 + klemm((abst(x, z, start.x, start.z) - 55) / 90, -.6, .55), 0, 1);
  W.vork = [];
  const setz = (art, links, n, s) => { for (let v = 0, k = 0; k < n && v < 400; v++) {
    const x = 25 + hash(v, s, seed) * (KARTE - 50), z = 25 + hash(v, s + 1, seed) * (KARTE - 50), li = x < W.flussX(z), d = abst(x, z, start.x, start.z);
    if (li !== links || W.uferAbst(x, z) < 16 || d < 48 || (links && d > 110) || W.vork.some(o => abst(o.x, o.z, x, z) < 45)) continue;
    W.vork.push({ x, z, art, menge: 1600 }); k++; } };
  setz('stein', true, 2, 31); setz('erz', true, 1, 41); setz('stein', false, 2, 51); setz('erz', false, 2, 61);
  W.baeume = []; W.buesche = [];
  for (let j = 0; j < 80; j++) for (let i = 0; i < 80; i++) {
    const x = (i + .15 + .7 * hash(i, j, seed + 21)) * 4, z = (j + .15 + .7 * hash(i, j, seed + 22)) * 4, d = W.dichte(x, z), r = hash(i, j, seed + 23);
    if (W.uferAbst(x, z) < 4 || abst(x, z, start.x, start.z) < 26 || W.vork.some(o => abst(o.x, o.z, x, z) < 11)) continue;
    if (r < d * .8 + .012) W.baeume.push({ x, z, art: fbm(x / 60, z / 60, seed + 33, 2) + (W.hoehe(x, z) - 4) * .012 + (hash(i, j, seed + 24) - .5) * .3 > .5 ? 0 : 1, g: .75 + .5 * hash(i, j, seed + 25) });
    else if (d > .12 && d < .8 && hash(i, j, seed + 26) < .075) W.buesche.push({ x, z });
  }
  W.fert = new Uint8Array(N * N); // Güte des Bodens 0..100
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) * ZELLE, z = (j + .5) * ZELLE; W.fert[i + j * N] = klemm(38 + (fbm(x / 40, z / 40, seed + 44, 3) - .5) * 90 + klemm(1 - W.uferAbst(x, z) / 70, 0, 1) * 34, 8, 96); }
  return W;
}

/* ---------- Neues Spiel ---------- */
const BESTAND = () => ({ fisch: 90, lachs: 70, aal: 70, kraut: 90, hain: null, groll: 0, gabe: -1, ruhe: 0, segen: 0, hirschAb: 0 }), GRENZE0 = { kraeuter: 40, salbei: 25, baerlauch: 20, medizin: 20 };
export function neu(seed = 1, stufe = 'einfach') {
  if (!Object.hasOwn(STUFE, stufe)) stufe = 'einfach';
  const W = welt(seed), f = STUFE[stufe].start, S = {
    v: VERSION, seed, stufe, t: 0, tempo: 1, rs: seed * 7919 + 13, id: 1, silber: Math.round(30 * f), rang: 0, stimmung: 60, fakt: [], ration: 'normal', trauer: 0, freude: 0,
    res: Object.fromEntries(Object.keys(WARE).map(k => [k, 0])), geb: [], leute: [], fam: [],
    bz: new Uint8Array(W.baeume.length), bb: new Uint8Array(W.buesche.length).fill(8), pfad: new Uint8Array(N * N), boden: W.fert.slice(), vm: W.vork.map(v => v.menge),
    wild: 45, ...BESTAND(), wetter: 'klar', temp: 8, vor: [], hunger: 0, frost: 0, vielfalt: 0,
    spieler: {}, rat: null, letztRat: '', log: [], handel: {}, grenze: { holz: 80, scheite: 200, bretter: 50, stein: 60, erz: 20, werkzeug: 20, felle: 30, kleidung: 40, ...GRENZE0, mehl: 50 }, bilanz: {}, stat: { tote: 0, geb: 0, zu: 0 }, feldruf: -1, damm: -1, omen: { winter: 0, ernte: '' }
  };
  W.baeume.forEach((b, i) => S.bz[i] = 60 + 40 * hash(i, 3, seed));
  const G = fertigG(S, W);
  setzeGeb(G, 'lager', W.start.x, W.start.z, 0, BAU.lager.b, BAU.lager.t).f = 1; G.S.geb[0].fe = true;
  Object.assign(S.res, { holz: 40 * f | 0, scheite: 24 * f | 0, beeren: 30 * f | 0, brot: 90 * f | 0, gemuese: 30 * f | 0, stein: 12 * f | 0, werkzeug: 4 * f | 0, kraeuter: 4 });
  for (const [e, k] of [[2, 1], [2, 2], [2, 0], [2, 0]]) familie(G, e, k, W.start.x, W.start.z);
  for (let i = 0; i < 4; i++) S.vor.push(wuerfelWetter(G, i));
  tagesWetter(G); S.wetter = 'klar'; S.t = 14; // halb acht, die Sonne steht schon S.fakt = faktoren(G);
  findeHain(G); melde(G, S.leute.length + ' Leute, ein Lager am Fluss. Es ist Frühling.', 'gut');
  return G;
}
function fertigG(S, W) {
  const G = { S, W, z: () => { S.rs = Math.imul(S.rs, 1664525) + 1013904223 | 0; return (S.rs >>> 0) / 4294967296; }, belegt: new Uint16Array(N * N), sperr: new Uint8Array(N * N), fest: new Uint8Array(N * N), baumz: new Int16Array(N * N).fill(-1), res: new Map(), unerr: new Set(), rest: 0, neuBaum: 1, neuGeb: 1 };
  W.baeume.forEach((b, i) => G.baumz[zelle(b.x, b.z)] = i);
  if (S.hain) alteEiche(W, S.hain); raster(G); return G;
}
/* Der Alte Hain: ein dichtes Waldstück um eine uralte Eiche. Steht im Spielstand, weil bei alten Dörfern schon gebaut und gefällt wurde */
const alteEiche = (W, h) => { W.baeume[h.i].g = 2; W.baeume[h.i].art = 1; };
function findeHain(G) {
  const { S, W } = G, B = W.baeume, l = S.geb[0], ge = G.teil[zelle(l.x, l.z)]; let best = null, m = -1e9;
  for (let i = 0; i < B.length; i++) { const b = B[i], d = abst(b.x, b.z, l.x, l.z); if (S.bz[i] < 60 || d < 65 || d > 130 || G.teil[zelle(b.x, b.z)] !== ge || S.geb.some(g => abst(g.x, g.z, b.x, b.z) < HAIN + Math.max(g.b, g.t) / 2 + 2)) continue; let n = 0; for (let k = 0; k < B.length; k++) if (S.bz[k] > 40 && abst(B[k].x, B[k].z, b.x, b.z) < HAIN) n++; const p = Math.min(n, 45) - d * .2; if (n > 7 && p > m) { m = p; best = { i, x: b.x, z: b.z, n, k: 1, frei: 0 }; } }
  if (best) { S.hain = best; S.bz[best.i] = 100; alteEiche(W, best); G.neuBaum++; }
}
export const imHain = (S, x, z) => !!S.hain && abst(x, z, S.hain.x, S.hain.z) < HAIN;
export const hainWirkt = S => S.hain ? (S.hain.k < .4 ? -1 : S.hain.k >= .7 && !S.hain.frei ? 1 : 0) : 0; // 1 Segen, -1 entweiht
const hainTag = G => { const S = G.S, h = S.hain; if (!h) return; let n = 0; G.W.baeume.forEach((b, i) => { if (S.bz[i] > 40 && abst(b.x, b.z, h.x, h.z) < HAIN) n++; }); h.k = Math.min(1, n / h.n); };
export function raster(G) {
  const { S, W } = G; G.belegt.fill(0); G.fest.fill(0);
  if (!W.nass) { W.nass = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (W.uferAbst((i + .5) * ZELLE, (j + .5) * ZELLE) < .5) W.nass[i + j * N] = 1; }
  G.sperr.set(W.nass);
  for (const v of W.vork) jedeZelle(v.x, v.z, 0, 8, 8, c => G.sperr[c] = 1);
  for (const g of S.geb) jedeZelle(g.x, g.z, g.w, g.b, g.t, c => {
    G.belegt[c] = g.id; const B = BAU[g.typ];
    if (B.weg) { if (g.fe) G.fest[c] = 1; } else if (B.fluss) { if (g.fe) { G.sperr[c] = 0; G.fest[c] = 1; } } else if (!B.feld && g.typ !== 'lager' && !G.sperr[c]) G.sperr[c] = 2; // 1 Fluss und Fels, 2 Haus: nur im Notfall hindurch, damit nie jemand eingebaut wird
  });
  for (const g of S.geb) if (g.hh) { const p = punkt(g, 0, -g.t / 2 - 2.6); jedeZelle(p.x, p.z, g.w, g.b - 1.2, 2.6, c => { if (!G.belegt[c]) G.belegt[c] = g.id; }); }
  // zusammenhängende Gebiete: was über den Fluss liegt, wird gar nicht erst angesteuert
  const T = G.teil ||= new Uint16Array(N * N), st = []; T.fill(0); let k = 0;
  for (let c0 = 0; c0 < N * N; c0++) if (!T[c0] && G.sperr[c0] !== 1) { T[c0] = ++k; st.push(c0); while (st.length) { const c = st.pop(), x = c % N; for (const d of [x ? c - 1 : -1, x < N - 1 ? c + 1 : -1, c - N, c + N]) if (d >= 0 && d < N * N && !T[d] && G.sperr[d] !== 1) { T[d] = k; st.push(d); } } }
  G.neuGeb++; G.unerr.clear();
}
export function jedeZelle(x, z, w, b, t, f) {
  const r = Math.hypot(b, t) / 2 + 2, c = Math.cos(w), s = Math.sin(w);
  for (let j = Math.max(0, (z - r) / ZELLE | 0); j <= Math.min(N - 1, (z + r) / ZELLE | 0); j++) for (let i = Math.max(0, (x - r) / ZELLE | 0); i <= Math.min(N - 1, (x + r) / ZELLE | 0); i++) {
    const dx = (i + .5) * ZELLE - x, dz = (j + .5) * ZELLE - z, u = dx * c - dz * s, v = dx * s + dz * c;
    if (Math.abs(u) <= b / 2 + .6 && Math.abs(v) <= t / 2 + .6) f(i + j * N);
  }
}
export const punkt = (g, u, v) => ({ x: g.x + u * Math.cos(g.w) + v * Math.sin(g.w), z: g.z - u * Math.sin(g.w) + v * Math.cos(g.w) });
const tuer = g => g.typ === 'lager' ? { x: g.x, z: g.z } : punkt(g, 0, (g.t / 2 + 2) * (g.sn || 1)); // sn: Brücken werden vom eigenen Ufer aus gebaut
const hat = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

/* ---------- Helfer ---------- */
export const tag = S => S.t / TAG | 0, imJahr = S => tag(S) % JAHR, jahr = S => tag(S) / JAHR | 0, jz = S => imJahr(S) / 3 | 0;
export const regel = S => STUFE[S.stufe] || STUFE.einfach; // alle Werte der Schwierigkeit
export const uhr = S => { const u = S.t % TAG / TAG; return u < .75 ? 5 + u / .75 * 16 : (21 + (u - .75) / .25 * 8) % 24; };
export const nacht = S => S.t % TAG / TAG >= .75;
export const erw = a => a.a >= 14, geb = (S, id) => S.geb.find(g => g.id === id);
export const mond = S => tag(S) % MOND.length; // 0 Neumond, 1-3 zunehmend, 4 Vollmond, 5-7 abnehmend
export const mondGut = (S, fr) => { const m = mond(S); return fr === 'korn' ? m > 0 && m < 4 : fr === 'gemuese' ? m > 4 : false; };
export const schonung = g => SCHONUNG[g && g.sch] || SCHONUNG.normal;
export const fachwerk = S => S.geb.filter(g => g.typ === 'haus' && g.st === 2).length;
export const MEISTER = ['sammler', 'jaeger', 'fischer', 'hof']; // lassen sich zum Meisterbetrieb ausbauen, je Betrieb zwei Fachwerkhäuser
export const meisterFrei = S => S.rang >= 2 && fachwerk(S) >= 2 * (S.geb.filter(g => MEISTER.includes(g.typ) && (g.st === 2 || g.aus)).length + 1);
const plus = g => g && g.st === 2 && MEISTER.includes(g.typ) ? g.typ === 'hof' ? 1.2 : 1.3 : 1;
export const erwartet = S => S.rang > 2 ? 5 : S.rang > 1 ? 4 : 3; // so viele Sorten wollen Leute im Fachwerkhaus
export const wildK = S => S.wildK || 60;
// Gibt es die Art gerade? Seltene nur bei gesundem Bestand
export const gibt = (S, k) => { const F = FUND[k], j = imJahr(S), B = WARE[k].art === 'fisch' || k === 'fisch' ? S.fisch : S.kraut; return S.rang >= F.rang && j >= F.von && j <= F.bis && (!F.nur || F.nur.includes(j)) && (!F.selten || B > SELTEN * 100); };
export const kapaz = S => S.geb.reduce((s, g) => s + (g.fe ? BAU[g.typ].cap || 0 : 0), 0), lagerSumme = (S, ess) => { let s = 0; for (const k in S.res) if (!!WARE[k].essen === !!ess) s += S.res[k]; return s; };
export const essen = S => ESSEN.reduce((s, k) => s + S.res[k], 0);
export const platz = g => g.typ !== 'haus' || !g.fe ? 0 : g.st === 2 ? 7 : 5;
export const arbeiter = (S, g) => S.leute.filter(a => a.j === g.id);
export const einh = g => Math.max(1, Math.round(g.b * g.t / 16));
export const bodenVon = (S, g) => { let s = 0, n = 0; jedeZelle(g.x, g.z, g.w, g.b, g.t, c => { s += S.boden[c]; n++; }); return n ? s / n : 0; };
export function kosten(typ, b, t, st) { if (st) return typ === 'haus' ? { k: { bretter: 10, stein: 8 }, w: 60 } : typ === 'hof' ? { k: { bretter: 20, stein: 10, werkzeug: 4 }, w: 90 } : { k: { bretter: 12, stein: 6, werkzeug: 2 }, w: 60 }; const B = BAU[typ], f = B.weg ? t / 12 : B.fluss ? t / 30 : 1, k = {}; for (const r in B.k) k[r] = Math.max(1, Math.round(B.k[r] * f)); return { k, w: B.w * f }; }
export const bedarf = g => kosten(g.typ, g.b, g.t, g.aus);
export const hatAmt = (S, amt) => Object.values(S.spieler).some(p => p.da && p.amt === amt);
export const banner = (S, g) => { let n = 0; for (const k in S.spieler) { const p = S.spieler[k]; if (p.da && p.banner === g.id) n++; } return n; };
export const bannerF = n => [1, 1.4, 2, 2.4][Math.min(n, 3)];
export const sterne = (a, typ) => { const e = a.e[typ] || 0; return e < 60 ? 0 : e < 240 ? 1 : e < 700 ? 2 : 3; };
export function melde(G, t, art = '', x, z) { G.S.log.push([G.S.t, t, art, x, z]); if (G.S.log.length > 60) G.S.log.shift(); G.neuLog = (G.neuLog || 0) + 1; }
const wahl = (G, l) => l[G.z() * l.length | 0];
function buche(S, k, n) { const b = S.bilanz[k] ||= { p: 0, m: 0, vp: 0, vm: 0 }; n > 0 ? b.p += n : b.m -= n; }
function einlagern(S, k, n) { const f = Math.max(0, kapaz(S) - lagerSumme(S, WARE[k].essen)), m = Math.min(n, f); S.res[k] += m; buche(S, k, m); return m; }
function nimm(S, k, n) { const m = Math.min(n, Math.floor(S.res[k] + 1e-6)); S.res[k] -= m; if (m) buche(S, k, -m); return m; }
function nimmEssen(S, n, art) { // gleichmäßig aus allen Sorten, damit Vielfalt zählt
  let offen = n; for (let r = 0; r < 6 && offen > .001; r++) { const l = ESSEN.filter(k => S.res[k] > .001); if (!l.length) break; const je = offen / l.length; for (const k of l) { const m = Math.min(je, S.res[k]); S.res[k] -= m; buche(S, k, -m); offen -= m; if (art) art[k] = (art[k] || 0) + m; } }
  return n - offen;
}
function familie(G, e, k, x, z) {
  const S = G.S, f = S.id++, name = wahl(G, NACH); S.fam.push([f, name]);
  for (let i = 0; i < e + k; i++) { const w = i < e ? i % 2 === 1 : G.z() < .5; person(G, f, name, w, i < e ? 19 + G.z() * 14 : 3 + G.z() * 9, x + (G.z() - .5) * 9, z + (G.z() - .5) * 7); }
  return name;
}
function person(G, f, name, w, a, x, z, h = 0) { const p = { id: G.S.id++, n: wahl(G, w ? VOR.w : VOR.m) + ' ' + name, f, w, a, h, j: 0, e: {}, g: 100, k: 0, x, z, q: [], tr: null, tt: 'steht herum' }; G.S.leute.push(p); return p; }

/* ---------- Bauen ---------- */
export function pruefe(G, typ, x, z, w, b, t) {
  const { S, W } = G, B = BAU[typ]; if (!B || B.nie) return 'Unbekannt';
  if ((B.rang || 0) > S.rang) return 'Erst ab „' + RANG[B.rang].n + '“';
  if (B.feld && (b * t < 90 || b * t > 900 || Math.min(b, t) < 7)) return b * t > 900 ? 'Zu groß für einen Acker' : 'Zu klein für einen Acker';
  if (B.weg && (t < 4 || t > 60)) return 'Länge 4 bis 60 m'; if (B.fluss && (t < 14 || t > 46)) return 'Länge 14 bis 46 m';
  if (S.hain && !B.weg && !B.fluss && abst(x, z, S.hain.x, S.hain.z) < Math.min(b, t) / 2 + (S.hain.frei ? 5 : HAIN)) return S.hain.frei ? 'Hier steht die Alte Eiche' : 'Der Alte Hain ist geschützt, das stellt ihr unter „Dorf“ um';
  let err = '', nass = 0, n = 0, hmin = 99, hmax = -99; const lb = b / 2, lt = t / 2;
  for (const [u, v] of [[-lb, -lt], [lb, -lt], [-lb, lt], [lb, lt]]) { const p = punkt({ x, z, w }, u, v); if (p.x < 6 || p.z < 6 || p.x > KARTE - 6 || p.z > KARTE - 6) return 'Außerhalb der Gemarkung'; }
  jedeZelle(x, z, w, b, t, c => { n++; if (G.belegt[c] && !(B.weg && BAU[geb(S, G.belegt[c]).typ].weg)) err = 'Hier steht schon etwas'; if (W.nass[c]) nass++; else { const h = W.hoehe((c % N + .5) * ZELLE, ((c / N | 0) + .5) * ZELLE); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); } });
  if (err) return err;
  if (B.fluss) { const e1 = punkt({ x, z, w }, 0, -lt), e2 = punkt({ x, z, w }, 0, lt); if (!nass) return 'Eine Brücke muss über den Fluss führen'; if (W.uferAbst(e1.x, e1.z) < 1 || W.uferAbst(e2.x, e2.z) < 1 || (e1.x < W.flussX(e1.z)) === (e2.x < W.flussX(e2.z))) return 'Beide Enden müssen an Land liegen'; return ''; }
  if (nass) return 'Zu nah am Wasser';
  if (B.vork) { if (!W.vork.some((v, i) => v.art === B.vork && S.vm[i] > 0 && abst(v.x, v.z, x, z) < 19)) return 'Nur direkt an ' + (B.vork === 'stein' ? 'grauen' : 'rötlichen') + ' Felsen'; }
  if (W.vork.some(v => abst(v.x, v.z, x, z) < 5 + Math.min(b, t) / 2)) return 'Felsen im Weg';
  if (B.ufer && W.uferAbst(x, z) > 11) return 'Muss am Ufer stehen';
  if (!B.weg && hmax - hmin > (B.feld ? 6 : 3.4)) return 'Zu steil';
  return '';
}
function setzeGeb(G, typ, x, z, w, b, t) {
  const S = G.S, B = BAU[typ], g = { id: S.id++, typ, x, z, w, b, t, f: 0, fe: false, mat: {}, grund: '' };
  if (B.rez || B.koch) g.ein = {}; if (B.feld) Object.assign(g, { f: 1, fe: true, ph: 3, arb: 0, wu: 0, saat: 0, fr: 'korn', we: true });
  if (B.pl) g.arZiel = 0;
  let n = 0; if (typ !== 'lager') jedeZelle(x, z, w, b, t, c => { const i = G.baumz[c]; if (i >= 0 && S.bz[i] && i !== S.hain?.i) { if (S.bz[i] > 50) n++; S.bz[i] = 0; G.neuBaum++; } G.S.pfad[c] = 0; });
  if (n) { einlagern(S, 'holz', n * 2); }
  if (B.feld) { const t = imJahr(S); if (t <= 3) g.ph = 0; g.bo = bodenVon(S, g); }
  if (B.fluss) { const l = S.geb[0], a = punkt(g, 0, t / 2 + 2); g.sn = G.teil[zelle(a.x, a.z)] === G.teil[zelle(l.x, l.z)] ? 1 : -1; }
  S.geb.push(g); raster(G); return g;
}
function abriss(G, g) {
  const S = G.S; for (const a of S.leute) { if (a.j === g.id) a.j = 0; if (a.h === g.id) a.h = 0; if (a.q.length && a.zg === g.id) a.q = []; }
  for (const k in S.spieler) if (S.spieler[k].banner === g.id) S.spieler[k].banner = 0;
  const K = bedarf(g).k; for (const r in K) einlagern(S, r, Math.floor((g.fe ? K[r] * .5 : g.mat[r] || 0)));
  S.geb.splice(S.geb.indexOf(g), 1); raster(G);
}

/* ---------- Befehle: der einzige Weg, wie Spieler die Welt ändern. Gibt '' oder einen Grund zurück ---------- */
export function befehl(G, pid, b) {
  const S = G.S, P = S.spieler[pid], g = b.id && geb(S, b.id), wer = P ? P.name : 'Jemand';
  switch (b.a) {
    case 'bau': { if (!hat(BAU, b.typ)) return 'Ungültig'; const zahl = [b.x, b.z, b.w, b.b, b.t].every(Number.isFinite), B = BAU[b.typ]; if (!zahl || !B) return 'Ungültig'; const frei = B.feld || B.weg || B.fluss, bb = B.feld ? b.b : B.b, bt = frei ? b.t : B.t, e = pruefe(G, b.typ, b.x, b.z, b.w, bb, bt); if (e) return e; const n = setzeGeb(G, b.typ, b.x, b.z, b.w, bb, bt); n.von = pid; return ''; }
    case 'weg': if (!g || g.typ === 'lager') return 'Geht nicht'; abriss(G, g); return '';
    case 'leute': { if (!g || !BAU[g.typ].pl || !g.fe) return 'Noch nicht fertig'; const l = arbeiter(S, g);
      if (b.n > 0) { if (l.length >= BAU[g.typ].pl) return 'Alle Plätze besetzt'; const f = S.leute.filter(a => erw(a) && !a.j); if (!f.length) return 'Niemand frei'; f.sort((p, q) => (q.e[g.typ] || 0) - (p.e[g.typ] || 0) || abst(p.x, p.z, g.x, g.z) - abst(q.x, q.z, g.x, g.z)); f[0].j = g.id; if (!f[0].tr) f[0].q = []; } else if (l.length) { l.sort((p, q) => (p.e[g.typ] || 0) - (q.e[g.typ] || 0)); l[0].j = 0; } return ''; }
    case 'grenze': if (!hat(WARE, b.k)) return 'Geht nicht'; if (b.n === null) delete S.grenze[b.k]; else S.grenze[b.k] = klemm(b.n | 0, 0, 990); return '';
    case 'schonen': if (!g || !['sammler', 'jaeger', 'fischer'].includes(g.typ) || !hat(SCHONUNG, b.s)) return 'Geht nicht'; g.sch = b.s; g.grund = ''; return '';
    case 'suche': if (!g || g.typ !== 'sammler' || !hat(SUCHE, b.s)) return 'Geht nicht'; g.su = b.s; g.grund = ''; return '';
    case 'gericht': if (!g || !BAU[g.typ].koch) return 'Geht nicht'; if (b.r === 'auto') g.rz = ''; else if (!hat(GERICHT, b.r)) return 'Geht nicht'; else if (GERICHT[b.r].rang > S.rang) return 'Erst ab „' + RANG[GERICHT[b.r].rang].n + '“'; else g.rz = b.r; g.grund = ''; return '';
    case 'hain': if (!S.hain) return 'Geht nicht'; S.hain.frei = b.frei ? 1 : 0; melde(G, b.frei ? 'Der Alte Hain darf gefällt werden.' : 'Der Alte Hain steht wieder unter Schutz.', b.frei ? 'warn' : 'gut', S.hain.x, S.hain.z); return '';
    case 'gabe': return flussgabe(G);
    case 'ausbau': if (!g || (g.typ !== 'haus' && !MEISTER.includes(g.typ)) || !g.fe || g.st === 2 || g.aus) return 'Geht nicht'; if (S.rang < 1) return 'Erst ab „Weiler“'; if (g.typ !== 'haus' && !meisterFrei(S)) return S.rang < 2 ? 'Erst ab „Dorf“' : 'Jeder Meisterbetrieb braucht zwei Fachwerkhäuser im Dorf'; g.aus = 1; g.f = 0; g.mat = {}; return '';
    case 'hinterhof': { const H = hat(HINTERHOF, b.was) && HINTERHOF[b.was]; if (!g || g.typ !== 'haus' || !g.fe || !H) return 'Geht nicht'; if (g.hh) return 'Schon belegt'; if (S.res.holz < H.k.holz) return 'Zu wenig Stämme'; { const p = punkt(g, 0, -g.t / 2 - 2.6); let v = false; jedeZelle(p.x, p.z, g.w, g.b - 1.2, 2.6, c => { if (G.sperr[c] || (G.belegt[c] && G.belegt[c] !== g.id)) v = true; }); if (v) return 'Hinter dem Haus ist kein Platz frei'; } nimm(S, 'holz', H.k.holz); g.hh = b.was; raster(G); return ''; }
    case 'frucht': if (!g || g.typ !== 'acker') return 'Geht nicht'; if (b.we !== undefined) g.we = !!b.we; if (hat(FRUCHT, b.fr)) { if (g.ph === 1 || g.ph === 2 || g.arb) return 'Erst im nächsten Frühling'; g.fr = b.fr; g.ph = imJahr(S) <= 3 ? 0 : 3; } return '';
    case 'ration': if (!hat(RATION, b.r)) return 'Geht nicht'; S.ration = b.r; return '';
    case 'handel': { if (!hat(WARE, b.k)) return 'Geht nicht'; if (!b.m) delete S.handel[b.k]; else S.handel[b.k] = [b.m === 'kauf' ? 'kauf' : 'ab', klemm(b.n | 0, 0, 990)]; return ''; }
    case 'tempo': S.tempo = [0, 1, 2, 4].includes(b.n) ? b.n : 1; return '';
    case 'banner': if (!P) return ''; P.banner = P.banner === b.id ? 0 : g ? b.id : 0; return '';
    case 'amt': if (!P || !hat(AMT, b.amt)) return ''; if (P.amt === b.amt) return ''; if (P.amt && tag(S) < (P.amtAb || 0)) return 'Wechsel erst ab Tag ' + (P.amtAb % JAHR + 1); if (Object.entries(S.spieler).some(([k, p]) => k !== pid && p.da && p.amt === b.amt)) return 'Hat schon jemand'; P.amt = b.amt; P.amtAb = tag(S) + 3; return '';
    case 'amtakt': return amtAktion(G, P);
    case 'rat': if (!S.rat || !P || !(b.o >= 0 && b.o < S.rat.o.length)) return ''; S.rat.st[pid] = b.o; ratZaehlen(G); return '';
  }
  return 'Unbekannt';
}
export const jzNr = S => tag(S) / 3 | 0; // fortlaufende Jahreszeit
function flussgabe(G) { // Essen für den Flussgeist, einmal je Jahreszeit
  const S = G.S; if (S.gabe >= jzNr(S)) return 'In dieser Jahreszeit habt ihr dem Fluss schon gegeben'; if (essen(S) < GABE + S.leute.length) return 'Dafür ist zu wenig Essen da'; nimmEssen(S, GABE); S.gabe = jzNr(S); S.ruhe = tag(S) + JAHR; S.groll = 0; for (const k of ['fisch', 'lachs', 'aal']) S[k] = Math.min(100, S[k] + 25); S.freude = Math.min(25, S.freude + 3);
  melde(G, 'Ihr habt dem Fluss gegeben. Die Fische kommen zurück, und ein Jahr lang tritt er nicht über die Ufer.', 'gut'); return '';
}
function amtAktion(G, P) {
  const S = G.S; if (!P || !P.amt) return 'Erst ein Amt wählen'; if ((P.akt || 0) > S.t) return 'Noch ' + Math.ceil((P.akt - S.t) / TAG) + ' Tage Pause';
  if (P.amt === 'bau') { const g = geb(S, P.banner); if (!g || g.f >= 1) return 'Setzt euer Banner auf eine Baustelle'; const K = bedarf(g).k; for (const k in K) if ((g.mat[k] || 0) < K[k] * Math.min(1, g.f + .4) - .5) return 'Erst mehr Material an die Baustelle bringen'; g.f = Math.min(1, g.f + .4); if (g.f >= 1) fertigBau(G, g); }
  if (P.amt === 'wald') { S.wild = Math.min(60, S.wild + 20); for (const k of ['fisch', 'lachs', 'aal', 'kraut']) S[k] = Math.min(100, S[k] + 33); for (let i = 0; i < S.bb.length; i++) S.bb[i] = Math.min(12, S.bb[i] + (jz(S) < 3 ? 4 : 0)); }
  if (P.amt === 'feld') { if (imJahr(S) > 8 || (imJahr(S) > 3 && imJahr(S) < 6)) return 'Gerade gibt es keine Feldarbeit'; S.feldruf = tag(S) + 1; for (const a of S.leute) if (!a.tr) a.q = []; }
  if (P.amt === 'markt') { if (!S.geb.some(g => g.typ === 'handel' && g.fe)) return 'Dafür braucht ihr einen Handelsplatz'; haendler(G); }
  P.akt = S.t + AMT_PAUSE * TAG; melde(G, P.name + ': ' + AMT[P.amt].akt + '.', 'gut'); return '';
}
export function spielerDa(G, pid, name, farbe) { const p = G.S.spieler[pid] ||= { banner: 0, amt: '' }; p.name = String(name || 'Gast').slice(0, 18); p.farbe = farbe; p.da = true; if (p.amt && Object.entries(G.S.spieler).some(([k, o]) => k !== pid && o.da && o.amt === p.amt)) p.amt = ''; }
export function spielerWeg(G, pid) { const p = G.S.spieler[pid]; if (p) { p.da = false; p.banner = 0; if (G.S.rat) { delete G.S.rat.st[pid]; ratZaehlen(G); } } }

/* ---------- Wege: A* über das 2-m-Raster, Trampelpfade sind schneller und ziehen Läufer an ---------- */
export const FEST = 200;
export function gang(G, c) { // Tempo-Faktor einer Zelle
  if (G.fest[c]) return 2; const S = G.S, p = S.pfad[c]; let f = 1 + .7 * Math.min(1, p / 140) + .3 * klemm((p - 140) / (FEST - 140), 0, 1); // Trampelpfad, ab FEST fester Weg
  if (p < FEST) { if (S.wetter === 'regen' && p > 60) f *= .65; if (S.wetter === 'schnee') f *= .75; }
  const b = G.baumz[c]; if (b >= 0 && S.bz[b] > 40) f *= .7; return f;
}
const gK = new Float32Array(N * N), gV = new Int32Array(N * N), gS = new Uint32Array(N * N), gF = new Float32Array(N * N); let gLauf = 0; const heap = [];
function rein(c) { let i = heap.length; heap.push(c); while (i) { const p = i - 1 >> 1; if (gF[heap[p]] <= gF[c]) break; heap[i] = heap[p]; i = p; } heap[i] = c; }
function raus() { const r = heap[0], c = heap.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && gF[heap[k + 1]] < gF[heap[k]]) k++; if (gF[heap[k]] >= gF[c]) break; heap[i] = heap[k]; i = k; } heap[i] = c; } return r; }
export function wegfinden(G, x0, z0, x1, z1) {
  const a = zelle(x0, z0), z = zelle(x1, z1); if (a === z) return []; if (G.teil[a] && G.teil[z] && G.teil[a] !== G.teil[z]) return null; const zx = z % N, zy = z / N | 0; gLauf++; heap.length = 0;
  const h = c => { const dx = Math.abs(c % N - zx), dy = Math.abs((c / N | 0) - zy); return (Math.max(dx, dy) + .414 * Math.min(dx, dy)) * .5; };
  gK[a] = 0; gS[a] = gLauf; gV[a] = -1; gF[a] = h(a); rein(a); let n = 0;
  while (heap.length && n++ < 26000) {
    const c = raus(); if (c === z) { const p = []; let k = c; while (k !== a) { p.push(k); k = gV[k]; } return p.reverse(); }
    const cx = c % N, cy = c / N | 0;
    if (gF[c] > gK[c] + h(c) + 1e-3) continue;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const d = nx + ny * N;
      if (G.sperr[d] === 1 && d !== z && G.sperr[c] !== 1) continue; if (G.W.nass[d] && !G.fest[d]) continue; if (dx && dy && (G.sperr[cx + ny * N] || G.sperr[nx + cy * N])) continue;
      const k = gK[c] + (dx && dy ? 1.414 : 1) / gang(G, d) * (G.sperr[d] === 2 ? 9 : 1); if (gS[d] === gLauf && gK[d] <= k) continue;
      gS[d] = gLauf; gK[d] = k; gV[d] = c; gF[d] = k + h(d); rein(d);
    }
  }
  return null;
}

/* ---------- Was tun die Leute? Jeder Plan ist eine Liste kleiner Schritte ---------- */
const lagerNah = (S, x, z) => { let r = null, m = 1e9; for (const g of S.geb) if (g.fe && BAU[g.typ].cap) { const d = abst(g.x, g.z, x, z); if (d < m) { m = d; r = g; } } return r; };
const heim = S => S.geb[0];
const geh = p => ['geh', p.x, p.z], bringen = (S, x, z) => { const l = lagerNah(S, x, z); return [geh(tuer(l)), ['abg']]; };
const holen = (S, a, r, n, g) => { const l = lagerNah(S, a.x, a.z); return [geh(tuer(l)), ['nimm', r, n], geh(tuer(g)), ['lad', g.id]]; };
// Vor jeder Arbeit: Grenze der Ware erreicht oder kein Platz? Essen und Material haben getrennten Platz.
const voll = (S, r) => S.res[r] >= (S.grenze[r] ?? 1e9) ? 'Genug ' + WARE[r].n + ' im Lager (Grenze ' + S.grenze[r] + ')' : lagerSumme(S, WARE[r].essen) >= kapaz(S) - 1 ? (WARE[r].essen ? 'Speicher' : 'Lager') + ' voll: baut ein Lagerhaus' : '';
function suche(G, g, r, liste, ok, art) { // nächstes Ziel um das Gebäude, das noch keiner ansteuert
  let b = -1, m = r; const { unerr, res, teil } = G, t = tuer(g), ge = teil[zelle(t.x, t.z)]; for (let i = 0; i < liste.length; i++) { const o = liste[i], d = abst(o.x, o.z, g.x, g.z); if (d < m && teil[zelle(o.x, o.z)] === ge && ok(i) && !res.has(art + i) && !unerr.has(art + i)) { m = d; b = i; } } return b;
}
export const windkraft = (G, g) => { let n = 0; const S = G.S; G.W.baeume.forEach((b, i) => { if (S.bz[i] > 40 && abst(b.x, b.z, g.x, g.z) < 25) n++; }); for (const h of S.geb) if (h !== g && h.f > .3 && !BAU[h.typ].feld && !BAU[h.typ].weg && abst(h.x, h.z, g.x, g.z) < 25) n += 2; return klemm(1.05 - n * .035, .25, 1); };
const PLAN = {
  holzfaeller(G, a, g) { const S = G.S; const V = voll(S, 'holz'); if (V) return V; const L = G.W.baeume, i = suche(G, g, BAU.holzfaeller.r, L, i => S.bz[i] >= 80 && i !== S.hain?.i && (S.hain?.frei || !imHain(S, L[i].x, L[i].z)), 'b'); if (i < 0) return 'Keine ausgewachsenen Bäume mehr im Umkreis'; G.res.set(a.zi = 'b' + i, a.id); return [geh(L[i]), ['arb', 9, 'faell', i], ...bringen(S, L[i].x, L[i].z)]; },
  foerster(G, a, g) { const S = G.S; if (jz(S) === 3) return 'Im Winter ist der Boden gefroren'; const L = G.W.baeume, i = suche(G, g, BAU.foerster.r, L, i => !S.bz[i] && !G.belegt[zelle(L[i].x, L[i].z)], 'b'); if (i < 0) return 'Nichts nachzupflanzen im Umkreis'; G.res.set(a.zi = 'b' + i, a.id); return [geh(L[i]), ['arb', 9, 'pflanz', i]]; },
  sammler(G, a, g) {
    const S = G.S, d = imJahr(S), su = g.su || 'alles', sch = schonung(g); if (d > 8) return 'Im Winter gibt der Wald nichts her'; let warum = '';
    if (su === 'kraeuter' || su === 'alles' && G.z() < .4) {
      const L = ['kraeuter', 'baerlauch', 'salbei', 'pilze'].filter(k => gibt(S, k) && !voll(S, k) && (su === 'kraeuter' || S.res[k] < (k === 'pilze' ? 1e9 : 8 + S.leute.length / 5)));
      if (S.kraut < sch.bis * 100) warum = g.sch === 'schon' ? 'Schonzeit: Die Kräuter erholen sich' : 'Kaum noch Kräuter, sie müssen erst nachwachsen'; else if (!L.length) warum = 'Genug Kräuter im Lager';
      else { const T = G.W.baeume, i = suche(G, g, BAU.sammler.r, T, i => S.bz[i] > 60 && G.z() < .1, 'k'); if (i >= 0) return [geh(T[i]), ['arb', 9, 'kraut', wahl(G, L)], ...bringen(S, T[i].x, T[i].z)]; warum = 'Kein Wald im Umkreis'; }
      if (su === 'kraeuter') return warum;
    }
    const V = voll(S, 'beeren'); if (V) return V; const L = G.W.buesche, ab = { schon: 7, normal: 4, alles: 1 }[g.sch || 'normal'];
    const i = suche(G, g, BAU.sammler.r, L, i => S.bb[i] >= ab, 's'); if (i < 0) return g.sch === 'schon' ? 'Schonzeit: Die Sträucher erholen sich' : 'Alle Sträucher im Umkreis sind abgeerntet'; G.res.set(a.zi = 's' + i, a.id); return [geh(L[i]), ['arb', 7, 'beere', i], ...bringen(S, L[i].x, L[i].z)];
  },
  jaeger(G, a, g) { const S = G.S, V = voll(S, 'fleisch'); if (V) return V; if (S.wild < Math.max(3, schonung(g).bis * wildK(S))) return g.sch === 'schon' ? 'Schonzeit: Das Wild erholt sich' : 'Zu wenig Wild, der Bestand muss sich erst erholen'; const L = G.W.baeume, i = suche(G, g, BAU.jaeger.r, L, i => S.bz[i] > 60 && G.z() < .02, 'j'); if (i < 0) return 'Kein Wald im Umkreis'; return [geh(L[i]), ['arb', 24, 'jagd', i], ...bringen(S, L[i].x, L[i].z)]; },
  fischer(G, a, g) {
    const S = G.S, bis = schonung(g).bis * 100, da = ['fisch', 'lachs', 'aal'].filter(k => gibt(S, k)), L = da.filter(k => !voll(S, k)); if (!L.length) return voll(S, 'fisch'); const M = L.filter(k => S[k] >= Math.max(5, bis));
    if (!M.length) return g.sch === 'schon' ? 'Schonzeit: Die Fische erholen sich' : 'Zu wenig Fische, der Bestand muss sich erst erholen'; const p = punkt(g, (G.z() - .5) * 4, 0); return [geh(tuer(g)), ['arb', 15, 'fisch', wahl(G, M), p.x, p.z], ...bringen(S, g.x, g.z)];
  },
  hof(G, a, g) { return feldarbeit(G, a, g.x, g.z, BAU.hof.r) || (imJahr(G.S) > 8 ? 'Winterruhe' : imJahr(G.S) > 3 && imJahr(G.S) < 6 ? 'Das Getreide wächst, vor dem Herbst ist nichts zu tun' : 'Kein Acker mit Arbeit im Umkreis'); },
  steinbruch: (G, a, g) => bruch(G, a, g, 'stein', 10), erzgrube: (G, a, g) => bruch(G, a, g, 'erz', 13),
  heiler(G, a, g) { const S = G.S, k = S.leute.find(p => p.k > 0 && !G.res.has('p' + p.id)); if (!k) { const p = S.rang ? handwerk(G, a, g) : ''; return Array.isArray(p) ? p : 'Alle sind gesund'; } const mi = S.res.medizin >= 1 ? 'medizin' : 'kraeuter'; if (S.res[mi] < 1) return 'Es fehlt: Kräuter'; G.res.set(a.zi = 'p' + k.id, a.id); const l = lagerNah(S, a.x, a.z); return [geh(tuer(l)), ['nimm', mi, 1], geh({ x: k.x, z: k.z }), ['arb', 5, 'heil', k.id]]; },
  schenke: (G, a, g) => [geh(tuer(g)), ['arb', 20, 'da', 0]], turm: (G, a, g) => [geh(tuer(g)), ['arb', 20, 'da', 0]]
};
function bruch(G, a, g, art, z) { const { S, W } = G, V = voll(S, art); if (V) return V; const i = W.vork.findIndex((v, i) => v.art === art && S.vm[i] > 0 && abst(v.x, v.z, g.x, g.z) < 22); if (i < 0) return 'Das Vorkommen ist erschöpft'; const v = W.vork[i], w = Math.atan2(g.x - v.x, g.z - v.z) + (G.z() - .5) * 1.6, p = { x: v.x + Math.sin(w) * 7, z: v.z + Math.cos(w) * 7 }; return [geh(p), ['arb', z, art, i], ...bringen(S, p.x, p.z)]; }
export function feldarbeit(G, a, x, z, r) {
  const S = G.S, d = imJahr(S); if (d > 8) return null; let best = null, m = r;
  for (const f of S.geb) { if (f.typ !== 'acker' || !(f.ph === 0 && f.fr !== 'brache' && d <= 3 || f.ph === 2)) continue; const dran = S.leute.reduce((n, p) => n + (p !== a && p.zg === f.id && p.q.length ? 1 : 0), 0); if (dran * 2 >= einh(f) * (f.ph === 0 ? 1 : f.saat) - f.arb) continue; const e = abst(f.x, f.z, x, z) / bannerF(banner(S, f)); if (e < m) { m = e; best = f; } }
  if (!best) return null; { const V = best.ph === 2 && voll(S, best.fr); if (V) return V; } const f = best, rest = einh(f) * (f.ph === 0 ? 1 : f.saat) - f.arb, n = Math.min(3, Math.max(1, Math.ceil(rest))), wo = () => punkt(f, (G.z() - .5) * (f.b - 2), (G.z() - .5) * (f.t - 2)); let p = wo(); for (let v = 0; v < 8 && G.sperr[zelle(p.x, p.z)]; v++) p = wo(); a.zg = f.id;
  return f.ph === 0 ? [geh(p), ['arb', 3.6 * n, 'saat', f.id, n]] : [geh(p), ['arb', 2.6 * n, 'ernte', f.id, n], ...bringen(S, p.x, p.z)];
}
// Was kocht die Küche? Fest gewählt oder das, wofür alles da ist und wovon am wenigsten auf dem Tisch steht
export const geht = (S, g, k) => GERICHT[k].rang <= S.rang && !voll(S, k) && Object.entries(GERICHT[k].ein).every(([r, n]) => (g.ein[r] || 0) + S.res[r] >= n);
export const gericht = (S, g) => { if (g.rz) return g.rz; if (g.ra && geht(S, g, g.ra) && Object.entries(GERICHT[g.ra].ein).some(([r, n]) => (g.ein[r] || 0) >= n)) return g.ra; const L = Object.keys(GERICHT).filter(k => geht(S, g, k)).sort((p, q) => S.res[p] - S.res[q]); return g.ra = L[0] || ''; };
function handwerk(G, a, g) {
  const S = G.S, B = BAU[g.typ], ko = B.koch && gericht(S, g); if (B.koch && !ko) return 'Es fehlen Zutaten, zum Beispiel Fisch und Kräuter'; const R = ko ? GERICHT[ko] : B.rez, aus = ko || B.aus;
  const V = voll(S, aus); if (V) return V;
  const mit = Object.keys(R.ein).filter(r => (g.ein[r] || 0) < R.ein[r]);
  if (!mit.length) { const n = Object.keys(R.ein).every(r => g.ein[r] >= R.ein[r] * 2) ? 2 : 1; return [geh(tuer(g)), ['arb', R.z * n, 'rez', g.id, n, ko || ''], ...bringen(S, g.x, g.z)]; }
  for (const r of mit) if (S.res[r] >= R.ein[r]) return holen(S, a, r, R.ein[r] * 2, g);
  return 'Es fehlt: ' + mit.map(r => WARE[r].n).join(', ');
}
function bauarbeit(G, a) {
  const S = G.S, L = S.geb.filter(g => g.f < 1); if (!L.length) return null;
  L.sort((p, q) => banner(S, q) - banner(S, p) || p.id - q.id); let hol = null;
  for (const g of L) {
    const K = bedarf(g), da = S.leute.filter(p => p !== a && p.zg === g.id && p.q.length); if (da.length >= (g.typ === 'kloster' ? 14 : 6) || G.unerr.has('g' + g.id)) continue;
    for (const r in K.k) { let u = 0; for (const p of da) for (const s of p.q) if (s[0] === 'nimm' && s[1] === r) u += s[2]; for (const p of da) if (p.tr && p.tr.r === r) u += p.tr.n; const fehlt = K.k[r] - (g.mat[r] || 0) - u; if (fehlt > 0) { if (S.res[r] >= 1) { a.zg = g.id; return holen(S, a, r, Math.min(Math.round(4 * bannerF(banner(S, g))), fehlt), g); } hol = hol || [g, r]; } }
    if (matGrad(g) > g.f + .001) { a.zg = g.id; const w = Math.atan2(a.x - g.x, a.z - g.z) - g.w + (G.z() - .5) * .5, p = punkt(g, Math.sin(w) * (g.b / 2 + 1.2), Math.cos(w) * (g.t / 2 + 1.2)); return [geh(BAU[g.typ].fluss ? tuer(g) : p), ['arb', 5, 'bau', g.id]]; }
  }
  for (const g of L) { const K = bedarf(g).k, f = Object.keys(K).filter(r => (g.mat[r] || 0) < K[r] && S.res[r] < 1); g.grund = f.length ? 'Es fehlt: ' + f.map(r => WARE[r].n).join(', ') : ''; }
  return null;
}
export const matGrad = g => { const K = bedarf(g).k; let s = 0, n = 0; for (const r in K) { s += Math.min(K[r], g.mat[r] || 0); n += K[r]; } return n ? s / n : 1; };
function plane(G, a) {
  const S = G.S; a.zg = 0; if (a.zi) { if (G.res.get(a.zi) === a.id) G.res.delete(a.zi); a.zi = ''; }
  if (a.tr) { a.tt = 'trägt ins Lager'; return bringen(S, a.x, a.z); }
  const h = geb(S, a.h);
  if (nacht(S) || a.k > 0) { a.tt = a.k > 0 ? 'liegt krank' : 'schläft'; const p = h ? tuer(h) : { x: heim(S).x + (a.id % 5 - 2) * 2.6, z: heim(S).z + (a.id % 3 - 1) * 3 }; if (abst(a.x, a.z, p.x, p.z) < 3) return [['ruh', 6, h ? h.id : heim(S).id]]; return [geh(p), ['ruh', 6, h ? h.id : heim(S).id]]; }
  if (!erw(a)) { a.tt = 'spielt'; const m = h || heim(S); return [geh(punkt(m, (G.z() - .5) * 22, m.t / 2 + 2 + G.z() * 9)), ['ruh', 4 + G.z() * 8]]; }
  if (S.feldruf >= tag(S)) { const p = feldarbeit(G, a, a.x, a.z, 400); if (Array.isArray(p)) { a.tt = 'hilft auf dem Feld'; return p; } }
  const g = a.j && geb(S, a.j);
  if (g) { const B = BAU[g.typ], p = PLAN[g.typ] ? PLAN[g.typ](G, a, g) : handwerk(G, a, g); if (Array.isArray(p)) { g.grund = ''; g.lief = S.t; if (!a.zg) a.zg = g.id; a.tt = B.n; return p; } if (S.t - (g.lief ?? -99) > 12) g.grund = p; }
  const b = bauarbeit(G, a); if (b) { a.tt = 'hilft am Bau'; return b; }
  a.tt = 'hat nichts zu tun'; { const w = G.z() * 6.283; if (G.z() < .4 || !h) { const l = heim(S), r = G.z() < .5 ? 2.7 : 9.5; return [geh({ x: l.x + Math.cos(w) * r, z: l.z + Math.sin(w) * r * .9 }), ['ruh', 7]]; } return [geh(punkt(h, (G.z() - .5) * h.b, h.t / 2 + 2 + G.z() * 2)), ['ruh', 9]]; }
}
export function tatkraft(G, a, g) { // Arbeitstempo eines Menschen, alle Einflüsse an einer Stelle
  const S = G.S, B = g && BAU[g.typ]; let f = .7 + S.stimmung * .005; if (S.res.werkzeug >= 1) f *= 1.25; if (g) { f *= bannerF(banner(S, g)); if (g.f < 1 && hatAmt(S, 'bau')) f *= 1.3; f *= 1 + .12 * sterne(a, g.f < 1 ? 'bau' : g.typ === 'acker' ? 'hof' : g.typ); if (B.feld && hatAmt(S, 'feld')) f *= 1.25; if (['sammler', 'jaeger', 'fischer'].includes(g.typ) && hatAmt(S, 'wald')) f *= 1.25; if (g.typ === 'muehle') f *= windkraft(G, g) * (S.wetter === 'sturm' ? 2 : 1); }
  if (a.gt) f *= 1.15; // gut gegessen im Fachwerkhaus
  return a.g < 40 ? f * .6 : f;
}
const lade = (a, r, n) => { if (n > 0) a.tr = { r, n }; };
const runde = (G, v) => { const g = Math.floor(v); return g + (G.z() < v - g ? 1 : 0); }, fang = (G, n) => runde(G, n * regel(G.S).fang); // Beeren, Fisch und Fleisch je Gang
const TUN = {
  faell(G, a, i) { const S = G.S, b = G.W.baeume[i], h = imHain(S, b.x, b.z); S.bz[i] = 0; G.neuBaum++; if (h) S.trauer = Math.min(30, S.trauer + .6); lade(a, 'holz', (mond(S) > 4 ? 5 : 4) * (h ? 2 : 1)); }, pflanz(G, a, i) { G.S.bz[i] = 1; G.neuBaum++; }, kraut(G, a, k) { const S = G.S, g = geb(S, a.zg), sch = schonung(g); if (!FUND[k]) k = 'kraeuter'; const n = (k === 'pilze' ? 6 : 3) * (k !== 'pilze' && mond(S) === 4 ? 2 : 1) * sch.ertrag * plus(g); S.kraut = Math.max(0, S.kraut - .8 * sch.nimmt); lade(a, k, k === 'pilze' ? fang(G, n) : runde(G, n)); },
  beere(G, a, i) { const S = G.S, g = geb(S, a.zg), s = g?.sch, n = Math.max(0, Math.min(s === 'alles' ? 9 : 6, S.bb[i] - (s === 'schon' ? 4 : s === 'alles' ? 0 : 1))); S.bb[i] -= n; lade(a, 'beeren', fang(G, n * plus(g))); },
  jagd(G, a) { const S = G.S; if (S.wild < 2) return; const g = geb(S, a.zg), sch = schonung(g), hi = S.rang > 0 && S.wild > .65 * wildK(S) && G.z() < .2; S.wild -= sch.nimmt; lade(a, 'fleisch', fang(G, (hi ? 16 : 8) * sch.ertrag * plus(g))); einlagern(S, 'felle', hi ? 2 : 1); },
  fisch(G, a, k) { const S = G.S, g = geb(S, a.zg), sch = schonung(g); if (!FUND[k]) k = 'fisch'; const n = (k === 'fisch' ? 2 + 4 * S.fisch / 100 : 2 + 3 * S[k] / 100) * (k === 'aal' && mond(S) === 4 ? 2 : 1) * (S.groll ? .6 : 1) * sch.ertrag * plus(g); S[k] = Math.max(0, S[k] - sch.nimmt * (k === 'fisch' ? .9 : 1.6)); lade(a, k, fang(G, n)); },
  stein(G, a, i) { const S = G.S; S.vm[i] -= 4; lade(a, 'stein', 4); }, erz(G, a, i) { G.S.vm[i] -= 2; lade(a, 'erz', 2); },
  heil(G, a, id) { const p = G.S.leute.find(p => p.id === id), m = a.tr?.r === 'medizin'; a.tr = null; if (p) { p.k = 0; p.g = Math.min(100, p.g + (m ? 40 : 15)); if (m) p.im = tag(G.S) + 20; p.q = []; } }, da() { },
  rez(G, a, id, m, _, ko) { const g = geb(G.S, id); if (!g) return; const R = GERICHT[ko] || BAU[g.typ].rez; if (!R) return; for (const r in R.ein) m = Math.min(m, Math.floor((g.ein[r] || 0) / R.ein[r])); if (m < 1) return; for (const r in R.ein) g.ein[r] -= R.ein[r] * m; const r = Object.keys(R.aus)[0]; lade(a, r, GERICHT[ko] ? runde(G, portionen(G.S, ko) * m) : R.aus[r] * m); },
  bau(G, a, id, _, s) { const g = geb(G.S, id); if (!g || g.f >= 1) return; g.f = Math.min(matGrad(g), g.f + s / bedarf(g).w); if (g.f >= .999) fertigBau(G, g); },
  saat(G, a, id, n) { const g = geb(G.S, id); if (!g || g.ph !== 0) return; g.arb = Math.min(einh(g), g.arb + n); if (mondGut(G.S, g.fr)) g.mo = (g.mo || 0) + n; if (g.arb >= einh(g)) gesaet(G, g); },
  ernte(G, a, id, n) { const g = geb(G.S, id); if (!g || g.ph !== 2) return; const ziel = einh(g) * g.saat, m = Math.min(n, ziel - g.arb); g.arb += m; const je = ertrag(G.S, g) * (1 + .15 * Math.min(1, g.mond || 0)) * plus(geb(G.S, a.j)) * (g.bo / 70) * klemm(g.wu / 100, .1, 1.15); g.rest = (g.rest || 0) + m * je; const k = Math.floor(g.rest); g.rest -= k; g.ertrag = (g.ertrag || 0) + k; lade(a, g.fr === 'korn' ? 'korn' : 'gemuese', k); if (g.arb >= ziel - .01) { g.ph = 3; melde(G, 'Acker abgeerntet: ' + g.ertrag + ' ' + (g.fr === 'korn' ? 'Korn' : 'Gemüse') + '.', 'gut', g.x, g.z); } }
};
function gesaet(G, g) { const S = G.S, v = (g.fr === 'korn' ? 20 : 8) * (hatAmt(S, 'feld') ? .75 : 1); g.mond = (g.mo || 0) / Math.max(1, g.arb); g.mo = 0; g.saat = g.arb / einh(g); g.ph = 1; g.arb = 0; g.ertrag = 0; g.wu = 0; g.bo = bodenVon(S, g); jedeZelle(g.x, g.z, g.w, g.b, g.t, c => S.boden[c] = Math.max(5, S.boden[c] - v * g.saat)); }
function fertigBau(G, g) {
  const S = G.S, erst = !g.fe; g.f = 1; g.fe = true; g.grund = ''; if (g.aus) { g.aus = 0; g.st = 2; } raster(G);
  melde(G, (erst ? 'Fertig: ' : 'Ausgebaut: ') + BAU[g.typ].n + '.', 'gut', g.x, g.z); if (g.typ === 'haus') wohnen(G);
  for (const k in S.spieler) if (S.spieler[k].banner === g.id && !BAU[g.typ].pl) S.spieler[k].banner = 0;
  if (erst && BAU[g.typ].pl && S.leute.filter(a => erw(a) && !a.j).length > 2) befehl(G, '', { a: 'leute', id: g.id, n: 1 });
  if (g.typ === 'kloster') { S.freude = 25; melde(G, 'Das Kloster steht. Die Glocke ist im ganzen Tal zu hören.', 'gut', g.x, g.z); }
}
function person1(G, a, dt) {
  const S = G.S; a.heim = 0; if (!a.q.length) { a.q = plane(G, a); a.p = null; }
  const s = a.q[0]; if (!s) return;
  if (s[0] === 'geh') {
    a.tu = 'geh'; if (!a.p) { a.p = wegfinden(G, a.x, a.z, s[1], s[2]); a.pi = 0; if (!a.p) { if (a.zi) G.unerr.add(a.zi); if (a.zg) { G.unerr.add('g' + a.zg); const g = geb(S, a.zg); if (g) g.grund = 'Kein Weg dorthin, der Fluss oder ein Fels ist dazwischen'; } a.q = [['ruh', 3]]; a.tr = a.tr && a.tr.r === 'x' ? null : a.tr; if (G.sperr[zelle(a.x, a.z)] && G.W.nass[zelle(a.x, a.z)]) { a.x = heim(S).x; a.z = heim(S).z; } return; } }
    let v = 2.7 * dt * (a.g < 40 ? .7 : 1);
    while (v > 0) {
      let zx, zz; const letzt = a.pi >= a.p.length; if (letzt || a.pi === a.p.length - 1) { zx = s[1]; zz = s[2]; } else { const c = a.p[a.pi]; zx = (c % N + .5) * ZELLE; zz = ((c / N | 0) + .5) * ZELLE; }
      const c = zelle(a.x, a.z), f = gang(G, c), d = abst(a.x, a.z, zx, zz), w = v * f;
      if (d <= w || d < .05) { a.x = zx; a.z = zz; v -= d / f; const e = zelle(zx, zz); if (!G.belegt[e]) S.pfad[e] = Math.min(255, S.pfad[e] + 9); a.pi++; if (a.pi >= a.p.length) { a.q.shift(); a.p = null; break; } } else { a.r = Math.atan2(zx - a.x, zz - a.z); a.x += (zx - a.x) / d * w; a.z += (zz - a.z) / d * w; v = 0; }
    }
  } else if (s[0] === 'arb') {
    a.tu = s[2]; const ist = a.zg ? geb(S, a.zg) : 0, f = s[2] === 'heil' || s[2] === 'da' ? 1 : tatkraft(G, a, ist); s[1] -= dt * f; if (s[4] !== undefined && s[2] === 'fisch') a.r = Math.atan2(s[4] - a.x, s[5] - a.z);
    if (ist) { const t = s[2] === 'bau' ? 'bau' : s[2] === 'saat' || s[2] === 'ernte' ? 'hof' : ist.typ; a.e[t] = (a.e[t] || 0) + dt; }
    if (s[1] <= 0) { a.q.shift(); TUN[s[2]](G, a, s[3], s[4], 5, s[5]); }
  } else if (s[0] === 'nimm') { const n = nimm(S, s[1], s[2]); a.q.shift(); if (n) a.tr = { r: s[1], n }; else a.q = []; } else if (s[0] === 'lad') {
    a.q.shift(); const g = geb(S, s[1]); if (g && a.tr) { if (g.f < 1) { const m = Math.min(a.tr.n, Math.max(0, (bedarf(g).k[a.tr.r] || 0) - (g.mat[a.tr.r] || 0))); g.mat[a.tr.r] = (g.mat[a.tr.r] || 0) + m; a.tr = a.tr.n - m > 0 ? { r: a.tr.r, n: a.tr.n - m } : null; } else if (g.ein) { g.ein[a.tr.r] = (g.ein[a.tr.r] || 0) + a.tr.n; a.tr = null; } }
  } else if (s[0] === 'abg') { a.q.shift(); if (a.tr) { const n = einlagern(S, a.tr.r, a.tr.n); if (n < a.tr.n && !G.vollTag) { G.vollTag = tag(S) + 1; melde(G, 'Das Lager ist voll, Waren gehen verloren.', 'warn'); } a.tr = null; } } else { a.tu = 'ruh'; if (s[2]) a.heim = s[2]; s[1] -= dt; if (s[1] <= 0 || (s[2] !== undefined && !nacht(S) && !a.k)) a.q.shift(); }
}

/* ---------- Der Tag ---------- */
function wuerfelWetter(G, d) { const S = G.S, m = d % JAHR, R = regel(S), kalt = m > (R.lang ? 7 : 8) || m < (R.lang ? 3 : 2), r = G.z(), T = [7, 11, 14, 18, 22, 20, 14, 9, 5, -2, -6, -2][m], t = Math.round(T + (G.z() - .5) * 6 + R.temp * (kalt ? 1 : .3) - (kalt && S.omen.winter ? 5 : 0)); let w = r < .42 ? 'klar' : r < .72 ? 'regen' : r < .82 ? 'sturm' : r < .92 ? 'nebel' : 'klar'; if (m > 2 && m < 7 && r > .9) w = 'duerre'; if (w === 'regen' && t < 1) w = 'schnee'; return [w, t]; }
function tagesWetter(G) { const S = G.S;[S.wetter, S.temp] = S.vor.shift(); S.vor.push(wuerfelWetter(G, tag(S) + 4)); }
const wasser = (S, h) => S.geb.some(b => b.typ === 'brunnen' && b.fe && abst(b.x, b.z, h.x, h.z) < BAU.brunnen.r);
export const heizen = (S, g) => Math.max(.25, (13 - S.temp) / 7) * (g.st === 2 ? .65 : 1) * regel(S).heiz;
export const lagerfeuer = (S, n) => Math.ceil(n / 5) * Math.max(.4, (13 - S.temp) / 5) * regel(S).heiz; // n Leute ohne Haus
export const portionen = (S, k) => GERICHT[k].aus[k] * regel(S).koch;
export const ertrag = (S, g, fr = g.fr) => (fr === 'korn' ? 2.6 : 2.9) * regel(S).ernte * (S.omen.ernte === fr ? .45 : 1); // je Einheit bei Boden 70
function wohnen(G) {
  const S = G.S, frei = new Map(S.geb.filter(g => g.typ === 'haus' && g.fe).map(g => [g.id, platz(g)])); for (const a of S.leute) { if (a.h && !frei.has(a.h)) a.h = 0; if (a.h) frei.set(a.h, frei.get(a.h) - 1); }
  const fam = {}; for (const a of S.leute) if (!a.h) (fam[a.f] ||= []).push(a);
  for (const l of Object.values(fam)) { const da = S.leute.find(p => p.f === l[0].f && p.h && frei.get(p.h) >= l.length); let z = da && da.h; if (!z) { let m = -1; for (const [id, n] of frei) if (n >= l.length && n > m) { m = n; z = id; } } if (z) { for (const a of l) a.h = z; frei.set(z, frei.get(z) - l.length); } }
}
function stirb(G, a, woran) { const S = G.S; S.leute.splice(S.leute.indexOf(a), 1); if (a.zi) G.res.delete(a.zi); S.trauer = Math.min(30, S.trauer + (woran === 'Alter' ? 3 : 6)); S.stat.tote++; melde(G, a.n + ' ist gestorben (' + woran + ', ' + (a.a | 0) + ').', woran === 'Alter' ? '' : 'schlecht', a.x, a.z); }
export function faktoren(G) {
  const S = G.S, n = S.leute.length || 1, F = [], H = S.geb.filter(g => g.typ === 'haus' && g.fe), ohne = S.leute.filter(a => !a.h).length / n, nah = t => { const l = S.geb.filter(g => g.typ === t && g.fe && (t !== 'schenke' || g.an)); return S.leute.filter(a => { const h = geb(S, a.h); return h && l.some(g => abst(g.x, g.z, h.x, h.z) < BAU[t].r); }).length / n; };
  F.push(['Essen', Math.round(S.hunger > .02 ? -8 - 32 * S.hunger : 8), S.hunger > .02 ? 'Es reicht nicht für alle.' : 'Alle sind satt.']);
  F.push(['Abwechslung', [0, 0, 2, 4, 6, 8, 10, 11, 12][Math.min(8, S.vielfalt)], S.vielfalt + ' Sorten auf dem Tisch. Ab zwei gibt es einen Bonus, ab vier werden die Leute seltener krank.']);
  const fein = S.leute.filter(a => geb(S, a.h)?.st === 2).length / n; if (fein) F.push(['Gute Tafel', S.vielfalt >= erwartet(S) ? Math.round(4 * fein) : -Math.round(6 * fein), 'Im Fachwerkhaus erwarten sie ' + erwartet(S) + ' Sorten. Bekommen sie die, arbeiten sie 15 % schneller.']);
  const ha = hainWirkt(S); if (ha) F.push(['Alter Hain', ha > 0 ? 4 : -6, ha > 0 ? 'Die Alte Eiche steht in ihrem Wald.' : 'Um die Alte Eiche ist es kahl geworden.']);
  F.push(['Ration', RATION[S.ration].s, 'Eingestellt: ' + RATION[S.ration].n + '.']);
  if (S.temp < 8) F.push(['Wärme', Math.round(S.frost > .02 ? -5 - 25 * S.frost : 6), S.frost > .02 ? 'Ein Teil der Feuer bleibt aus.' : 'Jeder Herd brennt.']);
  F.push(['Obdach', Math.round(7 - 24 * ohne), ohne ? Math.round(ohne * n) + ' Leute schlafen im Zelt.' : 'Alle haben ein Dach.']);
  F.push(['Wasser', H.length ? Math.round(6 * H.filter(h => wasser(S, h)).length / H.length - 2) : 0, 'Anteil der Häuser mit Brunnen in 50 m.']);
  F.push(['Kapelle', Math.round(9 * nah('kapelle')), 'Anteil der Leute im Umkreis einer Kapelle.']); F.push(['Schenke', Math.round(9 * nah('schenke')), 'Zählt nur, wenn sie besetzt ist und Korn hat.']);
  if (H.length) F.push(['Gute Häuser', Math.round(8 * H.filter(h => h.st === 2).length / H.length), 'Anteil der Fachwerkhäuser.']);
  if (S.trauer > .5) F.push(['Trauer', -Math.round(S.trauer), 'Klingt langsam ab, mit Kapelle doppelt so schnell.']); if (S.freude > .5) F.push(['Gute Erinnerung', Math.round(S.freude), 'Feste und große Taten. Klingt langsam ab.']);
  return F;
}
function vorboten(G) { // wird vor der Aussaat und im Frühsommer gewürfelt und gleich angesagt
  const S = G.S, R = regel(S), j = imJahr(S), O = S.omen; if (tag(S) < JAHR) return;
  if (j === 0) { O.ernte = G.z() < R.miss ? (G.z() < .6 ? 'korn' : 'gemuese') : ''; if (O.ernte) melde(G, OMEN[O.ernte].t, 'schlecht'); }
  if (j === 3) { O.winter = G.z() < (R.kette && O.ernte ? .8 : R.winter) ? 1 : 0; if (O.winter) melde(G, OMEN.winter.t, 'schlecht'); }
}
export const omen = S => [imJahr(S) < 9 && S.omen.ernte, imJahr(S) > 2 && S.omen.winter && 'winter'].filter(Boolean); // was gerade angesagt ist
function neuerTag(G) {
  const S = G.S, R = regel(S), U = R.un, n = S.leute.length, winterkalt = S.temp < 6; G.vollTag = 0;
  for (const k in S.bilanz) { const b = S.bilanz[k]; b.vp = b.p; b.vm = b.m; b.p = b.m = 0; }
  // Essen
  const soll = S.leute.reduce((s, a) => s + (erw(a) ? 1 : .6), 0) * RATION[S.ration].f * R.isst, art = {}, hat = nimmEssen(S, soll, art); S.hunger = soll ? 1 - hat / soll : 0; S.vielfalt = Object.values(art).filter(v => v > soll * .035).length; { const gut = S.vielfalt >= erwartet(S) && S.hunger < .05; for (const a of S.leute) a.gt = gut && geb(S, a.h)?.st === 2 ? 1 : 0; }
  // Heizen: erst die Häuser, dann das Lagerfeuer
  const H = S.geb.filter(g => g.typ === 'haus' && g.fe && S.leute.some(a => a.h === g.id)); let kalt = new Set(), will = 0, gab = 0;
  const wol = S.leute.filter(a => !a.h), stellen = H.map(h => [h.id, heizen(S, h)]); if (wol.length) stellen.push([0, lagerfeuer(S, wol.length)]);
  for (const [id, b] of stellen) { will += b; const m = Math.min(b, S.res.scheite); S.res.scheite -= m; buche(S, 'scheite', -m); gab += m; if (m < b * .7) kalt.add(id); } S.frost = will ? 1 - gab / will : 0;
  // Kleidung und Gesundheit
  const kl = Math.min(1, S.res.kleidung / (n || 1)); if (imJahr(S) > 8) { const m = Math.min(S.res.kleidung, n * kl / 6); S.res.kleidung -= m; buche(S, 'kleidung', -m); }
  const krank = S.leute.filter(a => a.k > 0).length; if (R.seuche && krank > 3 && krank > n * .12) { if (!S.seucht) { S.seucht = 1; melde(G, 'Eine Krankheit geht um. Kräuter und ein Heiler halten sie klein.', 'schlecht'); } } else if (!krank) S.seucht = 0;
  for (const a of [...S.leute]) {
    a.a += 4 / JAHR; let d = S.vielfalt > 3 ? 9 : 7; if (S.hunger > .03) d = -(9 + 9 * G.z()) * S.hunger * R.zehr; if (winterkalt && kalt.has(a.h)) d -= Math.max(0, 6 - S.temp) * 2.1 * (1 - .5 * kl) * (a.h ? 1 : 1.25); if (S.ration === 'knapp') d -= 2;
    if (a.k > 0) { a.k--; d -= 11 * R.leid; if (a.k <= 0) a.k = 0; } else { const h = geb(S, a.h); let p = .003 * U + (h && !wasser(S, h) ? .009 : 0) + (!a.h && winterkalt ? .015 : 0) + (a.g < 50 ? .02 : 0); if (S.vielfalt > 3) p *= .6; if (S.leute.some(b => b !== a && b.k > 0 && a.h && b.h === a.h)) p += .12; if (R.seuche) p += R.seuche * krank / n; if ((a.im || 0) > tag(S)) p = 0; if (R.kette && S.hunger > .1) p += .03 * S.hunger; if (G.z() < p) { a.k = 5; if (R.seuche) a.im = tag(S) + 14; a.q = []; if (!S.leute.some(b => b !== a && b.k > 0)) melde(G, a.n + ' ist krank geworden.', 'warn', a.x, a.z); } }
    a.g = klemm(a.g + d, 0, 100); if (a.g <= 0) stirb(G, a, S.hunger > .03 ? 'Hunger' : winterkalt && kalt.has(a.h) ? 'Kälte' : 'Krankheit'); else if (a.a > 58 && G.z() < .006 * (a.a - 57)) stirb(G, a, 'Alter');
  }
  // Verderb, Werkzeug, Hinterhöfe, Schenke
  for (const k in S.res) if (WARE[k].faul) { const m = S.res[k] * WARE[k].faul * R.faul * (S.temp < 3 ? .35 : 1); S.res[k] -= m; buche(S, k, -m); }
  const w = S.leute.filter(a => a.j).length * .08, m = Math.min(S.res.werkzeug, w); S.res.werkzeug -= m; buche(S, 'werkzeug', -m);
  const d = tag(S);
  for (const g of S.geb) {
    if (g.typ === 'haus' && g.fe && g.hh) { const fw = g.st === 2 ? 2 : 1; if (g.hh === 'beet' && imJahr(S) < 9) einlagern(S, 'gemuese', fw); if (g.hh === 'huhn' && (imJahr(S) < 9 || nimm(S, 'korn', .2) || true)) einlagern(S, 'fleisch', (imJahr(S) < 9 ? .7 : .4) * fw); if (g.hh === 'ziege') { einlagern(S, 'felle', .25 * fw); einlagern(S, 'fleisch', .25 * fw); } }
    if (g.typ === 'schenke' && g.fe) { const b = n / 10; g.an = arbeiter(S, g).length > 0 && S.res.korn >= b; if (g.an) { S.res.korn -= b; buche(S, 'korn', -b); g.grund = ''; } else g.grund = arbeiter(S, g).length ? 'Es fehlt: Korn' : 'Kein Wirt'; }
  }
  // Natur
  const v = hatAmt(S, 'wald') ? 6.5 : 4.4; let alt = 0; if (imJahr(S) < 9) for (let i = 0; i < S.bz.length; i++) if (S.bz[i] && S.bz[i] < 100) S.bz[i] = Math.min(100, S.bz[i] + v); for (let i = 0; i < S.bz.length; i++) if (S.bz[i] > 60) alt++; G.neuBaum++;
  hainTag(G); const gun = (S.segen > d ? 1.5 : 1) * (hainWirkt(S) > 0 ? 1.15 : 1), nat = R.natur * 1.15 * gun; // Gunst: Weißer Hirsch und Alter Hain
  const wk = S.wildK = 60 * alt / (S.bz.length * .92 || 1); S.wild = Math.max(1, S.wild + .2 * nat * S.wild * (1 - S.wild / wk)); for (const [k, v] of [['fisch', .32], ['lachs', .3], ['aal', .3], ['kraut', imJahr(S) < 9 ? .32 : 0]]) S[k] = Math.min(100, S[k] + v * nat * (S[k] + 3) * (1 - S[k] / 100));
  if (!S.groll && S.fisch < 12) { S.groll = 1; melde(G, 'Der Fluss ist leer gefischt, der Flussgeist grollt. Die Netze bleiben halb leer, bis ihr ihm etwas gebt oder die Fische zurück sind.', 'schlecht'); } else if (S.groll && S.fisch > 45) { S.groll = 0; melde(G, 'Die Fische sind zurück, der Flussgeist ist versöhnt.', 'gut'); }
  if (imJahr(S) === 0 && hainWirkt(S) > 0) { einlagern(S, 'kraeuter', 6); if (S.rang) einlagern(S, 'baerlauch', 4); melde(G, 'Unter der Alten Eiche sprießt es: Der Hain schenkt euch Kräuter.', 'gut', S.hain.x, S.hain.z); }
  if (imJahr(S) > 0 && imJahr(S) < 9) G.W.buesche.forEach((b, i) => { let k = 0; const c = zelle(b.x, b.z); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const e = c + x + y * N, t = e >= 0 && e < N * N ? G.baumz[e] : -1; if (t >= 0 && S.bz[t] > 40) k++; } S.bb[i] = G.belegt[c] ? 0 : Math.min(12, S.bb[i] + Math.min(3, k * .9) * (R.natur + 1) / 2 * (S.bb[i] < 1 ? .6 : S.bb[i] < 4 ? 1 : 1.5) * gun); });
  for (let i = 0; i < S.pfad.length; i++) if (S.pfad[i]) S.pfad[i] = Math.max(0, S.pfad[i] * .955 - 1);
  vorboten(G);
  tagesWetter(G);
  // Felder
  const j = imJahr(S);
  for (const g of S.geb) if (g.typ === 'acker') {
    if (j === 0) { if (g.we && d > 0) g.fr = g.fr === 'korn' ? 'gemuese' : g.fr === 'gemuese' ? 'brache' : 'korn'; g.ph = 0; g.arb = 0; g.mo = 0; g.wu = 0; if (g.fr === 'brache') { jedeZelle(g.x, g.z, g.w, g.b, g.t, c => S.boden[c] = Math.min(98, S.boden[c] + 25)); } g.bo = bodenVon(S, g); }
    if (g.ph === 0 && j > 3 && g.fr !== 'brache') { if (g.arb > 0) gesaet(G, g); else { g.ph = 3; } }
    if (g.ph === 1) g.wu += 19 + (S.wetter === 'regen' ? 9 : S.wetter === 'duerre' ? -13 : S.wetter === 'sturm' ? -3 : 0);
    if (g.ph === 1 && j >= 6) { g.ph = 2; g.arb = 0; } if (g.ph === 2 && j > 8) { const o = 1 - g.arb / (einh(g) * g.saat); g.ph = 3; if (o > .05) melde(G, Math.round(o * 100) + ' % eines Ackers sind erfroren, weil die Ernte zu spät kam.', 'schlecht', g.x, g.z); }
  }
  if (S.wetter === 'sturm') { const h = wahl(G, S.geb.filter(g => g.typ !== 'lager' && g.fe && !BAU[g.typ].feld && !BAU[g.typ].weg)); if (h && G.z() < .3 * U && !h.aus) { h.f = .8; for (const r in bedarf(h).k) h.mat[r] = Math.floor(bedarf(h).k[r] * .8); melde(G, 'Der Sturm hat ein Dach beschädigt: ' + BAU[h.typ].n + '.', 'warn', h.x, h.z); } }
  brand(G, U);
  // Stimmung läuft jeden Tag ein Stück auf ihren Zielwert zu
  const kap = S.geb.some(g => g.typ === 'kapelle' && g.fe); S.trauer *= kap ? .84 : .92; S.freude *= .93; S.fakt = faktoren(G); const ziel = klemm(R.grund + S.fakt.reduce((s, f) => s + f[1], 0), 0, 100); S.ziel = ziel; S.stimmung += (ziel - S.stimmung) * (ziel > S.stimmung ? R.auf : .22);
  // Zuzug, Geburten, Abschied
  wohnen(G); const frei = S.geb.reduce((s, g) => s + platz(g), 0) - S.leute.filter(a => a.h).length;
  if (j % 3 === 0 && d > 2) { let k = S.stimmung > R.zuzug[0] + 23 ? 2 : S.stimmung >= R.zuzug[0] ? 1 : 0, f = frei - S.leute.filter(a => !a.h).length; if (k && f < 3) melde(G, 'Eine Familie zog weiter: kein freies Haus.', 'warn'); else if (k && essen(S) < n * R.zuzug[1]) melde(G, 'Eine Familie zog weiter: zu wenig Vorräte.', 'warn'); else while (k-- > 0 && f >= 3) { const kd = Math.min(f - 2, 1 + (G.z() * 2 | 0)), nm = familie(G, 2, kd, 8, G.W.start.z); f -= 2 + kd; S.stat.zu += 2 + kd; melde(G, 'Familie ' + nm + ' zieht zu, ' + (2 + kd) + ' Leute.', 'gut'); } wohnen(G); }
  for (const a of [...S.leute]) if (a.w && a.h && a.a > 18 && a.a < 42 && S.hunger < .05 && S.leute.some(b => !b.w && b.f === a.f && erw(b)) && G.z() < .024 * S.stimmung / 60 && S.leute.filter(b => b.h === a.h).length <= platz(geb(S, a.h))) { const p = person(G, a.f, a.n.split(' ')[1], G.z() < .5, 0, a.x, a.z, a.h); S.stat.geb++; melde(G, p.n + ' ist geboren.', 'gut', a.x, a.z); }
  if (S.stimmung < 22 && G.z() < .4 && S.leute.length > 4) { const f = wahl(G, S.leute).f, l = S.leute.filter(a => a.f === f); if (l.length < S.leute.length) { S.leute = S.leute.filter(a => a.f !== f); melde(G, 'Familie ' + l[0].n.split(' ')[1] + ' hat das Dorf verlassen.', 'schlecht'); } }
  if (d % 3 === 0 && S.geb.some(g => g.typ === 'handel' && g.fe)) haendler(G);
  rang(G); ratTag(G, U);
}
function brand(G, U) { const S = G.S, H = S.geb.filter(g => g.fe && g.f >= 1 && (g.typ === 'haus' || g.typ === 'backhaus' || g.typ === 'schmiede')); if (H.length < 4 || G.z() > .012 * U * (S.wetter === 'duerre' ? 5 : 1)) return; const g = wahl(G, H); if (wasser(S, g)) { melde(G, 'Feuer im ' + BAU[g.typ].n + '! Der Brunnen war nah genug, alles gelöscht.', 'warn', g.x, g.z); return; } abbrennen(G, g); if (regel(S).kette) for (const h of H) if (h !== g && abst(h.x, h.z, g.x, g.z) < 18 && !wasser(S, h) && G.z() < .6) abbrennen(G, h); }
function abbrennen(G, g) { const S = G.S; g.f = .3; g.fe = false; g.st = 0; g.aus = 0; g.mat = {}; for (const r in bedarf(g).k) g.mat[r] = Math.floor(bedarf(g).k[r] * .3); for (const a of S.leute) if (a.j === g.id) a.j = 0; wohnen(G); melde(G, BAU[g.typ].n + ' abgebrannt, kein Brunnen in Reichweite.', 'schlecht', g.x, g.z); }
export function haendler(G) {
  const S = G.S; let kap = 40, ein = 0, aus = 0; const f = hatAmt(S, 'markt') ? 1.25 : 1;
  for (const k in S.handel) if (S.handel[k][0] === 'ab') { const n = Math.min(kap, Math.max(0, Math.floor(S.res[k]) - S.handel[k][1])); if (n > 0) { nimm(S, k, n); kap -= n; ein += n * WARE[k].p * f; } } S.silber += Math.round(ein);
  for (const k in S.handel) if (S.handel[k][0] === 'kauf') { const p = WARE[k].p * 2, n = Math.min(kap, Math.max(0, S.handel[k][1] - Math.floor(S.res[k])), Math.floor(S.silber / p)); if (n > 0) { const m = einlagern(S, k, n); kap -= m; S.silber -= m * p; aus += m * p; } }
  if (ein || aus) melde(G, 'Der Händler war da: ' + Math.round(ein) + ' Silber eingenommen, ' + aus + ' ausgegeben.', 'gut'); else if (tag(S) % JAHR < 3 || !Object.keys(S.handel).length && tag(S) % 6 === 0) melde(G, 'Der Händler zog leer weiter. Ein- und Verkauf stellt ihr am Handelsplatz ein.', '');
}
export const erfuellt = (S, [a, k, n]) => a === 'ew' ? [S.leute.length, k] : a === 'geb' ? [S.geb.filter(g => g.typ === k && g.fe).length, n] : a === 'ware' ? [Math.floor(S.res[k]), n] : [S.geb.filter(g => g.typ === 'haus' && g.st === 2).length, k];
function rang(G) { const S = G.S, R = RANG[S.rang + 1]; if (R && R.will.every(w => { const [i, s] = erfuellt(S, w); return i >= s; })) { S.rang++; S.freude = Math.min(25, S.freude + 10); melde(G, 'Aus eurem ' + RANG[S.rang - 1].n + ' ist ein ' + R.n + ' geworden. Neue Gebäude sind frei.', 'gut'); } }

/* ---------- Dorfrat ---------- */
function ratTag(G, U) {
  const S = G.S, d = tag(S), j = imJahr(S); if (S.rat || d < 2) return; const L = [], turm = S.geb.some(g => g.typ === 'turm' && arbeiter(S, g).length);
  if (S.wetter === 'sturm') L.push('bruch', 'bruch'); if (j > 8 && !turm) L.push('woelfe', 'woelfe'); if (j === 8 && essen(S) > S.leute.length * 9) L.push('fest', 'fest', 'fest'); if (S.rang > 0 && j < 9 && S.wild > .7 * wildK(S) && d >= (S.hirschAb || 0)) L.push('hirsch', 'hirsch'); if (j < 3 && S.wetter === 'regen' && !(S.ruhe > d) && S.geb.some(g => g.typ === 'haus' && G.W.uferAbst(g.x, g.z) < 20)) L.push('hochwasser', 'hochwasser');
  if (S.leute.length < 60) L.push('fremde'); if (j > 5) L.push('wanderer'); const l = L.filter(x => x !== S.letztRat); if (!l.length || G.z() > .16 * U + (l[0] !== 'fremde' ? .12 : 0)) return;
  const art = wahl(G, l); S.letztRat = art; S.rat = { art, o: RAT[art].o, st: {}, bis: 60 }; // bis: echte Sekunden im Zusammenspiel
}
export function ratZaehlen(G, ende) {
  const S = G.S, R = S.rat; if (!R) return; const da = Object.keys(S.spieler).filter(k => S.spieler[k].da), st = da.filter(k => R.st[k] !== undefined); if (!ende && st.length < Math.max(1, da.length)) return;
  const z = R.o.map((_, i) => st.filter(k => R.st[k] === i).length), m = Math.max(...z), b = z.map((v, i) => v === m ? i : -1).filter(i => i >= 0), o = m ? b[G.z() * b.length | 0] : R.o.length - 1; S.rat = null; const t = RATFOLGE[R.art](G, o); melde(G, RAT[R.art].n + ': ' + t, 'rat'); S.ratfolge = [RAT[R.art].n, R.o[o], t];
}
const ausfall = (G, f) => { for (const a of G.S.leute) if (erw(a) && G.z() < f) { a.tr = null; a.q = [['ruh', TAG * .4]]; a.p = null; } };
const RATFOLGE = {
  fremde(G, o) { const S = G.S; if (o === 0) { const k = 1 + (G.z() * 2 | 0), n = familie(G, 2, k, 8, G.W.start.z); wohnen(G); return 'Familie ' + n + ' bleibt, ' + (2 + k) + ' Leute.'; } if (o === 1) { nimmEssen(S, 15); S.freude += 6; return 'Sie ziehen dankbar weiter. Euer Ruf wächst.'; } S.trauer += 4; return 'Manche im Dorf schämen sich.'; },
  woelfe(G, o) { const S = G.S; if (o === 0) { einlagern(S, 'felle', 6); if (S.leute.some(erw) && G.z() < .4) { const a = wahl(G, S.leute.filter(erw)); a.g = Math.max(8, a.g - 55); a.k = 5; a.q = []; return 'Sechs Felle, aber ' + a.n + ' ist verletzt.'; } return 'Sechs Felle, alle heil zurück.'; } if (o === 1) { const n = nimm(S, 'scheite', 20); return n >= 20 ? 'Das Feuer hält sie fern.' : 'Das Holz reichte nicht bis zum Morgen.'; } const l = S.geb.filter(g => g.hh && g.hh !== 'beet'); if (l.length) { wahl(G, l).hh = ''; raster(G); return 'Am Morgen ist ein Stall leer.'; } S.trauer += 5; return 'Eine lange Nacht ohne Schlaf.'; },
  fest(G, o) { const S = G.S; if (o === 0) { nimmEssen(S, 30); S.freude += 16; return 'Davon reden sie noch im Frühling.'; } if (o === 1) { nimmEssen(S, 10); S.freude += 6; return 'Ein ruhiger, schöner Abend.'; } S.trauer += 2; return 'Man arbeitet weiter, etwas stiller als sonst.'; },
  wanderer(G, o) { const S = G.S; if (o === 0 && essen(S) >= 20) { nimmEssen(S, 20); einlagern(S, 'werkzeug', 4); return 'Vier gute Werkzeuge für das Dorf.'; } if (o === 1 && S.res.felle >= 12) { nimm(S, 'felle', 12); einlagern(S, 'werkzeug', 6); return 'Sechs gute Werkzeuge für das Dorf.'; } return o === 2 ? 'Er nickt und geht.' : 'Dafür habt ihr zu wenig, er geht weiter.'; },
  bruch(G, o) { const S = G.S; let n = 0; for (let v = 0; v < 400 && n < 8; v++) { const i = G.z() * S.bz.length | 0; if (S.bz[i] > 70 && i !== S.hain?.i) { S.bz[i] = 0; n++; } } G.neuBaum++; if (o === 0) { einlagern(S, 'holz', 20); ausfall(G, .7); return 'Zwanzig Stämme gestapelt.'; } return 'Das Holz fault im Wald.'; },
  hirsch(G, o) { const S = G.S; S.hirschAb = tag(S) + 16; if (o === 0) { S.segen = tag(S) + JAHR; S.freude = Math.min(25, S.freude + 6); return 'Er sieht euch lange an und geht. Ein Jahr lang wächst im Tal alles schneller nach.'; } if (o === 1) { ausfall(G, .5); einlagern(S, 'salbei', 10); einlagern(S, 'baerlauch', 10); einlagern(S, 'pilze', 12); return 'Er führt euch auf eine Lichtung voller Salbei, Bärlauch und Pilze.'; } einlagern(S, 'fleisch', 40); einlagern(S, 'felle', 8); S.wild = Math.max(2, S.wild * .4); S.trauer = Math.min(30, S.trauer + 4); return 'Viel Fleisch, aber der Wald ist danach still.'; },
  hochwasser(G, o) { const S = G.S; if (o === 0 && S.res.holz >= 15) { nimm(S, 'holz', 15); return 'Die Dämme halten.'; } if (o === 1) { ausfall(G, .8); return 'Nasse Füße, aber alles ist trocken geblieben.'; } let v = 0; for (const k of ['korn', 'mehl', 'brot', 'scheite']) { const m = S.res[k] * .3; S.res[k] -= m; v += m; } return Math.round(v) + ' Vorräte sind verdorben.'; }
};

/* ---------- Takt ---------- */
export function tick(G, dt) { // dt in Spielsekunden, in Schritten von SCHRITT
  const S = G.S; G.rest += dt; let n = 0;
  while (G.rest >= SCHRITT && n++ < 80) { G.rest -= SCHRITT; if (S.rat || !S.leute.length) { G.rest = 0; break; } const d = tag(S); S.t += SCHRITT; for (const a of [...S.leute]) person1(G, a, SCHRITT); if (tag(S) !== d) neuerTag(G); }
}

/* ---------- Packen: Spielstand und Netz ---------- */
const FELD = ['bz', 'bb', 'pfad', 'boden'];
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function packe(G) { const o = { ...G.S }; for (const k of FELD) o[k] = b64(G.S[k]); o.leute = G.S.leute.map(a => ({ ...a, p: null })); return JSON.stringify(o); }
export function entpacke(s) { const S = typeof s === 'string' ? JSON.parse(s) : s; if (S.v === 1) { S.v = 2; S.stufe = 'einfach'; S.omen = { winter: 0, ernte: '' }; } const alt = S.v === 2; if (alt) { S.v = 3; for (const k in WARE) S.res[k] ??= 0; const f = S.fisch; Object.assign(S, BESTAND(), { fisch: f }); for (const k in GRENZE0) S.grenze[k] ??= GRENZE0[k]; for (const g of S.geb) if (g.typ === 'heiler') g.ein ||= {}; } if (S.v !== VERSION) throw Error('Spielstand aus einer anderen Version'); for (const k of FELD) S[k] = u8(S[k]); for (const a of S.leute) { a.p = null; } const G = fertigG(S, welt(S.seed)); if (alt) findeHain(G); return G; }
const rund = v => Math.round(v * 100) / 100;
/* Kurzer Takt für Mitspieler: alles außer den großen Feldern, Leute ohne ihre Schrittliste */
export function kurz(G) { const o = { ...G.S }; for (const k of FELD) delete o[k]; o.leute = G.S.leute.map(a => ({ ...a, q: undefined, p: undefined, pi: undefined, e: a.e, x: rund(a.x), z: rund(a.z), r: rund(a.r || 0), a: rund(a.a), g: Math.round(a.g) })); return o; }
export function ausKurz(G, o) { const S = G.S, sig = l => l.map(g => g.id + (g.fe ? 'f' : '')).join(), alt = sig(S.geb); for (const k in o) S[k] = o[k]; if (sig(S.geb) !== alt) raster(G); for (const a of S.leute) a.q = []; }
