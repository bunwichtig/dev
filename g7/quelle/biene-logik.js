// Bienentanz: Winkel zur Senkrechten = Winkel der Blume zur Sonne, Zahl der Schwänzelbewegungen = Entfernung (1 bis 3).
// Winkel in Achtelkreisen, im Uhrzeigersinn von oben.
export const SCHAU=2,RATEN=4,TANZEN=2;
export class Biene{
 constructor(z=Math.random){this.z=z;this.n=0;const pl=[];for(let w=0;w<8;w++)for(let r=1;r<4;r++)pl.push([w,r]);for(let i=23;i>0;i--){const j=z()*(i+1)|0;[pl[i],pl[j]]=[pl[j],pl[i]]}this.blumen=pl.slice(0,12);this.ziel=-1;this.sonne=z()*8|0;this.weiter()}
 get phase(){return this.n<=SCHAU?'schau':this.n<=SCHAU+RATEN?'raten':this.n<=SCHAU+RATEN+TANZEN?'tanzen':'ende'}
 weiter(){this.n++;const z=this.z,alt=this.ziel,as=this.sonne;if(this.phase=='ende')return;do this.sonne=z()*8|0;while(this.sonne==as||this.sonne==0);
  if(this.n==2)this.ziel=alt; // dieselbe Blume, andere Sonne: der Tanz dreht sich mit
  else do this.ziel=z()*12|0;while(this.ziel==alt||this.phase=='raten'&&!this.falle(this.ziel));this.w=0;this.r=1}
 // Bei Rätseln soll auch dort etwas stehen, wo man ohne Sonne hinflöge
 falle(i){const[w,r]=this.blumen[i],o=(w-this.sonne+8)%8;return this.blumen.some(([a,b])=>a==o&&b==r&&a!=w)||this.z()<.02}
 get tanz(){const[w,r]=this.blumen[this.ziel];return[(w-this.sonne+8)%8,r]}
 tippe(i){return i==this.ziel}
 tanze(w,r){const a=(w+this.sonne)%8,i=this.blumen.findIndex(b=>b[0]==a&&b[1]==r);return{w:a,r,i,ok:i==this.ziel}}
}
