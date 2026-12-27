// Simulation ohne Grafik. Läuft im Browser und im Test gleich.
import { N, EP, BAU, TRUPP, STUFEN, DOERFER, AUFGABEN } from './daten.js';

export function zufall(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const X = i => i % N, Y = i => (i / N) | 0;
export function nachbarn(i) { const x = X(i), y = Y(i), r = []; if (x) r.push(i - 1); if (x < N - 1) r.push(i + 1); if (y) r.push(i - N); if (y < N - 1) r.push(i + N); return r; }
export const abstand = (a, b) => Math.hypot(X(a) - X(b), Y(a) - Y(b));

function gelaende(R) {
  for (let versuch = 0; ; versuch++) {
    const g = Array.from({ length: 6 }, () => Array.from({ length: 6 }, R));
    const rausch = (x, y) => { const u = x / N * 4.6, v = y / N * 4.6, a = u | 0, b = v | 0, s = t => t * t * (3 - 2 * t), p = s(u - a), q = s(v - b); return (g[b][a] * (1 - p) + g[b][a + 1] * p) * (1 - q) + (g[b + 1][a] * (1 - p) + g[b + 1][a + 1] * p) * q; };
    const h = Array.from({ length: N * N }, (_, i) => rausch(X(i), Y(i)));
    const sort = [...h].sort((a, b) => a - b), grenze = [.24, .5, .77, .955].map(p => sort[(p * N * N) | 0]);
    const e = h.map(v => grenze.filter(x => v >= x).length);
    // keine Risse zu Beginn
    for (let w = 1; w;) { w = 0; for (let i = 0; i < e.length; i++) for (const j of nachbarn(i)) if (e[i] - e[j] > 1) { e[i]--; w = 1; } }
    const zahl = [0, 1, 2, 3, 4].map(k => e.filter(x => x === k).length);
    const mitte = [...e.keys()].filter(i => e[i] === 2 && Math.abs(X(i) - 5.5) < 2.6 && Math.abs(Y(i) - 5.5) < 2.6).sort((a, b) => abstand(a, 66) - abstand(b, 66));
    if (mitte.length && zahl[0] > 14 && zahl[1] > 14 && zahl[2] > 14 && zahl[3] > 8 && zahl[4] >= 1) return { e, kern: mitte[0] };
    if (versuch > 4000) throw new Error('Kein Gelände');
  }
}

export function neu(modus, stufe, seed = (Math.random() * 1e9) | 0, erbe = 0) {
  const R = zufall(seed), { e, kern } = gelaende(R), st = STUFEN[stufe];
  const S = {
    v: 1, modus, stufe, seed, kern, t: 0, w: (R() * 1e9) | 0,
    f: e.map((x, i) => ({ e: x, b: null, d: (R() * 1000) | 0 })),
    r: { nahrung: 160, holz: 170, stein: 100, flint: 0, glas: 0, wissen: 0, zeit: 30 },
    bau: [], truppen: [0, 0, 0, 0, 0], ausb: [], zuege: [], doerfer: [],
    flut: { nr: 0, rest: st.erst, ziele: null }, riss: 40, verfall: 60, ki: 330 / st.ki,
    aufg: 0, z: { geschoben: 0, siege: 0, gebaut: 0 }, log: [], ende: null, gewonnen: false,
  };
  const p = Math.min(erbe, 10); S.r.holz += 25 * p; S.r.stein += 20 * p; S.r.zeit += 6 * p;
  S.f[kern].b = { t: 'kern', l: 1 };
  if (modus === 'eroberung') DOERFER.forEach((name, i) => {
    const w = i / 8 * Math.PI * 2 + R() * .45 - 1.9, d = .55 + .45 * ((i * 5 % 8) / 7);
    S.doerfer.push({ name, x: Math.cos(w) * d, y: Math.sin(w) * d, e: 1 + ((d - .55) / .15 | 0) , st: Math.round((26 + 190 * (d - .55) / .45) * (.8 + .2 * st.ki)), mein: false, gut: ['nahrung', 'holz', 'stein', 'flint'][i % 4], vorrat: 160 });
  });
  for (const d of S.doerfer) d.e = Math.max(1, Math.min(4, d.e));
  return S;
}
const wurf = S => { const r = zufall(S.w)(); S.w = (S.w + 0x9E3779B9) >>> 0; return r; };

// ---- Kennzahlen
export function wirkung(S, i) { // 0, .4 oder 1 je nach Abstand zur Heimatepoche
  const f = S.f[i], b = f.b; if (!b || !b.l || b.kaputt > 0) return 0;
  const h = BAU[b.t].heim; if (h === null) return 1;
  const d = Math.abs(f.e - h); return d === 0 ? 1 : d === 1 ? .4 : 0;
}
export const kanten = (S, i) => nachbarn(i).filter(j => Math.abs(S.f[j].e - S.f[i].e) === 1).length;
export const menge = l => l * 1.12 ** (l - 1);
export const bauten = (S, t) => S.f.reduce((a, f, i) => (f.b?.t === t && f.b.l && a.push(i), a), []);
export function leute(S) {
  let platz = 4, bedarf = 0;
  for (const f of S.f) if (f.b?.l) { const { t, l } = f.b; if (t === 'kern') platz += 3 * l; else if (t === 'haus') platz += l * (2 + f.e); else bedarf += l; }
  bedarf += Math.ceil(S.truppen.reduce((a, b) => a + b, 0) / 5);
  return { platz, bedarf, quote: bedarf ? Math.min(1, platz / bedarf) : 1 };
}
export function lager(S) {
  let k = 1, sp = 0, zw = 0; for (const f of S.f) if (f.b?.l) { if (f.b.t === 'kern') k = f.b.l; if (f.b.t === 'speicher') sp += menge(f.b.l); if (f.b.t === 'zeitwerk') zw += f.b.l; }
  const g = Math.round(300 + 110 * k + 350 * sp); return { gut: g, zeit: Math.round(50 + 25 * k + 30 * zw + 20 * sp) };
}
export const rate = (S, i) => { // je Minute, ohne Mangel an Vorprodukten
  const b = S.f[i].b, D = BAU[b.t]; if (!D.gibt) return 0;
  return D.gibt[1] * menge(b.l) * wirkung(S, i) * (1 + .08 * kanten(S, i)) * leute(S).quote * (S.hunger ? .5 : 1);
};
export function bilanz(S) {
  const b = Object.fromEntries(Object.keys(S.r).map(k => [k, 0])), q = leute(S);
  b.nahrung -= Math.min(q.bedarf, q.platz) * .9; b.zeit += S.f[S.kern].e;
  S.f.forEach((f, i) => { if (!f.b?.l) return; const D = BAU[f.b.t]; if (!D.gibt) return; const r = rate(S, i); b[D.gibt[0]] += r; if (D.braucht) b[D.braucht[0]] -= r / D.gibt[1] * D.braucht[1]; });
  for (const d of S.doerfer) if (d.mein) { b[d.gut] += 9; b.zeit += 1; }
  return b;
}
export function kosten(t, l) { const k = {}; for (const g in BAU[t].k) k[g] = Math.round(BAU[t].k[g] * 1.5 ** (l - 1)); return k; }
export const dauer = (t, l) => Math.round(BAU[t].s * 1.62 ** (l - 1));
export const kann = (S, k) => Object.entries(k).every(([g, m]) => S.r[g] >= m);
const zahle = (S, k) => { for (const g in k) S.r[g] -= k[g]; };
export const maxStufe = S => Math.min(10, S.f[S.kern].b.l + 2);
export const plaetze = S => 2 + (S.f[S.kern].b.l >= 4 ? 1 : 0);
export const schiebKosten = (S, i, ziel) => { const f = S.f[i], n = Math.abs(ziel - f.e); return n * (i === S.kern ? 25 : 3 + (f.b ? Math.ceil(f.b.l / 2) : 0)); };
export const risse = S => { const r = []; for (let i = 0; i < N * N; i++) { if (X(i) < N - 1 && Math.abs(S.f[i].e - S.f[i + 1].e) > 1) r.push([i, i + 1]); if (Y(i) < N - 1 && Math.abs(S.f[i].e - S.f[i + N].e) > 1) r.push([i, i + N]); } return r; };
export const burgKraft = (S, i) => Math.floor(2 * S.f[i].b.l * wirkung(S, i));
export const kurs = (S, i) => { const x = X(i), y = Y(i); let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < N && v < N && Math.abs(S.f[v * N + u].e - S.f[i].e) === 1) n++; } return Math.min(.85, .25 + .07 * n + .03 * S.f[i].b.l); };
export const armee = (t, w) => t.reduce((a, n, i) => a + n * TRUPP[i][w], 0);
export const wehr = S => Math.round(12 + 6 * S.f[S.kern].b.l + bauten(S, 'burg').reduce((a, i) => a + 45 * menge(S.f[i].b.l) * wirkung(S, i), 0) + armee(S.truppen, 'v'));
export const armeePlatz = S => bauten(S, 'kaserne').reduce((a, i) => a + 12 * S.f[i].b.l, 0);
export const vorspul = b => Math.max(1, Math.ceil(b.rest / 8));

