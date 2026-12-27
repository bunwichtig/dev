# Idesa – Babylon.js

Idesa läuft ab 21.12.2026 mit Babylon.js weiter (Entscheidung nach dem Engine-Test, siehe IDESA_ENGINE.md).
Kein Build-Schritt: `index.html` + `main.js` + `lib/babylon.js` (Babylon.js 9.40, Apache 2.0) + `data/`.

- **Welt:** die ganze Gemeinde Pinnow (OSM-Relation 449934, 18,8 km² mit Godern und Neu Godern) wie bei Farbball Pinnow.
  `data/gemeinde/` ist eine Kopie der Kacheln aus bunwichtig/pinnowwalk (`tools/build_gemeinde.py`): 250-m-Kacheln mit
  Gelände (DGM1, 2-m-Raster), Bodenart, LoD2-Häusern, Bäumen und Büschen aus dem nDOM, Straßen aus OSM, Gemeindegrenze.
  Geladen wird nur der Umkreis von ca. 1 km um den Spieler; Gelände in der Ferne gröber (2/4/8/16 m), Fenster und Türen
  bis 220 m, Häuser und Bäume bis 750 m, Gras bis 42 m. An der Gemeindegrenze steht ein leuchtender Vorhang.
- **Mitte:** 200 × 200 m um die Dorfstraße 2 aus `data/pinnow.json` (wie im Godot-Projekt): Häuser mit Fenstern, Türen,
  Ziegeln, Lattenzäune an den Flurstücksgrenzen (ALKIS).
- **Startmenü und Lobby** (`index.html`): wie bei Farbball Pinnow und der Godot-Version (Name, Farbe, Raum, Passwort, Raum
  erstellen/beitreten, Allein üben, Lobby mit Chat und Einladungslink, PeerJS). Erst danach lädt das Spiel. Jede neue Variante
  bekommt dieses Menü (D., 21.12.2026). Zwei Tabs ohne Netz: `?local`. Standbilder (`?shot=…`) überspringen das Menü.
- **Mitspieler** (`main.js`, Abschnitt „Mitspieler“): zwei Kugeln je Spieler in seiner Farbe, Name darüber. Ein Treffer = 1 Punkt,
  der Getroffene steigt woanders in der Mitte neu ein, 2,5 s Schutz, kein Rundenende. Werte stehen oben in `MP`. Der Werfer meldet
  Treffer, der Gastgeber zählt und verteilt den Stand. Bei Änderungen an main.js die Nummer `main.js?v=` in index.html erhöhen.
- **Startpunkt:** im Menü und in der Lobby wählbar (Ort, zufällig, Punkt auf der Karte); im Raum gilt der des Gastgebers.
  Orte, Zufallspunkte und Grenze: `data/startpunkte.json` (neuer Ort = neue Zeile in `orte`), Karte: `data/karte.jpg` (aus pinnowwalk).
- **Figuren wachsen** (Schalter im Menü, Standard aus): ab 15 s im Spiel, nach 60 s 100 m hoch, nach einem Treffer bleibt die Größe und der
  Getroffene wächst 15 s nicht.
  Der Blick wächst mit. Zeiten und Höhe: `GROW` in `main.js`.
- **Aussehen:** standardmäßig ohne Comic-Look (Taste K schaltet ihn ein). Wände, Dächer, Pflaster, Asphalt und Fenster nutzen die
  Texturen aus dem three.js-Prototyp (`tex/`, Kopie aus `idesa/proto/tex/`): Putz, Weiß, Backstein, Holz, Biberschwanz rot/dunkel.
  Wand-/Dachart je Haus aus den Kacheldaten (wallTone/roofTone), in der Mitte gewürfelt.
- **Fliegen:** nur beim Allein-Üben, Taste F, Leertaste hoch, C/Strg runter, Shift schneller.
- Lokal starten: im Ordner `python3 -m http.server` und http://localhost:8000/ öffnen
- Steuerung: Klick fängt die Maus, WASD, Shift, Leertaste, Linksklick Farbball, K Comic an/aus, R zurück zum Start, Esc
- Standbilder für Tests: `?shot=spawn|blick|baeume|nah|weit|godern|rand`, dazu `&comic=0` oder `&shoot=10`

Geodaten © GeoBasis-DE/M-V 2026 (DGM1, nDOM, LoD2, DOP, ALKIS), Grenze und Straßen © OpenStreetMap-Mitwirkende (ODbL).
