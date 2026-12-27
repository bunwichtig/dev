# GTE4 – Talgrund (Übergabe)

Aufbau-Survival im Browser, allein oder gemeinsam (nie gegeneinander), Vorbild Manor Lords. Wunsch von D: realistische 3D-Grafik, kein Comic, kein Low-Poly.
Stand 27.12.2026: Mechanik-Mockup (`mockup/`) spielbar. `index.html` ist das Startmenü, das 3D-Spiel fehlt noch und soll dort über dem Mockup stehen.

- **Bauen:** `cd gte4/quelle && npm i && npm run build` schreibt `../mockup/index.html`. Fertige Datei nie von Hand ändern.
- **Prüfen:** `node regeln.js` prüft einzelne Regeln, `node test.js [Dörfer] [Jahre] [mild|normal|hart] [laut]` lässt einen Bot spielen. `node stand.js Seed Tage` legt einen gespielten Stand nach `/tmp/stand.json`.
- **Im Browser:** `mockup/?test` gibt `window.spiel` frei, `&seed=202` legt die Karte fest, `&lokal` verbindet Tabs im selben Browser ohne Internet.

| Datei in `quelle/src/` | Inhalt |
|---|---|
| `daten.js` | alle Werte und Texte: Waren, Gebäude, Ränge, Ämter, Ratsfragen |
| `kern.js` | Simulation ohne Grafik. Spieler ändern die Welt nur über `befehl()`. Gemeinsam für Mockup und 3D |
| `sitzung.js` | allein, Gastgeber, Gast (WebRTC über trystero). Gastgeber rechnet, bei Ausfall übernimmt ein Gast |
| `hilfe.js` | Erste Schritte und Handbuch |
| `mockup/` | Draufsicht (`karte.js`), Oberfläche (`main.js`, `seite.html`) |

Zeit: 1 Tag = 120 s bei 1×, 12 Tage = 1 Jahr. Gelände kommt nur aus dem Seed und nutzt kein `sin()` für Höhen, damit alle Mitspieler dieselbe Karte haben.

## Plan 3D
- three.js, Gelände aus `W.hoehe`, Wald aus `W.baeume` und `S.bz`, Trampelpfade aus `S.pfad`.
- Fotogescannte CC0-Vorlagen von Poly Haven, Spiegel auf GitHub unter `zuujis-cc0/polyhaven-*`: Bäume `fir_tree_01`, `pine_tree_01`, `jacaranda_tree`, `island_tree_01/02`; Dach `reed_roof_04`, `riet_01`; Wand `clay_plaster`, `castle_wall_varriation`, `old_planks_02`; Boden `leafy_grass`, `forrest_ground_01`, `brown_mud_dry`, `farm_furrows`, `ganges_river_pebbles`; dazu Fässer, Eimer, Körbe, Felsen, Stümpfe.
- Bäume als vorgerenderte Ansichten aus mehreren Winkeln mit Normalen, weil die Scans zu schwer für den Browser sind.
- Musik ja, aber kein Rauschen (Wunsch von D).
