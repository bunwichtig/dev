// Sternwarte: vier Jupitermonde mit echten Umlaufzeiten (Tage) und echten Bahnradien (in Jupiterradien).
export const ZEIT=[1.769,3.551,7.155,16.689],RAD=[5.9,9.4,15,26.3],NAECHTE=20,TOL=.2,TAU=Math.PI*2;
const winkel=x=>{x=(x%TAU+TAU)%TAU;return x>Math.PI?x-TAU:x};
export class Stern{
 constructor(z=Math.random){this.ph=ZEIT.map(()=>z()*TAU);this.t=0;do{this.rad=[0,1,2,3];for(let i=3;i>0;i--){const j=z()*(i+1)|0;[this.rad[i],this.rad[j]]=[this.rad[j],this.rad[i]]}}while(this.rad.some((g,i)=>g==i));this.mp=ZEIT.map((_,i)=>i*1.57)}
 echt(i,t=this.t){return this.ph[i]+TAU*t/ZEIT[i]}          // Winkel am Himmel; 0 = vor Jupiter, wächst nach rechts
 modell(i,t=this.t){return this.mp[i]+TAU*t/ZEIT[this.rad[i]]}
 static x(i,w){return RAD[i]*Math.sin(w)} static hinten(i,w){return Math.abs(RAD[i]*Math.sin(w))<1&&Math.cos(w)<0}
 stelle(i,w){this.mp[i]=w-TAU*this.t/ZEIT[this.rad[i]]}
 tausche(i,j){const a=this.modell(i),b=this.modell(j);[this.rad[i],this.rad[j]]=[this.rad[j],this.rad[i]];this.stelle(i,a);this.stelle(j,b)}
 passt(i,t=this.t){return Math.abs(Stern.x(i,this.echt(i,t))-Stern.x(i,this.modell(i,t)))<RAD[i]*TOL}
 richtig(i){return this.rad[i]==i&&Math.abs(winkel(this.mp[i]-this.ph[i]))<TOL}
 get fertig(){return[0,1,2,3].every(i=>this.richtig(i))}
}
