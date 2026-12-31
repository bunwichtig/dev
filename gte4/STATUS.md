# GTE4 – Talgrund (Übergabe)

Aufbau-Survival im Browser, allein oder gemeinsam (nie gegeneinander), Vorbild Manor Lords. Wunsch von D: realistische 3D-Grafik, kein Comic, kein Low-Poly.
Stand 31.12.2026: 3D-Spiel (`index.html`) und Mockup in der Draufsicht (`mockup/`, nicht mehr im Startmenü verlinkt, im Archiv und zum schnellen Testen der Oberfläche) spielbar, beide mit demselben Kern und derselben Oberfläche.

- **Bauen:** `cd gte4/quelle && npm i && npm run build` schreibt `../index.html` und `../mockup/index.html`. Fertige Datei nie von Hand ändern.
- **Prüfen:** `node regeln.js` prüft einzelne Regeln, `node test.js [Dörfer] [Jahre] [einfach|normal|hart|unerbittlich] [laut|-] [klug|-] [ab Seed]` lässt einen Bot spielen, `klug` plant voraus. `node stand.js Seed Tage` legt einen gespielten Stand nach `/tmp/stand.json`.
- **Im Browser:** `?test` gibt `window.spiel` frei, `&seed=202` legt die Karte fest, `&lokal` verbindet Tabs im selben Browser ohne Internet, `&vermittlung=ws://localhost:…` nutzt eine eigene Vermittlung, `&guete=niedrig|mittel|hoch` und `&px=.4` stellen die Grafik.

| Datei in `quelle/src/` | Inhalt |
|---|---|
| `daten.js` | alle Werte und Texte: Waren, Gebäude, Ränge, Ämter, Ratsfragen |
| `kern.js` | Simulation ohne Grafik. Spieler ändern die Welt nur über `befehl()`. Gemeinsam für Mockup und 3D |
| `sitzung.js` | allein, Gastgeber, Gast (WebRTC über trystero). Gastgeber rechnet, bei Ausfall übernimmt ein Gast |
| `hilfe.js` | Erste Schritte und Handbuch |
| `ui/` | Oberfläche für beide: `noete.js` (Bedürfnisse), `oberflaeche.js` (Leiste, Uhr, Aufgaben, Karten beim Draufzeigen/Halten, Bauen, Eingabe), `felder.js`, `symbole.js`, `ton.js`, `stil.css` |
| `welt/` | 3D: `szene.js` (Kamera, Licht, Jahreszeit, Leute, Partikel), `gelaende.js`, `natur.js` (Bäume und Pflanzen als Ansichten), `bausatz.js` + `haeuser.js` (Gebäude), `wesen.js` (Leute, Tiere), `zeichen.js` (Zeichen über der Welt), `gemein.js` (Schnee, Dunst, Wolken) |
| `mockup/` | `karte.js` Draufsicht, `start.js` |

Zeit: 1 Tag = 120 s bei 1×, 12 Tage = 1 Jahr. Gelände kommt nur aus dem Seed und nutzt kein `sin()` für Höhen, damit alle Mitspieler dieselbe Karte haben.

## Fassungen
Auswahlmenü „Aktuell“ / „Archiv“ mit kurzer Erklärung vor dem Laden (`auswahl()` in `spiel.js`), erneut über `?auswahl`. Bei `?raum`, `?test` und Neuladen im selben Tab wird es übersprungen. Aktuell ist immer `gte4/index.html`.

| Fassung | Ort | Speichername |
|---|---|---|
| v1: vor Tagestrend, Bauplan und hellerer Nacht (28.12.2026, Commit `aec8a24`) | `archiv/v1/`, Quellen in `archiv/v1/quelle/` | `gte4.v1.*` |

Archivfassungen laden Bilder und Schrift über `<base>` aus `gte4/daten/` und `gte4/schrift/`. Dort deshalb nichts löschen oder überschreiben, Neues unter neuem Namen ablegen. Vor dem nächsten größeren Umbau: `index.html`, `mockup/` und `quelle/` (ohne `backen/`) nach `archiv/v2/`, `<base>`, eigenen Speichernamen und eigene `appId` setzen, Link in `spiel.js` ergänzen.

## Schwierigkeit
Vier Stufen in `STUFE` (`daten.js`), gelesen nur über `regel(S)` in `kern.js`: Einfach (zwischen altem Mild und Normal), Normal, Hart, Unerbittlich. Bedeutung der Werte steht im Kommentar darüber, `regeln` sind die Sätze im Startmenü und Handbuch.
- Vorboten (`vorboten()`, `S.omen`): Missernte wird am ersten Frühlingstag vor der Aussaat gewürfelt und angesagt, strenger Winter im Frühsommer, beides erst ab dem zweiten Jahr. Schwer soll es durch Planung sein, nicht durch Pech.
- Unerbittlich: `kette` (Feuer springt über, Hunger macht krank, nach Missernte oft strenger Winter), `einmal` (sichert jeden Tag, löscht den Stand, wenn alle tot sind).
- Alte Stände (`v` 1) werden beim Laden zu Einfach. `schau.json` bleibt v1, weil das Archiv sie mitbenutzt.
- Stärkster Hebel ist `fang` (Beeren, Fisch, Fleisch je Gang). Schon .04 weniger kippt Hart von Wachstum zu Stillstand.
- Abgleich mit dem Bot über fünf Jahre: Einfach ohne Tote (6 Dörfer), Normal in 3 von 18 Dörfern Tote, Hart mit dem einfachen Bot in 5 von 12 schwere Verluste, vorausplanend in 1 von 12 untergegangen, Unerbittlich 12 von 24 untergegangen. Kein Mensch hat die Stufen bisher durchgespielt.

## Wünsche von D zur Oberfläche
Rohstoffe bündig oben, nur Symbol und Zahl, Rest beim Draufzeigen oder Halten. Tag, Wetter und Tempo klein unten rechts, aufklappbar. Hamburger oben rechts. Aufgabenkarte verschiebbar. Einführung zum Spielbeginn. Kamera schräg von oben. Musik ja, Rauschen nein. Wege entstehen nur durch Laufen, kein Wegebau im Menü. Weit herauszoomen ohne Dunst. Pfeil mit Zahl an jeder Anzeige, Zeiteinheit einmal zentral. Beim Bauen müssen Grenzen klar erkennbar sein. Nacht nicht zu dunkel. Am PC Rohstoffe oben mittig und deutlich. Infokarten kommen schnell und verschwinden schnell. WASD bewegt immer die Karte, auch beim Bauen. Gedreht wird mit den Pfeiltasten (←/→ drehen, ↑/↓ Vierteldrehung oder Ackergröße), am Handy mit großen Knöpfen in der Bauleiste, halten dreht weiter. Menüs öffnen an der Klickstelle, im Menü umschaltbar links / Klickstelle / rechts (`platziere()`, gemerkt in `gte4.ort`). Leutegruppen lassen sich anklicken und werden im Dorf markiert (`GRUPPE`, `markiere()` in `zeichen.js`).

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

## Offen
- Bildrate auf echten Geräten: gemessen wurde nur ohne Grafikkarte. Das Startbild schaltet bei Ruckeln von selbst eine Stufe herunter.
- Zusammenspiel über öffentliche Vermittler im echten Internet noch nicht bestätigt, nur mit eigener Vermittlung.
