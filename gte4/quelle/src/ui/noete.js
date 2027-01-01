// Was brauchen die Leute? Reine Auswertung des Spielstands, zeichnet nichts. Stufe 2 = rot (schlimm), 1 = orange (will etwas), 0 = grün.
import { BAU } from '../daten.js'; import * as K from '../kern.js'; import { reicht, heizt } from './felder.js';
export const FARBE = ['#8fbf5a', '#f0a63a', '#e4573d'];
// Themen kommen mit dem Rang des Dorfes dazu
export const THEMA = { wohnen: { n: 'Wohnraum', s: 'wohnen', rang: 0 }, essen: { n: 'Essen', s: 'essen', rang: 0 }, waerme: { n: 'Wärme', s: 'scheite', rang: 0 }, wasser: { n: 'Wasser', s: 'wasser', rang: 0 }, arbeit: { n: 'Arbeit', s: 'werkzeug', rang: 0 }, medizin: { n: 'Medizin', s: 'kraeuter', rang: 1 }, markt: { n: 'Marktplatz', s: 'silber', rang: 1 }, gemein: { n: 'Kapelle, Schenke', s: 'gemein', rang: 1 } };
export const offen = (S, k) => S.rang >= THEMA[k].rang || (k === 'medizin' && S.leute.some(a => a.k > 0));
// Schlüssel: [einer, mehrere, Rat, passendes Gebäude]
export const NOT = {
  zelt: ['schläft im Zelt', 'schlafen im Zelt', 'Baut Wohnhäuser, im Winter wird es im Zelt gefährlich.', 'haus'], fachwerk: ['wünscht sich ein Fachwerkhaus', 'wünschen sich ein Fachwerkhaus', 'Klickt ein Wohnhaus an und baut es aus.'],
  hunger: ['hat Hunger', 'haben Hunger', 'Teilt mehr Leute bei Sammler, Fischer, Jäger oder Hof ein.', 'fischer'], vorrat: ['sorgt sich ums Essen', 'sorgen sich ums Essen', 'Das Essen reicht nur noch für wenige Tage.', 'sammler'], ration: ['will mehr auf den Teller', 'wollen mehr auf den Teller', 'Die Ration steht auf „Knapp“. Ändern könnt ihr sie oben beim Essen.'],
  friert: ['friert', 'frieren', 'Es fehlt Brennholz. Ein Holzplatz macht aus Stämmen Scheite.', 'hacker'], holz: ['sorgt sich ums Brennholz', 'sorgen sich ums Brennholz', 'Das Brennholz reicht nur noch für wenige Tage.', 'hacker'], kleid: ['will warme Kleidung', 'wollen warme Kleidung', 'Eine Schneiderei näht sie aus Fellen.', 'schneider'],
  brunnen: ['hat keinen Brunnen in der Nähe', 'haben keinen Brunnen in der Nähe', 'Ein Brunnen versorgt Häuser im Umkreis von 50 m.', 'brunnen'], krankw: ['ist krank und hat keinen Brunnen', 'sind krank und haben keinen Brunnen', 'Ohne Brunnen werden Leute öfter krank.', 'brunnen'],
  frei: ['sucht Arbeit', 'suchen Arbeit', 'Es wird nichts gebaut. Teilt sie in einem Betrieb ein oder baut etwas.'], steht: ['kann nicht arbeiten', 'können nicht arbeiten', 'Ihr Betrieb steht still.'],
  krank: ['ist krank', 'sind krank', 'Ein Kräuterhaus mit Kräutern heilt sie schneller.', 'heiler'], schwach: ['ist geschwächt', 'sind geschwächt', 'Gutes Essen und Wärme bringen sie wieder auf die Beine.'],
  handel: ['will einen Marktplatz', 'wollen einen Marktplatz', 'Am Handelsplatz kauft und verkauft ihr Waren.', 'handel'], bunt: ['will Abwechslung beim Essen', 'wollen Abwechslung beim Essen', 'Mindestens zwei Sorten auf dem Tisch heben die Stimmung.'], werkz: ['braucht Werkzeug', 'brauchen Werkzeug', 'Mit Werkzeug arbeitet jeder ein Viertel schneller.', 'schmiede'],
  tafel: ['erwartet mehr Auswahl beim Essen', 'erwarten mehr Auswahl beim Essen', 'Leute im Fachwerkhaus wollen mehrere Sorten. Eine Garküche macht neue Gerichte.', 'kueche'], kapelle: ['wünscht sich eine Kapelle in der Nähe', 'wünschen sich eine Kapelle in der Nähe', 'Sie wirkt im Umkreis von 90 m.', 'kapelle'], schenke: ['wünscht sich eine Schenke', 'wünschen sich eine Schenke', 'Sie braucht einen Wirt und Korn.', 'schenke'], trauer: ['trauert', 'trauern', 'Das klingt mit der Zeit ab, mit Kapelle schneller.'], wegzug: ['will wegziehen', 'wollen wegziehen', 'Die Stimmung ist zu schlecht. Gründe stehen unter „Dorf“.']
};
const WUNSCH = new Set(['fachwerk', 'schenke', 'kapelle', 'bunt', 'tafel', 'handel', 'werkz', 'kleid', 'frei', 'trauer']); // Wünsche melden sich nach dem Wegklicken erst später wieder
export const ruhig = /Winter|Schonzeit|wächst|Genug|gesund|Nichts|Kein Acker/;
export const stillstand = (S, g) => !!(g.fe && g.grund && BAU[g.typ].pl && !ruhig.test(g.grund) && K.arbeiter(S, g).length);
// Einmal je Auswertung rechnen, was für alle gleich ist
function lage(S) {
  const j = K.imJahr(S), haus = new Map(S.geb.filter(g => g.typ === 'haus').map(g => [g.id, g])), im = (h, t) => S.geb.some(g => g.typ === t && g.fe && (t !== 'schenke' || g.an) && Math.hypot(g.x - h.x, g.z - h.z) < BAU[t].r), da = t => S.geb.some(g => g.typ === t && g.fe), n = {};
  for (const h of haus.values()) n[h.id] = { w: im(h, 'brunnen'), k: im(h, 'kapelle'), s: im(h, 'schenke') };
  return { S, j, haus, n, da, essen: reicht(S), holz: S.res.scheite / Math.max(.1, heizt(S)), bau: S.geb.some(g => !g.fe || g.f < 1), still: new Set(S.geb.filter(g => stillstand(S, g)).map(g => g.id)), kleid: S.res.kleidung < S.leute.length * .7, u: K.uhr(S) };
}
const FRAGE = {
  wohnen: (L, a) => !a.h ? [K.tag(L.S) > 2 || L.S.temp < 8 ? 2 : 1, 'zelt'] : L.S.rang > 1 && L.haus.get(a.h)?.st !== 2 ? [1, 'fachwerk'] : 0,
  essen: (L) => L.S.hunger > .03 ? [2, 'hunger'] : L.essen < 1.5 ? [2, 'vorrat'] : L.essen < 4 ? [1, 'vorrat'] : L.S.ration === 'knapp' ? [1, 'ration'] : 0,
  waerme: (L, a) => L.S.frost > .02 && L.S.temp < 8 ? [2, 'friert'] : L.holz < 3 && L.S.temp < 11 ? [L.holz < 1 ? 2 : 1, 'holz'] : L.S.rang > 0 && L.S.temp < 5 && L.kleid ? [1, 'kleid'] : 0,
  wasser: (L, a) => a.h && L.n[a.h] && !L.n[a.h].w ? (a.k > 0 ? [2, 'krankw'] : [1, 'brunnen']) : 0,
  arbeit: (L, a) => !K.erw(a) || a.k > 0 ? 0 : a.j ? (L.still.has(a.j) ? [1, 'steht'] : 0) : !L.bau && K.tag(L.S) > 0 ? [1, 'frei'] : 0,
  medizin: (L, a) => a.k > 0 ? [2, 'krank'] : a.g < 45 ? [a.g < 25 ? 2 : 1, 'schwach'] : 0,
  markt: (L, a) => L.S.vielfalt < 2 && K.tag(L.S) > 0 ? [1, 'bunt'] : L.haus.get(a.h)?.st === 2 && L.S.vielfalt < K.erwartet(L.S) ? [1, 'tafel'] : !L.da('handel') ? [1, 'handel'] : L.S.rang > 1 && a.j && L.S.res.werkzeug < 1 ? [1, 'werkz'] : 0,
  gemein: (L, a) => L.S.stimmung < 24 ? [2, 'wegzug'] : L.S.trauer > 8 ? [1, 'trauer'] : !a.h || !L.n[a.h] ? 0 : !L.n[a.h].k ? [1, 'kapelle'] : L.S.rang > 1 && !L.n[a.h].s ? [1, 'schenke'] : 0
};
// Reihenfolge bei gleicher Stufe: was zuerst weh tut
const RANGFOLGE = ['essen', 'waerme', 'medizin', 'wohnen', 'wasser', 'gemein', 'arbeit', 'markt'];
export function auswerten(S) {
  const L = lage(S), th = RANGFOLGE.filter(k => offen(S, k)), je = new Map(), zahl = {}, gr = {}; for (const k of th) zahl[k] = [0, 0, 0];
  for (const a of S.leute) { const N = {}; let top = null; for (const k of th) { const r = FRAGE[k](L, a) || [0, '']; N[k] = r; zahl[k][r[0]]++; if (r[0]) { (gr[r[1]] ||= { k: r[1], th: k, st: r[0], ids: [] }).ids.push(a.id); gr[r[1]].st = Math.max(gr[r[1]].st, r[0]); } if (r[0] && (!top || r[0] > top[0])) top = [...r, k]; } je.set(a.id, { N, top }); }
  // Steht das passende Gebäude schon, liegt es an etwas anderem
  const rat = k => { const [, , t, b] = NOT[k], l = S.geb.filter(g => g.typ === b && g.fe); if (k === 'krank' && l.length) return [l.some(g => K.arbeiter(S, g).length) ? S.res.kraeuter < 1 ? 'Dem Heiler fehlen Kräuter. Sammler bringen sie aus dem Wald.' : 'Der Heiler kümmert sich schon darum.' : 'Im Kräuterhaus arbeitet niemand. Teilt dort jemanden ein.', '']; if (k === 'schenke' && l.length && !l.some(g => g.an)) return ['Eure Schenke steht leer. Sie braucht einen Wirt und Korn.', '']; if (['friert', 'holz', 'hunger', 'vorrat', 'werkz', 'kleid', 'tafel'].includes(k) && l.length) return [t + ' Oder teilt dort mehr Leute ein.', b]; return [t, b]; };
  const W = Object.values(gr).map(g => ({ ...g, lang: WUNSCH.has(g.k), n: g.ids.length, text: g.ids.length + ' ' + (g.ids.length === 1 ? 'Mensch ' + NOT[g.k][0] : 'Leute ' + NOT[g.k][1]), rat: rat(g.k)[0], bau: rat(g.k)[1] })).filter(g => g.k !== 'steht'); // stehende Betriebe werden je Betrieb gemeldet
  const st = S.geb.filter(g => stillstand(S, g)), nach = {}; for (const g of st) (nach[g.typ] ||= []).push(g);
  for (const [t, l] of Object.entries(nach)) W.push({ k: 'b_' + t, th: 'arbeit', st: 1, n: l.length, geb: l.map(g => g.id), sy: BAU[t].kat === 'essen' ? 'kat_essen' : BAU[t].kat, text: (l.length > 1 ? l.length + '× ' : '') + BAU[t].n + ' steht still', rat: l[0].grund + '.' });
  const platz = K.kapaz(S); for (const [e, n] of [[1, 'Der Essensspeicher'], [0, 'Das Lager']]) { const v = K.lagerSumme(S, e ? 1 : undefined); if (v >= platz * .96) W.push({ k: 'voll' + e, th: '', st: 1, n: 1, sy: 'lager', text: n + ' ist voll', rat: 'Baut ein Lagerhaus oder setzt Grenzen für Waren.', bau: 'scheune' }); }
  const v = winter(S); if (v && L.j >= 5 && L.j < 9) for (const [k, n, sy, bau] of [['holz', 'Brennholz', 'scheite', 'hacker'], ['essen', 'Essen', 'essen', 'scheune']]) if (v[k][0] < v[k][1] * .8) W.push({ k: 'w_' + k, th: k === 'holz' ? 'waerme' : 'essen', st: L.j > 7 && v[k][0] < v[k][1] * .5 ? 2 : 1, n: Math.round(10 * (1 - v[k][0] / v[k][1])), sy, text: n + ' reicht nicht für den Winter', rat: `Ihr habt ${Math.floor(v[k][0])} von etwa ${Math.round(v[k][1])}, noch ${9 - L.j} ${9 - L.j === 1 ? 'Tag' : 'Tage'} bis zum Winter.`, bau: k === 'holz' ? 'hacker' : '' });
  W.sort((a, b) => b.st - a.st || RANGFOLGE.indexOf(a.th || 'markt') - RANGFOLGE.indexOf(b.th || 'markt') || b.n - a.n); return { je, zahl, W, L };
}
// Wintervorrat: [habt ihr, braucht ihr] vom ersten Wintertag bis zur ersten warmen Zeit, gerechnet mit der üblichen Kälte
export function winter(S) {
  if (!S.leute.length) return null; const j = K.imJahr(S), T = [[9, -2], [10, -6], [11, -2], [12, 7], [13, 11]].filter(([d]) => d >= j || j < 2 && d - 12 >= j), extra = S.omen.winter ? 5 : 0, holz = T.reduce((s, [, t]) => s + heizt({ ...S, temp: t + K.regel(S).temp - (t < 5 ? extra : 0) }), 0), tag = K.essen(S) / Math.max(.01, reicht(S));
  return { holz: [S.res.scheite, holz], essen: [K.essen(S), tag * T.length], tage: T.length };
}
