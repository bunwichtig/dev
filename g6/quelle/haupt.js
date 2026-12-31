const m=/^#L(\d{5})$/.exec(location.hash);const warte=f=>f.catch(e=>{console.error(e);document.body.innerHTML='<p style="padding:24px">Das ließ sich nicht laden. Bitte die Seite neu laden.</p>'});
if(m)warte(import('./spiel.js').then(s=>s.starte(+m[1])));else if(location.hash=='#vitrine')warte(import('./vitrine.js').then(s=>s.starte()));else warte(import('./liste.js').then(s=>s.starte()));
