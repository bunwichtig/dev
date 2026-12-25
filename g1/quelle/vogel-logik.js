// Der Vogel singt vor, man spielt nach (3, 4, 5 Töne). Danach zählt die Tafel: Höhe = Taste, links nach rechts.
const ton=()=>Math.floor(Math.random()*5);
const lied=n=>{const r=[ton()];while(r.length<n){const t=ton();if(t!=r.at(-1))r.push(t)}return r};
export class Vogel{
 constructor(){const l=lied(5);this.lieder=[l.slice(0,3),l.slice(0,4),l];do this.tafel=lied(6);while(this.tafel.slice(0,5).join()==l.join());this.stufe=0;this.da=0}
 get soll(){return this.stufe<3?this.lieder[this.stufe]:this.tafel}get fertig(){return this.stufe>3}
 // 'gut' = weiter, 'stufe' = Lied fertig, 'falsch' = von vorn
 spiele(t){if(this.fertig)return'gut';if(this.soll[this.da]!=t){this.da=0;return'falsch'}this.da++;if(this.da<this.soll.length)return'gut';this.da=0;this.stufe++;return'stufe'}
}
