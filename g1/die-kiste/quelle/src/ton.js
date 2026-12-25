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

export const zuenden=()=>{stoss(.45,3200,.6,.9);setTimeout(()=>stoss(.6,700,.5,.35),160)};
