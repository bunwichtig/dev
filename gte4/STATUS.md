# GTE4 – Talgrund (Übergabe)

Aufbau-Survival im Browser, allein oder gemeinsam (nie gegeneinander), Vorbild Manor Lords. Wunsch von D: realistische 3D-Grafik, kein Comic, kein Low-Poly.
Stand 01.01.2027: zwei Welten (Flusstal, Dschungelmond), 3D-Spiel (`index.html`) und Mockup in der Draufsicht (`mockup/`, nicht mehr im Startmenü verlinkt, im Archiv und zum schnellen Testen der Oberfläche) spielbar, beide mit demselben Kern und derselben Oberfläche.

- **Bauen:** `cd gte4/quelle && npm i && npm run build` schreibt `../index.html` und `../mockup/index.html`. Fertige Datei nie von Hand ändern.
- **Prüfen:** `node regeln.js` prüft einzelne Regeln, `node test.js [Dörfer] [Jahre] [einfach|normal|hart|unerbittlich] [laut|-] [klug|-] [ab Seed]` lässt einen Bot spielen, `klug` plant voraus. `node stand.js Seed Tage` legt einen gespielten Stand nach `/tmp/stand.json`.
- **Im Browser:** `?test` gibt `window.spiel` frei, `&seed=202` legt die Karte fest, `&lokal` verbindet Tabs im selben Browser ohne Internet, `&vermittlung=ws://localhost:…` nutzt eine eigene Vermittlung, `&guete=minimal|niedrig|mittel|hoch` und `&px=.4` stellen die Grafik.

| Datei in `quelle/src/` | Inhalt |
|---|---|
| `daten.js` | alle Werte und Texte: Waren, Gebäude, Ränge, Ämter, Ratsfragen |
| `kern.js` | Simulation ohne Grafik. Spieler ändern die Welt nur über `befehl()`. Gemeinsam für Mockup und 3D |
| `sitzung.js` | allein, Gastgeber, Gast (WebRTC über trystero). Gastgeber rechnet, bei Ausfall übernimmt ein Gast |
| `hilfe.js` | Erste Schritte und Handbuch |
| `ui/` | Oberfläche für beide: `noete.js` (Bedürfnisse), `oberflaeche.js` (Leiste, Uhr, Aufgaben, Karten beim Draufzeigen/Halten, Bauen, Eingabe), `felder.js`, `symbole.js`, `ton.js`, `stil.css` |
| `welt/` | 3D: `welten.js` (Auswahl der Welten), `fremdbau.js` (Gebäude der Außerirdischen), `szene.js` (Kamera, Licht, Jahreszeit, Leute, Partikel), `gelaende.js`, `natur.js` (Bäume und Pflanzen als Ansichten), `bausatz.js` + `haeuser.js` (Gebäude), `wesen.js` (Leute, Tiere), `zeichen.js` (Zeichen über der Welt), `gemein.js` (Schnee, Dunst, Wolken) |
| `mockup/` | `karte.js` Draufsicht, `start.js` |

Zeit: 1 Tag = 120 s bei 1×, 12 Tage = 1 Jahr. Gelände kommt nur aus dem Seed und nutzt kein `sin()` für Höhen, damit alle Mitspieler dieselbe Karte haben.

## Fassungen
Auswahlmenü „Aktuell“ / „Archiv“ mit kurzer Erklärung vor dem Laden (`auswahl()` in `spiel.js`), erneut über `?auswahl`. Bei `?raum`, `?test` und Neuladen im selben Tab wird es übersprungen. Aktuell ist immer `gte4/index.html`.

| Fassung | Ort | Speichername |
|---|---|---|
| v2: vor Schonzeit, Garküche, neuen Arten, Mond, Hain und Ziehen zum Drehen (01.01.2027, Commit `11cda55`) | `archiv/v2/`, Quellen im Git-Stand des Commits | `gte4.v2.*` |
| v1: vor Tagestrend, Bauplan und hellerer Nacht (28.12.2026, Commit `aec8a24`) | `archiv/v1/`, Quellen in `archiv/v1/quelle/` | `gte4.v1.*` |

Archivfassungen laden Bilder und Schrift über `<base>` aus `gte4/daten/` und `gte4/schrift/`. Dort deshalb nichts löschen oder überschreiben, Neues unter neuem Namen ablegen. Vor dem nächsten größeren Umbau: `index.html` und `mockup/` aus einer Kopie der Quellen mit eigenem Namen bauen und nach `archiv/v3/` legen, `<base>`, eigenen Speichernamen und eigene `appId` setzen, Link in `spiel.js` ergänzen.

