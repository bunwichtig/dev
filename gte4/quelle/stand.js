// node stand.js Seed Tage [Stufe]: spielt mit dem Bot vor und schreibt den Stand nach /tmp/stand.json
import fs from 'fs'; import * as K from './src/kern.js'; import { bot } from './test.js'; import { TAG } from './src/daten.js';
const G = K.neu(+process.argv[2], process.argv[4] || 'einfach'); K.spielerDa(G, 'bot', 'Bot', '#e0a63f'); for (let i = 0; i < process.argv[3] * 8; i++) { bot(G); K.tick(G, TAG / 8); while (G.S.rat) bot(G); } K.tick(G, TAG * .3); G.S.spieler = {}; fs.writeFileSync('/tmp/stand.json', K.packe(G)); console.log(G.S.leute.length, G.S.geb.map(g => g.typ).join(' '));
