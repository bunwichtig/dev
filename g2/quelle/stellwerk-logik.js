// Gleis 1 bis 3 fassen 1 bis 3 Wagen. Glockenschläge = Wagen. Ein Zug will erst nach zwei weiteren Ankünften wieder los.
const fern=5;
export class Stellwerk{
 constructor(){do{this.folge=Array.from({length:6},()=>1+Math.floor(Math.random()*3));}while(!Stellwerk.plan(this.folge)||new Set(this.folge).size<3||!Stellwerk.tueckisch(this.folge));this.schicht()}
 schicht(){this.i=0;this.gleis=[null,null,null];this.w1=false;this.w2=false;this.aus=false;this.schlaege=0;this.angenommen=false}
 static plan(f){const g=(i,b)=>{if(i==f.length)return[];for(let k=0;k<3;k++)if(k+1>=f[i]&&!(b[k]>i)){const c=[...b];c[k]=i+3;const r=g(i+1,c);if(r)return[k,...r]}return null};return g(0,[0,0,0])}
 static tueckisch(f){const b=[0,0,0];for(let i=0;i<f.length;i++){let k=2;while(k>=0&&(b[k]>i||k+1<f[i]))k--;if(k<0)return true;b[k]=i+3}return false}
 get geist(){return this.i==this.folge.length}get fertig(){return this.i>this.folge.length}get laenge(){return this.geist?fern:this.folge[this.i]}
 get ziel(){return this.w1?(this.w2?2:1):0}
 bereit(k){const z=this.gleis[k];return!!z&&(this.geist||this.i-z.seit>=3)}
 laeute(){if(this.angenommen||this.fertig)return'';this.schlaege++;return'schlag'}
 // nach kurzer Pause auswerten
 pruefe(){if(!this.schlaege)return'';const ok=this.schlaege==this.laenge;this.schlaege=0;this.angenommen=ok;return ok?'ja':'nein'}
 weiche(n){n==1?this.w1=!this.w1:this.w2=!this.w2}
 ausfahrt(){this.aus=!this.aus;const weg=[];if(this.aus)for(let k=0;k<3;k++)if(this.bereit(k)){weg.push(k);this.gleis[k]=null}return weg}
 einfahrt(){if(!this.angenommen)return{r:'gesperrt'};const k=this.ziel,l=this.laenge;
  if(this.gleis[k])return{r:'besetzt',k};
  if(this.geist){if(k==2&&this.aus){this.i++;this.angenommen=false;return{r:'geist',k}}return{r:'lang',k}}
  if(this.aus)return{r:'durch',k};if(l>k+1)return{r:'lang',k};
  this.gleis[k]={l,seit:this.i};this.i++;this.angenommen=false;return{r:'ein',k}}
 // kein passendes Gleis frei und auch keins räumbar
 get fest(){if(this.fertig)return false;if(this.geist)return!!this.gleis[2]&&!this.bereit(2);return![0,1,2].some(k=>k+1>=this.laenge&&(!this.gleis[k]||this.bereit(k)))}
}
