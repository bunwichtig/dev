# G1 – Games (Übergabe für neue Chats)

Seite: `dev/g1/` (Übersicht im Stil „Bühne“ von bunwichtig.github.io). Je Spiel ein Unterordner, statisch, ohne Server.

## Tipps: die Kerze (`g1/quelle/kerze.js`, in allen Spielen)
Nach 30 Versuchen ohne Fortschritt brennt die Kerze. Klick gibt einen Tipp zum aktuellen Stand, jeder weitere (nach 15 Versuchen) wird deutlicher. Versuch = Tastendruck, Schalter oder Drehregler angefasst. Fortschritt setzt den Zähler zurück.

## Die Kiste (`g1/die-kiste/`) – Teil 1 spielbar
Unbekanntes Gerät in einer Scheune, keine Anleitung, keine Wörter auf dem Gerät. three.js, alles in einer `index.html`.

- **Bauen:** `cd g1/die-kiste/quelle && npm i && npm run build` schreibt `../index.html`. Nie die fertige `index.html` von Hand ändern.
- **Quellen:** `maschine.js` (simulierte CPU), `main.js` (3D, Eingabe, Ablauf), `ton.js` (WebAudio), `seite.html`.
- **Test:** `index.html#test` hält die Schleife an und gibt `window.kiste` frei (`tick`, `render`, `druck`, `info`).

### Regeln
- Kein Text auf dem Gerät. Tipps nur über die Kerze, sonst hilft das Gerät selbst (nach etwa 30 s ohne Eingabe glimmt das nächste Teil).
- Alles muss durch Ausprobieren herleitbar sein; nichts geht dauerhaft kaputt (Aus/An lädt das ROM).

### ACHTUNG, Lösung (Spoiler)
1. Netz an, Spannung in den grünen Bereich (über Rot fliegt die Sicherung).
2. Mittleren Regler auf den Sender drehen (0,632). Bei 0,207 schlägt ein Herz.
3. Der Sender schickt 1, 2, 4, 8 und wartet auf vier Antworten.
4. Raster-Ansicht zeigt 16 Byte Speicher. Befehl = 3 Bit Code + 5 Bit Wert (Ritz im Lack).
   000 Halt, 001 laden, 010 addieren, 011 schieben, 100 Ton, 101 Sprung, 110 senden, 111 A-1 und Sprung solange A>0.
5. Byte 0 von `00100001` auf `00110000` ändern, starten: sendet 16, 32, 64, 128.
6. Ende: „Ich bin in der Kiste.“ Danach blinkt das Auge aus dem Speicher.

### Offen
- Klang und Bildrate auf echtem Handy prüfen.
- Teil 2 und Ds eigene Ideen.

## Der Vogel und Der Tresor – leichter, spielbar
Quellen in `g1/quelle/`: `buehne.js` (gemeinsame 3D-Bühne, Bedienteile), `*-logik.js` (reine Regeln), `tresor.js`, `vogel.js`.
Bauen: `npm i && npm run build`. Regeln prüfen: `npm test` (20.000 Zufallsspiele). `#test` gibt `window.spiel` frei. Jedes Spiel wird neu ausgewürfelt.

- **Tresor (Spoiler):** Zahlenrad drehen, bis der Zeiger grün steht, kurz halten, dreimal. Zeichen auf der Tür haben 1 bis 4 Punkte, die Walzen auch. Jeder Hebel schaltet seine Lampe und die Nachbarn, alle fünf müssen leuchten. Dann das Speichenrad drehen.
- **Vogel (Spoiler):** Kurbel im Uhrzeigersinn, Lied nachspielen (3, 4, 5 Töne), danach die Stifte auf der Tafel von links nach rechts spielen. Farbe und Höhe = Taste.

## Der Automat – leicht, spielbar (Psychologie, Thema Regeln)
Quellen `automat.js`, `automat-logik.js`. Drei Stufen, je eine geheime Regel über drei Zahlen. Hebel = fragen, Glocke = Prüfung starten oder abbrechen, dann fünfmal Ja oder Nein. Am Ende zeigt der Streifen alle eigenen Ja und Nein.
- **Spoiler:** Stufe 1 steigend. Stufe 2 zwei gleich, Mitte am größten oder alle unter 6. Stufe 3 Summe gerade, erste am kleinsten oder genau eine ungerade.

## Info am Ende (`g1/quelle/wissen.js`)
Neue Spiele zeigen nach dem Schluss: was du getan hast, was dahintersteckt, wo es dir begegnet, dazu „Mehr dazu“ mit Quellen. Ein kleiner motivierender Spruch ist gewünscht, aber noch nicht besprochen. Die zehn älteren Spiele haben die Info noch nicht.

## Bereiche (Wunsch von D)
Naturwissen und Technik ist nur einer von mehreren Bereichen. Dazu kommen Zusammenleben, Psychologie, Philosophie, Geschichte und Kultur. Themen: Regeln, Gruppendruck, Ego. Gesellschaftliche Rätsel dürfen eine klare Lösung, mehrere Ausgänge oder eine Überraschung am Ende haben.

**Einzelne Spiele bauen:** `node build.js automat teich` (ohne Namen werden alle gebaut).

## Weitere Spielideen
- **Ohne dich:** Dorf, das in Echtzeit weiterlebt. Findet D gut.
- **Flickwerk:** 60-Sekunden-Runden, Maschine mit falschen Teilen am Laufen halten. Vorschlag, noch nicht entschieden.
