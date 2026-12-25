// Fünf Pflanzen, fünf Plätze, eine Lampe. Jede will Licht (nah/fern), Wasser 0 bis 2 und hat eine Meinung zu einer anderen.
import{mische}from'../../g1/quelle/zufall.js';
const PERM=(a=>{const r=[],f=(p,q)=>{q.length||r.push(p);q.forEach((x,i)=>f([...p,x],q.filter((_,j)=>j!=i)))};f([],a);return r})([0,1,2,3,4]);
export class Garten{
 constructor(){for(;;){const s=mische([0,1,2,3,4]),l=Math.floor(Math.random()*5),ort=i=>s.indexOf(i);
   this.wunsch=[0,1,2,3,4].map(i=>{const nb=[0,1,2,3,4].filter(j=>j!=i&&Math.abs(ort(i)-ort(j))==1),fr=[0,1,2,3,4].filter(j=>j!=i&&!nb.includes(j)),mag=i%2==0;return{nah:Math.abs(ort(i)-l)<=1,wasser:Math.floor(Math.random()*3),mag,wen:mische(mag?nb:fr)[0]}});
   const n=this.loesungen();if(n.length<=6){this.loesung={platz:s,lampe:l};break}}
  do{this.platz=mische([0,1,2,3,4]);this.lampe=Math.floor(Math.random()*5);this.wasser=this.wunsch.map(w=>(w.wasser+1+Math.floor(Math.random()*2))%3)}while([0,1,2,3,4].filter(i=>this.raum(i)).length>1)}
 loesungen(){const r=[];for(const p of PERM)for(let l=0;l<5;l++)if([0,1,2,3,4].every(i=>this.raum(i,p,l)))r.push([p,l]);return r}
 licht(i,p=this.platz,l=this.lampe){return(Math.abs(p.indexOf(i)-l)<=1)==this.wunsch[i].nah}
 nachbar(i,p=this.platz){const w=this.wunsch[i];return(Math.abs(p.indexOf(i)-p.indexOf(w.wen))==1)==w.mag}
 raum(i,p,l){return this.licht(i,p,l)&&this.nachbar(i,p)}
 durst(i){return this.wunsch[i].wasser-this.wasser[i]}
 blueht(i){return this.raum(i)&&!this.durst(i)}
 tausche(a,b){[this.platz[a],this.platz[b]]=[this.platz[b],this.platz[a]]}
 giesse(i){this.wasser[i]=(this.wasser[i]+1)%3}
 get fertig(){return[0,1,2,3,4].every(i=>this.blueht(i))}
}
