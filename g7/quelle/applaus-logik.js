// Der Applaus: Jeder klatscht erst, wenn genug von denen klatschen, die er sieht: links, rechts und die drei im Rang darunter. Wer über ihm sitzt, zählt nicht. Reihe 0 ist der unterste Rang.
export const AKTE=[{b:3,h:2,s:[0,1,1,2,2,3]},{b:3,h:3,s:[0,1,1,2,2,2,3,3,3]},{b:4,h:3,s:[0,1,1,1,2,2,2,2,3,3,3,3]}];
export const nachbarn=(i,b)=>{const x=i%b,y=i/b|0,r=[];if(x)r.push(i-1);if(x<b-1)r.push(i+1);if(y)for(const d of[-1,0,1])if(x+d>=0&&x+d<b)r.push(i-b+d);return r};
export function lauf(p,b,h){const an=p.map(s=>s==0),w=[an.map((a,i)=>a?i:-1).filter(i=>i>=0)];for(;;){const neu=p.map((s,i)=>!an[i]&&nachbarn(i,b,h).filter(j=>an[j]).length>=s?i:-1).filter(i=>i>=0);if(!neu.length)break;neu.forEach(i=>an[i]=true);w.push(neu)}return{an,w,n:an.filter(Boolean).length}}
export class Applaus{
 constructor(z=Math.random){this.z=z;this.akt=0;this.setze()}
 setze(){const a=this.a=AKTE[this.akt],n=a.s.length;do{this.p=[...a.s];for(let i=n-1;i>0;i--){const j=this.z()*(i+1)|0;[this.p[i],this.p[j]]=[this.p[j],this.p[i]]}}while(this.lauf().n>n*.6)}
 lauf(){return lauf(this.p,this.a.b,this.a.h)}
 tausche(i,j){[this.p[i],this.p[j]]=[this.p[j],this.p[i]]}
 weiter(){if(this.akt==2)return false;this.akt++;this.setze();return true}
}
