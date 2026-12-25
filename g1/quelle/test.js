// Prüft die Regeln: jede Zufallsstellung muss lösbar sein und nie schon gelöst starten.
import{Tresor}from'./tresor-logik.js';import{Vogel}from'./vogel-logik.js';import a from'assert';
let max=0;for(let n=0;n<20000;n++){const t=new Tresor();a(!t.radFertig&&!t.walzenFertig&&!t.hebelFertig);
 a.equal(new Set(t.loesung).size,4);t.walzen.forEach((w,i)=>a.notEqual(w,t.loesung[i]));
 for(const z of t.ziele){a(Tresor.abstand(t.rad,z)>.014);let r=0;while(!t.trifft){const v=t.naehe();t.drehe(1/60);if(t.naehe()<v&&!t.trifft&&r==0){r=1;t.drehe(-2/60);while(!t.trifft)t.drehe(-1/60)}}a(t.warte(.6))}a(t.radFertig);
 let best=9;for(let m=0;m<32;m++){const l=[...t.lampen];let k=0;for(let i=0;i<5;i++)if(m>>i&1){k++;for(const j of[i-1,i,i+1])if(j>=0&&j<5)l[j]=!l[j]}if(l.every(Boolean)&&k<best){best=k;t.m=m}}a(best<9);max=Math.max(max,best);for(let i=0;i<5;i++)if(t.m>>i&1)t.hebel(i);
 t.loesung.forEach((l,i)=>{while(t.walzen[i]!=l)t.walze(i)});a(t.offen);
 const v=new Vogel();a.equal(v.spiele((v.soll[0]+1)%5),'falsch');while(!v.fertig){const s=[...v.soll];s.forEach((x,i)=>a.equal(v.spiele(x),i==s.length-1?'stufe':'gut'))}}
console.log('20000 Spiele lösbar, Hebel höchstens',max,'Züge');
