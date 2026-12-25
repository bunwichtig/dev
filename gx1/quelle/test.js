// Bot spielt viele Partien. node test.js [survival|eroberung]
import * as K from './src/kern.js'; import { BAU, N, STUFEN } from './src/daten.js';
const nur = process.argv[2];
function bot(S) {
  while (K.lohn(S));
  const zahl = {}; S.f.forEach(f => f.b && (zahl[f.b.t] = (zahl[f.b.t] || 0) + 1));
  const b = K.bilanz(S), q = K.leute(S);
  // Zeit: erst Felder unter Gebäuden richten, dann Felder um den Kern
  if (S.r.zeit > 30 && S.f[S.kern].e < 2) K.schiebe(S, S.kern, S.f[S.kern].e + 1);
  for (let i = 0; i < N * N; i++) { const g = S.f[i].b; if (g && BAU[g.t].heim !== null && S.f[i].e !== BAU[g.t].heim && S.r.zeit > 8) K.schiebe(S, i, S.f[i].e + Math.sign(BAU[g.t].heim - S.f[i].e)); }
  if (S.r.zeit > K.lager(S).zeit * .6) { const n = [...S.f.keys()].filter(i => !S.f[i].b && S.f[i].e < 2 && K.abstand(i, S.kern) < 4).sort((a, b) => K.abstand(a, S.kern) - K.abstand(b, S.kern))[0]; if (n !== undefined) K.schiebe(S, n, S.f[n].e + 1); }
  const setze = t => { const h = BAU[t].heim; const w = [...S.f.keys()].filter(i => !S.f[i].b && (h === null || Math.abs(S.f[i].e - h) <= (S.r.zeit > 12 ? 1 : 0))).sort((x, y) => (h === null ? 0 : Math.abs(S.f[x].e - h) - Math.abs(S.f[y].e - h)) || K.abstand(x, S.kern) - K.abstand(y, S.kern))[0]; return w === undefined ? 'x' : K.baue(S, w, t); };
  const hoch = t => { const w = K.bauten(S, t).sort((a, b) => S.f[a].b.l - S.f[b].b.l)[0]; return w === undefined ? 'x' : K.baue(S, w, t); };
  if (S.bau.length >= K.plaetze(S)) return;
  if (b.nahrung < 2) { zahl.hof || !(S.r.stein > 60) ? (zahl.jagd > 1 ? hoch('jagd') : setze('jagd')) : setze('hof'); return; }
  if (q.quote < 1 && zahl.holz) { (zahl.haus || 0) < 3 ? setze('haus') : hoch('haus'); return; }
  for (const t of ['holz', 'jagd', 'bruch', 'grube', 'haus', 'werk', 'labor', 'zeitwerk', 'burg', ...(S.modus === 'eroberung' ? ['kaserne'] : []), 'speicher']) if (!zahl[t]) { setze(t); return; }
  if (S.modus === 'eroberung') {
    const k = K.bauten(S, 'kaserne')[0]; if (k !== undefined && S.r.nahrung > 150) K.bildeAus(S, k, 2);
    const z = S.doerfer.map((d, i) => i).filter(i => !S.doerfer[i].mein).sort((a, b) => S.doerfer[a].st - S.doerfer[b].st)[0];
    if (z !== undefined && !S.zuege.some(z => z.meins) && K.armee(S.truppen, 'a') > S.doerfer[z].st * 1.35) K.angriff(S, z, [...S.truppen]);
  }
  const l = S.f[S.kern].b.l, ziel = Object.entries({ kern: l * 1.2, holz: 1, bruch: 1, burg: .8, zeitwerk: .7, labor: .8, werk: .9, grube: .9, speicher: 1.3, haus: 1, kaserne: 1.1 }).filter(([t]) => zahl[t]).map(([t, g]) => [t, Math.min(...K.bauten(S, t).map(i => S.f[i].b.l)) * g]).sort((a, b) => a[1] - b[1]);
  for (const [t] of ziel.slice(0, 3)) if (!hoch(t)) return;
}
for (const modus of ['survival', 'eroberung']) { if (nur && nur !== modus) continue; for (let st = 0; st < 4; st++) for (const faul of [true, false]) {
  const erg = [], zw = [];
  for (let s = 1; s <= 12; s++) { const S = K.neu(modus, st, s * 77); let z = 0; while (!S.ende && !S.sieg && S.t < 3 * 3600) { K.schritt(S, .5); if (!faul && Math.round(S.t * 2) % 8 === 0) bot(S); if (!z && K.bauten(S, 'zeitwerk').length) z = S.t; if (Object.values(S.r).some(v => !(v >= 0))) throw new Error('Vorrat kaputt ' + JSON.stringify(S.r)); }
    erg.push(modus === 'survival' ? S.flut.nr : (S.sieg ? 'S' : S.ende ? 'V' : 'x') + S.doerfer.filter(d => d.mein).length + '@' + Math.round(S.t / 60)); zw.push(Math.round(z / 6) / 10); }
  console.log(modus, STUFEN[st].name, faul ? 'ohne Zutun' : 'Bot', erg.join(' '), faul ? '' : '| Zeitwerk ab Minute ' + zw.join(' '));
} }
// Speichern und Nachholen
{ const S = K.neu('survival', 1, 5); K.baue(S, S.f.findIndex(f => f.e === 0), 'holz'); const T = JSON.parse(JSON.stringify(S)); const r = K.nachholen(T, 1e6); if (r.sek !== K.GRENZE || T.flut.nr || !r.gebaut) throw new Error('Nachholen'); console.log('Nachholen ok', r.plus.holz); }
