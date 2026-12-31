import{Fahrstuhl as A,KRAFT,F}from'../../../g2/quelle/fahrstuhl-logik.js';Object.assign(F,{p2:x=>x+2,p4:x=>x+4,p7:x=>x+7,m3:x=>x-3,m5:x=>x-5,drittel:x=>x%3?-1:x/3,mal3:x=>x*3});export{KRAFT,F};
export class Fahrstuhl extends A{constructor(){super();const p=globalThis.LEVEL?.p;if(p){this.fn=[...p.fn];this.ziele=[...p.ziele]}}druecke(n){globalThis.ZUG?.();return super.druecke(n)}}
