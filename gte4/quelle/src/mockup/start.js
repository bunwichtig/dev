import { karte } from './karte.js'; import { oberflaeche } from '../ui/oberflaeche.js';
const cv = document.querySelector('#cv'), k = karte(cv), male = k.male, treffer = k.treffer, z = document.querySelector('#zei'); z.style.display = 'none';
Object.assign(k, { schieb(dx, dy) { k.x -= dx / k.s; k.z -= dy / k.s; }, drehe() { }, treffer: (px, py) => { const p = k.zuWelt(px, py); return treffer(p.x, p.z); }, male: t => male(t), meter: () => k.s });
oberflaeche({ M: k, speicher: 'gte4.mockup.stand', titel: 'Talgrund', text: 'Mockup der Mechaniken in der Draufsicht. Gleiche Regeln wie im 3D-Spiel, läuft auch auf schwachen Geräten.', fuss: '<p style="margin-top:14px"><a href="../">Zum 3D-Spiel</a></p>' });
