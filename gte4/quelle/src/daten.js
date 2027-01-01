// Alle Werte und Texte. Längen in Metern, Zeiten in Spielsekunden (1 Tag = TAG).
export const TAG = 120, JAHR = 12, KARTE = 320, ZELLE = 2, N = KARTE / ZELLE;
export const JAHRESZEIT = ['Frühling', 'Sommer', 'Herbst', 'Winter'];

export const WARE = {
  holz: { n: 'Stämme', c: '#9a6b3f', p: 2 }, bretter: { n: 'Bretter', c: '#d0a468', p: 3 }, scheite: { n: 'Brennholz', c: '#c97a3a', p: 1 },
  stein: { n: 'Stein', c: '#a5a7a8', p: 3 }, erz: { n: 'Erz', c: '#a2594a', p: 4 }, werkzeug: { n: 'Werkzeug', c: '#7f95a8', p: 12 },
  beeren: { n: 'Beeren', c: '#b8437a', p: 1, essen: 1, faul: .05 }, fisch: { n: 'Weißfisch', c: '#6fa3b5', p: 1, essen: 1, faul: .04 },
  lachs: { n: 'Lachs', c: '#e08a6c', p: 3, essen: 1, faul: .04, art: 'fisch' }, aal: { n: 'Aal', c: '#5d6b58', p: 3, essen: 1, faul: .03, art: 'fisch' }, pilze: { n: 'Pilze', c: '#b98d62', p: 2, essen: 1, faul: .05 },
  fleisch: { n: 'Fleisch', c: '#bb5a4c', p: 2, essen: 1, faul: .04 }, gemuese: { n: 'Gemüse', c: '#86a743', p: 1, essen: 1, faul: .015 },
  brot: { n: 'Brot', c: '#dca650', p: 2, essen: 1, faul: .01 }, korn: { n: 'Korn', c: '#e0c25c', p: 2 }, mehl: { n: 'Mehl', c: '#ece2c9', p: 3 },
  suppe: { n: 'Fischsuppe', c: '#7fb0a8', p: 3, essen: 1, faul: .02, art: 'suppe' }, braten: { n: 'Kräuterbraten', c: '#a8553a', p: 4, essen: 1, faul: .02, art: 'braten' }, topf: { n: 'Waldtopf', c: '#9c7a3c', p: 3, essen: 1, faul: .02, art: 'suppe' },
  festlachs: { n: 'Bärlauchlachs', c: '#e29b62', p: 5, essen: 1, faul: .02, art: 'braten' }, rauchaal: { n: 'Räucheraal', c: '#7a5634', p: 5, essen: 1, faul: .004, art: 'fisch' },
  felle: { n: 'Felle', c: '#8d6f56', p: 3 }, kleidung: { n: 'Kleidung', c: '#6f7fb5', p: 9 }, kraeuter: { n: 'Kräuter', c: '#5e9a6a', p: 3 },
  salbei: { n: 'Salbei', c: '#9fb4a0', p: 4, art: 'kraeuter' }, baerlauch: { n: 'Bärlauch', c: '#7fb648', p: 4, art: 'kraeuter' }, medizin: { n: 'Medizin', c: '#c9a24a', p: 9 }
};
export const ESSEN = Object.keys(WARE).filter(k => WARE[k].essen);