// ---- Handlungen. Geben null zurück oder den Grund, warum es nicht geht.
export function melde(S, text, art = '', i = -1) { const m = { text, art, t: S.t, i }; S.log.unshift(m); if (S.log.length > 40) S.log.pop(); S.neu?.push(m); }
export function baue(S, i, t) {
  const f = S.f[i];
  if (f.b && f.b.t !== t) return 'Hier steht schon etwas.';
  if (S.bau.some(b => b.i === i)) return 'Hier wird schon gebaut.';
  const l = (f.b?.l || 0) + 1;
  if (t !== 'kern' && l > maxStufe(S)) return 'Erst den Dorfkern ausbauen.';
  if (l > 10) return 'Höchste Stufe erreicht.';
  if (S.bau.length >= plaetze(S)) return 'Alle Bautrupps sind beschäftigt.';
  const k = kosten(t, l); if (!kann(S, k)) return 'Vorräte reichen nicht.';
  zahle(S, k); if (!f.b) f.b = { t, l: 0 };
  const s = dauer(t, l); S.bau.push({ i, t, l, rest: s, ges: s }); return null;
}
export function abbrechen(S, i) { const b = S.bau.find(b => b.i === i); if (!b) return; S.bau.splice(S.bau.indexOf(b), 1); const k = kosten(b.t, b.l); for (const g in k) S.r[g] += Math.floor(k[g] * .8); if (!S.f[i].b.l) S.f[i].b = null; }
export function abreissen(S, i) { if (i === S.kern) return; abbrechen(S, i); S.f[i].b = null; }
export function vorspulen(S, i) { const b = S.bau.find(b => b.i === i); if (!b) return 'Nichts zu tun.'; const p = vorspul(b); if (S.r.zeit < p) return 'Zu wenig Zeitkraft.'; S.r.zeit -= p; b.rest = 0; fertig(S); return null; }
export function schiebe(S, i, ziel) {
  const p = schiebKosten(S, i, ziel); if (!p) return 'Das Feld liegt schon dort.';
  if (i === S.kern && ziel === 0) return 'Der Dorfkern darf nicht in die Urzeit.';
  if (S.r.zeit < p) return 'Zu wenig Zeitkraft.';
  S.r.zeit -= p; S.f[i].e = ziel; S.z.geschoben++; S.geaendert = true; return null;
}
export function tausche(S, i, von, nach, m) { if (von === nach) return 'Zweimal dieselbe Ware.'; m = Math.min(m, Math.floor(S.r[von])); if (m < 1) return 'Nichts zum Tauschen da.'; S.r[von] -= m; S.r[nach] = Math.min(lager(S).gut, S.r[nach] + m * kurs(S, i)); return null; }
export function bildeAus(S, i, n) {
  const u = S.f[i].e, T = TRUPP[u], da = S.truppen.reduce((a, b) => a + b, 0) + S.ausb.reduce((a, b) => a + b.n, 0) + S.zuege.filter(z => z.meins).reduce((a, z) => a + z.tr.reduce((x, y) => x + y, 0), 0);
  if (da + n > armeePlatz(S)) return 'Kein Platz. Kaserne ausbauen.';
  const k = {}; for (const g in T.k) k[g] = T.k[g] * n; if (!kann(S, k)) return 'Vorräte reichen nicht.';
  zahle(S, k); const s = T.s / (1 + .15 * (S.f[i].b.l - 1)); S.ausb.push({ u, n, rest: s, s }); return null;
}
export const reise = (S, d, tr) => Math.round((25 + 55 * Math.hypot(d.x, d.y)) * Math.max(...tr.map((n, i) => n ? TRUPP[i].tempo : 0)));
export function angriff(S, di, tr) {
  if (!tr.some(n => n)) return 'Wähle zuerst Truppen.'; if (tr.some((n, i) => n > S.truppen[i])) return 'So viele sind nicht da.';
  tr.forEach((n, i) => S.truppen[i] -= n); const s = reise(S, S.doerfer[di], tr); S.zuege.push({ meins: true, d: di, tr: [...tr], rest: s, ges: s, hin: true }); return null;
}
export const STOSS = 45;
export function stoss(S, di) { if (S.r.zeit < STOSS) return 'Zu wenig Zeitkraft.'; S.r.zeit -= STOSS; const d = S.doerfer[di]; d.st = Math.round(d.st * .75); melde(S, `Zeitstoß auf ${d.name}: Ihre Verteidigung verliert ein Viertel.`, 'gut'); return null; }

