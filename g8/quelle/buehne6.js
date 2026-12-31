// Hülle um die gemeinsame Bühne: zählt Züge und Kerzen, meldet das Ende an die Wunderkammer statt eine eigene Schlussszene zu zeigen.
import*as B from'../../g1/quelle/buehne.js';export*from'../../g1/quelle/buehne.js';
export function buehne(o){const b=B.buehne(o),aus=b.aus,sage=b.sage,tk=b.tick,tipps=b.tipps,g=globalThis.GANG||(globalThis.GANG={zuege:0,kerzen:0});let voll=false,z='';
 b.fertig=(warte=2.4)=>{if(voll)return;voll=true;aus();b.sage=()=>{};b.ende=()=>{};const e=document.getElementById('sage');if(e)e.style.opacity=0;b.kerze&&(b.kerze.tick=()=>{});for(const q of document.querySelectorAll('.zettel'))q.hidden=true;globalThis.FERTIG?.(b,warte)};
 b.aus=()=>{aus();if(b.stand&&b.stand().ende)b.fertig()};
 b.tick=dt=>{tk(dt);const s=b.kerze?.stand?.zettel;if(s!==undefined&&s!=z){if(s&&!voll)g.kerzen++;z=s}};
 if(globalThis.LEVEL?.geraet=='waage')b.tipps=(t,f)=>tipps(()=>{const x=t();if(!x)return x;const r=b.L.R;return r.leicht?{id:'l'+b.L.runde,texte:['Du weißt nicht, ob sie schwerer oder leichter ist. Kugel antippen, dann eine Schale. Rechts der Hebel wiegt.','Teile in drei möglichst gleiche Gruppen. Was im Gleichgewicht liegt, ist normal und danach dein Werkzeug.','Lass bei der nächsten Wägung einige Kugeln die Seite wechseln und nimm andere heraus.']}:{id:'s'+b.L.runde,texte:['Eine Kugel ist schwerer. Kugel antippen, dann eine Schale. Beide Schalen brauchen gleich viele.','Es gibt drei Ergebnisse, nicht zwei: links, rechts, gleich. Teile in drei Gruppen.']}},f);
 return b}