/* Kurze Ketten der Garküche: aus wenig wird mehr. ein/aus je Kochgang, z Arbeitszeit, rang ab wann */
export const GERICHT = {
  suppe: { ein: { fisch: 3, kraeuter: 1 }, aus: { suppe: 6 }, z: 13, rang: 1 },
  braten: { ein: { fleisch: 3, salbei: 1 }, aus: { braten: 7 }, z: 15, rang: 1 },
  topf: { ein: { pilze: 2, gemuese: 2, kraeuter: 1 }, aus: { topf: 9 }, z: 16, rang: 1 },
  festlachs: { ein: { lachs: 2, baerlauch: 1 }, aus: { festlachs: 6 }, z: 13, rang: 1 },
  rauchaal: { ein: { aal: 2, scheite: 1 }, aus: { rauchaal: 4 }, z: 12, rang: 2 }
};
/* Schonzeit je Betrieb. ertrag: was heimkommt, nimmt: was dem Bestand fehlt, bis: bei welchem Anteil des Bestands Schluss ist */
export const SCHONUNG = {
  schon: { n: 'Schonen', ertrag: .75, nimmt: .4, bis: .5, t: 'Bringt ein Viertel weniger. Der Bestand bleibt immer über der Hälfte, seltene Arten bleiben da.' },
  normal: { n: 'Normal', ertrag: 1, nimmt: 1, bis: .22, t: 'Hört auf, bevor der Bestand zusammenbricht.' },
  alles: { n: 'Alles holen', ertrag: 1.35, nimmt: 1.7, bis: .05, t: 'Bringt ein Drittel mehr, bis nichts mehr da ist. Danach ist lange wenig.' }
};
/* Was wann wächst und schwimmt: Tage im Jahr von bis, rang ab wann, selten: nur wenn der Bestand gesund ist */
export const FUND = {
  kraeuter: { von: 0, bis: 8, rang: 0, t: 'Frühling bis Herbst' }, baerlauch: { von: 0, bis: 2, rang: 1, selten: 1, t: 'Frühling' }, salbei: { von: 3, bis: 8, rang: 1, t: 'Sommer und Herbst' }, pilze: { von: 6, bis: 8, rang: 1, selten: 1, t: 'Herbst' },
  fisch: { von: 0, bis: 11, rang: 0, t: 'das ganze Jahr' }, lachs: { von: 0, bis: 11, rang: 1, selten: 1, nur: [0, 1, 2, 6, 7, 8], t: 'Frühling und Herbst' }, aal: { von: 3, bis: 8, rang: 2, selten: 1, t: 'Sommer und Herbst' }
};
export const SELTEN = .35; // Anteil des Bestands, ab dem sich seltene Arten zeigen
export const SUCHE = { alles: 'Von allem etwas', beeren: 'Nur Beeren', kraeuter: 'Nur Kräuter und Pilze' };
/* Mond: acht Tage, 0 Neumond, 4 Vollmond */
export const MOND = ['Neumond', 'zunehmend', 'zunehmend', 'zunehmend', 'Vollmond', 'abnehmend', 'abnehmend', 'abnehmend'];
export const MONDT = [['Neumond', 'Eine stille Zeit ohne Wirkung.'], ['Zunehmender Mond', 'Jetzt gesätes Getreide bringt 15 % mehr.'], ['Vollmond', 'Kräuter und Aale bringen heute das Doppelte.'], ['Abnehmender Mond', 'Jetzt gesätes Gemüse bringt 15 % mehr. Gefällte Bäume geben 5 statt 4 Stämme.']];
export const mondT = m => MONDT[m === 0 ? 0 : m < 4 ? 1 : m === 4 ? 2 : 3];
export const HAIN = 18, GABE = 15; // Umkreis des Alten Hains in Metern, Essen für den Flussgeist

export const RANG = [
  { n: 'Lager', will: [] },
  { n: 'Weiler', will: [['ew', 12], ['geb', 'haus', 3], ['geb', 'brunnen', 1]] },
  { n: 'Dorf', will: [['ew', 25], ['ware', 'brot', 20], ['geb', 'kapelle', 1]] },
  { n: 'Kirchdorf', will: [['ew', 45], ['haus2', 5], ['geb', 'schmiede', 1]] },
  { n: 'Marktflecken', will: [['ew', 70], ['geb', 'kloster', 1]] }
];

/* b×t Grundriss, k Baukosten, w Bauzeit eines Arbeiters, pl Arbeitsplätze, r Wirkkreis, rang ab wann.
   was: wozu, wie: die Mechanik in einem Absatz (steht im Bau-Feld und im Handbuch). */
