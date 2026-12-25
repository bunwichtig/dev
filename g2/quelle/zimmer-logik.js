// Zehn Minuten (60 s) in Schleife. Was verstellt ist, bleibt verstellt.
export const DAUER=60,WIND=[14,24],LICHT=[28,43],KLINGEL=[45,56];
const drin=(t,[a,b])=>t>=a&&t<b;
export class Zimmer{
 constructor(){this.t=0;this.runde=0;this.lampe=true;this.fenster=false;this.vorhang=false;/* false = zu */this.radio=true;this.bildAb=false;this.gesehen=false;
  do this.ziffern=[0,0,0].map(()=>Math.floor(Math.random()*10));while(this.ziffern.join('')=='000');this.wahl=[0,0,0];this.frei=false;this.raus=false}
 get wind(){return drin(this.t,WIND)}get nachbar(){return drin(this.t,LICHT)}get klingelt(){return drin(this.t,KLINGEL)&&!this.frei}
 get strahl(){return this.nachbar&&this.bildAb&&!this.lampe&&!this.vorhang}
 tick(dt){if(this.raus)return[];const e=[],w=this.wind,k=this.klingelt,n=this.nachbar;this.t+=dt;if(this.t>=DAUER){this.t-=DAUER;this.runde++;e.push('neu')}
  if(!w&&this.wind)e.push('wind');if(!k&&this.klingelt)e.push('klingel');if(!n&&this.nachbar)e.push('nachbar');
  if(this.wind&&this.fenster&&this.vorhang&&!this.bildAb&&this.t>WIND[0]+1.5){this.bildAb=true;e.push('bild')}if(this.strahl)this.gesehen=true;return e}
 dreh(i){this.wahl[i]=(this.wahl[i]+1)%10}
 hoerer(){if(this.frei)return'tot';if(!this.klingelt)return'still';if(this.wahl.join()!=this.ziffern.join())return'falsch';this.frei=true;return'frei'}
 tuer(){if(!this.frei)return'zu';if(this.fenster)return'zug';this.raus=true;return'raus'}
}
