# G2 – Logikspiele: Orte (enthält Lösungen)

Je Spiel ein Ordner mit fertiger `index.html`. Quellen in `g2/quelle/`: `*-logik.js` (Regeln), `*.js` (Szene).
Bühne, Töne und Tipp-Kerze kommen aus `g1/quelle/`. **Bauen:** `cd g1/quelle && npm i && npm run build` baut G1 und G2. **Regeln prüfen:** `cd g2/quelle && node test.js`. `#test` an der Adresse gibt `window.spiel` frei.

- **Lichtung:** Tags den Stein antippen, auf dem der Schatten liegt, Reihenfolge nach Pilzen 1 bis 5. Nachts zählen die Glühwürmchen, Reihenfolge 5 bis 1 (Bach fließt rückwärts).
- **Gewächshaus:** Wasser (Blätter), Nachbarn (Ranke: runde Kugel = mag, stachelig = hasst, Farbe = wer), Licht (Neigung zur Lampe hin = näher, weg = weiter).
- **Boot:** Feuer ins Visier drehen, dasselbe Feuer auf der Karte antippen, zwei Linien = Standort. Eine Sanduhr = ein Kästchen. Strömung ist konstant und muss herausgerechnet werden. Licht kurz-lang-kurz ist nicht auf der Karte.
- **Zimmer 9:** Fenster und Vorhang auf, Böe wirft das Bild ab. Lampe aus, Vorhang zu, bei etwa 3:05 zeigt das Licht von nebenan drei Ziffern. Am Telefon einstellen, abheben, wenn es klingelt. Fenster schließen, Tür öffnen.
- **Stellwerk:** Glockenschläge = Wagen, gleich oft zurückläuten. Weichen stellen, Einfahrt ziehen. Gleis 1 bis 3 fasst 1 bis 3 Wagen. Grün = will abfahren. Geisterzug (5 Schläge): Gleis 3 frei, Ausfahrt offen lassen, dann Einfahrt.
- **Fahrstuhl:** Jeder Knopf rechnet mit der Etage (+3, +5, -2, -4, -1, mal 2, halb, gespiegelt 12-x), vier davon zufällig. Karte zeigt das Ziel, Strom für 7 Fahrten. Nach drei Gästen ist auch 13 erreichbar.
- **Waage:** 3 Kugeln/1 Wägung, 9/2, 12/3 (schwerer oder leichter unbekannt). Die Waage wählt immer das ungünstigste Ergebnis, nur echte Schlüsse führen zum Ziel. Antwort in die goldene Schale.
- **Applaus (Gruppendruck):** Federfarbe = Schwelle 0 bis 3, Zuordnung wechselt. Jeder sieht nur links, rechts und die drei im Rang darunter. Schwelle 0 nach unten, daneben und darüber die 1er, Schwelle 3 nach oben in die Mitte. Drei Akte.
- **Teich (Ego, vier Ausgänge):** Roter Kahn macht dir nach, grüner folgt der Mehrheit, gelber mit dunklem Hut will vorn liegen, blauer schaut nur auf den Teich. Alle satt zum Beispiel mit 0 1 3 0 0 4 2 3. Gefundene Ausgänge stehen in localStorage `teich`.
- **Bienentanz:** Winkel zur Senkrechten = Winkel zur Sonne, Zahl der Zitterer = Ring. Zwei Vorführungen (gleiche Blume, andere Sonne), vier Rätsel, zwei eigene Tänze.
- **Sternwarte:** Räder nach Größe von innen nach außen, dann jeden Mond auf seinen Lichtpunkt ziehen. Vorn (unten) laufen sie nach rechts. Echte Umlaufzeiten und Bahnradien.

**Regeln der vier neuen Spiele und des Automaten prüfen:** `cd g2/quelle && node neu-test.js`. `buendel.js` fasst feste Teile zu einem Netz zusammen. Quellen der Infotexte stehen im jeweiligen Spiel unter `quellen`.

## Maßstab für die Optik (Wunsch von D)
Vorbild sind Automat und Sternwarte: echte Gegenstände aus Messing, Holz, Emaille, Glas und Porzellan, warmes gerichtetes Licht, dunkler Grund, Gravuren, Kratzer, Maserung. Keine Spielzeugfiguren, keine flachen hellen Wiesen. Neue Spiele zuerst neben diese beiden legen und vergleichen.
Die erste Fassung von Applaus, Teich und Bienentanz liegt unter `<spiel>/archiv/v1/` (Regeln gleich, nur Optik anders).
