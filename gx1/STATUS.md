# GX1 – Zeitschichten (Übergabe)

Aufbauspiel im Browser, `gx1/index.html`, statisch. Vorbilder Godus und Die Stämme. Statt der Höhe formt man die Zeit.
Stand 27.12.2026: Fassung 2 in 3D (three.js, Baukasten aus G3), weil D die gezeichnete Karte nicht verständlich fand. Survival und Eroberung (Computergegner) spielbar. Echte Mitspieler fehlen noch.

- **Bauen:** `cd gx1/quelle && npm i && npm run build` schreibt `../index.html`. Die fertige Datei nie von Hand ändern.
- **Prüfen:** `npm test` lässt einen Bot beide Modi auf allen Stufen spielen und prüft das Nachholen.
- **Im Browser:** `index.html#test` gibt `window.spiel` frei.

## Quellen (`quelle/src/`)
| Datei | Inhalt |
|---|---|
| `daten.js` | alle Texte und Werte: Epochen, Gebäude, Truppen, Stufen, Aufgaben |
| `kern.js` | Simulation ohne Grafik |
| `szene.js` | 3D-Darstellung: Stufenland, Bewuchs, Markierungen, Kamera, Region |
| `modelle.js` | alle Gebäude, Bäume und Tiere aus einfachen Körpern |
| `main.js`, `stil.css`, `seite.html` | Oberfläche, Kamera, Eingabe, Ablauf |
| `ton.js` | gezupfte Töne. **Kein Rauschen** (Wunsch von D) |

Gespeichert wird im Browser unter `zeitschichten.*`, je ein Spielstand pro Modus.

## Fassungen
| Fassung | Ort | Spielstand im Browser |
|---|---|---|
| Aktuell: 3D | `gx1/` | `zeitschichten.*` |
| 1: gezeichnete Karte (25.12.2026) | `archiv/v1/`, Quellen in `archiv/v1/quelle/` | `zeitschichten.v1.*` |

Die Auswahl steht auf der Startseite. Vor dem nächsten größeren Umbau: `index.html`, `schrift/` und `quelle/` nach `archiv/v2/` kopieren, eigenen Speichernamen vergeben, Link in `startForm()` ergänzen.

## Regeln
- Höhe ist Zeit: Jede Epoche liegt eine Stufe über der älteren.
- Fünf Epochen. Gebäude arbeiten in ihrer Epoche voll, eine daneben zu 40 %, weiter weg stehen sie still und verfallen.
- Jeder Nachbar mit genau einer Epoche Abstand gibt 8 % mehr Ertrag. Ab zwei Epochen entsteht ein Riss, der bricht und Gebäude lahmlegt.
- Zeitkraft-Kette: Feuersteingrube (Steinzeit), Werkstatt (Antike), Labor (Mittelalter), Zeitwerk (Industrie).
- Verloren ist, wessen Dorfkern in die Urzeit sinkt. In der Eroberung gilt das auch für die Nachbarn.
- Survival: Fluten senken Felder, 35 s vorher markiert. Burgen halten Felder.
- Welche Truppen die Kaserne ausbildet, bestimmt die Epoche ihres Feldes.

## Von Claude entschieden, D kann alles ändern
Fünf Epochen; Antippen und Ziehen; Bauzeiten von Sekunden bis etwa 20 Minuten; Survival endlos; nach dem Verlieren bleibt ein kleines Erbe; vier Stufen; Handy zuerst; Name bleibt „Zeitschichten“.

## Offen
- Echte Mitspieler (P2P).
- Bildrate auf echtem Handy, Schwierigkeit bisher nur mit dem Bot abgestimmt.
