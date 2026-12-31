import{Applaus as A,nachbarn,lauf}from'../../../g2/quelle/applaus-logik.js';export{nachbarn,lauf};
export class Applaus extends A{constructor(){super();this.akt=2;this.setze()}setze(){const p=globalThis.LEVEL?.p;if(!p||this.akt!=2)return super.setze();this.a={b:p.b,h:p.h,s:p.start};this.p=[...p.start]}tausche(i,j){globalThis.ZUG?.();super.tausche(i,j)}}