## Schwierigkeit
Vier Stufen in `STUFE` (`daten.js`), gelesen nur über `regel(S)` in `kern.js`: Einfach (zwischen altem Mild und Normal), Normal, Hart, Unerbittlich. Bedeutung der Werte steht im Kommentar darüber, `regeln` sind die Sätze im Startmenü und Handbuch.
- Vorboten (`vorboten()`, `S.omen`): Missernte wird am ersten Frühlingstag vor der Aussaat gewürfelt und angesagt, strenger Winter im Frühsommer, beides erst ab dem zweiten Jahr. Schwer soll es durch Planung sein, nicht durch Pech.
- Unerbittlich: `kette` (Feuer springt über, Hunger macht krank, nach Missernte oft strenger Winter), `einmal` (sichert jeden Tag, löscht den Stand, wenn alle tot sind).
- Alte Stände (`v` 1) werden beim Laden zu Einfach. `schau.json` bleibt v1, weil das Archiv sie mitbenutzt.
- Stärkster Hebel ist `fang` (Beeren, Fisch, Fleisch je Gang). Schon .04 weniger kippt Hart von Wachstum zu Stillstand.
- Abgleich mit dem Bot über fünf Jahre: Einfach ohne Tote (6 Dörfer), Normal in 3 von 18 Dörfern Tote, Hart mit dem einfachen Bot in 5 von 12 schwere Verluste, vorausplanend in 1 von 12 untergegangen, Unerbittlich 12 von 24 untergegangen. Kein Mensch hat die Stufen bisher durchgespielt.

## Nahrung und Natur (Stand `v` 3, seit 01.01.2027)
Anlass: Rückmeldung eines Testers, dass im späten Spiel auf Normal die Nahrung schleichend knapp wird. Alle Werte in `daten.js`.
- **Schonzeit** (`SCHONUNG`, `g.sch`, Befehl `schonen`): je Sammler, Jäger, Fischer. Normal hört bei 22 % des Bestands auf, Schonen bei 50 %, Alles holen bei 5 %. Bestände: `S.wild` (gegen `wildK`), `S.fisch`, `S.lachs`, `S.aal`, `S.kraut` (0 bis 100), Sträucher `S.bb`.
- **Arten** (`FUND`, `gibt()`): Bärlauch, Salbei, Pilze, Lachs, Aal nach Jahreszeit und Rang, seltene nur über 35 % Bestand. Sammler haben `g.su` (Befehl `suche`).
- **Garküche** (`kueche`, `GERICHT`, `gericht()`, Befehl `gericht`): `g.rz` fest gewählt, sonst `g.ra` von allein. Portionen mal `koch` der Stufe. Heiler mischt Medizin, wenn alle gesund sind.
- **Abwechslung**: `S.vielfalt` zählt Sorten über 3,5 % des Bedarfs. `erwartet()` Sorten für Fachwerkhäuser, dann `a.gt` = 15 % schneller. Hinterhof am Fachwerkhaus doppelt.
- **Meisterbetrieb** (`MEISTER`, `meisterFrei()`): `st` 2 wie beim Fachwerkhaus, Zunftschild in `haeuser.js` (`meister`).
- **Mond** (`mond()`, 8 Tage), **Alter Hain** (`S.hain`, `hainWirkt()`, Befehl `hain`), **Weißer Hirsch** (Ratsfrage `hirsch`, `S.segen`, steht danach sichtbar am Hain), **Flussgeist** (`S.groll`, Befehl `gabe`, `S.ruhe`). Erklärt im Handbuch, bedient unter „Dorf“.
- `fang` und `koch` auf Hart und Unerbittlich sind gesenkt, damit die neuen Ketten diese Stufen nicht leicht machen. Bot, fünf bis sieben Jahre: Normal in 1 von 6 Dörfern Tote (vorher in allen 6 mindestens 32 Tote, sieben Jahre), Hart etwa 1 von 7 untergegangen, Unerbittlich 6 von 12 nach fünf Jahren. Kein Mensch hat das bisher durchgespielt.