// ---- Ablauf
function fertig(S) {
  for (let k = S.bau.length - 1; k >= 0; k--) { const b = S.bau[k]; if (b.rest > 0) continue; S.bau.splice(k, 1); const f = S.f[b.i]; if (!f.b) continue; f.b.l = b.l; S.z.gebaut++; S.geaendert = true; melde(S, `${BAU[b.t].name} ${b.l > 1 ? 'Stufe ' + b.l : 'fertig'}`, 'bau', b.i); }
}
function sinke(S, i, delta = -1) { const f = S.f[i]; f.e = Math.max(0, Math.min(4, f.e + delta)); S.geaendert = true; S.stoesse?.push(i); if (i === S.kern) { if (f.e === 0) S.ende = 'Der Dorfkern ist in der Urzeit versunken.'; else melde(S, `Der Dorfkern liegt jetzt in der Epoche ${EP[f.e].name}.`, 'schlecht', i); } }
export const flutGroesse = (S, nr) => Math.round((3 + 1.15 * nr + .045 * nr * nr) * STUFEN[S.stufe].flut);
function waehleZiele(S, n) { // von außen nach innen, bebaute Felder zuletzt
  const e = S.f.map(f => f.e), mal = {}, ziele = [];
  const r = S.f.map((f, i) => abstand(i, S.kern) + wurf(S) * 3.5 - (f.b ? 1.5 : 0) - (i === S.kern ? 3 : 0));
  for (let k = 0; k < n; k++) {
    let best = -1, w = -1e9;
    for (let i = 0; i < e.length; i++) {
      if (!e[i] || mal[i]) continue; const x = X(i), y = Y(i), rand = !x || !y || x === N - 1 || y === N - 1, tief = nachbarn(i).some(j => e[j] < e[i]);
      if (!rand && !tief) continue; const p = r[i] + e[i] * .8; if (p > w) { w = p; best = i; }
    }
    if (best < 0) break; mal[best] = 1; e[best]--; ziele.push(best);
  }
  return ziele;
}
function halten(S, ziele) { // Burgen fangen Treffer ab
  const kraft = bauten(S, 'burg').map(i => ({ i, k: burgKraft(S, i) })); let gehalten = 0;
  const wichtig = [...ziele].sort((a, b) => (S.f[b].b ? 1 : 0) - (S.f[a].b ? 1 : 0) || (b === S.kern) - (a === S.kern)); const weg = new Set();
  for (const z of wichtig) { const b = kraft.find(b => b.k > 0 && Math.max(Math.abs(X(b.i) - X(z)), Math.abs(Y(b.i) - Y(z))) <= 2); if (b) { b.k--; weg.add(z); gehalten++; } }
  return { offen: ziele.filter(z => !weg.has(z)), gehalten };
}
export const WARN = 35;
function flut(S, dt) {
  const F = S.flut, st = STUFEN[S.stufe]; F.rest -= dt;
  if (!F.ziele && F.rest <= WARN) { F.ziele = waehleZiele(S, flutGroesse(S, F.nr + 1)); melde(S, `Eine Flut kommt. ${F.ziele.length} Felder sind bedroht.`, 'schlecht', F.ziele[0]); }
  if (F.rest <= 0) {
    F.nr++; const { offen, gehalten } = halten(S, (F.ziele || []).filter(i => S.f[i].e > 0));
    for (const i of offen) sinke(S, i);
    melde(S, `Flut ${F.nr}: ${offen.length} ${offen.length === 1 ? 'Feld ist' : 'Felder sind'} gesunken${gehalten ? `, ${gehalten} hat die Burg gehalten` : ''}.`, 'flut');
    if (S.ende) F.nr--; F.ziele = null; F.rest = st.takt;
  }
}
function risse_(S, dt) {
  S.riss -= dt; if (S.riss > 0) return; S.riss = 38; const r = risse(S); if (!r.length) return;
  const [a, b] = r[(wurf(S) * r.length) | 0], hoch = S.f[a].e > S.f[b].e ? a : b; sinke(S, hoch);
  let schaden = 0; for (const i of [a, b]) { const g = S.f[i].b; if (g?.l && i !== S.kern) { g.kaputt = 60; schaden++; } }
  melde(S, schaden ? 'Ein Riss bricht auf und legt ein Gebäude eine Minute lahm.' : 'Ein Riss bricht auf, ein Feld rutscht ab.', 'schlecht', hoch);
}
function verfalle(S, dt) {
  S.verfall -= dt; if (S.verfall > 0) return; S.verfall = 60;
  S.f.forEach((f, i) => { const b = f.b; if (!b?.l) return; const h = BAU[b.t].heim; if (h === null || Math.abs(h - f.e) < 2) return; if (S.bau.some(x => x.i === i)) return; b.l--; S.geaendert = true; if (!b.l) f.b = null; melde(S, `${BAU[b.t].name} verfällt in der Epoche ${EP[f.e].name}${b.l ? '' : ' ganz'}.`, 'schlecht', i); });
}
function kampf(a, v) { const g = a > v; return { g, verlust: Math.min(1, g ? (v / a) ** 1.5 : 1), wehrVerlust: g ? 1 : Math.min(1, (a / v) ** 1.5) }; }
function zuege(S, dt, da) {
  for (const z of [...S.zuege]) {
    if (!z.meins && !da) continue; z.rest -= dt; if (z.rest > 0) continue; S.zuege.splice(S.zuege.indexOf(z), 1);
    const d = S.doerfer[z.d];
    if (z.meins && !z.hin) { z.tr.forEach((n, i) => S.truppen[i] += n); const c = lager(S).gut; for (const g in z.beute || {}) S.r[g] = Math.min(c, S.r[g] + z.beute[g]); melde(S, `Truppen aus ${d.name} sind zurück.`, 'gut'); continue; }
    if (z.meins) {
      if (d.mein) { S.zuege.push({ ...z, hin: false, rest: z.ges }); continue; }
      const a = armee(z.tr, 'a') * (.9 + .2 * wurf(S)), k = kampf(a, d.st), rest = z.tr.map(n => Math.round(n * (1 - k.verlust)));
      if (k.g) {
        S.z.siege++; const trag = armee(rest, 'trag'), beute = {}, je = Math.min(d.vorrat, trag / 3); for (const g of ['nahrung', 'holz', 'stein']) beute[g] = Math.round(je); d.vorrat -= je; d.e--; d.st = Math.round(d.st * .7);
        if (d.e <= 0) { d.mein = true; d.st = 0; melde(S, `${d.name} ist in der Urzeit versunken und gehört jetzt dir.`, 'gut'); if (S.doerfer.every(x => x.mein) && !S.gewonnen) { S.gewonnen = true; S.sieg = true; } }
        else melde(S, `Sieg in ${d.name}. Ihr Kern sinkt in die Epoche ${EP[d.e].name}.`, 'gut');
        if (rest.some(n => n)) S.zuege.push({ ...z, tr: rest, hin: false, rest: z.ges, beute });
      } else { d.st = Math.round(d.st * (1 - .5 * k.wehrVerlust)); melde(S, `Niederlage in ${d.name}. Niemand kehrt zurück.`, 'schlecht'); }
      continue;
    }
    if (d.mein) continue;
    if (z.zeit) { const { offen, gehalten } = halten(S, z.ziele); for (const i of offen) sinke(S, i, z.zeit); melde(S, `Zeitstoß aus ${d.name}: ${offen.length} Felder verschoben${gehalten ? `, ${gehalten} gehalten` : ''}.`, offen.length ? 'schlecht' : 'gut'); continue; }
    const v = wehr(S), k = kampf(z.kraft, v);
    if (k.g) { for (const g of ['nahrung', 'holz', 'stein']) S.r[g] *= .7; S.truppen = S.truppen.map(n => Math.floor(n * .5)); melde(S, `${d.name} hat dein Dorf geplündert.`, 'schlecht'); sinke(S, S.kern); }
    else { S.truppen = S.truppen.map(n => Math.round(n * (1 - .4 * k.wehrVerlust))); d.st = Math.round(d.st * .85); melde(S, `Angriff aus ${d.name} abgewehrt.`, 'gut'); }
  }
}
function gegner(S, dt) {
  const st = STUFEN[S.stufe]; for (const d of S.doerfer) if (!d.mein) { d.st += dt / 60 * 1.4 * st.ki * (.6 + .25 * d.e); d.vorrat = Math.min(420, d.vorrat + dt / 60 * 22); }
  S.ki -= dt; if (S.ki > 0) return; S.ki = (150 + 90 * wurf(S)) / st.ki;
  const w = S.doerfer.map((d, i) => i).filter(i => !S.doerfer[i].mein); if (!w.length) return;
  const nah = w.sort((a, b) => Math.hypot(S.doerfer[a].x, S.doerfer[a].y) - Math.hypot(S.doerfer[b].x, S.doerfer[b].y)).slice(0, 2 + Math.floor(S.t / 600)), di = nah[(wurf(S) * nah.length) | 0], d = S.doerfer[di];
  if (wurf(S) < .42) { const n = Math.min(12, 3 + Math.floor(S.t / 260)), hoch = wurf(S) < .3; const m = [...S.f.keys()].filter(i => i !== S.kern && (hoch ? S.f[i].e < 4 : S.f[i].e > 0)); const start = m[(wurf(S) * m.length) | 0], ziele = m.sort((a, b) => abstand(a, start) - abstand(b, start)).slice(0, n); S.zuege.push({ d: di, zeit: hoch ? 1 : -1, ziele, rest: 45, ges: 45 }); melde(S, `${d.name} bereitet einen Zeitstoß vor. ${n} Felder sind bedroht.`, 'schlecht', start); }
  else { const kraft = Math.round(d.st * (.42 + .25 * wurf(S)) * Math.min(1, .45 + S.t / 2400)); S.zuege.push({ d: di, kraft, rest: 60, ges: 60 }); melde(S, `${d.name} greift an, Stärke etwa ${kraft}.`, 'schlecht'); }
}
export function schritt(S, dt, da = true) {
  if (S.ende) return; S.t += dt;
  const q = leute(S), cap = lager(S), fm = dt / 60;
  S.r.nahrung -= Math.min(q.bedarf, q.platz) * .9 * fm; const h = S.r.nahrung <= 0; if (h) S.r.nahrung = 0;
  if (h && !S.hunger) melde(S, 'Die Nahrung ist aus. Alles arbeitet nur halb so schnell.', 'schlecht'); if (h) S.hunger = true; else if (S.r.nahrung > 5) S.hunger = false;
  const rein = (g, m) => { const c = g === 'zeit' ? cap.zeit : cap.gut; if (S.r[g] < c) S.r[g] = Math.min(c, S.r[g] + m); };
  rein('zeit', S.f[S.kern].e * fm);
  for (let i = 0; i < S.f.length; i++) {
    const b = S.f[i].b; if (!b) continue; if (b.kaputt > 0) b.kaputt -= dt; if (!b.l) continue; const D = BAU[b.t]; if (!D.gibt) continue;
    const w = wirkung(S, i); if (!w) continue; let m = D.gibt[1] * menge(b.l) * w * (1 + .08 * kanten(S, i)) * q.quote * (S.hunger ? .5 : 1) * fm;
    if (D.braucht) { const v = D.braucht[1] / D.gibt[1]; const c = D.gibt[0] === 'zeit' ? cap.zeit : cap.gut; if (S.r[D.gibt[0]] >= c) continue; m = Math.min(m, S.r[D.braucht[0]] / v); S.r[D.braucht[0]] = Math.max(0, S.r[D.braucht[0]] - m * v); }
    rein(D.gibt[0], m);
  }
  for (const d of S.doerfer) if (d.mein) { rein(d.gut, 9 * fm); rein('zeit', fm); }
  if (S.bau.length) { for (const b of S.bau) b.rest -= dt; fertig(S); }
  if (S.ausb.length) { let z = dt; while (S.ausb.length && z > 0) { const a = S.ausb[0]; const x = Math.min(z, a.rest); a.rest -= x; z -= x; if (a.rest <= 1e-6) { S.truppen[a.u]++; a.n--; a.rest = a.s; if (!a.n) S.ausb.shift(); } } }
  if (S.zuege.length) zuege(S, dt, da);
  if (da) { if (S.modus === 'survival') flut(S, dt); else gegner(S, dt); risse_(S, dt); verfalle(S, dt); }
}
export const aufgabe = S => { while (AUFGABEN[S.aufg]?.nur && AUFGABEN[S.aufg].nur !== S.modus) S.aufg++; return AUFGABEN[S.aufg]; };
export function lohn(S) { const a = aufgabe(S); if (!a || !a.p(S)) return false; for (const g in a.g) S.r[g] += a.g[g]; S.aufg++; return true; }
export const GRENZE = 8 * 3600;
export function nachholen(S, sek) { // Seite war zu: Bauzeiten und Produktion laufen, Fluten und Angriffe nicht
  sek = Math.min(sek, GRENZE); if (sek < 1 || S.ende) return null; const vor = { ...S.r }, n = Math.ceil(sek / 10), gebaut = S.z.gebaut;
  for (let k = 0; k < n; k++) schritt(S, sek / n, false);
  return { sek, plus: Object.fromEntries(Object.keys(vor).map(g => [g, Math.round(S.r[g] - vor[g])])), gebaut: S.z.gebaut - gebaut };
}