export const BAU = {
  lager: { n: 'Lagerplatz', b: 14, t: 10, k: {}, w: 1, nie: 1, cap: 300, kat: 'lager', was: 'Vorräte und Zelte für alle ohne Haus.', wie: 'Hier beginnt alles. Wer kein Haus hat, schläft hier und friert im Winter schnell.' },
  haus: { n: 'Wohnhaus', b: 9, t: 7, k: { holz: 10 }, w: 45, kat: 'wohnen', was: 'Ein Dach für bis zu 5 Leute.', wie: 'Jedes Haus heizt für sich, je kälter, desto mehr. Ausbau zum Fachwerkhaus spart ein Drittel Brennholz, bringt Platz für 7 und doppelten Ertrag im Hinterhof. Seine Bewohner erwarten mehr Auswahl beim Essen. Bekommen sie die, arbeiten sie 15 % schneller.' },
  brunnen: { n: 'Brunnen', b: 4, t: 4, k: { stein: 6 }, w: 30, r: 50, kat: 'wohnen', was: 'Wasser für die Häuser im Umkreis.', wie: 'Ohne Brunnen werden Leute öfter krank. Brennt ein Dach, rettet ein Brunnen in Reichweite das Haus.' },
  scheune: { n: 'Lagerhaus', b: 12, t: 8, k: { holz: 16 }, w: 60, cap: 350, kat: 'lager', was: 'Platz für 350 Essen und 350 Material.', wie: 'Waren zählen für das ganze Dorf, aber getragen wird wirklich: Jeder läuft zum nächsten Lager. Ein Lagerhaus nah an Wald oder Feld spart Wege, das ist oft mehr wert als ein weiterer Arbeiter.' },
  holzfaeller: { n: 'Holzfäller', b: 7, t: 6, k: { holz: 4 }, w: 20, pl: 3, r: 55, kat: 'wald', was: 'Fällt Bäume im Umkreis.', wie: 'Gefällt werden echte, ausgewachsene Bäume. Ist der Umkreis leer, müsst ihr umziehen oder aufforsten. Weniger Wald heißt auch weniger Beeren und Wild.' },
  foerster: { n: 'Förster', b: 7, t: 6, k: { holz: 8 }, w: 30, pl: 2, r: 55, kat: 'wald', was: 'Pflanzt gefällte Bäume nach.', wie: 'Ein Setzling braucht rund zwei Jahre, bis er gefällt werden kann. Ein Förster hält ungefähr zwei Holzfäller am Laufen.' },
  hacker: { n: 'Holzplatz', b: 7, t: 6, k: { holz: 5 }, w: 20, pl: 2, kat: 'wald', aus: 'scheite', was: 'Spaltet Stämme zu Brennholz.', wie: 'Aus 1 Stamm werden 4 Scheite. Der Winter verbraucht das Zehnfache des Sommers, also ab Sommer vorarbeiten.', rez: { ein: { holz: 2 }, aus: { scheite: 8 }, z: 11 } },
  saege: { n: 'Sägegrube', b: 9, t: 6, k: { holz: 12 }, w: 40, pl: 2, rang: 1, kat: 'wald', aus: 'bretter', was: 'Sägt Stämme zu Brettern.', wie: 'Aus 1 Stamm werden 2 Bretter. Nötig für Fachwerk, Mühle und Kapelle.', rez: { ein: { holz: 2 }, aus: { bretter: 4 }, z: 16 } },
  sammler: { n: 'Sammler', b: 7, t: 6, k: { holz: 4 }, w: 20, pl: 3, r: 60, kat: 'essen', was: 'Beeren, Kräuter und Pilze aus dem Wald.', wie: 'Beeren wachsen von Frühling bis Herbst an festen Sträuchern und brauchen Wald um sich. Ganz leer gepflückte Sträucher erholen sich nur langsam. Ab „Weiler“ kommen Bärlauch im Frühling, Salbei ab Sommer und Pilze im Herbst dazu. Ihr legt fest, was gesucht und wie geschont wird.' },
  jaeger: { n: 'Jäger', b: 7, t: 6, k: { holz: 6 }, w: 25, pl: 2, r: 90, kat: 'essen', was: 'Fleisch und Felle.', wie: 'Das Wild vermehrt sich nur, solange genug übrig ist und Wald steht. Wie stark gejagt wird, stellt ihr im Gebäude ein, dort steht auch der Bestand. Bei reichem Bestand kommt ab und zu ein Hirsch: doppelt so viel Fleisch.' },
  fischer: { n: 'Fischer', b: 6, t: 5, k: { holz: 6 }, w: 25, pl: 2, kat: 'essen', ufer: 1, was: 'Fisch, auch im Winter.', wie: 'Muss am Ufer stehen. Weißfisch gibt es das ganze Jahr, ab „Weiler“ zieht im Frühling und Herbst der Lachs, ab „Dorf“ beißt ab Sommer der Aal. Jede Art hat ihren eigenen Bestand. Lachs und Aal bleiben weg, wenn der Fluss zu leer ist.' },
  hof: { n: 'Bauernhof', b: 12, t: 9, k: { holz: 14 }, w: 50, pl: 4, r: 70, kat: 'essen', was: 'Bestellt die Äcker im Umkreis.', wie: 'Im Frühling pflügen und säen, im Herbst ernten. Dazwischen haben die Leute frei und helfen am Bau. Was am ersten Wintertag noch steht, ist verloren.' },
  acker: { n: 'Acker', b: 24, t: 16, k: {}, w: 1, feld: 1, kat: 'essen', was: 'Getreide oder Gemüse.', wie: 'Boden laugt aus: Getreide zieht viel, Gemüse wenig, Brache erholt ihn. Drei Äcker im Wechsel bringen auf Dauer mehr als drei Äcker Dauergetreide. Schaltet dafür die Dreifelderwirtschaft ein.' },
  muehle: { n: 'Windmühle', b: 8, t: 8, k: { holz: 10, bretter: 14, stein: 6 }, w: 90, pl: 2, rang: 1, kat: 'essen', aus: 'mehl', was: 'Mahlt Korn zu Mehl.', wie: 'Braucht freien Wind: Jeder Baum und jedes Haus im Umkreis von 25 m bremst sie. Bei Sturm mahlt sie doppelt so schnell.', r: 25, rez: { ein: { korn: 4 }, aus: { mehl: 4 }, z: 10 } },
  backhaus: { n: 'Backhaus', b: 7, t: 7, k: { holz: 6, stein: 10 }, w: 45, pl: 2, rang: 1, kat: 'essen', aus: 'brot', was: 'Backt aus Mehl und Brennholz Brot.', wie: 'Aus 1 Korn wird 1 Mehl, daraus werden 3 Brote. Brot hält fast ein Jahr und trägt euch durch den Winter.', rez: { ein: { mehl: 2, scheite: 1 }, aus: { brot: 6 }, z: 14 } },
  kueche: { n: 'Garküche', b: 9, t: 7, k: { holz: 10, stein: 8 }, w: 45, pl: 2, rang: 1, kat: 'essen', koch: 1, was: 'Kocht aus zwei Zutaten ein Gericht, das mehr Leute satt macht.', wie: 'Fisch mit Kräutern, Fleisch mit Salbei, Pilze mit Gemüse: Aus denselben Zutaten wird etwa doppelt so viel Essen. Jedes Gericht zählt als eigene Sorte auf dem Tisch. Ihr wählt ein Gericht oder lasst die Küche nehmen, was da ist.' },
  steinbruch: { n: 'Steinbruch', b: 10, t: 8, k: { holz: 8 }, w: 35, pl: 3, kat: 'grund', vork: 'stein', was: 'Bricht Stein.', wie: 'Nur an grauen Felsen möglich. Das Vorkommen ist groß, aber endlich.' },
  erzgrube: { n: 'Erzgrube', b: 10, t: 8, k: { holz: 14, bretter: 6 }, w: 60, pl: 3, rang: 2, kat: 'grund', vork: 'erz', was: 'Fördert Eisenerz.', wie: 'Nur an rötlichen Felsen möglich. Ohne Erz kein Werkzeug.' },
  schmiede: { n: 'Schmiede', b: 9, t: 7, k: { holz: 8, stein: 14, bretter: 6 }, w: 70, pl: 2, rang: 2, kat: 'grund', aus: 'werkzeug', was: 'Schmiedet Werkzeug.', wie: 'Mit Werkzeug arbeitet jeder ein Viertel schneller. Es nutzt sich ab, ein Stück reicht einem Arbeiter etwa ein Jahr.', rez: { ein: { erz: 2, scheite: 2 }, aus: { werkzeug: 2 }, z: 22 } },
  schneider: { n: 'Schneiderei', b: 7, t: 7, k: { holz: 8, bretter: 6 }, w: 45, pl: 2, rang: 1, kat: 'grund', aus: 'kleidung', was: 'Näht aus Fellen warme Kleidung.', wie: 'Wer Winterkleidung hat, friert nur halb so stark. Ein Stück hält zwei Winter.', rez: { ein: { felle: 2 }, aus: { kleidung: 1 }, z: 18 } },
  heiler: { n: 'Kräuterhaus', b: 7, t: 6, k: { holz: 8, bretter: 4 }, w: 40, pl: 1, rang: 1, kat: 'gemein', aus: 'medizin', was: 'Heilt Kranke und mischt Medizin.', wie: 'Kranke arbeiten nicht und stecken Hausgenossen an. Der Heiler braucht je Kranken 1 Kraut. Sind alle gesund, mischt er aus Kräutern und Salbei Medizin. Sie heilt besser und schützt danach fast zwei Jahre vor neuer Krankheit.', rez: { ein: { kraeuter: 1, salbei: 1 }, aus: { medizin: 2 }, z: 12 } },
  kapelle: { n: 'Kapelle', b: 14, t: 8, k: { holz: 10, bretter: 16, stein: 20 }, w: 140, rang: 1, r: 90, kat: 'gemein', was: 'Trost und Zusammenhalt.', wie: 'Hebt die Stimmung in Häusern im Umkreis und hilft, Todesfälle schneller zu verwinden.' },
  schenke: { n: 'Schenke', b: 12, t: 9, k: { holz: 10, bretter: 14, stein: 8 }, w: 90, pl: 1, rang: 2, r: 80, kat: 'gemein', was: 'Bier aus Korn hebt die Stimmung.', wie: 'Verbraucht je Tag 1 Korn auf 10 Einwohner. Steht sie leer, bringt sie nichts.' },
  handel: { n: 'Handelsplatz', b: 12, t: 10, k: { holz: 14, bretter: 6 }, w: 50, rang: 1, kat: 'gemein', was: 'Kauft und verkauft alle drei Tage.', wie: 'Ihr legt für jede Ware fest: „verkaufen über“ oder „kaufen unter“ einer Menge. Der Händler kommt alle drei Tage und schafft 40 Waren.' },
  turm: { n: 'Wachturm', b: 5, t: 5, k: { holz: 14 }, w: 50, pl: 1, r: 100, rang: 1, kat: 'gemein', was: 'Hält Wölfe fern, sieht das Wetter kommen.', wie: 'Besetzt vertreibt er Wölfe im Umkreis. Außerdem seht ihr das Wetter für drei Tage statt für einen.' },
  bruecke: { n: 'Holzbrücke', b: 5, t: 30, k: { holz: 14, bretter: 4 }, w: 60, kat: 'lager', fluss: 1, was: 'Macht das andere Ufer erreichbar.', wie: 'Quer über den Fluss legen. Drüben liegen frischer Wald und weitere Vorkommen.' },
  pflaster: { nie: 1, n: 'Steinweg', b: 3, t: 12, k: { stein: 3 }, w: 12, kat: 'lager', weg: 1, was: 'Fester Weg, auch bei Regen.', wie: 'Doppelt so schnell wie Wiese und nie matschig. Lohnt sich da, wo eure Leute schon einen Trampelpfad getreten haben.' },
  kloster: { n: 'Kloster', b: 34, t: 28, k: { holz: 60, bretter: 120, stein: 200, werkzeug: 10 }, w: 1100, rang: 3, r: 200, kat: 'gemein', was: 'Das große gemeinsame Werk.', wie: 'Verschlingt über Jahre Material und Hände. Steht es, ist euer Dorf ein Marktflecken. Danach geht es frei weiter.' }
};
export const KAT = { wohnen: 'Wohnen', essen: 'Nahrung', wald: 'Holz', grund: 'Handwerk', gemein: 'Gemeinschaft', lager: 'Lager, Brücke' };

