# GX1 – Zeitschichten (Übergabe)

Aufbauspiel im Browser, `gx1/index.html`, statisch. Vorbilder Godus und Die Stämme. Statt der Höhe formt man die Zeit.
Stand 25.12.2026: Survival und Eroberung (Computergegner) spielbar. Echte Mitspieler fehlen noch.

- **Bauen:** `cd gx1/quelle && npm i && npm run build` schreibt `../index.html`. Die fertige Datei nie von Hand ändern.
- **Prüfen:** `npm test` lässt einen Bot beide Modi auf allen Stufen spielen und prüft das Nachholen.
- **Im Browser:** `index.html#test` gibt `window.spiel` frei.

## Quellen (`quelle/src/`)
| Datei | Inhalt |
|---|---|
| `daten.js` | alle Texte und Werte: Epochen, Gebäude, Truppen, Stufen, Aufgaben |
| `kern.js` | Simulation ohne Grafik |
| `karte.js` | Gelände als gestapelte Schichten, Dorfansicht, Region |
| `figuren.js` | alle Tuschezeichnungen, im Code gezeichnet |
| `main.js`, `stil.css`, `seite.html` | Oberfläche, Kamera, Eingabe, Ablauf |
| `ton.js` | gezupfte Töne. **Kein Rauschen** (Wunsch von D) |

Gespeichert wird im Browser unter `zeitschichten.*`, je ein Spielstand pro Modus.

## Regeln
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
