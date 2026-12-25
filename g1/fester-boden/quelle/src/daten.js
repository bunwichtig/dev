// Alles Beschreibende: Bauten, Welten, Stufen, Regeln, Gesetze, Funde, Fähigkeiten. Keine Logik.
export const BAU={
 feuer:{name:'Dorfplatz',g:2,k:{},last:.3,text:'Feuerstelle und erstes Lager. Wer kein Dach hat, schläft hier.'},
 haus:{name:'Haus',g:2,k:{holz:14},auf:1.3,last:1,betten:4,text:'Vier Betten und ein Ofen. Heizt, sobald es kalt wird.'},
 lager:{name:'Lager',g:2,k:{holz:12},auf:1.1,last:1.1,text:'Mehr Platz für alles und kürzere Wege. Je voller, desto schwerer.'},
 holz:{name:'Holzfäller',g:2,k:{holz:6},auf:.7,last:.7,plaetze:3,r:9,gibt:'holz',text:'Fällt Bäume in der Nähe.'},
 torf:{name:'Torfstich',g:2,k:{holz:6},auf:.7,last:.6,plaetze:3,r:7,gibt:'torf',text:'Sticht Brennstoff aus dem Boden ringsum.'},
 sammler:{name:'Sammlerhütte',g:2,k:{holz:6},auf:.7,last:.6,plaetze:3,r:9,gibt:'essen',text:'Beeren, Wurzeln, Wild. Die Umgebung erholt sich langsam.'},
 steg:{name:'Fischerhütte',g:2,k:{holz:10},auf:.9,last:.7,plaetze:3,r:7,gibt:'essen',text:'Braucht Wasser in der Nähe.'},
 feld:{name:'Acker',g:3,k:{holz:4},auf:1,last:.1,plaetze:3,gibt:'essen',text:'Arbeit im Frühling und Sommer, eine große Ernte im Herbst.'},
 grube:{name:'Pflanzgrube',g:2,k:{holz:12,stein:4},auf:1.2,last:.6,plaetze:2,gibt:'essen',text:'Wächst auch bei Frost, verbraucht dafür Brennstoff.'},
 stein:{name:'Steinbruch',g:2,k:{holz:10},auf:1,last:1.2,plaetze:3,r:8,gibt:'stein',text:'Braucht Fels in der Nähe.'},
 werk:{name:'Werkstatt',g:2,k:{holz:14,stein:6},auf:1.4,last:1.1,plaetze:2,text:'Hält Gebäude von selbst instand und verbraucht dafür Holz. Besseres Werkzeug für alle.'},
 halle:{name:'Halle',g:3,k:{holz:30,stein:14},auf:3,last:2,text:'Hier sitzt man abends zusammen. Hebt die Stimmung.'},
 heiler:{name:'Kräuterhaus',g:2,k:{holz:14,stein:4},auf:1.3,last:.9,plaetze:2,ab:4,text:'Kranke werden schneller gesund.'},
 rauch:{name:'Räucherei',g:2,k:{holz:12,stein:8},auf:1.2,last:1,plaetze:1,ab:5,text:'Vorräte halten viel länger. Verbraucht etwas Brennstoff.'},
 pfahl:{name:'Pfahlgrund',g:2,k:{holz:8},auf:.8,last:0,boden:1,text:'Macht weichen Boden tragfähig, auch flaches Wasser. Danach kann man darauf bauen.'}};
export const REIHE=['haus','sammler','torf','holz','lager','steg','feld','grube','stein','pfahl','werk','halle','heiler','rauch'];

