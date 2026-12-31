# G7 Logikspiele: Regeln und Leute

Fünf Spiele: Automat, Applaus, Teich, Bienentanz, Sternwarte. Bühne, Töne, Tipp-Kerze und Infoblatt kommen aus `g1/quelle/`.

**Bauen:** `cd g1/quelle && npm i && node build.js automat applaus teich biene stern`. **Regeln prüfen:** `cd g7/quelle && node test.js`. Die Varianten in [G8](../g8/STATUS.md) nutzen Automat, Applaus und Sternwarte mit: nach Änderungen dort auch neu bauen.

## Lösungen (Spoiler)
- **Automat (Psychologie, Regeln):** Drei geheime Regeln über drei Zahlen. Hebel fragt, Glocke startet die Prüfung, dann fünfmal Ja oder Nein. Stufe 1 steigend. Stufe 2 zwei gleich, Mitte am größten oder alle unter 6. Stufe 3 Summe gerade, erste am kleinsten oder genau eine ungerade.
- **Applaus (Gruppendruck):** Federfarbe = Schwelle 0 bis 3, Zuordnung wechselt. Jeder sieht nur links, rechts und die drei im Rang darunter. Schwelle 0 nach unten, daneben und darüber die 1er, Schwelle 3 nach oben in die Mitte. Drei Akte.
- **Teich (Ego, vier Ausgänge):** Roter Kahn macht dir nach, grüner folgt der Mehrheit, gelber mit dunklem Hut will vorn liegen, blauer schaut nur auf den Teich. Alle satt zum Beispiel mit 0 1 3 0 0 4 2 3. Gefundene Ausgänge stehen in localStorage `teich`.
- **Bienentanz:** Winkel zur Senkrechten = Winkel zur Sonne, Zahl der Zitterer = Ring.
- **Sternwarte:** Räder nach Größe von innen nach außen, dann jeden Mond auf seinen Lichtpunkt ziehen. Vorn (unten) laufen sie nach rechts.

## Infoblatt am Ende
Was du getan hast, was dahintersteckt, wo es dir begegnet, dazu Quellen. Ein kleiner motivierender Spruch ist gewünscht, aber noch nicht besprochen.

## Wünsche von D
- Naturwissen und Technik ist nur einer von mehreren Bereichen, dazu Zusammenleben, Psychologie, Philosophie, Geschichte und Kultur. Themen: Regeln, Gruppendruck, Ego.
- Maßstab für die Optik sind Automat und Sternwarte: echte Gegenstände aus Messing, Holz, Emaille, Glas und Porzellan, warmes gerichtetes Licht, dunkler Grund. Keine Spielzeugfiguren, keine flachen hellen Wiesen.
- Erste Fassungen von Applaus, Teich und Bienentanz liegen unter `<spiel>/archiv/v1/`.
