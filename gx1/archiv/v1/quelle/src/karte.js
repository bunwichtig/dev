// Die Karte: Epochen als gestapelte Schichten Papier. Höhe ist Zeit.
import { N, EP } from './daten.js';
import { X, Y, zufall, risse, wirkung, bauten, burgKraft, kanten } from './kern.js';
import { setze, figurVon, TUSCHE } from './figuren.js';
export const T = 100, TY = 80, H = 17, RAND = 150;
export const B = N * T, BH = N * TY;
export const ort = (S, i) => [(X(i) + .5) * T, (Y(i) + .56) * TY - S.f[i].e * H];
const streu = (() => { const r = zufall(4711); return Array.from({ length: (N + 1) * (N + 1) }, () => [(r() - .5) * 26, (r() - .5) * 20]); })();
const punkt = (x, y) => { const [a, b] = streu[y * (N + 1) + x], rand = !x || !y || x === N || y === N ? .9 : 1; return [x * T + a * rand, y * TY + b * rand]; };
function umriss(S, L) { // Ränder des Gebiets e >= L als weiche Pfade
  const an = (x, y) => x >= 0 && y >= 0 && x < N && y < N && S.f[y * N + x].e >= L, von = new Map(), dazu = (a, b, c, d) => { const k = b * 99 + a; von.set(k, [...(von.get(k) || []), [c, d]]); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (an(x, y)) { if (!an(x, y - 1)) dazu(x, y, x + 1, y); if (!an(x + 1, y)) dazu(x + 1, y, x + 1, y + 1); if (!an(x, y + 1)) dazu(x + 1, y + 1, x, y + 1); if (!an(x - 1, y)) dazu(x, y + 1, x, y); }
  const p = new Path2D();
  while (von.size) {
    const [k0] = von.keys(); let x = k0 % 99, y = (k0 / 99) | 0, vx = 0, vy = 0; const s = [];
    for (;;) { const k = y * 99 + x, l = von.get(k); if (!l) break; let n = 0; if (l.length > 1) n = Math.max(0, l.findIndex(([a, b]) => (a - x) * -vy + (b - y) * vx > 0)); const [a, b] = l.splice(n, 1)[0]; if (!l.length) von.delete(k); s.push(punkt(x, y)); vx = a - x; vy = b - y; x = a; y = b; }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = s.length; p.moveTo(...m(s[z - 1], s[0])); s.forEach((q, i) => p.quadraticCurveTo(...q, ...m(q, s[(i + 1) % z]))); p.closePath();
  }
  return p;
}
let papier;
export function pergament() {
  if (papier) return papier; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = zufall(9); g.fillStyle = '#c9b487'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 90; k++) { const x = r() * 512, y = r() * 512, w = 30 + r() * 90; for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) { if (x + a + w < 0 || x + a - w > 512 || y + b + w < 0 || y + b - w > 512) continue; const v = g.createRadialGradient(x + a, y + b, 0, x + a, y + b, w); const f = k % 2 ? '255,240,200' : '110,78,36'; v.addColorStop(0, `rgba(${f},.10)`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(0, 0, 512, 512); } }
  for (let k = 0; k < 2600; k++) { g.fillStyle = r() < .5 ? '#6b4d2214' : '#fff4d61c'; const a = r() * 3; g.fillRect(r() * 512, r() * 512, 1 + a * 3, .8); }
  return papier = c;
}
let fleck; // Wasserfarbe, einmal gemalt und für jede Schicht versetzt benutzt
function flecken() {
  if (fleck) return fleck; fleck = document.createElement('canvas'); fleck.width = 700; fleck.height = 580; const g = fleck.getContext('2d'), r = zufall(77); g.scale(.5, .5);
  for (let q = 0; q < 60; q++) { const x = r() * 1400, y = r() * 1160, w = 60 + r() * 130, v = g.createRadialGradient(x, y, w * .2, x, y, w), f = q % 3 ? '255,248,220' : '40,40,70'; v.addColorStop(0, `rgba(${f},${q % 3 ? .15 : .1})`); v.addColorStop(.85, `rgba(${f},${q % 3 ? .1 : .07})`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(x - w, y - w, 2 * w, 2 * w); }
  return fleck;
}
const ART = 'abcde';
export class Karte {
  constructor() { this.flaeche = document.createElement('canvas'); this.k = 1.5; this.flaeche.width = (B + 2 * RAND) * this.k; this.flaeche.height = (BH + 2 * RAND) * this.k; this.wellen = []; this.leute = []; this.rauch = []; }
  gelaende(S) {
    const g = this.flaeche.getContext('2d'), k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.flaeche.width, this.flaeche.height); g.setTransform(k, 0, 0, k, RAND * k, RAND * k); g.lineJoin = g.lineCap = 'round';
    for (let L = 0; L < 5; L++) {
      if (!S.f.some(f => f.e >= L)) break; const p = umriss(S, L), E = EP[L], oben = -L * H;
      if (!L) { // Küstenlinien
        for (let q = 5; q; q--) { g.lineWidth = q * 13; g.strokeStyle = q % 2 ? '#26273a1c' : '#c9b48766'; g.save(); g.translate(0, 9); g.stroke(p); g.restore(); }
        for (let d = 12; d > 0; d -= 2) { g.save(); g.translate(0, d); g.fillStyle = d > 10 ? TUSCHE : d % 4 ? '#2d463e' : E.w; g.fill(p); g.restore(); }
      } else {
        g.save(); g.translate(5, oben + H + 5); g.fillStyle = '#26273a30'; g.fill(p); g.restore();
        for (let d = H; d > 0; d -= 2) { g.save(); g.translate(0, oben + d); g.fillStyle = d === H ? TUSCHE : (d % 6 === 1) ? '#26273a' : E.w; g.globalAlpha = d !== H && d % 6 === 1 ? .75 : 1; g.fill(p); g.restore(); }
      }
      g.save(); g.translate(0, oben); g.fillStyle = E.f; g.fill(p); g.save(); g.clip(p);
      g.drawImage(flecken(), -40 * L, -40 * L, B + 200, BH + 200);
      g.lineWidth = 9; g.strokeStyle = '#fff3d238'; g.stroke(p); // heller Papierrand
      g.strokeStyle = '#26273a55'; g.lineWidth = 1.3; // Feldecken als kleine Kreuze
      for (let y = 1; y < N; y++) for (let x = 1; x < N; x++) { const [a, b] = punkt(x, y); g.beginPath(); g.moveTo(a - 4, b); g.lineTo(a + 4, b); g.moveTo(a, b - 4); g.lineTo(a, b + 4); g.stroke(); }
      g.restore(); g.lineWidth = 2.6; g.strokeStyle = TUSCHE; g.stroke(p); g.restore();
    }
    this.reihe = [...S.f.keys()];
  }
  feldPfad(S, i, ein = 6) { const x = X(i), y = Y(i), o = S.f[i].e * H, q = [punkt(x, y), punkt(x + 1, y), punkt(x + 1, y + 1), punkt(x, y + 1)], mx = (x + .5) * T, my = (y + .5) * TY, p = new Path2D(); q.forEach(([a, b], k) => p[k ? 'lineTo' : 'moveTo'](a + Math.sign(mx - a) * ein, b + Math.sign(my - b) * ein - o)); p.closePath(); return p; }
  treffer(S, x, y) { for (let L = 4; L >= 0; L--) { const a = Math.floor(x / T), b = Math.floor((y + L * H) / TY); if (a < 0 || b < 0 || a >= N || b >= N) continue; const i = b * N + a; if (S.f[i].e >= L) return i; } return -1; }
  welle(i, f = '#2f62a8') { this.wellen.push({ i, t: 0, f }); }
  zeichne(g, S, Z, dt, zeit) { // Z: wahl, formen, ruhig
    g.drawImage(this.flaeche, -RAND, -RAND, B + 2 * RAND, BH + 2 * RAND);
    const wahl = Z.wahl;
    if (Z.formen) { g.strokeStyle = '#2f62a870'; g.lineWidth = 2; for (let i = 0; i < N * N; i++) g.stroke(this.feldPfad(S, i, 4)); }
    // Bedrohte Felder
    const ziele = new Set(S.flut.ziele || []); for (const z of S.zuege) z.ziele?.forEach(i => ziele.add(i));
    for (const i of ziele) { const p = this.feldPfad(S, i, 9); g.fillStyle = `rgba(168,40,52,${.2 + .12 * Math.sin(zeit * 4 + i)})`; g.fill(p); g.strokeStyle = '#a8283a'; g.lineWidth = 4; g.setLineDash([11, 8]); g.lineDashOffset = Z.ruhig ? 0 : -zeit * 14; g.stroke(p); g.setLineDash([]); }
    // Risse
    for (const [a, b] of risse(S)) { const [ax, ay] = ort(S, a), [bx, by] = ort(S, b), r = zufall(a * 200 + b), quer = b - a === 1, mx = (ax + bx) / 2, my = Math.max(ay, by) - (quer ? 0 : TY / 2) - 4; const zick = () => { g.beginPath(); for (let k = 0; k <= 8; k++) { const u = (k / 8 - .5) * (quer ? TY : T) * .9, v = (r() - .5) * 18; g[k ? 'lineTo' : 'moveTo'](mx + (quer ? v : u), my + (quer ? u : v)); } }; zick(); g.strokeStyle = `rgba(47,98,168,${.55 + .3 * Math.sin(zeit * 9 + a)})`; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#14152a'; g.lineWidth = 4.5; g.stroke(); }
    if (wahl >= 0) {
      const f = S.f[wahl], p = this.feldPfad(S, wahl, 3);
      if (f.b?.t === 'burg') { const x0 = Math.max(0, X(wahl) - 2), y0 = Math.max(0, Y(wahl) - 2); g.fillStyle = '#2f62a826'; for (let y = y0; y <= Math.min(N - 1, Y(wahl) + 2); y++) for (let x = x0; x <= Math.min(N - 1, X(wahl) + 2); x++) g.fill(this.feldPfad(S, y * N + x, 3)); }
      g.fillStyle = '#fff6dc55'; g.fill(p); g.strokeStyle = '#2f62a8'; g.lineWidth = 6; g.stroke(p); g.strokeStyle = '#fff6dc'; g.lineWidth = 2; g.stroke(p);
    }
    // Figuren von hinten nach vorn
    let leute = this.leute.length ? [...this.leute].sort((a, b) => a.y - b.y) : [], li = 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, f = S.f[i], [px, py] = ort(S, i), b = f.b, bau = S.bau.find(q => q.i === i);
        if (b) {
          const w = b.t === 'kern' ? 1.12 : .96;
          if (b.l) { const eff = wirkung(S, i); g.globalAlpha = eff ? 1 : .5; setze(g, figurVon(b.t, f.e), px, py + 10, w); g.globalAlpha = 1; if (!eff) { g.strokeStyle = '#a8283a'; g.lineWidth = 5; g.beginPath(); g.moveTo(px - 11, py - 34); g.lineTo(px + 11, py - 12); g.moveTo(px + 11, py - 34); g.lineTo(px - 11, py - 12); g.stroke(); } else this.qualm(b.t, f.e, px, py, i, zeit, g, Z); }
          if (bau && !b.l) setze(g, 'geruest', px, py + 8, 1);
          if (b.l) { g.fillStyle = TUSCHE; g.beginPath(); g.arc(px + 36, py + 15, 11, 0, 7); g.fill(); g.fillStyle = '#f7edcf'; g.font = '700 15px "Alegreya Sans"'; g.textAlign = 'center'; g.fillText(b.l, px + 36, py + 20); }
          if (bau) { const q = 1 - bau.rest / bau.ges; g.fillStyle = '#26273a'; g.fillRect(px - 36, py + 12, 60, 9); g.fillStyle = '#e2b23f'; g.fillRect(px - 34, py + 14, 56 * q, 5); }
        } else if (f.d % 10 < 8) { const v = f.d % 3, tier = (f.e === 0 && v === 2) || (f.e === 3 && v === 2), dx = tier && !Z.ruhig ? Math.sin(zeit * .25 + f.d) * 13 : 0; setze(g, ART[f.e] + v, px + dx + (f.d % 17) - 8, py + 8 + (tier && !Z.ruhig ? Math.abs(Math.sin(zeit * 3 + f.d)) * -1.5 : 0), .82 + (f.d % 7) * .025, f.e < 4 && v === 0 && !Z.ruhig ? Math.sin(zeit * .9 + f.d) * .014 : 0); }
      }
      const unten = (y + 1) * TY; while (li < leute.length && leute[li].y < unten) this.mensch(g, S, leute[li++], zeit);
    }
    this.wellen = this.wellen.filter(w => { w.t += dt * 1.3; if (w.t >= 1) return false; const [x, y] = ort(S, w.i), r = 20 + 120 * (1 - (1 - w.t) ** 2); g.globalAlpha = 1 - w.t; g.strokeStyle = w.f; for (let k = 0; k < 3; k++) { g.lineWidth = 7 - 2 * k; g.beginPath(); g.ellipse(x, y, r * (1 - k * .24), r * .62 * (1 - k * .24), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; return true; });
  }
  qualm(t, e, x, y, i, zeit, g, Z) { if (Z.ruhig) return; const q = { zeitwerk: [28, -58], werk: [16, -24], haus4: [20, -54], kern4: [34, -62], haus1: [-14, -42], haus0: [24, -12] }[t === 'haus' || t === 'kern' ? t + e : t]; if (!q) return; for (let k = 0; k < 4; k++) { const u = (zeit * .28 + k / 4 + i * .37) % 1; g.globalAlpha = .42 * (1 - u); g.strokeStyle = t === 'zeitwerk' ? '#2f62a8' : TUSCHE; g.lineWidth = 2; g.beginPath(); g.arc(x + q[0] + Math.sin(u * 5 + i) * 6 + u * 12, y + q[1] - u * 34, 3 + u * 8, u * 4, u * 4 + 4.4); g.stroke(); } g.globalAlpha = 1; }
  mensch(g, S, m, zeit) { const i = Math.min(N - 1, Math.max(0, m.y / TY | 0)) * N + Math.min(N - 1, Math.max(0, m.x / T | 0)), y = m.y - S.f[i].e * H, s = Math.sin(zeit * 9 + m.n) * 3; g.strokeStyle = TUSCHE; g.lineWidth = 2.2; g.fillStyle = m.f; g.beginPath(); g.moveTo(m.x - s, y); g.lineTo(m.x, y - 7); g.lineTo(m.x + s, y); g.stroke(); g.beginPath(); g.moveTo(m.x - 4, y - 6); g.lineTo(m.x + 4, y - 6); g.lineTo(m.x + 2, y - 15); g.lineTo(m.x - 2, y - 15); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ecc9a0'; g.beginPath(); g.arc(m.x, y - 18, 3.6, 0, 7); g.fill(); g.stroke(); }
  bewege(S, dt, platz) { // Bewohner laufen zwischen Gebäuden
    const h = S.f.reduce((a, f, i) => (f.b?.l && a.push(i), a), []), soll = h.length < 2 ? 0 : Math.min(14, 2 + platz / 4 | 0); while (this.leute.length < soll) { const i = h[Math.random() * h.length | 0]; this.leute.push({ x: (X(i) + .5) * T, y: (Y(i) + .8) * TY, zu: i, n: Math.random() * 9, f: ['#a8443f', '#2f62a8', '#d2a544', '#5f7f5f'][Math.random() * 4 | 0], v: 16 + Math.random() * 12 }); } if (this.leute.length > soll) this.leute.length = soll;
    for (const m of this.leute) { const zx = (X(m.zu) + .5) * T, zy = (Y(m.zu) + .84) * TY, d = Math.hypot(zx - m.x, zy - m.y); if (d < 5 || !S.f[m.zu].b) m.zu = h[Math.random() * h.length | 0]; else { m.x += (zx - m.x) / d * m.v * dt; m.y += (zy - m.y) / d * m.v * dt; } }
  }
}
// ---- Region mit den Nachbardörfern
export const RB = 1000, RH = 1000;
export const rort = d => [500 + d.x * 390, 520 + d.y * 390];
let insel;
export function region(g, S, wahl, zeit, ruhig) {
  if (!insel || insel.s !== S.seed) { const r = zufall(S.seed + 5), p = new Path2D(), q = []; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283, w = 470 + r() * 50; q.push([500 + Math.cos(a) * w, 510 + Math.sin(a) * w * .98]); } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(q[21], q[0])); q.forEach((z, i) => p.quadraticCurveTo(...z, ...m(z, q[(i + 1) % 22]))); const deko = []; for (let k = 0; k < 170 && deko.length < 30; k++) { const x = 90 + r() * 820, y = 110 + r() * 800; if (Math.hypot(x - 500, y - 510) > 415 || Math.hypot(x - 500, y - 520) < 110 || S.doerfer.some(d => { const [a, b] = rort(d); return Math.hypot(a - x, b - y) < 100; }) || deko.some(d => Math.hypot(d[0] - x, d[1] - y) < 72)) continue; deko.push([x, y, ['a0', 'b0', 'b1', 'c0', 'd0'][r() * 5 | 0]]); } insel = { p, s: S.seed, deko: deko.sort((a, b) => a[1] - b[1]) }; }
  for (let q = 5; q; q--) { g.lineWidth = q * 16; g.strokeStyle = q % 2 ? '#26273a1c' : '#c9b48766'; g.stroke(insel.p); }
  g.fillStyle = '#ded0a4'; g.fill(insel.p); g.lineWidth = 3; g.strokeStyle = TUSCHE; g.stroke(insel.p);
  g.setLineDash([4, 10]); g.lineWidth = 3; g.strokeStyle = '#26273a88'; for (const d of S.doerfer) { const [x, y] = rort(d); g.beginPath(); g.moveTo(500, 520); g.quadraticCurveTo((500 + x) / 2 + d.y * 40, (520 + y) / 2 - d.x * 40, x, y); g.stroke(); } g.setLineDash([]);
  for (const [x, y, n] of insel.deko) setze(g, n, x, y, .62);
  const schild = (x, y, t, u, rot) => { g.font = '700 25px "Alegreya Sans"'; g.textAlign = 'center'; const w = Math.max(g.measureText(t).width, 60) + 20; g.fillStyle = rot ? '#2f62a8' : '#f4e8c8'; g.strokeStyle = TUSCHE; g.lineWidth = 2; g.beginPath(); g.rect(x - w / 2, y + 16, w, u ? 54 : 32); g.fill(); g.stroke(); g.fillStyle = rot ? '#fff6dc' : TUSCHE; g.fillText(t, x, y + 40); if (u) { g.font = '500 21px "Alegreya Sans"'; g.fillText(u, x, y + 62); } };
  S.doerfer.forEach((d, i) => { const [x, y] = rort(d); if (wahl === i) { g.fillStyle = '#2f62a833'; g.beginPath(); g.ellipse(x, y - 4, 74, 46, 0, 0, 7); g.fill(); g.strokeStyle = '#2f62a8'; g.lineWidth = 4; g.stroke(); } setze(g, 'kern' + d.e, x, y, 1); schild(x, y, d.name, d.mein ? 'gehört dir' : 'Stärke ' + Math.round(d.st), d.mein); });
  setze(g, 'kern' + S.f[S.kern].e, 500, 520, 1.35); schild(500, 526, 'Dein Dorf', '', true);
  for (const z of S.zuege) { const d = S.doerfer[z.d], [x, y] = rort(d); let u = 1 - z.rest / z.ges; if (!(z.meins && z.hin)) u = 1 - u; const cx = (500 + x) / 2 + d.y * 40, cy = (520 + y) / 2 - d.x * 40, a = (1 - u) ** 2, b = 2 * u * (1 - u), px = a * 500 + b * cx + u * u * x, py = a * 520 + b * cy + u * u * y, f = z.meins ? '#2f62a8' : '#a8283a'; g.fillStyle = f; g.strokeStyle = TUSCHE; g.lineWidth = 2.5; if (z.zeit) { g.beginPath(); g.arc(px, py, 15 + (ruhig ? 0 : 3 * Math.sin(zeit * 7)), 0, 7); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(px, py + 6); g.lineTo(px, py - 34); g.lineTo(px + 28, py - 24); g.lineTo(px, py - 14); g.fill(); g.stroke(); } }
}
