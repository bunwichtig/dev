// Karte 10 x 5, Norden oben. Peilungen zu bekannten Feuern ergeben den Standort, der Strom versetzt jede Fahrt.
import{mische}from'../../g1/quelle/zufall.js';
const rnd=(a,b)=>a+Math.random()*(b-a),G=Math.PI/180;export const norm=w=>((w%360)+360)%360,diff=(a,b)=>Math.abs((a-b+540)%360-180);
export const KENNUNG=['..','...','-.','.-.'];
export class Boot{
 constructor(){let ok=false;while(!ok){const k=mische([0,1,2]);
   this.feuer=[{x:rnd(1.2,2.6),y:rnd(.45,.8)},{x:rnd(5,6.6),y:rnd(4.3,4.6)},{x:rnd(7.6,8.8),y:rnd(.45,.8)}].map((f,i)=>({...f,k:k[i]}));
   this.hafen={x:9.35,y:rnd(2,3.4)};this.baenke=[{x:rnd(3.8,4.6),y:rnd(1.5,2.1),r:.5},{x:rnd(6.6,7.4),y:rnd(2.5,3.2),r:.55}];this.a=rnd(0,6);this.b=rnd(0,6);
   const s=rnd(0,360)*G,m=rnd(.26,.38);this.strom={x:Math.sin(s)*m,y:Math.cos(s)*m};this.pos={x:rnd(1.2,2.4),y:rnd(2,3.8)};this.kursAlt=rnd(0,360);this.fahrten=0;ok=!!this.weg()}}
 tiefe(x=this.pos.x,y=this.pos.y){const b=Math.min(...this.baenke.map(b=>Math.hypot(x-b.x,y-b.y)-b.r));return Math.max(1,Math.round(Math.min(18+7*Math.sin(x*.9+this.a)+6*Math.cos(y*1.3+this.b),2+Math.max(0,b)*14)))}
 peilung(f,p=this.pos){return norm(Math.atan2(f.x-p.x,p.y-f.y)/G)}
 get fremd(){return norm(this.kursAlt+180)}
 probe(p,kurs,n){const N=n*20;let{x,y}=p;for(let i=0;i<N;i++){x+=(Math.sin(kurs*G)+this.strom.x)/20;y+=(-Math.cos(kurs*G)+this.strom.y)/20;if(Math.hypot(x-this.hafen.x,y-this.hafen.y)<.42)return{wo:'hafen',x,y};if(x<.2||x>9.8||y<.2||y>4.8||this.baenke.some(b=>Math.hypot(x-b.x,y-b.y)<b.r))return{wo:'grund',x:p.x,y:p.y}}return{wo:'see',x,y}}
 fahre(kurs,n){const r=this.probe(this.pos,kurs,n);this.pos={x:r.x,y:r.y};this.kursAlt=kurs;this.fahrten++;this.da=r.wo=='hafen';return r.wo}
 weg(){let p=this.pos,w=[];for(let i=0;i<9;i++){let best=null;for(let k=0;k<360;k+=4)for(const n of[3,2,1]){const r=this.probe(p,k,n);if(r.wo=='hafen')return[...w,[k,n]];if(r.wo=='see'){const d=Math.hypot(r.x-this.hafen.x,r.y-this.hafen.y);if(!best||d<best.d)best={d,k,n,r}}}if(!best)return null;w.push([best.k,best.n]);p=best.r}return null}
}