export const HINTERHOF = {
  beet: { n: 'Gemüsebeet', k: { holz: 2 }, t: 'Frühling bis Herbst 1 Gemüse am Tag.' },
  huhn: { n: 'Hühner', k: { holz: 3 }, t: 'Ganzjährig etwas Fleisch und Eier, kostet im Winter etwas Korn.' },
  ziege: { n: 'Ziegen', k: { holz: 4 }, t: 'Alle vier Tage 1 Fell, dazu etwas Milch.' }
};
export const FRUCHT = {
  korn: { n: 'Getreide', t: 'Hoher Ertrag, der Boden verliert 20 von 100.' },
  gemuese: { n: 'Gemüse', t: 'Mittlerer Ertrag, der Boden verliert 8.' },
  brache: { n: 'Brache', t: 'Kein Ertrag, der Boden gewinnt 25.' }
};

export const AMT = {
  bau: { n: 'Baumeister', t: 'Alle bauen 30 % schneller.', akt: 'Richtfest', at: 'Die Baustelle mit eurem Banner springt um 40 % voran.' },
  wald: { n: 'Waldmeister', t: 'Sammler, Jäger und Fischer schaffen 25 % mehr, Bäume wachsen schneller.', akt: 'Waldruhe', at: 'Wild, Fische, Kräuter und Sträucher erholen sich sofort um ein Drittel.' },
  feld: { n: 'Feldmeister', t: 'Feldarbeit geht 25 % schneller, Böden laugen langsamer aus.', akt: 'Alle aufs Feld', at: 'Bis morgen Abend helfen alle bei Saat und Ernte, egal welchen Beruf sie haben.' },
  markt: { n: 'Marktmeister', t: 'Der Händler zahlt 25 % mehr.', akt: 'Boten schicken', at: 'Der Händler kommt sofort.' }
};
export const AMT_PAUSE = 4; // Tage
export const RATION = { knapp: { n: 'Knapp', f: .7, s: -10 }, normal: { n: 'Normal', f: 1, s: 0 }, reich: { n: 'Reichlich', f: 1.3, s: 7 } };

