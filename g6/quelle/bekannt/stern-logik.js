import{Stern as A,ZEIT,RAD,NAECHTE,TAU}from'../../../g2/quelle/stern-logik.js';export{ZEIT,RAD,NAECHTE,TAU};
export class Stern extends A{constructor(){super();const p=globalThis.LEVEL?.p;if(p){this.ph=[...p.ph];this.rad=[...p.rad];this.mp=p.ph.map((x,i)=>x+p.versatz[i])}this.auto=0}
 stelle(i,w){if(!this.auto&&this.zu!=i){this.zu=i;globalThis.ZUG?.()}super.stelle(i,w)}tausche(i,j){globalThis.ZUG?.();this.zu=-1;this.auto=1;super.tausche(i,j);this.auto=0}}
