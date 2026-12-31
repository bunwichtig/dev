import{Waage as A}from'../../../g2/quelle/waage-logik.js';
export const RUNDEN=globalThis.LEVEL?.p?.runden||[{n:3,w:1,leicht:false}];
export class Waage extends A{get R(){return RUNDEN[Math.min(this.runde,RUNDEN.length-1)]}get fertig(){return this.runde>=RUNDEN.length}wiege(){const r=super.wiege();if(typeof r=='number')globalThis.ZUG?.();return r}}