/* Schwierigkeit. temp: Zuschlag im Winter in Grad, lang: Kälte reicht einen Tag weiter in Herbst und Frühling, start: Vorräte zu Beginn,
   un: Unglück, ernte: Ertrag der Äcker, fang: Beeren, Fisch und Fleisch je Gang, koch: Portionen je Kochgang, isst: Verbrauch je Kopf, heiz: Brennholz, faul: Verderb, natur: Wild, Fisch und Beeren wachsen nach, zehr: Schaden durch Hunger,
   leid: Schaden durch Krankheit, seuche: Ansteckung im ganzen Dorf, grund: Grundwert der Stimmung, auf: wie schnell sie steigt,
   zuzug: [Stimmung, Essen je Kopf], winter/miss: Wahrscheinlichkeit im Jahr (ab dem zweiten, wird angekündigt), kette: Unglücke ziehen weitere nach, einmal: Dorf endgültig verloren */
export const STUFE = {
  einfach: { n: 'Einfach', t: 'In Ruhe aufbauen. Fehler verzeiht das Tal.', temp: 1.5, start: 1.2, un: .8, ernte: 1, fang: 1, koch: 1.1, isst: 1, heiz: 1, faul: 1, natur: 1, zehr: 1, leid: 1, seuche: 0, grund: 42, auf: .22, zuzug: [55, 4], winter: 0, miss: 0,
    regeln: ['Milde Winter und volle Vorräte zu Beginn', 'Gute Ernten, Wild und Fisch wachsen schnell nach'] },
  normal: { n: 'Normal', t: 'Der erste Winter ist eine echte Prüfung.', temp: -2, start: .7, un: 1.1, ernte: .7, fang: .65, koch: 1, isst: 1.05, heiz: 1.5, faul: 1.2, natur: .75, zehr: 2.2, leid: 1.2, seuche: .04, grund: 36, auf: .14, zuzug: [56, 4.5], winter: .2, miss: .2,
    regeln: ['Weniger Vorräte zu Beginn, kleinere Ernten', 'Häuser brauchen mehr Brennholz', 'Die Stimmung steigt langsamer', 'Ab dem zweiten Jahr selten ein strenger Winter oder eine Missernte'] },
  hart: { n: 'Hart', t: 'Lange Winter und Missernten. Fehler kosten Menschen.', temp: -6, lang: 1, start: .55, un: 1.6, ernte: .6, fang: .45, koch: .6, isst: 1.18, heiz: 2, faul: 1.5, natur: .55, zehr: 2.8, leid: 1.7, seuche: .12, grund: 32, auf: .11, zuzug: [58, 7], winter: .4, miss: .35,
    regeln: ['Die Kälte kommt früher und bleibt länger', 'Strenge Winter und Missernten sind häufig, kündigen sich aber an', 'Vorräte verderben schneller', 'Krankheiten breiten sich im ganzen Dorf aus', 'Familien kommen nur bei gutem Vorrat'] },
  unerbittlich: { n: 'Unerbittlich', t: 'Euer Dorf kann untergehen, und dann ist es verloren.', temp: -9, lang: 1, start: .45, un: 2.2, ernte: .55, fang: .44, koch: .6, isst: 1.12, heiz: 2.1, faul: 1.8, natur: .35, zehr: 3, leid: 2.1, seuche: .2, grund: 28, auf: .09, zuzug: [57, 6], winter: .55, miss: .45, kette: 1, einmal: 1,
    regeln: ['Alles von „Hart“, noch strenger', 'Unglück zieht Unglück nach: Feuer springt über, Hunger macht krank, auf Missernten folgen oft strenge Winter', 'Wild und Fisch erholen sich kaum', 'Es gibt nur einen Spielstand. Stirbt das Dorf, ist er weg'] }
};
/* Vorboten: angekündigt, bevor sie wirken, damit man planen kann */
export const OMEN = {
  winter: { n: 'Strenger Winter erwartet', t: 'Die Alten sehen es an den Ameisenhaufen: Der nächste Winter wird streng. Legt mehr Brennholz und Essen zurück.' },
  korn: { n: 'Schlechtes Jahr für Getreide', t: 'Das Saatkorn ist vom Rost befallen. Getreide bringt dieses Jahr nicht einmal die halbe Ernte. Sät besser Gemüse.' },
  gemuese: { n: 'Schlechtes Jahr für Gemüse', t: 'Der Boden ist voller Schnecken. Gemüse bringt dieses Jahr nicht einmal die halbe Ernte. Sät besser Getreide.' }
};