## Welten
Im Startmenü steht über der Schwierigkeit „In welcher Welt?“: **Flusstal** (`tal`) und **Dschungelmond** (`dschungel`, Wunsch von D: Außerirdische im Dschungel, erst einmal nur optisch). Auch über `?welt=dschungel`. Beim Wechsel lädt die Seite neu, die Wahl liegt in `gte4.welt`.
- `welt/welten.js` beschreibt die Welten: Bilder, Maße, Baumverteilung, Speichername, Text. `fremd: true` schaltet in `szene.js`, `natur.js`, `gelaende.js`, `wesen.js` und `haeuser.js` die anderen Formen und Farben ein. `kern.js` und `daten.js` kennen keine Welten.
- Jede Welt hat ihren eigenen Spielstand (`gte4.stand`, `gte4.dschungel.stand`), das Format ist dasselbe. Ein Stand aus der einen Welt läuft also auch in der anderen, es fehlt nur ein Knopf dafür (Wunsch von D, hat Nachrang).
- Gebäude: `welt/fremdbau.js` mit gleichen Grundrissen, Türen und Baustufen wie `haeuser.js`. Neues Gebäude in `daten.js` heißt: in beiden Dateien einen Bauplan anlegen.
- Pflanzen `d0`–`d8` und `e0`–`e9`, Dachblatt `dach` (ersetzt Schicht 7, Ziegel): alles aus `backen/dschungel.py`. Reines Türkis und Violett im Bild leuchtet nachts.
- Kronen für die Draufsicht: `do0`–`do8` aus `python3 dschungel.py AUS oben`, halbe Breiten stehen in `welten.js` (`oben`, `OBEN`).
- Winter: Raureif statt geschlossener Schneedecke (`U.schnee` nur zu 32 %). Regeln und Texte („Schnee“, „Kapelle“) sind wie im Tal.
- Einladungslinks tragen die Welt mit. Wer nur das Codewort eintippt, sieht dasselbe Dorf in der Welt, die bei ihm gewählt ist.

## Wünsche von D zur Oberfläche
Rohstoffe bündig oben, nur Symbol und Zahl, Rest beim Draufzeigen oder Halten. Tag, Wetter und Tempo klein unten rechts, aufklappbar. Hamburger oben rechts. Aufgabenkarte verschiebbar. Einführung zum Spielbeginn. Kamera schräg von oben. Musik ja, Rauschen nein. Wege entstehen nur durch Laufen, kein Wegebau im Menü. Weit herauszoomen ohne Dunst. Pfeil mit Zahl an jeder Anzeige, Zeiteinheit einmal zentral. Beim Bauen müssen Grenzen klar erkennbar sein. Nacht nicht zu dunkel. Am PC Rohstoffe oben mittig und deutlich. Infokarten kommen schnell und verschwinden schnell. WASD bewegt immer die Karte, auch beim Bauen. Gebäude: drücken, ziehen, loslassen, die Tür zeigt dorthin (`richte()` in `oberflaeche.js`), am Handy erst antippen, dann am Gebäude ziehen. Gedreht wird auch mit den Pfeiltasten (←/→ drehen, ↑/↓ Vierteldrehung oder Ackergröße), am Handy mit großen Knöpfen in der Bauleiste, halten dreht weiter. Menüs öffnen an der Klickstelle, im Menü umschaltbar links / Klickstelle / rechts (`platziere()`, gemerkt in `gte4.ort`). Leutegruppen lassen sich anklicken und werden im Dorf markiert (`GRUPPE`, `markiere()` in `zeichen.js`).

Aufgabenkarte am Handy (`schmal` in `oberflaeche.js`, Wunsch von D: wenig Platz): startet als eine Zeile mit Nummer und Titel, Antippen klappt auf und zu, Ziehen verschiebt, „Platz zeigen“ klappt wieder zu. Zustand in `gte4.aufgk`, Lage in `gte4.aufg`. Am PC bleibt die Karte offen und groß.

## 3D
- `../daten/` enthält die Dateien, Herkunft in `../daten/QUELLEN.md` (alles CC0). `backen/` sind die Werkzeuge dazu (C-Rasterer, Python, gltf-transform), Pfade darin zeigen auf einen Arbeitsordner.
- Bäume: 8 Richtungen × 3 Neigungen je Art, Farbe 384×480, Normalen 256×320, Schicht 6–8 sind die kahlen Laubbäume 3–5.
- Jede Ansicht (`szene.js`, `mockup/karte.js`) bietet der Oberfläche dieselben Griffe: `setz male zuWelt zuBild zoom schieb drehe treffer`.
- `daten/schau.json` ist das Dorf im Startbild (`node stand.js 404 30`). Ändert sich `VERSION` in `kern.js`, neu erzeugen.