export const WELTEN={
 moor:{name:'Das Moor',mech:['moor'],satz:'Alles, was du baust, hat Gewicht.',klima:[3,10,1,-9],farbe:'#5d6b45',
  v:{pfahl:['Pfahldorf','Viel Wasser, kaum fester Grund. Pfähle kosten die Hälfte, Fisch gibt es reichlich.'],torf:['Torfstecher','Kälter als sonst. Alle sechs Tage kommt ein Händler, der Torf nimmt.'],fund:['Fundstätte','Der Torf ist voller alter Dinge. Du entscheidest, was du behältst.']}},
 winter:{name:'Der ewige Winter',mech:['winter'],satz:'Der Frost trägt dein Dorf.',klima:[-7,-3,-8,-13],farbe:'#6d8aa3',
  v:{wander:['Wanderdorf','Ein warmer Streifen zieht durchs Land und weicht den Boden auf. Abbauen bringt fast alles zurück.'],feuer:['Ein großes Feuer','Nur ein einziges Feuer wärmt alle. Du bestimmst, wie groß es brennt.'],eis:['Unter dem Eis','Das Dorf steht auf einem zugefrorenen See. Holz ist knapp, Fisch nicht.']}},
 berg:{name:'Der Berg',mech:['berg'],satz:'Du bestimmst, was hier schwer ist.',klima:[4,12,3,-8],farbe:'#8a7a68',
  v:{hang:['Hangdorf','Steil und bewaldet. Was sich löst, kommt weit.'],werk:['Bergwerk','Fels überall, Essen kaum. Alle sechs Tage kommt ein Händler, der Stein nimmt.'],gipfel:['Gipfel','Dünne Luft, wenig Platz. Von Anfang an ist oben alles leichter.']}},
 lehen:{name:'Das Lehen',mech:['lehen'],satz:'Du schreibst die Gesetze. Lesen tun sie andere.',klima:[7,16,6,-5],farbe:'#8d4b3a',
  v:{rat:['Rat','Du schlägst Gesetze nur vor, das Dorf stimmt ab.'],vogt:['Vogt','Ein Vogt sitzt dir im Nacken: höhere Abgaben, und jedes Jahr ein Gesetz von ihm.'],aufstand:['Aufstand','Das Dorf ist wütend, bevor du anfängst. Dafür darfst du fünf Gesetze zugleich erlassen.']}},
 grund:{name:'Der Grund',mech:['moor','winter','berg','lehen'],satz:'Alle vier. Im selben Dorf.',klima:[3,10,1,-9],farbe:'#7b6a86',
  v:{viertel:['Vier Viertel','Jede Himmelsrichtung folgt einer eigenen Welt.'],kreis:['Jahreskreis','Jede Jahreszeit gehört einer anderen Welt.'],alles:['Alles zugleich','Vier Welten übereinander, jede etwas schwächer.']}}};

export const STUFEN=[
 ['Einfach','Nur Mangel','Essen, Wärme und ein Dach. Mehr will die Welt noch nicht von dir.'],
 ['Einfach','Wetter','Neu: Stürme, Regen und Kälteeinbrüche, die ein bis zwei Tage dauern.'],
 ['Mittel','Verschleiß','Neu: Gebäude verfallen. Ohne Reparatur stürzen sie nach etwa sieben Jahren ein, nach Stürmen früher.'],
 ['Mittel','Krankheit und Streit','Neu: Kranke stecken andere an, Streit drückt die Stimmung. Dafür gibt es das Kräuterhaus.'],
 ['Schwer','Verderb','Neu: Essen verdirbt, jeden Tag ein Teil. Dafür gibt es die Räucherei.'],
 ['Schwer','Das Unbekannte','Neu: Nachts greift etwas ein. Es nimmt, bringt und verstellt Dinge.'],
 ['Sehr schwer','Regeln kippen','Neu: Jedes Jahr kehrt sich eine Regel um. Dein Notizbuch kann dann falsch liegen.'],
 ['Hardcore','Kein Netz','Neu: keine Warnungen, kein Zurückladen. Was passiert, ist passiert.']];

export const MODI={baum:['Wissen bleibt','Geht das Dorf unter, behältst du Wissen und kaufst dafür dauerhafte Fähigkeiten.'],ruinen:['Ruinen bleiben','Das nächste Dorf steht auf demselben Land, zwischen den Resten des alten.'],neu:['Komplett neu','Nichts bleibt. Neues Land, neue Leute.']};
export const KOPF=[['Normal','Alle tun, was du sagst.'],['Eigener Kopf','Gemischtes Dorf: Eigene haben Vorlieben und trödeln, Sture lehnen Aufträge ab und streiken gemeinsam, Freie kannst du nur bitten. Sie suchen sich selbst Arbeit und bauen auch ohne dich.']];

