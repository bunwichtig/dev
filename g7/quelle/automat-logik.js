// Der Automat: drei Zahlen, eine geheime Regel, Ja oder Nein. Nach Wasons 2-4-6-Aufgabe.
export const REGELN={steigt:([a,b,c])=>a<b&&b<c,zwei:([a,b,c])=>a==b||b==c||a==c,berg:([a,b,c])=>b>a&&b>c,klein:t=>Math.max(...t)<6,gerade:t=>(t[0]+t[1]+t[2])%2==0,anfang:([a,b,c])=>a<b&&a<c,einUngerade:t=>t.filter(x=>x%2).length==1};
const STUFEN=[[['steigt',[2,4,6]]],[['zwei',[4,4,4]],['berg',[1,9,1]],['klein',[1,2,3]]],[['gerade',[2,4,6]],['anfang',[2,4,6]],['einUngerade',[2,3,4]]]];
export const FRAGEN=5;
export class Automat{
 constructor(z=Math.random){this.z=z;this.plan=STUFEN.map(s=>s[z()*s.length|0]);this.stufe=0;this.verlauf=[];this.pruef=null;this.start()}
 start(){this.zahlen=[...this.plan[this.stufe][1]];this.bekannt=1}
 get fertig(){return this.stufe>2}
 ok(t){return REGELN[this.plan[this.stufe][0]](t)}
 dreh(i,d){if(this.pruef||this.fertig)return;this.zahlen[i]=(this.zahlen[i]-1+d+9)%9+1}
 frage(){const j=this.ok(this.zahlen);this.verlauf.push({s:this.stufe,t:[...this.zahlen],j});return j}
 // Prüfung: fünf Tripel, gemischt, darunter immer 2 oder 3 richtige; bevorzugt solche, die knapp daneben liegen
 pruefe(){const z=this.z,n=2+(z()*2|0),w=()=>[0,0,0].map(()=>1+(z()*9|0)),l=[],soll=[...Array(FRAGEN)].map((_,i)=>i<n);for(let i=4;i>0;i--){const j=z()*(i+1)|0;[soll[i],soll[j]]=[soll[j],soll[i]]}
  for(const s of soll){let t;do t=w();while(this.ok(t)!=s||l.some(q=>q+''==t+''));l.push(t)}this.pruef={l,i:0};this.zahlen=[...l[0]]}
 antwort(j){const p=this.pruef;if(this.ok(p.l[p.i])!=j){this.pruef=null;return'falsch'}if(++p.i<FRAGEN){this.zahlen=[...p.l[p.i]];return'weiter'}this.pruef=null;this.stufe++;if(this.fertig)return'ende';this.start();return'stufe'}
 bilanz(){const v=this.verlauf,ja=v.filter(x=>x.j).length;let m=0,k=0;for(const x of v){k=x.j?k+1:0;m=Math.max(m,k)}return{n:v.length,ja,nein:v.length-ja,reihe:m}}
}
