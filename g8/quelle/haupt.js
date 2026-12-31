// Weiche: #L00001 Level, #vitrine, sonst Liste. Das Ziel steht zusätzlich im sessionStorage, falls ein Rahmen den Anker beim Neuladen verliert.
let ziel=location.hash;try{ziel=ziel||sessionStorage.getItem('wk-ziel')||'';sessionStorage.removeItem('wk-ziel')}catch{}
const m=/^#L(\d{5})$/.exec(ziel);const warte=f=>f.catch(e=>{console.error(e);const w=document.getElementById('fehler');if(w&&!w.hidden)return;document.body.innerHTML='<p style="padding:24px">Das ließ sich nicht laden. Bitte die Seite neu laden.</p>'});
if(m)warte(import('./spiel.js').then(s=>s.starte(+m[1])));else if(ziel=='#vitrine')warte(import('./vitrine.js').then(s=>s.starte()));else warte(import('./liste.js').then(s=>s.starte()));