export const BAUM={
 v1:['Voller Karren','Start mit mehr Holz und Essen',2],v2:['Geübte Hände','Sammler und Fischer bringen 15 % mehr',4,'v1'],v3:['Trocken gelagert','Essen verdirbt nur halb so schnell, alle essen 8 % weniger',6,'v2'],
 b1:['Sparsamer Bau','Bauen kostet 15 % weniger',2],b2:['Breite Schwellen','Gebäude sinken und verfallen 20 % langsamer',4,'b1'],b3:['Eingespielt','Gebaut wird anderthalbmal so schnell',6,'b2'],
 m1:['Guter Ruf','Zwei Leute mehr zu Beginn',2],m2:['Zuversicht','Die Stimmung liegt dauerhaft höher',4,'m1'],m3:['Altes Notizbuch','Erkannte Regeln bleiben für alle Dörfer notiert',6,'m2']};

// ahn = erste Beobachtung, text = Regel, kipp = Regel nach dem Umkehren (Stufe 7), n = nötige Beobachtungen
export const REGELN={
 a1:{m:'alle',n:3,ahn:'Bei den Sammlern kommen die Körbe halb leer zurück.',text:'Wer immer am selben Ort nimmt, findet dort bald nichts mehr.',tipp:['Schau, wie weit deine Sammler laufen.','Lass zwei Sammlerhütten weit auseinander arbeiten.']},
 m1:{m:'moor',n:3,ahn:'Ein Gebäude steht schief.',text:'Schweres sinkt schneller, und dicht stehende Häuser ziehen einander hinunter.',kipp:'Jetzt sinkt das Leichte zuerst.',tipp:['Vergleiche ein Lager mit einer Hütte.','Bau etwas Schweres weit weg von allem anderen.']},
 m2:{m:'moor',n:2,ahn:'Beim Torfstich gibt der Boden nach.',text:'Jeder Stich Torf nimmt dem Boden ringsum den Halt.',tipp:['Woher kommt der Torf eigentlich?','Sieh dir Gebäude an, die nah am Torfstich stehen.']},
 m3:{m:'moor',n:5,ahn:'Wo Bäume standen, steht jetzt Wasser in den Spuren.',text:'Wurzeln halten den Boden trocken. Ohne Wald wird er weich.',kipp:'Jetzt trinkt der Wald den Halt: Bäume machen den Boden weich.',tipp:['Achte auf die Farbe des Bodens beim Holzfäller.','Fälle viel an einer Stelle und warte ein paar Tage.']},
 m4:{m:'moor',n:2,ahn:'Das angehobene Haus sinkt schon wieder.',text:'Anheben macht ein Gebäude schwerer. Jedes Mal hält es kürzer.',tipp:['Was legt man eigentlich unter ein gesunkenes Haus?','Hebe dasselbe Gebäude zweimal an.']},
 m5:{m:'moor',n:2,ahn:'Neben den Pfählen ist es nasser als vorher.',text:'Pfähle verdrängen das Wasser nur. Es geht zum Nachbarn.',tipp:['Wohin geht das Wasser?','Setze Pfahlgrund und beobachte den Boden daneben.']},
 m6:{m:'moor',n:3,geheim:1,ahn:'In der Nacht nach der Gabe hat sich nichts bewegt.',text:'Das Moor führt Buch. Wer nimmt, sinkt. Wer zurückgibt, steht.',tipp:['Du nimmst viel. Hast du je etwas zurückgelegt?','Unter „Welt“ kannst du dem Moor etwas geben. Tu es mehrmals.']},
 w1:{m:'winter',n:2,ahn:'Unter dem warmen Haus tropft es.',text:'Wärme taut den Grund. Was es warm hat, sinkt.',tipp:['Fühl mal unter die warmen Häuser.','Vergleiche ein beheiztes Haus mit einem Lager.']},
 w2:{m:'winter',n:3,ahn:'Im vollen Haus brennt der Ofen kleiner.',text:'Wer zusammenrückt, heizt weniger.',kipp:'Jetzt frisst Nähe Wärme: Volle Häuser brauchen mehr.',tipp:['Zähl die Leute pro Haus.','Vergleiche ein volles Haus mit einem fast leeren.']},
 w3:{m:'winter',n:2,ahn:'Das kalte Haus knackt und steht wieder fest.',text:'Ohne Feuer friert der Boden zurück und hält.',tipp:['Muss jeder Ofen jede Nacht brennen?','Mach einen Ofen für einige Tage aus.']},
 w4:{m:'winter',n:3,ahn:'Seit der Wald weg ist, pfeift es durch die Wände.',text:'Bäume brechen den Wind. Kahle Dörfer heizen mehr.',kipp:'Jetzt sammelt sich die Kälte unter den Bäumen.',tipp:['Was stand hier, bevor der Wind kam?','Lass Bäume direkt neben den Häusern stehen.']},
 w5:{m:'winter',n:3,geheim:1,ahn:'Weniger gebrannt, und die Nacht war milder.',text:'Die Kälte folgt dem Feuer. Je mehr ihr verbrennt, desto kälter wird es.',tipp:['Vergleiche das Thermometer mit dem Holzstapel.','Verbrenne mehrere Tage lang deutlich weniger.']},
 b1:{m:'berg',n:6,ahn:'Einer kommt mit dem doppelten Bündel.',text:'Wo es leicht ist, trägt jeder mehr.',kipp:'Jetzt verlieren sie im Leichten den Halt. Im Schweren tragen sie mehr.',tipp:['Du kannst etwas verschieben, das man nicht sieht.','Mach es dort leicht, wo deine Leute arbeiten.']},
 b2:{m:'berg',n:2,ahn:'Weiter weg biegen sich die Balken.',text:'Schwere verschwindet nicht. Was hier fehlt, liegt woanders und drückt.',tipp:['Wohin geht das Gewicht?','Bau etwas in eine schwere Zone.']},
 b3:{m:'berg',n:3,ahn:'Steine liegen lose, als wollten sie steigen.',text:'Leichter Boden lockert sich, Tag für Tag.',tipp:['Schau auf die Steine in der leichten Zone.','Lass eine Zone lange leicht.']},
 b4:{m:'berg',n:2,ahn:'Der Hang kam, gleich nachdem du verschoben hast.',text:'Nicht das Gewicht löst den Hang, sondern der Ruck.',tipp:['Wann genau ist der Hang gekommen?','Kleine Schritte oder große?']},
 b5:{m:'berg',n:2,geheim:1,ahn:'Nachts verschoben. Der Berg blieb still.',text:'Nachts merkt der Berg es nicht.',kipp:'Jetzt schläft der Berg am Tag und wacht in der Nacht.',tipp:['Auch ein Berg ist nicht immer wach.','Verschiebe die Schwere, wenn alle schlafen.']},
 l1:{m:'lehen',n:2,ahn:'So war das Gesetz nicht gemeint.',text:'Gesetze werden nicht befolgt, sondern gelesen.',tipp:['Vergleiche, was du schreibst, mit dem, was sie tun.','Erlasse zwei Gesetze und warte je einen Tag.']},
 l2:{m:'lehen',n:2,ahn:'Beim dritten Aushang hat keiner mehr hingesehen.',text:'Jedes Gesetz kostet Geduld, das nächste mehr als das letzte.',tipp:['Wie viele Zettel hängen am Platz?','Lass mehrere Gesetze gleichzeitig gelten.']},
 l3:{m:'lehen',n:2,ahn:'Dasselbe Wort, diesmal klang es anders.',text:'Zufriedene lesen milde, Wütende lesen böse.',kipp:'Jetzt lesen die Zufriedenen schlampig und die Wütenden genau.',tipp:['In welcher Laune wird dein Aushang gelesen?','Erlasse Gesetze bei guter und bei schlechter Stimmung.']},
 l4:{m:'lehen',n:2,ahn:'Der Schreiber hat zuerst ins Lager gesehen.',text:'Die Abgabe richtet sich nach dem, was man sieht.',kipp:'Jetzt fordert die Krone am meisten von denen, die wenig haben.',tipp:['Wie voll war dein Lager am Abgabetag?','Verbaue Vorräte, bevor der Wagen kommt.']},
 l5:{m:'lehen',n:2,geheim:1,ahn:'Nicht gezahlt. Es kam niemand.',text:'Es kommt nie jemand. Nur die Angst kommt.',tipp:['Hat hier jemand die Krone je gesehen?','Was passiert, wenn du einfach nicht zahlst?']}};
