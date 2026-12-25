let c,out,hum,noise,pfeif,bus;export let an=true;
export function init(){if(c){if(c.state!='running')c.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;c=new AC();out=c.createGain();out.gain.value=an?.8:0;
 const k=c.createDynamicsCompressor();out.connect(k);k.connect(c.destination);
 bus=c.createBiquadFilter();bus.type='bandpass';bus.frequency.value=1100;bus.Q.value=.5;bus.connect(out); // kleiner Lautsprecher
 const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;init.buf=buf;
 const g=(v,z)=>{const x=c.createGain();x.gain.value=v;x.connect(z);return x};
 hum=g(0,out);for(const[f,t,v]of[[50,'sine',.5],[100,'triangle',.25],[150,'sawtooth',.04]]){const o=c.createOscillator();o.type=t;o.frequency.value=f;o.connect(g(v,hum));o.start()}
 noise=g(0,bus);const n=c.createBufferSource();n.buffer=buf;n.loop=true;n.connect(noise);n.start();
 pfeif=g(0,bus);const p=c.createOscillator();p.connect(pfeif);p.start();pfeif.o=p}
export function stumm(){an=!an;if(out)out.gain.setTargetAtTime(an?.8:0,c.currentTime,.03);return an}
export function pegel(h,n,p,f){if(!c)return;const t=c.currentTime;hum.gain.setTargetAtTime(h,t,.1);noise.gain.setTargetAtTime(n,t,.05);pfeif.gain.setTargetAtTime(p,t,.05);pfeif.o.frequency.setTargetAtTime(f,t,.03)}
export function ton(f,l=.2,v=.4,typ='square'){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.setValueAtTime(v,t+l-.03);g.gain.linearRampToValueAtTime(0,t+l);o.connect(g);g.connect(bus);o.start(t);o.stop(t+l+.02)}
function stoss(l,f,q,v,typ='bandpass'){if(!c)return;const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=init.buf;b.type=typ;b.frequency.value=f*(.92+Math.random()*.16);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+l);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+l)}
function plopp(f,l,v){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.4,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+l);o.connect(g);g.connect(out);o.start();o.stop(t+l)}
export const klick=()=>{stoss(.035,2600,2,1.1);plopp(210,.05,.35)},raste=()=>stoss(.018,3600,3,.5),taste=()=>{stoss(.03,1500,1.5,.9);plopp(130,.07,.4)},
 haupt=()=>{stoss(.07,900,1,1.6);plopp(90,.16,.9)},knall=()=>{stoss(.5,500,.4,2.5,'lowpass');stoss(.12,5000,.7,1.5);plopp(120,.4,1.3)},
 herz=()=>{plopp(62,.2,.9);setTimeout(()=>plopp(52,.24,.7),210)};
export const pfeife=(f,l=.32,v=.5)=>{if(!c)return;const t=c.currentTime,o=c.createOscillator(),h=c.createOscillator(),g=c.createGain(),h2=c.createGain(),vi=c.createOscillator(),vg=c.createGain();o.frequency.value=f;h.frequency.value=f*2;h2.gain.value=.18;vi.frequency.value=9;vg.gain.value=f*.012;vi.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v*.8,t+l-.08);g.gain.linearRampToValueAtTime(0,t+l);o.connect(g);h.connect(h2);h2.connect(g);g.connect(out);for(const x of[o,h,vi]){x.start(t);x.stop(t+l+.02)}},
 riegel=()=>{stoss(.12,700,1,2);plopp(150,.2,1);setTimeout(()=>{stoss(.05,1900,2,1.2);plopp(95,.25,.9)},130)},tick=v=>stoss(.014,4200,4,.25+v),knarren=()=>{for(let i=0;i<9;i++)setTimeout(()=>stoss(.09,240+i*30,9,1.6),i*95)},
 glocke=(f=880,v=.3)=>{if(!c)return;for(const[m,a]of[[1,1],[2.76,.45],[5.4,.2]]){const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.value=f*m;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0004,t+1.5/m**.4);o.connect(g);g.connect(out);o.start(t);o.stop(t+1.6)}},
 nein=()=>{plopp(170,.18,.7);setTimeout(()=>plopp(125,.25,.7),150)};

export const zuenden=()=>{stoss(.45,3200,.6,.9);setTimeout(()=>stoss(.6,700,.5,.35),160)};

export const tief=(f=70,l=1.6,v=.5)=>{if(!c)return;for(const m of[1,1.5]){const o=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter(),t=c.currentTime;o.type='sawtooth';o.frequency.value=f*m;b.type='lowpass';b.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.5,t+.15);g.gain.setValueAtTime(v*.5,t+l-.4);g.gain.linearRampToValueAtTime(0,t+l);o.connect(b);b.connect(g);g.connect(out);o.start(t);o.stop(t+l)}},
 platsch=()=>{stoss(.35,900,.7,.9,'lowpass');stoss(.6,2400,.6,.3)},krach=()=>{stoss(.7,320,.5,2.2,'lowpass');stoss(.3,1500,.8,.7);plopp(80,.4,.9)},klopf=()=>{for(const i of[0,1,2])setTimeout(()=>plopp(150,.09,.8),i*190)};
let wd;export const wind=(v,f=500)=>{if(!c)return;if(!wd){const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=init.buf;s.loop=true;b.type='bandpass';b.Q.value=.8;g.gain.value=0;s.connect(b);b.connect(g);g.connect(out);s.start();wd={b,g}}wd.g.gain.setTargetAtTime(v,c.currentTime,.3);wd.b.frequency.setTargetAtTime(f,c.currentTime,.4)};
