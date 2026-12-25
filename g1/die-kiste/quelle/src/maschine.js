// Die Maschine: 16 Byte Speicher, ein Register A. Befehl = 3 Bit Code + 5 Bit Wert.
// 000 Halt | 001 A=n | 010 A+=n | 011 A<<=n | 100 Ton n | 101 Sprung n | 110 A senden | 111 A-=1, solange A>0 Sprung n
export const ROM=[0b00100001,0b11000000,0b01100001,0b11000000,0b01100001,0b11000000,0b01100001,0b11000000,0,
 0b00111100,0b01000010,0b10011001,0b10011001,0b01000010,0b00111100,0];
export class Maschine{
 constructor(){this.reset()}
 reset(){this.mem=[...ROM];this.a=0;this.pc=0;this.laeuft=false;this.gesendet=[]}
 start(){this.a=0;this.pc=0;this.gesendet=[];this.laeuft=true}
 schritt(){
  if(this.pc>15){this.laeuft=false;return{}}
  const b=this.mem[this.pc],op=b>>5,n=b&31,zeile=this.pc++;let r={zeile};
  if(op==0){this.laeuft=false;r.halt=true}
  if(op==1)this.a=n;if(op==2)this.a=this.a+n&255;if(op==3)this.a=n>7?0:this.a<<n&255;
  if(op==4)r.ton=n;if(op==5)this.pc=n&15;
  if(op==6){this.gesendet.push(this.a);if(this.gesendet.length>32)this.gesendet.shift();r.sende=this.a}
  if(op==7){this.a=this.a-1&255;if(this.a)this.pc=n&15}
  return r}
 get geloest(){return this.gesendet.slice(-4).join()=='16,32,64,128'}
}
