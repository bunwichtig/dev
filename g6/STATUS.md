# G6 Wunderkammer (Arbeitstitel)

Sammlung aus 1000 Leveln an 15 Geräten, mit Trophäen, Funken (Punkten), Rängen und Vitrine. Eigenes Projekt, noch nicht auf der dev-Übersicht verlinkt.

## Aufbau
- `index.html`: einzige Seite. `#L00001` öffnet ein Level, `#vitrine` die Vitrine, sonst kommt die Liste. Braucht einen Webserver (GitHub Pages reicht), nicht per Doppelklick.
- `daten/katalog.json`: Stufen, Geräte, Trophäen mit Fakt und Quelle, Auszeichnungen, Paketliste.
- `daten/verzeichnis.json`: je Level eine kurze Zeile (Gerät, Stufe, Saal, Titel). Mehr lädt die Liste nicht.
- `daten/pakete/p001.json` …: je 100 Level mit allen Angaben. Wird erst geladen, wenn ein Level daraus gespielt wird. So bleibt es auch mit 5000 Leveln schnell.
- `quelle/kern.js`: Spielstand, Punkte, Ränge, Freischaltung. `quelle/stuecke.js`: eine Skulptur je Trophäe. `quelle/geraete/`: die zehn neuen Geräte.
- `quelle/bekannt/`: Automat, Applaus, Sternwarte, Fahrstuhl, Waage. Optik kommt unverändert aus G1 und G2, hier liegen nur die Regeln für Varianten. `buehne6.js` ersetzt deren Schlussszene durch das Ergebnisblatt.

## Regeln
- Acht Stufen. 1 bis 5 sind immer offen. 6, 7, 8 öffnen sich mit dem 2., 3., 4. Fundstück des Geräts oder nach 15 gelösten Leveln im Saal.
- 50 Säle zu 20 Leveln: 17 aus Stufe 1 bis 5, dann drei besondere.
- Gold: ohne Tipp und nah am kürzesten Weg. Silber: eins von beiden. Bronze: gelöst. Grenzen stehen in `GRENZE`.
- Trophäen: je Gerät 3 oder 4 Fundstücke und ein Meisterstück (80 % der Level), dazu 8 Auszeichnungen. Der Sockel zeigt Bronze, Silber oder Gold.

## Erweitern
- Level-IDs nie ändern oder neu vergeben, daran hängt der Spielstand. Neue Level hinten anhängen, als neues Paket.
- `node erzeuge.js` baut alle Daten neu (rund 100 Sekunden, fester Startwert). Nach einer Veröffentlichung darf sich an den ersten 1000 nichts mehr ändern: für mehr Level einen eigenen Lauf schreiben, der ab L01001 weiterzählt.
- Danach `node test/pruefe.js` (rechnet alle Level nach), `node bau.js`, `node test/durchspielen.mjs alle 1` (echte Klicks), bei neuen Trophäen `node test/bilder.mjs t`.
- Jeder Fakt braucht eine Quelle in `fakten.js`.

## Merken: Abo
D überlegt, neue Level später gegen Bezahlung freizuschalten. Vorbereitet sind `zugang` je Level und je Paket (`frei`, `abo`, `kauf`) und die Stelle `darf()` in `kern.js`. Echter Schutz geht nur mit einem Server, der Pakete erst nach einer Prüfung herausgibt. Solange alles in einem öffentlichen Repo liegt, ist es für alle lesbar.

## Offen
- Auf echten Handys noch nicht gemessen (Tempo, Ton).
- Spielstand liegt nur im Browser. Umzug geht über den Text unten in der Liste.
