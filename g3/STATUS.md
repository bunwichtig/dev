# G3 – Fester Boden (Übergabe, enthält Lösungen)

Aufbau-Survival im Browser, `g3/index.html`, statisch, eine Datei. Wünsche von D in `AUFBAU.md`.
Stand 27.12.2026: alle fünf Welten mit je drei Varianten spielbar.

- **Bauen:** `cd g3/quelle && npm i && npm run build` schreibt `../index.html`. Die fertige Datei nie von Hand ändern.
- **Prüfen:** `node test.js [Welt] [Jahre]` lässt einen einfachen Bot viele Dörfer spielen. `node test.js regeln` prüft, dass jede Regel und jedes Geheimnis erreichbar ist. `node stand.js …` legt einen gespielten Stand ab.
- **Im Browser:** `index.html#test` hält die Schleife an und gibt `window.spiel` frei (`schritt(dt)`, `S`, `A`, `V`).

## Quellen (`quelle/src/`)
| Datei | Inhalt |
|---|---|
| `daten.js` | alle Texte und Werte: Bauten, Welten, Stufen, Regeln, Gesetze, Funde, Fähigkeiten |
| `kern.js` | Simulation ohne Grafik: Gelände, Leute, Wege, Vorräte, Tag, Stufen, Speichern |
| `mechanik.js` | die vier Weltmechaniken als Haken, `K()` in `kern.js` gibt ihre Stärke je Kachel |
| `szene.js`, `modelle.js` | three.js: Gelände, Wetter, Kamera, Gebäude aus einfachen Körpern |
| `ui.js`, `main.js`, `seite.html` | Oberfläche, Ablauf, Eingabe |
| `ton.js` | Musik und Zeichen. **Kein Rauschen** (Wunsch von D, klingt auf dem Handy schlecht) |

Zeit: 1 Tag = 40 s bei einfachem Tempo, 12 Tage = 1 Jahr. Gespeichert wird im Browser unter `festerboden.*`.

## Bedienung am Handy (27.12.2026)
- Neues Gebäude mit dem Finger ziehen, am Bildrand läuft die Karte mit. Ein Finger daneben schiebt die Karte. Zwei Finger zoomen und schieben, drehen erst ab etwa 10 Grad.
- **Versetzen** (Wunsch von D: „nicht generell, aber neu gebaute Häuser“): im Bau und 3 Tage danach (`NEUZEIT` in `kern.js`, vorläufig gewählt), kostenlos, über „Verschieben“ oder Gedrückthalten. Einsinken und Zustand bleiben. Ältere Gebäude stehen fest, sonst wäre der Grund egal.
- Handy: Schatten 1024 und nur jedes dritte Bild, unter etwa 28 Bildern je Sekunde wird schrittweise gröber gezeichnet.

## Ertrag und Statistik (27.12.2026, Wunsch von D)
- **Grundsatz:** Die Anzeigen messen nur, was wirklich geflossen ist (`buche` in `kern.js`, Schnitt über `SCHNITT` = 3 Tage). Sie sagen nichts voraus und nennen keine Ursache, die eine Regel verraten würde. Deshalb gibt es keinen Temperaturverlauf.
- **Wo:** Gebäude antippen zeigt Ertrag, Verbrauch und Umgebung. Im Bestand steht Zuwachs minus Verbrauch am Tag als kleine Zahl. Tippen auf den Bestand, der Dorfplatz oder das Menü öffnen die Statistik (Vorräte, Gebäude, Leute).
- Bauen, Handel, Gaben, Abgaben und Ernte zählen nicht zum laufenden Betrieb, die Statistik nennt sie als „einmalig“.
- Wer künftig Vorräte im laufenden Betrieb ändert, muss `buche(S, gebäude, was, ±menge)` aufrufen, sonst landet es unter „einmalig“.

## Geheimnisse (Spoiler)
Eine Wahrheit erscheint, wenn die geheime Regel und mindestens drei weitere der Welt erkannt sind, in „Der Grund“ bei allen vier geheimen Regeln.
- **Moor:** Es führt Buch (`S.schuld`). Torf und behaltene Funde erhöhen die Schuld, Gaben und Versunkenes senken sie.
- **Winter:** Die Kälte folgt dem Feuer (`S.zug`). Weniger verbrennen macht es wärmer.
- **Berg:** Schwere nachts verschieben löst keinen Hang aus.
- **Lehen:** Es gibt keine Krone. Nicht zahlen kostet nur Stimmung.
- **Stufe 7:** `S.kipp` kehrt jedes Jahr eine Regel um.

## Offen
- Bildrate und Klang auf echtem Handy.
- Schwierigkeit ist nur mit dem Bot abgestimmt. Winter (Wanderdorf, Unter dem Eis) ist am härtesten, der Berg am leichtesten.
