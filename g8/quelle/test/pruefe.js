// Prüft alle Level ohne Browser: Aufbau, Eindeutigkeit, Lösbarkeit, Pfadlängen, Zugang, Punkte. node test/pruefe.js
import a from'assert';import fs from'fs';import*as G from'../logik.js';import*as K from'../kern.js';import{lauf}from'../../../g7/quelle/applaus-logik.js';import{F,KRAFT}from'../bekannt/fahrstuhl-logik.js';import{REGELN,R}from'../bekannt/automat-logik.js';import{HIMMEL}from'../himmel.js';
K.mitHoler(async u=>JSON.parse(fs.readFileSync(new URL('../../'+u,import.meta.url))));await K.lade();const da=new Set(),z={},T=Math.PI*2;let i=0;a.equal(K.L.length,K.K.pakete.at(-1).bis);
const P={
strahl(p,l){const s=G.strahl.zustand(p);a(!s.fertig);const w=G.strahl.loese(p);a.equal(w.length,l.par);w.forEach(q=>s.dreh(...q));a(s.fertig)},
rohre(p,l){const s=G.rohre.zustand(p);a(!s.fertig);const w=G.rohre.loese(p);a.equal(w.length,l.par);w.forEach(q=>s.dreh(q));a(s.fertig)},
sternbild(p,l){const q={...HIMMEL[p.bild],start:p.start},s=G.sternbild.zustand(q);a(!s.fertig);const w=G.sternbild.loese(q);a.equal(w.length,l.par);w.forEach(x=>s.dreh(x));a(s.fertig)},
kruege(p,l){const s=G.kruege.zustand(p),w=G.kruege.loese(p);a(!s.fertig);a.equal(w.length,l.par);w.forEach(x=>a(s.giesse(...x)));a(s.fertig);a.equal(p.ziel.reduce((x,y)=>x+y),p.start.reduce((x,y)=>x+y))},
turm(p,l){const s=G.turm.zustand(p),w=G.turm.loese(p);a(!s.fertig);a.equal(w.length,l.par);w.forEach(x=>a(s.zieh(...x)));a(s.fertig)},
mosaik(p,l){a.equal(G.mosaik.anzahl(p.bild),1);a.equal(G.mosaik.loese(p).length,l.par);a(p.bild.every(r=>r.length==p.bild[0].length))},
bruecken(p,l){const g=Array(p.punkte.length).fill(0);p.linien.forEach(q=>{g[q[0]]++;g[q[1]]++});a(g.filter(x=>x%2).length<3);const w=G.bruecken.loese(p),s=G.bruecken.zustand(p);w.forEach(x=>a(s.setz(x)));a(s.fertig);a.equal(l.par,p.linien.length)},
masken(p){a.equal(G.masken.alle(p).length,1)},tafel(p){const l=G.tafel.alle(p);a.equal(l.length,1);a(!G.tafel.zustand(p).fertig)},augenmass(p){a(p.min<1&&p.max>1&&p.tol>0&&Math.abs(p.start-1)*100>p.tol*1.5)},
automat(p){p.plan.forEach(r=>{a(REGELN[r](R[r][1]),r);let ja=0;for(let x=1;x<10;x++)for(let y=1;y<10;y++)for(let w=1;w<10;w++)ja+=REGELN[r]([x,y,w])?1:0;a(ja>3&&ja<700,r+ja)})},
applaus(p){a.equal(p.start.length,p.b*p.h);a(p.start.includes(0));a(lauf(p.start,p.b,p.h).n<p.start.length)},stern(p){a.equal([...p.rad].sort()+'','0,1,2,3')},
fahrstuhl(p){let v=0;p.ziele.forEach((t,i)=>{const max=i<3?12:13,w={[v]:0},q=[v];while(q.length){const x=q.shift();for(const f of p.fn){const y=F[f](x);if(y>=0&&y<=max&&w[y]===undefined&&Number.isInteger(y)){w[y]=w[x]+1;if(y<13)q.push(y)}}}a(w[t]<=KRAFT);v=t})},
waage(p){p.runden.forEach(r=>a(r.leicht?r.n<=(3**r.w-3)/2:r.n<=3**r.w))}};
for(const k of K.L){const l=await K.holeLevel(k.nr);a.equal(l.id,k.id);a.equal(l.geraet,k.geraet);a.equal(l.stufe,k.stufe);a(l.par>0);a('zugang'in l);const s=l.geraet+JSON.stringify(l.p);a(!da.has(s)||['waage','augenmass'].includes(l.geraet),'doppelt '+l.id);da.add(s);try{P[l.geraet](l.p,l)}catch(e){console.log(l.id,l.geraet,l.stufe,e.message);process.exitCode=1}(z[l.geraet]??=Array(8).fill(0))[l.stufe-1]++;i++}
console.table(z);console.log(i,'Level geprüft, davon verschieden',da.size);
// Spielstand: alles Gold durchspielen, immer nur Offenes
K.stand.setze({v:1,erg:{},vers:{},tage:[],ehren:{},reihe:0});let n=0,neu=0,zu=0;for(let l=K.weiter();!K.geloest(l);l=K.weiter(l.nr)){a(K.offen(l));if(l.stufe>5)zu++;const r=K.trageEin(l,1,1,0,new Date(2027,0,1+n/40|0,12));neu+=r.neu.length;n++;if([1,10,20,50,100,300,1000].includes(n))console.log(n,'gelöst:',r.rang.name,r.rang.stufe,r.p,'Funken, Trophäen',neu)}a.equal(n,K.L.length);console.log('Nicht erreichbar:',K.alleStuecke().filter(s=>!s.hat).map(s=>s.key)+'');
