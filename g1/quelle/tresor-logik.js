// Reine Regeln, ohne Grafik. Alles zufällig, aber immer lösbar.
import{mische}from'./zufall.js';
export class Tresor{
 constructor(){
  // 1. Zahlenrad: drei Stellen nacheinander, Zeiger zeigt die Nähe
  this.ziele=[];while(this.ziele.length<3){const z=Math.floor(Math.random()*60)/60,vor=this.ziele.at(-1)??0;if(Tresor.abstand(z,vor)>.17)this.ziele.push(z)}
  this.rad=0;this.stelle=0;this.halt=0;
  // 2. Walzen: Zeichen mit n Punkten gehört auf die Walze mit n Punkten
  this.loesung=mische([0,1,2,3,4,5]).slice(0,4);this.walzen=this.loesung.map(l=>(l+1+Math.floor(Math.random()*5))%6);
  // 3. Hebel: jeder schaltet seine Lampe und die Nachbarn. Start entsteht rückwärts aus der Lösung.
  this.lampen=Array(5).fill(true);const h=mische([0,1,2,3,4]).slice(0,2);h.forEach(i=>this.hebel(i,true));if(this.lampen.every(Boolean))this.hebel(2,true)}
 static abstand(a,b){const d=Math.abs(a-b)%1;return Math.min(d,1-d)}
 drehe(d){if(!this.radFertig)this.rad=((this.rad+d)%1+1)%1}
 naehe(){return this.radFertig?0:Math.max(0,1-Tresor.abstand(this.rad,this.ziele[this.stelle])/.5)}
 get trifft(){return!this.radFertig&&Tresor.abstand(this.rad,this.ziele[this.stelle])<.014}
 warte(dt){if(!this.trifft){this.halt=0;return false}this.halt+=dt;if(this.halt<.55)return false;this.halt=0;this.stelle++;return true}
 walze(i){if(!this.walzenFertig)this.walzen[i]=(this.walzen[i]+1)%6}
 hebel(i,immer){if(this.hebelFertig&&!immer)return;for(const j of[i-1,i,i+1])if(j>=0&&j<5)this.lampen[j]=!this.lampen[j]}
 get radFertig(){return this.stelle>2}get walzenFertig(){return this.walzen.every((w,i)=>w==this.loesung[i])}get hebelFertig(){return this.lampen.every(Boolean)}
 get offen(){return this.radFertig&&this.walzenFertig&&this.hebelFertig}
}