export const WAHR={
 moor:['Das Dorf darunter','Nachts brennen Lichter unter dem Wasser. Sie stehen genau dort, wo deine Häuser stehen. Das Dorf da unten ist nicht älter als deins. Es ist deins, gebaut aus allem, was du verloren hast.','Ab jetzt gibt das Moor zurück: Versunkenes taucht wieder auf.'],
 winter:['Der erste Funke','Hier war nie Winter. Er kam in der Nacht, als ihr das erste Feuer gemacht habt, und er ist geblieben, weil es ihm bei euch gefällt.','Ab jetzt findet die Kälte euer Feuer nur noch halb so gut.'],
 berg:['Oben ist unten','Wenn es ganz still ist, hört man Schritte. Sie kommen von unten, Sohle an Sohle mit euren. Ihr steht nicht auf dem Berg. Ihr hängt an ihm.','Ab jetzt hält er euch fester: Hänge lösen sich nur noch halb so oft.'],
 lehen:['Die Handschrift','Du legst die Briefe der Krone nebeneinander und dann deine eigenen Gesetze dazu. Es ist dieselbe Tinte, dieselbe Hand. Es gibt keinen König. Es gab immer nur jemanden in diesem Dorf, der Briefe schreibt.','Ab jetzt kommen keine Briefe mehr.'],
 grund:['Der Grund','Das Moor nimmt, der Winter folgt, der Berg hält, die Krone schreibt. Vier Namen für dasselbe. Es liegt unter dem Dorf und lernt, wie man eines ist. Es hat dich gebaut, um zuzusehen.','Du darfst bleiben. Es hört dir jetzt zu.']};

