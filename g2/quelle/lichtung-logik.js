// Tag: Stein antippen, wenn der Schatten des Pfahls auf ihm liegt, Reihenfolge = Zahl der Pilze.
// Nacht: der Bach fließt rückwärts, also rückwärts. Bereit ist der Stein mit den Glühwürmchen.
import{mische}from'../../g1/quelle/zufall.js';
export const WINKEL=[-62,-31,0,31,62];
export class Lichtung{
 constructor(){this.pilze=mische([1,2,3,4,5]);do this.wuermer=mische([0,1,2,3,4]);while(this.wuermer.filter((w,i)=>w==i).length>1);this.t=.5;this.nacht=false;this.da=0;this.fertig=false}
 get winkel(){return -78+156*this.t}
 get schatten(){return WINKEL.findIndex(w=>Math.abs(w-this.winkel)<8)}
 get schwarm(){return this.wuermer[Math.min(4,Math.floor(this.t*5))]}
 get bereit(){return this.nacht?this.schwarm:this.schatten}
 get soll(){return this.pilze.indexOf(this.nacht?5-this.da:this.da+1)}
 tippe(i){if(this.fertig)return'';if(i!=this.soll||i!=this.bereit){this.da=Math.max(0,this.da-1);return'falsch'}this.da++;if(this.da<5)return'gut';if(this.nacht){this.fertig=true;return'ende'}this.nacht=true;this.da=0;return'nacht'}
}
