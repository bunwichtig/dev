// Vier unbeschriftete Knöpfe, jeder rechnet mit der aktuellen Etage. 0 bis 12, der Strom reicht für 7 Fahrten.
import{mische}from'../../g1/quelle/zufall.js';
export const KRAFT=7,F={p3:x=>x+3,p5:x=>x+5,m2:x=>x-2,m4:x=>x-4,mal:x=>x*2,sp:x=>12-x,halb:x=>x%2?-1:x/2,m1:x=>x-1};
export class Fahrstuhl{
 constructor(){for(;;){this.fn=mische(['p3','p5','m2','m4','mal','sp','halb','m1']).slice(0,4);if(!this.fn.some(f=>f[0]=='p')||!this.fn.some(f=>'mal sp'.includes(f)))continue;
   const z=[];let p=0,ok=true;for(let i=0;i<3&&ok;i++){const w=this.weite(p,12),k=Object.keys(w).map(Number).filter(e=>w[e]>=(i?3:2)&&w[e]<=5&&!z.includes(e)&&this.weite(0,12)[e]<=KRAFT);if(!k.length)ok=false;else z.push(p=mische(k)[0])}
   if(!ok)continue;const a=this.weite(p,13)[13],c=this.weite(0,13)[13];if(!(a>=2&&a<=6&&c<=KRAFT))continue;this.ziele=[...z,13];break}
  this.etage=0;this.i=0;this.kraft=KRAFT}
 weite(von,max){const w={[von]:0},q=[von];while(q.length){const x=q.shift();for(const f of this.fn){const y=F[f](x);if(y>=0&&y<=max&&y!=x&&w[y]===undefined&&(y<13||max==13)){w[y]=w[x]+1;if(y<13)q.push(y)}}}return w}
 get max(){return this.i<3?12:13}get ziel(){return this.ziele[this.i]}get fertig(){return this.i>3}
 druecke(n){if(this.fertig)return{r:''};const y=F[this.fn[n]](this.etage),von=this.etage;if(y<0||y>this.max||y==von)return{r:'klemmt',von};this.etage=y;this.kraft--;
  if(y==this.ziel){this.i++;this.kraft=KRAFT;return{r:this.fertig?'ende':'ziel',von,y}}
  if(!this.kraft){this.etage=0;this.kraft=KRAFT;return{r:'leer',von,y}}return{r:'fahrt',von,y}}
}