export const GESETZE={
 teilen:['Essen wird geteilt',[['Wer viel hat, stellt es vor die Tür.',{essen:.85}],['Jeder bekommt gleich viel, auf den Krümel genau.',{essen:.95,laune:-3}],['Seitdem wird heimlich gegessen.',{essen:1.25}]]],
 arbeit:['Alle arbeiten',[['Sie nehmen sich gegenseitig Lasten ab.',{arbeit:1.18}],['Alle arbeiten. Auch die, die besser säßen.',{arbeit:1.08,laune:-5}],['Alle sehen beschäftigt aus.',{arbeit:.82}]]],
 ruhe:['Nachts ist Ruhe',[['Man hört nur noch den Wind. Alle schlafen gut.',{laune:9}],['Vor dem Morgen rührt keiner einen Finger.',{laune:4,arbeit:.94}],['Ruhe heißt jetzt auch mittags.',{arbeit:.8,laune:2}]]],
 heizen:['Sparsam heizen',[['Abends sitzen alle in einer Stube.',{heiz:.75}],['Ein Scheit weniger, für jeden.',{heiz:.78,laune:-4}],['Sie sparen beim Nachbarn.',{heiz:.95,laune:-8}]]],
 baum:['Kein Baum ohne Not',[['Für jeden gefällten setzen sie einen neuen.',{wald:3}],['Vor jedem Baum wird beraten.',{wald:2,holz:.75}],['Not ist, was man so nennt.',{holz:.6,laune:-2}]]],
 fremde:['Fremde sind willkommen',[['Es spricht sich herum.',{zuzug:2.2,laune:2}],['Sie kommen. Und sie bleiben.',{zuzug:1.7}],['Es kommen welche, die nachts wieder gehen, nicht mit leeren Händen.',{zuzug:1.4,dieb:2}]]],
 streit:['Wer streitet, schweigt',[['Erst wird geschwiegen, dann gelacht.',{laune:7,frieden:1}],['Es ist sehr still im Dorf.',{laune:1,frieden:1}],['Keiner sagt mehr, was ihn ärgert.',{laune:-9}]]],
 offen:['Das Lager bleibt offen',[['Niemand nimmt mehr, als er braucht.',{laune:10}],['Jeder nimmt, was ihm zusteht.',{laune:6,essen:1.08}],['Offen heißt offen.',{dieb:3}]]]};
export const FUNDE=[['Bronzeglocke','laune',7],['Kessel mit Deckel','essen',.92],['Geschnitzte Puppe','laune',-6],['Glatter schwarzer Stein','arbeit',1.07],['Einzelner Schuh','laune',-4],['Knochenkamm','laune',5],['Bündel Schlüssel','arbeit',.94],['Schwert ohne Griff','arbeit',1.05],['Butterfass, noch voll','essen',.95],['Zopf aus rotem Haar','essen',1.08]];
export const NAMEN='Enno Wiebke Hinnerk Tjark Frauke Geske Okke Antje Momme Silke Broder Jette Levke Ommo Imke Harm Swantje Focke Telse Eike Gesche Rieke Onno Birte Dirk Maike Hauke Elke Boje Wencke Klaas Fenja Jelto Tomke Ubbo Hilke Arfst Kerrin Lütje Nele Sönke Greta Fiete Ina Karsten Merle Veit Rixt'.split(' ');
