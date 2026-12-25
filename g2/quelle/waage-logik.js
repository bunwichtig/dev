// Eine Kugel ist anders. Die Waage ist gemein: Sie zeigt immer das Ergebnis, das am meisten offen lässt. Glück hilft nicht.
export const RUNDEN=[{n:3,w:1,leicht:false},{n:9,w:2,leicht:false},{n:12,w:3,leicht:true}];
export class Waage{
 constructor(){this.runde=0;this.neu()}
 get R(){return RUNDEN[this.runde]}get fertig(){return this.runde>=RUNDEN.length}
 neu(){const{n,w,leicht}=this.R;this.ort=Array(n).fill(0);this.rest=w;this.liste=[];this.offen=[];for(let i=0;i<n;i++){this.offen.push([i,1]);if(leicht)this.offen.push([i,-1])}} // ort: 0 Regal, -1 links, 1 rechts
 wiege(){const l=[],r=[];this.ort.forEach((o,i)=>o<0?l.push(i):o>0&&r.push(i));if(!l.length||l.length!=r.length)return'ungleich';if(!this.rest)return'leer';
  const g={'-1':[],0:[],1:[]};for(const m of this.offen){const[i,s]=m;g[l.includes(i)?-s:r.includes(i)?s:0].push(m)}
  const wert=a=>a.length+(new Set(a.map(m=>m[0])).size>1?.5:0),k=[-1,1,0].sort((a,b)=>wert(g[b])-wert(g[a])||Math.random()-.5)[0];this.offen=g[k];this.rest--;this.liste.push({l,r,k});return k}
 antworte(i){const s=new Set(this.offen.map(m=>m[0]));if(s.size==1&&s.has(i)){this.runde++;if(!this.fertig)this.neu();return this.fertig?'ende':'richtig'}const falsch=[...s].find(x=>x!=i);this.neu();return{falsch}}
}
