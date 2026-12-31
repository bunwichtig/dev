// Der Teich: fünf Leute, acht Tage bis zum Winter. Jeder nimmt 0 bis 4 Fische. Was übrig bleibt, vermehrt sich.
// 0 = du. 1 macht dir nach (Vortag). 2 richtet sich nach der Mehrheit (Median Vortag). 3 will vorn liegen. 4 schaut nur auf den Teich.
export const TAGE=8,VOLL=30,BRAUCH=12;
export class Teich{
 constructor(){this.s=VOLL;this.tag=0;this.hat=[0,0,0,0,0];this.gestern=[2,2,2,2,2]}
 wunsch(k){const g=this.gestern,h=this.hat;if(k==1)return g[0];if(k==2)return[...g].sort((a,b)=>a-b)[2];if(k==3)return Math.max(...h.filter((_,i)=>i!=3))>=h[3]?3:1;return this.s>=22?2:1}
 nimm(n){const w=[n,1,2,3,4].map((x,i)=>i?this.wunsch(i):x),f=[0,0,0,0,0];let s=this.s;for(let r=0;r<4;r++)for(let i=0;i<5;i++)if(f[i]<w[i]&&s>0){f[i]++;s--}f.forEach((x,i)=>this.hat[i]+=x);this.gestern=f;const rest=s,neu=Math.min(VOLL-rest,Math.floor(rest/2.5));this.s=rest+neu;this.tag++;return{f,w,rest,neu}}
 get ende(){if(this.tag<TAGE&&this.s>0)return null;const satt=this.hat.map(h=>h>=BRAUCH);return this.s<12?'leer':satt.every(Boolean)?'alle':satt[0]?'du':'andere'}
}