export const WETTER = {
  klar: { n: 'klar', t: 'Keine Besonderheit.' }, regen: { n: 'Regen', t: 'Felder wachsen gut, Pfade werden matschig.' },
  sturm: { n: 'Sturm', t: 'Mühlen laufen doppelt, Dächer können Schaden nehmen.' }, schnee: { n: 'Schnee', t: 'Alle laufen langsamer, außer auf festen Wegen.' },
  duerre: { n: 'Dürre', t: 'Felder wachsen kaum, Brandgefahr.' }, nebel: { n: 'Nebel', t: 'Still und feucht. Keine Folgen.' }
};

/* Dorfrat: Entscheidungen. Im Zusammenspiel stimmen alle ab. f = Wirkung in kern.js (RATFOLGE). */
export const RAT = {
  fremde: { n: 'Fremde am Feuer', t: 'Eine Familie bittet um Aufnahme. Sie bringt Hände mit und Hunger.', o: ['Aufnehmen', 'Proviant geben (15 Essen)', 'Weiterschicken'] },
  woelfe: { n: 'Wölfe', t: 'Ein Rudel streift um die Häuser. Nachts hört man es bis ans Feuer.', o: ['Zur Jagd rufen: Felle, aber Verletzte möglich', 'Feuer die ganze Nacht (20 Brennholz)', 'Aussitzen'] },
  fest: { n: 'Erntefest', t: 'Die Scheune ist voll, die Leute wollen feiern.', o: ['Großes Fest (30 Essen)', 'Kleine Runde (10 Essen)', 'Weiterarbeiten'] },
  wanderer: { n: 'Der Wanderschmied', t: 'Er hat Werkzeug dabei und sucht Winterproviant.', o: ['20 Essen gegen 4 Werkzeug', '12 Felle gegen 6 Werkzeug', 'Danke, nein'] },
  bruch: { n: 'Sturmholz', t: 'Der Sturm hat Bäume geworfen. Das Holz liegt gut, die Wege sind blockiert.', o: ['Alle räumen auf: 20 Stämme, ein halber Tag Arbeit weg', 'Liegen lassen'] },
  hochwasser: { n: 'Der Fluss steigt', t: 'Bis morgen steht das Wasser an den untersten Häusern.', o: ['Dämme bauen (15 Stämme)', 'Vorräte hochtragen: ein halber Tag Arbeit weg', 'Hoffen'] },
  hirsch: { n: 'Der Weiße Hirsch', t: 'Im Morgennebel steht ein schneeweißer Hirsch am Waldrand. Er zeigt sich nur, wo das Wild in Ruhe lebt.', o: ['Ziehen lassen: Ein Jahr lang vermehrt sich alles schneller', 'Ihm folgen: Er führt zu seltenen Kräutern, ein halber Tag Arbeit weg', 'Jagen: 40 Fleisch und 8 Felle, aber das Wild flieht aus dem Tal'] }
};

export const VOR = { m: 'Albrecht Berthold Cuno Dietrich Eckhart Friedrich Gerlach Heinrich Ingolf Jobst Konrad Lampert Markwart Nikolaus Ortwin Poppo Reinmar Seifried Tile Ulrich Volkmar Wenzel'.split(' '),
  w: 'Adelheid Berta Christina Demut Elsbeth Gerhild Gisela Hedwig Irmgard Jutta Katharina Kunigunde Liutgard Mechthild Nesa Oda Richenza Sophia Trude Uta Walburga Wiltrud'.split(' ') };
export const NACH = 'Ackermann Birkholz Dorn Eichner Fährmann Grambow Hagen Immel Kröger Lindner Moor Nießen Oldach Pinnow Querfurt Rohde Schwarzkopf Thiel Uhlig Voss Wulff Zander Brandt Stolte Meckel Harms'.split(' ');
