// Alle Texte und Werte. Raten gelten je Minute auf Stufe 1.
export const N = 12;
export const EP = [
  { name: 'Urzeit', kurz: 'Wild und riesige Wälder', f: '#6fae63', w: '#38594d' },
  { name: 'Steinzeit', kurz: 'Feuerstein', f: '#d3a65a', w: '#80572a' },
  { name: 'Antike', kurz: 'Marmor und Glas', f: '#ece2c6', w: '#a08e6b' },
  { name: 'Mittelalter', kurz: 'Felder, Burgen, Gelehrte', f: '#a9cc58', w: '#69722f' },
  { name: 'Industrie', kurz: 'Maschinen und Forschung', f: '#a79db4', w: '#514a5e' },
];
export const GUT = {
  nahrung: 'Nahrung', holz: 'Holz', stein: 'Stein', flint: 'Feuerstein', glas: 'Glas', wissen: 'Wissen', zeit: 'Zeitkraft',
};
// heim: Epoche, in der das Gebäude voll arbeitet. null heißt: überall.
export const BAU = {
  kern: { name: 'Dorfkern', heim: null, k: { holz: 110, stein: 110 }, s: 20, text: 'Sinkt er in die Urzeit, ist das Dorf verloren. Je jünger seine Epoche, desto mehr Zeitkraft gibt er von selbst.' },
  holz: { name: 'Holzfäller', heim: 0, k: { holz: 30, stein: 10 }, s: 7, gibt: ['holz', 17], text: 'Schlägt Holz in den Riesenwäldern.' },
  jagd: { name: 'Jagdlager', heim: 0, k: { holz: 40 }, s: 7, gibt: ['nahrung', 15], text: 'Jagt das Wild der Urzeit.' },
  grube: { name: 'Feuersteingrube', heim: 1, k: { holz: 40, nahrung: 20 }, s: 9, gibt: ['flint', 9], text: 'Rohstoff für die Werkstatt.' },
  bruch: { name: 'Marmorbruch', heim: 2, k: { holz: 55 }, s: 9, gibt: ['stein', 14], text: 'Liefert Stein.' },
  werk: { name: 'Werkstatt', heim: 2, k: { holz: 60, stein: 40 }, s: 12, braucht: ['flint', 6], gibt: ['glas', 3.5], text: 'Schmilzt Feuerstein zu Glas.' },
  hof: { name: 'Bauernhof', heim: 3, k: { holz: 70, stein: 30 }, s: 12, gibt: ['nahrung', 25], text: 'Nährt mehr als die Jagd.' },
  labor: { name: 'Labor', heim: 3, k: { holz: 80, stein: 80, glas: 8 }, s: 16, braucht: ['glas', 3], gibt: ['wissen', 2.6], text: 'Gelehrte machen aus Glas Wissen.' },
  zeitwerk: { name: 'Zeitwerk', heim: 4, k: { holz: 110, stein: 120, wissen: 6 }, s: 22, braucht: ['wissen', 2.4], gibt: ['zeit', 8], text: 'Macht aus Wissen Zeitkraft.' },
  haus: { name: 'Häuser', heim: null, k: { holz: 45, stein: 10 }, s: 8, text: 'Platz für Bewohner. Je jünger die Epoche, desto mehr.' },
  speicher: { name: 'Speicher', heim: null, k: { holz: 60, stein: 45 }, s: 10, text: 'Mehr Platz für alle Vorräte.' },
  markt: { name: 'Markt', heim: null, k: { holz: 60, stein: 40 }, s: 10, text: 'Tauscht Waren. Der Kurs steigt mit jedem Nachbarfeld, das genau eine Epoche entfernt liegt.' },
  burg: { name: 'Burg', heim: 3, k: { holz: 80, stein: 130 }, s: 18, text: 'Hält Felder im Umkreis von zwei Feldern in ihrer Zeit fest.' },
  kaserne: { name: 'Kaserne', heim: null, k: { holz: 70, stein: 60 }, s: 14, nur: 'eroberung', text: 'Bildet Truppen aus. Welche, bestimmt die Epoche ihres Feldes.' },
};
export const BAUFOLGE = ['holz', 'jagd', 'grube', 'bruch', 'werk', 'hof', 'labor', 'zeitwerk', 'haus', 'speicher', 'markt', 'burg', 'kaserne'];
// Truppen, nach Epoche der Kaserne
export const TRUPP = [
  { name: 'Mammut', mz: 'Mammuts', a: 34, v: 44, k: { nahrung: 130 }, s: 26, trag: 90, tempo: 1.3 },
  { name: 'Keulenträger', mz: 'Keulenträger', a: 10, v: 11, k: { nahrung: 22, holz: 18 }, s: 7, trag: 25, tempo: 1 },
  { name: 'Legionär', mz: 'Legionäre', a: 17, v: 32, k: { nahrung: 34, stein: 26 }, s: 12, trag: 30, tempo: 1 },
  { name: 'Ritter', mz: 'Ritter', a: 46, v: 24, k: { nahrung: 65, stein: 38 }, s: 20, trag: 55, tempo: .6 },
  { name: 'Kanone', mz: 'Kanonen', a: 95, v: 30, k: { nahrung: 45, stein: 85, glas: 10 }, s: 34, trag: 10, tempo: 1.6 },
];
export const STUFEN = [
  { name: 'Ruhig', flut: .65, takt: 200, erst: 480, ki: .7, text: 'Erste Flut nach acht Minuten, danach alle gut drei. Nachbarn greifen selten an.' },
  { name: 'Normal', flut: 1, takt: 160, erst: 360, ki: 1, text: 'Erste Flut nach sechs Minuten. Du brauchst eine laufende Zeitkraft-Kette, um mitzuhalten.' },
  { name: 'Rau', flut: 1.35, takt: 135, erst: 285, ki: 1.35, text: 'Fluten nehmen ein Drittel mehr Felder. Nachbarn wachsen schneller.' },
  { name: 'Hart', flut: 1.75, takt: 115, erst: 225, ki: 1.75, text: 'Kaum Zeit zum Aufbauen, jede Flut trifft fast doppelt so viele Felder.' },
];
export const MODI = {
  survival: { name: 'Survival', text: 'Du gegen die Zeit. Die Urzeit wächst nach und holt sich Feld um Feld zurück. Es gibt kein Ende, nur wie viele Fluten du überstehst.' },
  eroberung: { name: 'Eroberung', text: 'Acht Nachbardörfer. Bilde Truppen aus, plündere sie und drücke ihre Dorfkerne in die Urzeit, bevor sie es mit deinem tun.' },
};
export const DOERFER = ['Altmoor', 'Steinfurt', 'Hohenrad', 'Kaltquell', 'Eschweil', 'Torburg', 'Rauhnau', 'Glimmen'];
export const AUFGABEN = [
  { t: 'Baue einen Holzfäller auf ein Feld der Urzeit.', b: 'holz', p: S => S.f.some(f => f.b?.t === 'holz' && f.b.l > 0), g: { holz: 40 } },
  { t: 'Baue ein Jagdlager in der Urzeit, sonst wird die Nahrung knapp.', b: 'jagd', p: S => S.f.some(f => f.b?.t === 'jagd' && f.b.l > 0), g: { nahrung: 40, holz: 20 } },
  { t: 'Verschiebe ein Feld in der Zeit: Tippe es an und wähle links eine andere Epoche.', p: S => S.z.geschoben > 0, g: { zeit: 8 } },
  { t: 'Marmorbruch in der Antike: Ohne Stein geht nichts Größeres.', b: 'bruch', p: S => S.f.some(f => f.b?.t === 'bruch' && f.b.l > 0), g: { stein: 50 } },
  { t: 'Die Kette beginnt: Feuersteingrube in der Steinzeit.', b: 'grube', p: S => S.f.some(f => f.b?.t === 'grube' && f.b.l > 0), g: { flint: 15, holz: 30 } },
  { t: 'Baue Häuser, damit genug Leute arbeiten.', b: 'haus', p: S => S.f.some(f => f.b?.t === 'haus' && f.b.l > 0), g: { holz: 60 } },
  { t: 'Zweites Glied: Werkstatt in der Antike.', b: 'werk', p: S => S.f.some(f => f.b?.t === 'werk' && f.b.l > 0), g: { glas: 8, stein: 40 } },
  { t: 'Drittes Glied: Labor im Mittelalter.', b: 'labor', p: S => S.f.some(f => f.b?.t === 'labor' && f.b.l > 0), g: { wissen: 6, stein: 60, holz: 60 } },
  { t: 'Letztes Glied: Zeitwerk in der Industrie.', b: 'zeitwerk', p: S => S.f.some(f => f.b?.t === 'zeitwerk' && f.b.l > 0), g: { zeit: 25 } },
  { t: 'Baue eine Burg im Mittelalter, nah am Dorfkern.', b: 'burg', p: S => S.f.some(f => f.b?.t === 'burg' && f.b.l > 0), g: { stein: 80 } },
  { t: 'Baue den Dorfkern auf Stufe 3 aus. Er begrenzt die Stufen aller Gebäude.', p: S => S.f[S.kern].b.l >= 3, g: { zeit: 25 } },
  { nur: 'eroberung', t: 'Baue eine Kaserne und bilde fünf Truppen aus.', p: S => S.truppen.reduce((a, b) => a + b, 0) >= 5, g: { nahrung: 120 } },
  { nur: 'eroberung', t: 'Öffne die Region und gewinne einen Angriff.', p: S => S.z.siege > 0, g: { zeit: 30 } },
];
