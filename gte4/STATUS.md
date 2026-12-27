# GTE4 – Talgrund (Übergabe)

Aufbau-Survival im Browser, allein oder gemeinsam (nie gegeneinander), Vorbild Manor Lords. Wunsch von D: realistische 3D-Grafik, kein Comic, kein Low-Poly.
Stand 28.12.2026: 3D-Spiel (`index.html`) und Mockup in der Draufsicht (`mockup/`, erreichbar im Startmenü unter „Mehr“) spielbar, beide mit demselben Kern und derselben Oberfläche.

- **Bauen:** `cd gte4/quelle && npm i && npm run build` schreibt `../index.html` und `../mockup/index.html`. Fertige Datei nie von Hand ändern.
- **Prüfen:** `node regeln.js` prüft einzelne Regeln, `node test.js [Dörfer] [Jahre] [mild|normal|hart] [laut]` lässt einen Bot spielen. `node stand.js Seed Tage` legt einen gespielten Stand nach `/tmp/stand.json`.
- **Im Browser:** `?test` gibt `window.spiel` frei, `&seed=202` legt die Karte fest, `&lokal` verbindet Tabs im selben Browser ohne Internet, `&vermittlung=ws://localhost:…` nutzt eine eigene Vermittlung, `&guete=niedrig|mittel|hoch` und `&px=.4` stellen die Grafik.

| Datei in `quelle/src/` | Inhalt |
|---|---|
| `daten.js` | alle Werte und Texte: Waren, Gebäude, Ränge, Ämter, Ratsfragen |
| `kern.js` | Simulation ohne Grafik. Spieler ändern die Welt nur über `befehl()`. Gemeinsam für Mockup und 3D |
| `sitzung.js` | allein, Gastgeber, Gast (WebRTC über trystero). Gastgeber rechnet, bei Ausfall übernimmt ein Gast |
| `hilfe.js` | Erste Schritte und Handbuch |
| `ui/` | Oberfläche für beide: `oberflaeche.js` (Leiste, Uhr, Aufgaben, Karten beim Draufzeigen/Halten, Bauen, Eingabe), `felder.js`, `symbole.js`, `ton.js`, `stil.css` |
| `welt/` | 3D: `szene.js` (Kamera, Licht, Jahreszeit, Leute, Partikel), `gelaende.js`, `natur.js` (Bäume und Pflanzen als Ansichten), `bausatz.js` + `haeuser.js` (Gebäude), `wesen.js` (Leute, Tiere), `zeichen.js` (Zeichen über der Welt), `gemein.js` (Schnee, Dunst, Wolken) |
| `mockup/` | `karte.js` Draufsicht, `start.js` |

Zeit: 1 Tag = 120 s bei 1×, 12 Tage = 1 Jahr. Gelände kommt nur aus dem Seed und nutzt kein `sin()` für Höhen, damit alle Mitspieler dieselbe Karte haben.

## Wünsche von D zur Oberfläche
Rohstoffe bündig oben, nur Symbol und Zahl, Rest beim Draufzeigen oder Halten. Tag, Wetter und Tempo klein unten rechts, aufklappbar. Hamburger oben rechts. Aufgabenkarte verschiebbar. Einführung zum Spielbeginn. Kamera schräg von oben. Musik ja, Rauschen nein. Wege entstehen nur durch Laufen, kein Wegebau im Menü. Weit herauszoomen ohne Dunst.

## 3D
- `../daten/` enthält die Dateien, Herkunft in `../daten/QUELLEN.md` (alles CC0). `backen/` sind die Werkzeuge dazu (C-Rasterer, Python, gltf-transform), Pfade darin zeigen auf einen Arbeitsordner.
- Bäume: 8 Richtungen × 3 Neigungen je Art, Farbe 384×480, Normalen 256×320, Schicht 6–8 sind die kahlen Laubbäume 3–5.
- Jede Ansicht (`szene.js`, `mockup/karte.js`) bietet der Oberfläche dieselben Griffe: `setz male zuWelt zuBild zoom schieb drehe treffer`.
- `daten/schau.json` ist das Dorf im Startbild (`node stand.js 404 30`). Ändert sich `VERSION` in `kern.js`, neu erzeugen.

- Wege: `S.pfad` je Feld (0–255) in `kern.js`. Ab `FEST` (200) fester Weg mit Schotter, doppelt so schnell, kein Matsch. Ungenutzte wachsen zu. `pflaster` gibt es nur noch für alte Spielstände.
- Zoom: `WEIT` in `szene.js`. Dunst hängt über `zoomD` (`gemein.js`) am Abstand der Kamera und nimmt beim Herauszoomen ab.

## Offen
- Bildrate auf echten Geräten: gemessen wurde nur ohne Grafikkarte. Das Startbild schaltet bei Ruckeln von selbst eine Stufe herunter.
- Zusammenspiel über öffentliche Vermittler im echten Internet noch nicht bestätigt, nur mit eigener Vermittlung.
