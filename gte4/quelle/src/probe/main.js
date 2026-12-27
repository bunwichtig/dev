import { szene } from '../welt/szene.js'; import * as K from '../kern.js';
const Q = new URLSearchParams(location.search); window.fehler = []; addEventListener('error', e => fehler.push(e.message));
szene(document.querySelector('#a'), Q.get('g') || 'hoch', () => { }).then(async M => { const G = Q.has('stand') ? K.entpacke(await (await fetch('/stand.json')).text()) : K.neu(+Q.get('seed') || 202, 'mild'); M.setz(G); window.spiel = { M, G, K }; });