- Tagestrend: `merke()`/`trend()` in `ui/oberflaeche.js` vergleichen mit dem Stand vor genau einem Tag. Der Vergleich enthält immer genau einen Tageswechsel, weil dort gegessen und geheizt wird. Direkt nach dem Laden kommt die Zahl aus `S.bilanz`.
- Bauplan: `setzePlan()` in `szene.js` malt Kartenansicht (`karte`) und belegte Felder (`zu`) als Textur, der Geländeshader (`gelaende.js`, `plan`) legt sie mit 2-m-Raster auf den Boden. Gras ist dabei aus. `M.bau` setzt die Oberfläche.
- Wege: `S.pfad` je Feld (0–255) in `kern.js`. Ab `FEST` (200) fester Weg mit Schotter, doppelt so schnell, kein Matsch. Ungenutzte wachsen zu. `pflaster` gibt es nur noch für alte Spielstände.
- Draufsicht: `M.blick(o)` in `szene.js` fährt die Kamera senkrecht über das Dorf (`ob` 0 bis 1, Brennweite 9°, gleicher Maßstab), Knopf `#oben` und Taste V, gemerkt in `gte4.blick`. Bäume haben eigene Kronenbilder `daten/o*.webp` (`backen/oben.py`, `U.oben` in `gemein.js`). „Raster und Namen“ (`M.raster`, `grundrisse()` in `zeichen.js`, `plan.w` im Geländeshader) ist oben an, schräg aus, beides einzeln gemerkt.
- Bedürfnisse: `ui/noete.js` rechnet aus dem Spielstand je Mensch und Thema eine Stufe (2 rot, 1 orange, 0 grün) und daraus die Warnungen (`auswerten()`), dazu stehende Betriebe, volle Lager und den Wintervorrat (`winter()`). Neue Themen in `THEMA`, `FRAGE`, Texte in `NOT`. Zeichnen: `bedarf()` in `zeichen.js`, Ecke und Themenmenü: `noete()`/`warnungen()` in `oberflaeche.js`. Gemerkt in `gte4.not`. Weggeklickt kommt wieder nach 1 Tag (rot), 3 (orange), 6 (Wunsch) oder wenn es schlimmer wird.
- Fäden: `faeden()` in `zeichen.js` verbindet das Gewählte mit Arbeitern, Bewohnern, Zuhause und nächstem Lager.
- „Am Handy weiterspielen“ (`geraet` in `felder.js`) ist nur ein Platzhalter und sagt das auch. Die technische Verbindung will D noch besprechen.
- Zoom: `WEIT` in `szene.js`. Dunst hängt über `zoomD` (`gemein.js`) am Abstand der Kamera und nimmt beim Herauszoomen ab.

## Grafikstufen
`GUETE` in `szene.js`: Sehr niedrig (`minimal`), Niedrig, Mittel, Hoch. Vorauswahl ist überall Niedrig (Wunsch von D), wählbar über die kleine Auswahl oben rechts auf beiden Startseiten (`gwahl()`, Wunsch von D: klein und modern). Ohne eigene Wahl schaltet das Startbild unter 20 Bildern je Sekunde auf Sehr niedrig.
- Niedrig und Sehr niedrig laufen über `sparen()` in `gemein.js` (`SPAR` 1 und 2): Rauschen aus einer Textur, kein Nachbearbeiten (Belichtung steckt in `CustomToneMapping`), Boden und Himmel zuletzt gezeichnet, Steine und Kleinteile mit weniger Dreiecken (`duenn()`), Schatten nur in jedem vierten Bild. Wer die Farbstimmung in `fin` ändert, muss `DIREKT` in `gemein.js` mitändern. Neue `ShaderMaterial` brauchen dort `toneMapping()`.
- Sehr niedrig zusätzlich: keine Schatten (dafür dunkler Boden um Häuser, `hof`-Kanal 3), Lambert statt Standard, keine Normalen, halbes Geländenetz, weniger Gras und ferne Bäume.
- `passeAn()` senkt bei Ruckeln die Auflösung des 3D-Bilds bis `pxMin`, die Oberfläche bleibt scharf.
- Gemessen ohne Grafikkarte, 1280 × 800, Dorf im Startbild, Zeit je Bild: Niedrig vorher 2,9 s, jetzt 0,5 s, Sehr niedrig 0,15 s. Dreiecke 2,05 Mio., 0,64 Mio., 0,37 Mio. Nur das Verhältnis zählt. Der Prozessor ist nicht der Engpass (60 Bilder bei sechsfach gebremst, Grafik abgeschaltet).

## Offen
- Musik: fünf neue Stücke sind nur technisch geprüft (Länge, Lautstärke), D hat sie noch nicht gehört. Reihenfolge und Auswahl je Welt in `ton.js` (`STUECKE`).
- Bildrate auf echten Geräten: gemessen wurde nur ohne Grafikkarte. Auf Ds rund 4 Jahre altem Tablet (Chrome) lief „Niedrig“ vor dem Umbau vom 01.01.2027 schlecht, die Rückmeldung zur neuen Fassung fehlt noch. Der Dschungelmond zeichnet im gleichen Dorf rund 45 % mehr Dreiecke als das Flusstal. „Hoch“ ist dort noch nicht im Bild geprüft, die Prüfumgebung schafft es nicht.
- Zusammenspiel über öffentliche Vermittler im echten Internet noch nicht bestätigt, nur mit eigener Vermittlung.
