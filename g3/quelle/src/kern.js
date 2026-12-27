// Spielkern: reine Simulation ohne Grafik. Zeit in Tagen, ein Jahr hat 12 Tage.
import{BAU,WELTEN,REGELN,WAHR,GESETZE,FUNDE,NAMEN}from'./daten.js';
import{MECH}from'./mechanik.js';
export const N=36,JAHR=12,ZEITEN=['Frühling','Sommer','Herbst','Winter'],DT=1/400;
export const SCHICHTEN=['h','fest','baum','fels','torf','wild','pfad','locker','tau','eis'];
export const kl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
export function wuerfel(S){let t=S.rng=S.rng+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
export const zahl=(S,a,b)=>a+wuerfel(S)*(b-a),wahl=(S,a)=>a[wuerfel(S)*a.length|0];
const hash=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function rausch(x,y,s,o=3){let v=0,a=.5,su=0;for(let k=0;k<o;k++){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g);v+=a*mix(mix(hash(i,j,s+k),hash(i+1,j,s+k),u),mix(hash(i,j+1,s+k),hash(i+1,j+1,s+k),u),w);su+=a;a*=.5;x*=2.03;y*=2.03}return v/su}
export const I=(x,y)=>y*N+x,drin=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
export const jz=S=>Math.floor(S.t%JAHR/3),jahr=S=>Math.floor(S.t/JAHR)+1,stunde=S=>S.t%1*24,nacht=S=>{const h=stunde(S);return h<5.5||h>19.5};
export const wasser=(S,i)=>S.h[i]<0&&S.eis[i]<.15;
export const mitte=b=>[b.x+b.g/2,b.y+b.g/2];
export const kacheln=(b,rand=0)=>{const a=[];for(let y=b.y-rand;y<b.y+b.g+rand;y++)for(let x=b.x-rand;x<b.x+b.g+rand;x++)if(drin(x,y))a.push(I(x,y));return a};
export const finde=(S,id)=>S._b.get(id);
export const fertig=b=>b.bau>=1&&!b.ruine;
export const hat=(S,k)=>S.c.baum&&S.c.baum.includes(k);
export function sag(S,text,art='info',ort){S.log.unshift({t:S.t,text,art});if(S.log.length>60)S.log.pop();S._neu.push({text,art,ort})}
export const mechs=S=>WELTEN[S.c.welt].mech;
export const mech=(S,m)=>mechs(S).includes(m);
// Stärke einer Mechanik an einer Kachel (nur in Welt 5 kleiner als 1)
export function K(S,m,i){if(!mech(S,m))return 0;if(S.c.welt!='grund')return 1;const v=S.c.variante;
 if(v=='alles')return .65;if(v=='kreis')return{lehen:0,berg:1,moor:2,winter:3}[m]==jz(S)?1:.2;
 if(m=='lehen'||i===undefined)return 1;const x=i%N,y=i/N|0;return(m=='berg'?x>=N/2&&y<N/2:m=='winter'?x<N/2&&y<N/2:x<N/2&&y>=N/2)?1:0}

// Regeln und Notizbuch
export function beob(S,id,n=1){const r=REGELN[id];if(!r||(r.m!='alle'&&!mech(S,r.m)))return;const e=S.regeln[id]||(S.regeln[id]={n:0});if(e.ok)return;const alt=e.n;e.n+=n;
 if(e.n>=r.n){e.ok=1;S.letzte=S.t;sag(S,(S.kipp[id]&&r.kipp)||r.text,'regel');wahrheit(S)}else if(alt<1&&e.n>=1){S.letzte=S.t;sag(S,r.ahn,'ahnung')}}
function wahrheit(S){for(const m of mechs(S)){if(S.wahr[m])continue;const alle=Object.entries(REGELN).filter(([,r])=>r.m==m),ok=alle.filter(([k])=>S.regeln[k]&&S.regeln[k].ok);
  if(ok.some(([,r])=>r.geheim)&&ok.length>=4){S.wahr[m]=1;S._karte.push(m)}}
 if(S.c.welt=='grund'&&!S.wahr.grund&&Object.entries(REGELN).filter(([,r])=>r.geheim).every(([k])=>S.regeln[k]&&S.regeln[k].ok)){S.wahr.grund=1;S._karte.push('grund')}}

export function mods(S){const m={arbeit:1,essen:[.8,.88][S.c.stufe-1]||1,heiz:[.85,.92][S.c.stufe-1]||1,holz:1,laune:0,zuzug:1,faul:1,sink:[.65,.8][S.c.stufe-1]||1,bau:1,kosten:1,wald:1,dieb:0,frieden:0,sammeln:1};
 if(hat(S,'v2'))m.sammeln=1.15;if(hat(S,'v3')){m.faul=.5;m.essen*=.92}if(hat(S,'b1'))m.kosten=.85;if(hat(S,'b2'))m.sink*=.8;if(hat(S,'b3'))m.bau=1.5;if(hat(S,'m2'))m.laune+=8;
 const dazu=e=>{for(const k in e)if(k=='laune'||k=='dieb'||k=='frieden')m[k]+=e[k];else m[k]*=e[k]};
 for(const f of S.funde)dazu({[FUNDE[f][1]]:FUNDE[f][2]});
 for(const g of S.gesetze)if(g.les>=0)dazu(GESETZE[g.k][1][g.les][1]);
 const n=S.gesetze.length;m.laune-=1.6*n**1.5*(n?1:0);
 if(S.b.some(b=>b.typ=='werk'&&fertig(b)&&b.arb.length))m.arbeit*=1.1;
 S.mods=m}

export function neu(c){const S={v:1,c,t:.27,rng:(c.seed|0)||1,id:1,res:{holz:50,stein:12,torf:24,essen:66},b:[],l:[],log:[],_neu:[],_karte:[],regeln:{},kipp:{},wahr:{},funde:[],gesetze:[],schwere:[1,1,1],schuld:0,flussAb:.27,versunken:[],zug:0,brand:0,brandAlt:[],glut:1,wetter:null,temp:5,letzte:0,warn:[],tote:0,hoch:0,statistik:{}};
 for(const k of SCHICHTEN)S[k]=new Float32Array(N*N);S.bau=new Int16Array(N*N);S._b=new Map();mods(S);
 gelaende(S);const m=N/2-1;let[fx,fy]=S.start||[m,m];
 const setz=(typ,x,y)=>{const b=roh(S,typ,x,y);b.bau=1;return b};
 for(const i of kacheln({x:fx-3,y:fy-3,g:8})){S.baum[i]=0;if(S.h[i]<.25&&S.eis[i]<.5)S.h[i]=.25;S.fest[i]=Math.max(S.fest[i],.62)}
 if(mech(S,'berg'))eben(S,fx-3,fy-3,8);
 setz('feuer',fx,fy);setz('haus',fx-3,fy);setz('haus',fx+1,fy+3);
 if(hat(S,'v1')){S.res.holz+=30;S.res.essen+=30}
 if(c.welt=='moor'&&c.variante=='pfahl')S.res.holz+=30;if(c.welt=='winter')S.res.holz+=15;
 for(let k=0;k<12+(hat(S,'m1')?2:0);k++)ankunft(S,fx+1+zahl(S,-1.5,1.5),fy+1+zahl(S,-1.5,1.5));
 if(c.variante=='aufstand')for(const r of S.l)r.laune=zahl(S,22,38);
 if(c.ruinen)for(const r of c.ruinen){if(BAU[r[0]]&&frei(S,r[1],r[2],BAU[r[0]].g)&&r[0]!='feuer'){const b=roh(S,r[0],r[1],r[2]);b.ruine=1;b.bau=.5;b.sink=zahl(S,.15,.5);b.arb=[]}}
 if(c.altregeln)for(const k of c.altregeln)if(REGELN[k])S.regeln[k]={n:99,ok:1};
 for(const k of mechs(S))MECH[k].start&&MECH[k].start(S);
 wohnen(S);klima(S);mods(S);warnen(S);merke(S);return S}
function eben(S,x,y,g){let s=0,n=0;const a=kacheln({x,y,g});for(const i of a){s+=S.h[i];n++}s/=n;for(const i of a)S.h[i]=mix(S.h[i],s,.8)}
function gelaende(S){const{welt,variante:va,seed:s}=S.c,W=va;const M=N/2;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=I(x,y),r=rausch(x/8,y/8,s),q=rausch(x/5+40,y/5,s+9),f=rausch(x/4,y/4+70,s+5),d=Math.hypot(x-M,y-M)/M;
  let zone=welt;if(welt=='grund')zone=W=='viertel'?(x>=M?(y<M?'berg':'lehen'):(y<M?'winter':'moor')):(x-y>N*.28?'berg':'moor');
  let h=.6,fe=.92,b=q>.52?kl((q-.48)*5,.35,1):0,wi=kl(rausch(x/6,y/6+20,s+3)*1.5-.2,.1,1),to=0;
  if(zone=='moor'){h=kl((r-(W=='pfahl'?.53:.42))*3,-.9,1.1);fe=kl(.32+h*.42+(f-.5)*.5,.06,.86);to=1;b=h>.08&&q>.5?kl((q-.45)*5,.35,1):0}
  if(zone=='winter'){h=kl((r-.36)*3.2,-.7,1.3);if(W=='eis'){h=kl((r-.62)*4,-.9,1);if(h>=0)b=q>.42?.8:0}if(h<0){S.eis[i]=1;b=0}fe=.95;to=h>0?1:0;if(W=='eis'&&h<0)to=0;wi*=.8}
  if(zone=='berg'){const g=W=='gipfel'?1-d:welt=='grund'?kl((x-y)/N,0,1):(N-1-y)/(N-1);h=.4+g*(W=='hang'?11:W=='gipfel'?10:8)+(r-.5)*3;b=q>(W=='werk'?.6:.48)&&g<.85?kl((q-.42)*5,.35,1):0;fe=.95;to=f>.45?.8:0;wi*=W=='werk'?.35:g>.7?.5:1;
   if(W!='gipfel'&&welt=='berg'&&y>N-7+rausch(x/6,3,s+44)*6&&r<.62){h=-.4;b=0}}
  if(zone=='lehen'){h=.5+(r-.5)*1.4;if(r<.3){h=-.5;b=0}to=f>.5?1:0;fe=.93}
  S.h[i]=h;S.fest[i]=fe;S.baum[i]=b*zahl(S,.8,1);S.wild[i]=h<0?kl(wi*1.3+.2):wi;S.torf[i]=to}
 // Fels in Gruppen
 const felsen={moor:4,winter:5,berg:9,lehen:5,grund:7}[welt]+(W=='werk'?9:0);
 for(let k=0;k<felsen;k++){let x,y,t=0;do{x=2+wuerfel(S)*(N-4)|0;y=2+wuerfel(S)*(N-4)|0}while((S.h[I(x,y)]<.05||Math.hypot(x-M,y-M)<6||(k<2&&Math.hypot(x-M,y-M)>12))&&t++<200);for(const i of kacheln({x:x-1,y:y-1,g:3}))if(S.h[i]>0&&wuerfel(S)<.6){S.fels[i]=zahl(S,6,12);S.baum[i]=0;S.fest[i]=Math.max(S.fest[i],.8)}}
 if(welt=='berg'&&W!='gipfel')S.start=[N/2-1,N-12]}

export function roh(S,typ,x,y){const b={id:S.id++,typ,x,y,g:BAU[typ].g,bau:0,sink:0,zust:1,heizt:1,hub:0,arb:[],warm:0,ernte:0};S.b.push(b);S._b.set(b.id,b);for(const i of kacheln(b))S.bau[i]=b.id;S._dreck=1;return b}
export function entfernen(S,b){for(const i of kacheln(b))if(S.bau[i]==b.id)S.bau[i]=0;S.b.splice(S.b.indexOf(b),1);S._b.delete(b.id);for(const r of S.l){if(r.beruf==b.id)r.beruf=0;if(r.heim==b.id)r.heim=0;if(r.tut&&r.tut.b==b.id){r.tut=null;r.weg=null}}S._dreck=1;wohnen(S)}
const frei=(S,x,y,g)=>{for(let b=0;b<g;b++)for(let a=0;a<g;a++)if(!drin(x+a,y+b)||S.bau[I(x+a,y+b)])return false;return true};
export function preis(S,typ,anteil=1){const o={};for(const k in BAU[typ].k)o[k]=Math.max(1,Math.round(BAU[typ].k[k]*S.mods.kosten*anteil*(typ=='pfahl'&&S.c.variante=='pfahl'?.5:1)));return o}
export const kann=(S,k)=>Object.keys(k).every(a=>S.res[a]>=k[a]);
const zahle=(S,k)=>{for(const a in k)S.res[a]-=k[a]};
export const verfuegbar=(S,typ)=>{const d=BAU[typ];if(d.ab&&S.c.stufe<d.ab)return false;if(typ=='grube')return mech(S,'winter');if(typ=='pfahl')return mech(S,'moor')||mech(S,'winter');if(typ=='feld')return S.c.welt!='winter';return typ!='feuer'};
export function pruef(S,typ,x,y){const d=BAU[typ],g=d.g;if(!frei(S,x,y,g))return'Hier ist kein Platz.';const k=kacheln({x,y,g});let lo=9e9,hi=-9e9;
 for(const i of k){if(typ=='pfahl'?S.h[i]<-.75&&S.eis[i]<.15:wasser(S,i))return typ=='pfahl'?'Hier ist es zu tief.':'Hier steht Wasser.';if(S.fels[i]>0&&typ!='pfahl')return'Hier liegt Fels.';lo=Math.min(lo,S.h[i]);hi=Math.max(hi,S.h[i])}
 if(hi-lo>1.7)return'Zu steil.';
 if(d.r){const um=umkreis(x,y,g,d.r);if(typ=='steg'&&um.filter(i=>S.h[i]<0).length<4)return'Kein Wasser in der Nähe.';if(typ=='stein'&&!um.some(i=>S.fels[i]>0))return'Kein Fels in der Nähe.';if(typ=='torf'&&um.filter(i=>S.torf[i]>.1&&S.h[i]>-.6).length<6)return'Hier gibt es nichts zu stechen.';if(typ=='holz'&&um.filter(i=>S.baum[i]>.3).length<3)return'Kaum Bäume in der Nähe.'}
 return''}
const umkreis=(x,y,g,r)=>{const a=[],cx=x+g/2,cy=y+g/2;for(let b=Math.floor(cy-r);b<=cy+r;b++)for(let c=Math.floor(cx-r);c<=cx+r;c++)if(drin(c,b)&&Math.hypot(c+.5-cx,b+.5-cy)<=r)a.push(I(c,b));return a};
export function bauen(S,typ,x,y,gratis){const f=pruef(S,typ,x,y);if(f)return f;const k=preis(S,typ);if(!gratis){if(!kann(S,k))return'Dafür reicht das Material nicht.';zahle(S,k)}
 const b=roh(S,typ,x,y);platzmachen(S,b);b.bau=.001;return''}
function platzmachen(S,b){let lo=9e9,hi=-9e9,hz=0;const a=kacheln(b);for(const i of a){lo=Math.min(lo,S.h[i]);hi=Math.max(hi,S.h[i])}if(hi-lo>.2&&lo>=0){eben(S,b.x,b.y,b.g);S._boden=1}
 for(const i of a){if(S.baum[i]>.2)hz+=S.baum[i];S.baum[i]=0}S.res.holz+=Math.round(hz)}
// Versetzen: nur im Bau und in den ersten Tagen danach. Ginge es immer, wäre der Grund unter dem Dorf egal.
export const NEUZEIT=3;
export const nochNeu=(S,b)=>b.typ=='feuer'||b.ruine?0:b.bau<1?NEUZEIT:b.neu===undefined?0:Math.max(0,NEUZEIT-(S.t-b.neu));
export function pruefVersetzen(S,b,x,y){if(x==b.x&&y==b.y)return'';const a=kacheln(b);for(const i of a)S.bau[i]=0;const f=pruef(S,b.typ,x,y);for(const i of a)S.bau[i]=b.id;return f}
export function versetzen(S,b,x,y){if(!nochNeu(S,b))return'Das steht schon zu lange.';if(x==b.x&&y==b.y)return'';const f=pruefVersetzen(S,b,x,y);if(f)return f;
 for(const i of kacheln(b))S.bau[i]=0;b.x=x;b.y=y;for(const i of kacheln(b))S.bau[i]=b.id;platzmachen(S,b);b.leer=0;for(const r of S.l)if(r.tut&&r.tut.b==b.id){r.tut=null;r.weg=null}S._dreck=S._boden=1;return''}
export function abreissen(S,b){const a=b.ruine?.45:b.bau<1?1:S.c.variante=='wander'?.9:.5,k=preis(S,b.typ);for(const r in k)S.res[r]+=Math.round(k[r]*a);entfernen(S,b)}
export const hebKosten=(S,b)=>({holz:Math.round((4+b.g*1.5)*(1+b.hub*.4)),stein:b.hub?2:0});
export const repKosten=(S,b)=>({holz:Math.max(1,Math.ceil((1-b.zust)*(BAU[b.typ].k.holz||10)*.5))});
export function auftrag(S,b,art){const k=art=='heben'?hebKosten(S,b):art=='richten'?preis(S,b.typ,.4):repKosten(S,b);if(b.auf||!kann(S,k))return false;zahle(S,k);if(art=='richten'){b.ruine=0;b.sink*=.3;b.zust=.9;b.bau=.4;S._dreck=1}else{b.auf=art;b.aufN=0}return true}
export function ofen(S,b){b.heizt=b.heizt?0:1;b.kaltSeit=S.t}

// Buchführung: was ein Gebäude (und das ganze Dorf) am Tag bringt und verbraucht. Nur gemessen, nie vorhergesagt,
// damit die Anzeige keine Regel verrät. Bauen, Handel, Gaben, Abgaben und die Ernte zählen nicht zum laufenden Betrieb.
export const SCHNITT=3;
const leer=()=>({e:{},a:{},q:{}});
export function buche(S,b,was,n){if(!n)return;for(const o of b?[S,b]:[S]){const h=o.heute||(o.heute=leer()),k=n>0?h.e:h.a;k[was]=(k[was]||0)+Math.abs(n)}
 const g=was+'|'+(n>0?(b?b.typ:'weg'):!b?'verderb':b.typ=='haus'||b.typ=='feuer'?(was=='essen'?'mahl':'heizen'):b.typ),q=S.heute.q;q[g]=(q[g]||0)+n}
// Anteil des Arbeitstags, der nach dem Zeitpunkt t noch übrig war
const rest=t=>kl((19.5-t%1*24)/14);
function abschluss(S){for(const o of[S,...S.b]){if(o!=S&&!fertig(o))continue;const ab=Math.max(S.flussAb||0,o.neu||0),l=S.t-ab<1.01?rest(ab):1;(o.fluss=o.fluss||[]).unshift({...(o.heute||leer()),l,n:o.arb?o.arb.length:0});o.fluss.length=Math.min(o.fluss.length,SCHNITT);o.heute=leer()}merke(S)}
// Verlauf für die Statistik, ein Eintrag je Tag: Zeit, Essen, Brennstoff, Holz, Stein, Leute, Stimmung
export const VERLAUF=['t','essen','torf','holz','stein','leute','laune'];
function merke(S){const v=S.verlauf=S.verlauf||[];v.push([S.t,S.res.essen,S.res.torf,S.res.holz,S.res.stein,S.l.length,stimmung(S)].map(x=>Math.round(x*10)/10));if(v.length>241)v.shift()}
// Woher ein Vorrat kommt und wohin er geht, im Tagesschnitt: [[Ursache,±Menge],…], größter Posten zuerst
export function ursachen(S,was){const f=S.fluss||[],l=f.reduce((a,t)=>a+t.l,0),m={};if(l<.2)return[];for(const t of f)for(const k in t.q){const[w,g]=k.split('|');if(w==was)m[g]=(m[g]||0)+t.q[k]/(t.q[k]>0?l:f.length)}return Object.entries(m).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))}
// Was in denselben Tagen außerhalb des laufenden Betriebs dazukam oder wegging (Bauen, Ernte, Handel …)
export function einmalig(S,was){const f=S.fluss||[],v=S.verlauf||[],n=f.length,j=VERLAUF.indexOf(was);if(!n||v.length<=n)return 0;return v[v.length-1][j]-v[v.length-1-n][j]-f.reduce((a,t)=>a+(t.e[was]||0)-(t.a[was]||0),0)}
export const jeKopf=b=>{const f=b.fluss||[],k=f.reduce((a,t)=>a+t.n*t.l,0),w=BAU[b.typ].gibt;return k?f.reduce((a,t)=>a+(t.e[w]||0),0)/k:0};
// Tagesschnitt der letzten Tage: {essen:[bringt,verbraucht],…} oder null, solange noch kein Tag vorbei ist
export function schnitt(o){const f=o.fluss||[],l=f.reduce((a,t)=>a+t.l,0),m={};if(l<.2)return null;for(const t of f)for(const[j,k]of[[0,'e'],[1,'a']])for(const w in t[k])(m[w]=m[w]||[0,0])[j]+=t[k][w]/(j?f.length:l);return m}
// Was die Umgebung noch hergibt: anteil 0 bis 1 bei Nachwachsendem, sonst die ungefähre Restmenge
export function umgebung(S,b){const d=BAU[b.typ];if(!d.r)return null;let n=0,m=0;for(const i of umkreis(b.x,b.y,b.g,d.r)){if(S.bau[i])continue;
  if(b.typ=='holz'){if(S.baum[i]>.3)m+=Math.ceil((S.baum[i]-.3)/.34)*1.15}else if(b.typ=='torf'){if(S.torf[i]>.05&&S.h[i]>-.6&&S.fels[i]<=0)m+=S.torf[i]/.12*1.25}else if(b.typ=='stein'){if(S.fels[i]>0)m+=Math.ceil(S.fels[i]/.5)}
  else if(b.typ=='steg'?S.h[i]<0:S.h[i]>=0){n++;m+=S.wild[i]}}
 return b.typ=='sammler'||b.typ=='steg'?{anteil:n?m/n:0}:{menge:m}}

// Arbeit zuteilen. Eigener Kopf entscheidet mit.
export const ledig=S=>S.l.filter(r=>!r.beruf&&!r.krank);
const NEIN=['„Heute nicht.“','„Frag jemand anderen.“','„Da gehe ich nicht hin.“','„Erst wenn das Dach dicht ist.“','„Du hast mir gar nichts zu sagen.“'];
export function zuweisen(S,b,d){const pl=BAU[b.typ].plaetze||0;if(d<0){const id=b.arb.pop();const r=S.l.find(r=>r.id==id);if(r){r.beruf=0;r.tut=null;r.weg=null}return''}
 if(b.arb.length>=pl)return'';const[mx,my]=mitte(b),a=ledig(S).filter(r=>!(r.nein>S.t)).sort((p,q)=>(q.lieb==b.typ)-(p.lieb==b.typ)||Math.hypot(p.x-mx,p.y-my)-Math.hypot(q.x-mx,q.y-my));
 for(const r of a){if((r.typ=='stur'&&wuerfel(S)*60>r.laune-10)||(r.typ=='frei'&&wuerfel(S)*100>r.laune+15)){r.nein=S.t+1;sag(S,`${r.name}: ${wahl(S,NEIN)}`,'stimme',[r.x,r.y]);continue}
  r.beruf=b.id;b.arb.push(r.id);r.tut=null;r.weg=null;return''}
 return'Gerade ist niemand frei.'}

export function ankunft(S,x,y){const da=new Set(S.l.map(r=>r.name)),fr=NAMEN.filter(n=>!da.has(n));const w=wuerfel(S);
 const r={id:S.id++,name:fr.length?wahl(S,fr):wahl(S,NAMEN)+' d. J.',x,y,beruf:0,heim:0,satt:1,warm:1,ges:1,laune:zahl(S,52,68),typ:S.c.kopf?(w<.4?'eigen':w<.7?'stur':'frei'):'normal',lieb:wahl(S,['holz','sammler','torf','steg','stein','feld']),krank:0,trag:null,tut:null,weg:null,bis:0,f:wuerfel(S)};S.l.push(r);S.da=(S.da||0)+1;return r}
export function wohnen(S){const h=S.b.filter(b=>b.typ=='haus'&&fertig(b)),n=new Map(h.map(b=>[b.id,0]));for(const r of S.l)if(n.has(r.heim)&&n.get(r.heim)<4)n.set(r.heim,n.get(r.heim)+1);else r.heim=0;for(const r of S.l)if(!r.heim){const f=h.find(b=>n.get(b.id)<4);if(f){r.heim=f.id;n.set(f.id,n.get(f.id)+1)}}}
export const platz=S=>70+S.b.filter(b=>b.typ=='lager'&&fertig(b)).length*70;
export const betten=S=>S.b.filter(b=>b.typ=='haus'&&fertig(b)).length*4;
function weg(S,r,warum){const i=S.l.indexOf(r);if(i<0)return;S.l.splice(i,1);const b=finde(S,r.beruf);if(b)b.arb=b.arb.filter(a=>a!=r.id);if(warum){sag(S,warum,'schlecht',[r.x,r.y])}wohnen(S)}
export{weg as gehtFort};

// Wege: A* auf dem Raster
const G=new Float32Array(N*N),VON=new Int16Array(N*N),STEMPEL=new Int32Array(N*N);let stempel=0;const HX=new Float32Array(N*N*8),HI=new Int16Array(N*N*8);
export function kosten(S,i){let c=1;if(S.h[i]<0&&S.eis[i]<.15)c+=8;if(S.bau[i])c+=2.5;else if(S.baum[i]>.3)c+=.7;if(S.fels[i]>0)c+=1.5;if(S.fest[i]<.3)c+=.6;return c*(1-.45*kl(S.pfad[i]))}
export function pfad(S,x0,y0,x1,y1){const s=I(kl(x0|0,0,N-1),kl(y0|0,0,N-1)),z=I(kl(x1|0,0,N-1),kl(y1|0,0,N-1));if(s==z)return[];stempel++;let n=0;const zx=z%N,zy=z/N|0;
 const rein=(f,i)=>{let k=n++;while(k){const p=k-1>>1;if(HX[p]<=f)break;HX[k]=HX[p];HI[k]=HI[p];k=p}HX[k]=f;HI[k]=i};
 const raus=()=>{const r=HI[0],f=HX[--n],i=HI[n];let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&HX[c+1]<HX[c])c++;if(HX[c]>=f)break;HX[k]=HX[c];HI[k]=HI[c];k=c}HX[k]=f;HI[k]=i;return r};
 G[s]=0;STEMPEL[s]=stempel;VON[s]=-1;rein(0,s);
 while(n){const i=raus();if(i==z)break;const x=i%N,y=i/N|0,g=G[i];for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy||!drin(x+dx,y+dy))continue;const j=i+dx+dy*N,c=g+(dx&&dy?1.414:1)*(kosten(S,j)+Math.abs(S.h[j]-S.h[i])*1.2);if(STEMPEL[j]!=stempel||c<G[j]-1e-4){G[j]=c;STEMPEL[j]=stempel;VON[j]=i;if(n<HI.length-1)rein(c+Math.hypot(j%N-zx,(j/N|0)-zy)*.55,j)}}}
 const p=[];let i=z;while(i>=0&&i!=s&&p.length<400){p.push(i);i=VON[i]}return p.reverse()}

// Bewohner
function geh(S,r,x,y,tut){r.weg=pfad(S,r.x,r.y,x,y);r.wi=0;r.zx=x;r.zy=y;r.tut=tut}
const naechstesLager=(S,r)=>{let b=null,d=1e9;for(const l of S.b)if((l.typ=='feuer'||l.typ=='lager')&&fertig(l)){const[x,y]=mitte(l),e=Math.hypot(x-r.x,y-r.y);if(e<d){d=e;b=l}}return b};
const streikt=S=>S._streik;
function plane(S,r){const h=stunde(S);
 if(r.trag){const l=naechstesLager(S,r);if(l){const[x,y]=mitte(l);return geh(S,r,x+Math.sin(r.id)*.5,y+Math.cos(r.id)*.5,{art:'ab',b:l.id})}}
 if(nacht(S)||r.krank>0){const b=finde(S,r.heim)||S.b[0],[x,y]=mitte(b);if(Math.hypot(r.x-x,r.y-y)<1.6){r.tut={art:'schlaf',b:b.id};r.bis=S.t+.04;return}return geh(S,r,x+Math.sin(r.id*2)*.4,y+Math.cos(r.id*2)*.4,{art:'heim',b:b.id})}
 if((r.typ=='stur'&&streikt(S))||r.streik>S.t)return bummeln(S,r);
 if(r.typ=='eigen'&&wuerfel(S)<.1)return bummeln(S,r);
 const bst=S.b.filter(b=>!b.ruine&&(b.bau<1||b.auf)),b=finde(S,r.beruf);
 if(bst.length&&(!b||(r.id%3==0&&!ledig(S).length))){bst.sort((p,q)=>p.id-q.id);const z=bst[r.id%Math.min(2,bst.length)],[x,y]=mitte(z);return geh(S,r,x+Math.sin(r.id*3)*z.g*.55,y+Math.cos(r.id*3)*z.g*.55,{art:'bau',b:z.id})}
 if(b&&fertig(b)){const z=ziel(S,r,b);if(z)return geh(S,r,z[0],z[1],{art:'tu',b:b.id,i:z[2]});const[x,y]=mitte(b);r.leer=1;return geh(S,r,x+zahl(S,-1.4,1.4),y+zahl(S,-1.4,1.4),{art:'warte'})}
 bummeln(S,r)}
function bummeln(S,r){const[x,y]=mitte(S.b[0]);geh(S,r,kl(x+zahl(S,-3,3),0,N-1),kl(y+zahl(S,-3,3),0,N-1),{art:'warte'})}
function ziel(S,r,b){const d=BAU[b.typ],[mx,my]=mitte(b);if(d.gibt&&S.res[d.gibt]>=platz(S)){b.voll=1;return null}b.voll=0;
 if(b.typ=='feld')return jz(S)<2?[b.x+zahl(S,.3,2.7),b.y+zahl(S,.3,2.7),-1]:null;
 if(!d.r)return[mx+Math.sin(r.id)*.5,my+Math.cos(r.id)*.5,-1];
 let best=-1,w=0;for(const i of umkreis(b.x,b.y,b.g,d.r)){if(S.bau[i])continue;const x=i%N+.5,y=(i/N|0)+.5,e=Math.hypot(x-mx,y-my);let q=0;
  if(b.typ=='holz')q=S.baum[i]>.3?S.baum[i]:0;else if(b.typ=='torf')q=S.torf[i]>.05&&S.h[i]>-.6&&S.fels[i]<=0?.6+S.torf[i]*.4:0;else if(b.typ=='stein')q=S.fels[i]>0?1:0;else if(b.typ=='steg')q=S.h[i]<0?S.wild[i]:0;else q=S.h[i]>=0?S.wild[i]:0;
  if(q<=.04)continue;q=q/(2.5+e)*(.75+.5*wuerfel(S));if(q>w){w=q;best=i}}
 if(best<0){b.leer=1;return null}b.leer=0;return[best%N+.5,(best/N|0)+.5,best]}
function kraft(S,r,b){let k=S.mods.arbeit*(.5+.5*r.ges)*(r.satt<.3?.7:1)*(r.laune<25?.75:1);if(r.typ=='eigen'&&b)k*=r.lieb==b.typ?1.35:.88;if(b&&b.sink>.35)k*=.8;return k}
function ausfuehren(S,r){const a=r.tut,b=a.b?finde(S,a.b):null,k=kraft(S,r,b);
 if(a.art=='ab'){if(r.trag){const[w,n,von]=r.trag,vor=S.res[w];S.res[w]=Math.min(Math.max(S.res[w],platz(S)),S.res[w]+n);buche(S,finde(S,von),w,S.res[w]-vor);S.statistik[w]=(S.statistik[w]||0)+n;for(const m of mechs(S))MECH[m].lieferung&&MECH[m].lieferung(S,r);r.trag=null}r.tut=null}
 else if(a.art=='bau'){if(b&&(b.bau<1||b.auf)){const w=.05*k*S.mods.bau;if(b.bau<1){b.bau+=w/BAU[b.typ].auf;if(b.bau>=1)gebaut(S,b)}else{b.aufN+=w/.5;if(b.aufN>=1){if(b.auf=='heben'){b.sink=0;b.hub++;if(b.hub>1)beob(S,'m4')}else b.zust=1;b.auf=null}}}r.tut=null}
 else if(a.art=='tu'&&b){ernten(S,r,b,a.i,k);r.tut=null}
 else r.tut=null}
const DAUER={bau:.05,holz:.075,torf:.07,sammler:.085,steg:.09,feld:.08,grube:.12,stein:.1};
function gebaut(S,b){b.bau=1;b.neu=S.t;S._dreck=1;if(b.typ=='pfahl'){for(const i of kacheln(b)){if(S.h[i]<.12)S.h[i]=.12;S.fest[i]=Math.max(S.fest[i],.9)}for(const m of mechs(S))MECH[m].pfahl&&MECH[m].pfahl(S,b);entfernen(S,b);S._boden=1;return}
 sag(S,`${BAU[b.typ].name} fertig.`,'gut',mitte(b));wohnen(S);mods(S);const pl=BAU[b.typ].plaetze;if(pl)for(let i=0;i<Math.min(2,pl);i++)if(ledig(S).length>1)zuweisen(S,b,1)}
function ernten(S,r,b,i,k){let n=k,w=BAU[b.typ].gibt;const ort=i>=0?i:I(b.x,b.y);
 if(b.typ=='holz'){if(S.baum[i]<=.3)return;S.baum[i]-=.34;if(S.baum[i]<.3){S.baum[i]=0;for(const m of mechs(S))MECH[m].gefaellt&&MECH[m].gefaellt(S,i)}n*=1.15*S.mods.holz;S._baum=1}
 else if(b.typ=='torf'){S.torf[i]=Math.max(0,S.torf[i]-.12);n*=1.25;for(const m of mechs(S))MECH[m].gestochen&&MECH[m].gestochen(S,i,b)}
 else if(b.typ=='sammler'||b.typ=='steg'){const v=S.wild[i];if(v<.42&&b.typ=='sammler'&&wuerfel(S)<.1)beob(S,'a1');S.wild[i]=Math.max(0,v-.13);n*=(.45+v)*1.35*S.mods.sammeln*(b.typ=='sammler'?[1,1.15,1.15,.6][jz(S)]:S.c.variante=='eis'||S.c.variante=='pfahl'?1.25:1)}
 else if(b.typ=='stein'){if(S.fels[i]<=0)return;S.fels[i]-=.5;if(S.fels[i]<=0)S._baum=1}
 else if(b.typ=='feld'){b.ernte+=.045*k;return}
 else if(b.typ=='grube'){const br=S.res.torf>=.12?'torf':S.res.holz>=.12?'holz':'';if(!br){b.leer=1;return}S.res[br]-=.12;buche(S,b,br,-.12);S.brand+=.12;n*=.85}
 else return;
 for(const m of mechs(S)){const f=MECH[m].ertrag;if(f)n*=f(S,ort,r)}
 r.trag=[w,n,b.id]}
function person(S,r,dt){
 if(r.tut&&r.weg){if(r.wi>=r.weg.length&&Math.hypot(r.zx-r.x,r.zy-r.y)<.12){r.weg=null;const t=r.tut;let b=t.b&&finde(S,t.b);r.bis=S.t+(t.art=='tu'?(DAUER[b&&b.typ]||.08):t.art=='bau'?.05:t.art=='warte'?.05+r.f*.06:.004);return}
  const i=I(kl(r.x|0,0,N-1),kl(r.y|0,0,N-1));let v=62*(r.trag?.85:1)*(r.ges<.4?.7:1)/(1+(kosten(S,i)-1)*.45);if(S.wetter&&S.wetter.art!='kaelte')v*=.85;for(const m of mechs(S)){const f=MECH[m].tempo;if(f)v*=f(S,i)}
  if(S.pfad[i]<1&&!S.bau[i])S.pfad[i]+=dt*1.6;
  let s=v*dt,tx,ty;if(r.wi<r.weg.length){const j=r.weg[r.wi];tx=j%N+.5;ty=(j/N|0)+.5;if(r.wi==r.weg.length-1){tx=r.zx;ty=r.zy}}else{tx=r.zx;ty=r.zy}
  const dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy);r.a=Math.atan2(dx,dy);if(d<=s+.05){r.x=tx;r.y=ty;if(r.wi<r.weg.length)r.wi++}else{r.x+=dx/d*s;r.y+=dy/d*s}return}
 if(S.t<r.bis)return;if(r.tut&&r.tut.art!='schlaf'&&r.tut.art!='heim')ausfuehren(S,r);else r.tut=null;if(!r.tut)plane(S,r)}

export function klima(S){const W=WELTEN[S.c.welt],j=S.t%JAHR/3-.2,a=(Math.floor(j)+4)%4,f=j-Math.floor(j);let t=mix(W.klima[a],W.klima[(a+1)%4],f*f*(3-2*f));if(S.wetter)t+={sturm:-3,regen:-1,schnee:-5,kaelte:-10}[S.wetter.art];for(const m of mechs(S))if(MECH[m].temp)t+=MECH[m].temp(S);S.temp=t}
function takt(S,d){ // zwanzigmal am Tag
 for(const b of[...S.b]){if(b.typ=='feuer'||b.ruine&&wuerfel(S)<.7)continue;let r=0,boden=0;const k=kacheln(b);for(const m of mechs(S))if(MECH[m].sinken)r+=MECH[m].sinken(S,b,k);r*=S.mods.sink;b.rate=r;b.sink+=r*d;
  if(b.sink>=1){S.versunken.push([b.typ,b.x,b.y]);const o=mitte(b);sag(S,`${BAU[b.typ].name} ist versunken.`,'schlecht',o);S.tote+=0;for(const m of mechs(S))MECH[m].verschluckt&&MECH[m].verschluckt(S,b);for(const i of k)S.fest[i]=kl(S.fest[i]+.15);entfernen(S,b);S._ereignis='versinkt';continue}
  if(b.zust<=0){sag(S,`${BAU[b.typ].name} ist eingestürzt.`,'schlecht',mitte(b));S.res.holz+=Math.round((BAU[b.typ].k.holz||0)*.25);entfernen(S,b);S._ereignis='einsturz'}}
 for(const m of mechs(S))MECH[m].takt&&MECH[m].takt(S,d);
 klima(S)}
export const heizbedarf=(S,b,n)=>{if(S.temp>11||!n)return 0;let v=kl((13-S.temp)/22,0,1.5)*S.mods.heiz;for(const m of mechs(S))if(MECH[m].heizen)v*=MECH[m].heizen(S,b,n);return v};
export function verbrenne(S,v,b){if(v<=0)return 1;const a=Math.min(S.res.torf,v);S.res.torf-=a;let r=v-a;const h=Math.min(S.res.holz,r*1.4);S.res.holz-=h;buche(S,b,'torf',-a);buche(S,b,'holz',-h);r-=h/1.4;S.brand+=v-r;return 1-r/v}
function tag(S){const st=S.c.stufe,T=Math.round(S.t),j=jz(S);S.brand=0;
 for(let i=0;i<N*N;i++){S.wild[i]=kl(S.wild[i]+(S.h[i]<0?.02:[.022,.026,.018,.006][j]*(S.c.welt=='winter'?1.2:1)),0,1);if(S.baum[i]>0&&S.baum[i]<1)S.baum[i]=Math.min(1,S.baum[i]+.012*S.mods.wald);S.pfad[i]=Math.max(0,S.pfad[i]*.97-.004)}
 // neue Bäume neben alten
 for(let k=0;k<5*S.mods.wald;k++){const x=1+wuerfel(S)*(N-2)|0,y=1+wuerfel(S)*(N-2)|0,i=I(x,y);if(!S.baum[i]&&!S.bau[i]&&S.h[i]>.08&&S.fels[i]<=0&&S.pfad[i]<.15&&(S.baum[i-1]>.5||S.baum[i+1]>.5||S.baum[i-N]>.5||S.baum[i+N]>.5))S.baum[i]=.1}S._baum=1;
 // Wetter
 if(S.wetter&&S.wetter.bis<=S.t)S.wetter=null;if(st>=2&&!S.wetter&&wuerfel(S)<.15){const kalt=S.temp<0,art=wahl(S,kalt?['schnee','kaelte','sturm']:['regen','regen','sturm']);S.wetter={art,bis:S.t+1+(wuerfel(S)*2|0)};sag(S,{schnee:'Schneetreiben. Man sieht die Hand nicht.',kaelte:'Klare Nacht. Die Kälte beißt.',sturm:'Sturm zieht auf.',regen:'Es regnet, und es hört nicht auf.'}[art],'info')}klima(S);
 // Verschleiß
 if(st>=3)for(const b of S.b)if(!b.ruine&&b.bau>=1&&b.typ!='feuer'&&b.typ!='feld')b.zust-=.012*S.mods.sink*(S.wetter&&S.wetter.art=='sturm'?3:1);
 for(const w of S.b)if(w.typ=='werk'&&fertig(w))for(let n=0;n<w.arb.length*2;n++){const z=S.b.filter(b=>b.zust<.75&&fertig(b)).sort((a,b)=>a.zust-b.zust)[0];if(z&&S.res.holz>=2){S.res.holz-=2;buche(S,w,'holz',-2);z.zust=Math.min(1,z.zust+.25)}}
 // Wärme
 const bew=new Map();for(const r of S.l)if(r.heim)bew.set(r.heim,(bew.get(r.heim)||0)+1);
 const gross=S.c.variante=='feuer'&&S.c.welt=='winter';let w0=1;
 if(gross)w0=MECH.winter.gross(S);else w0=verbrenne(S,S.temp<8?.6*S.mods.heiz:0,S.b[0]);
 for(const b of S.b)if(b.typ=='haus'&&fertig(b)){const n=bew.get(b.id)||0;b.n=n;if(gross)b.warm=MECH.winter.nah(S,b)*w0;else{const v=heizbedarf(S,b,n);b.warm=v>0?(b.heizt?verbrenne(S,v,b):0):S.temp>11?1:0;b.brennt=v>0&&b.heizt&&b.warm>.2?1:0}}
 S.brandAlt.push(S.brand);if(S.brandAlt.length>8)S.brandAlt.shift();
 // Essen
 let br=S.l.length*S.mods.essen,ist=Math.min(br,S.res.essen),q=br?ist/br:1;S.res.essen-=ist;for(const r of S.l)buche(S,finde(S,r.heim)||S.b[0],'essen',-ist/S.l.length);let vorher=S.res.essen;
 if(st>=5){const rk=S.b.find(b=>b.typ=='rauch'&&fertig(b)&&b.arb.length&&S.res.torf>1);if(rk){S.res.torf-=.5;buche(S,rk,'torf',-.5)}S.res.essen*=1-(rk?.01:S.temp<0?.02:.05)*S.mods.faul}
 if(S.mods.dieb)S.res.essen=Math.max(0,S.res.essen-S.mods.dieb);buche(S,null,'essen',S.res.essen-vorher);
 // Ernte
 if(T%JAHR==6)for(const b of S.b)if(b.typ=='feld'&&fertig(b)&&b.ernte>0){let g=Math.round(44*Math.min(1,b.ernte));for(const m of mechs(S))if(MECH[m].ertrag)g*=Math.min(1.2,MECH[m].ertrag(S,I(b.x,b.y),null));S.res.essen=Math.min(Math.max(S.res.essen,platz(S)*1.5),S.res.essen+g);b.letzte=g;sag(S,`Ernte eingebracht: ${Math.round(g)} Essen.`,'gut',mitte(b));b.ernte=0}
 // Menschen
 const halle=S.b.some(b=>b.typ=='halle'&&fertig(b)),heil=S.b.filter(b=>b.typ=='heiler'&&fertig(b)).reduce((a,b)=>a+b.arb.length,0);
 for(const r of[...S.l]){r.satt=kl(r.satt+(q>.95?.5:-.45*(1-q)));const h=finde(S,r.heim),wa=S.temp>8?1:h?Math.max(h.warm,.12):.35*w0;r.warm=kl(r.warm+(wa>.7?.45:-(1-wa)*kl((8-S.temp)/22,.12,1)*.42));
  let dg=.1;if(r.satt<=.05)dg-=.38;else if(r.satt<.35)dg-=.12;if(r.warm<=.05)dg-=.3;if(r.krank>0){dg-=heil?.08:.2;r.krank-=heil?2:1;if(r.krank<=0){r.krank=0}}r.ges=kl(r.ges+dg,-1,1);
  let z=58+S.mods.laune+(r.satt<.5?-22:4)+(r.heim?4:-14)+(r.warm<.4?-16:0)+(halle?11:0)+(S.res.essen>S.l.length*4?4:0)+(r.typ=='eigen'&&r.beruf&&finde(S,r.beruf)&&finde(S,r.beruf).typ==r.lieb?6:0);r.laune=kl(r.laune+kl(z-r.laune,-9,7),0,100);
  if(r.ges<=0){S.tote++;const g=r.satt<=.05?'verhungert':r.warm<=.05?'erfroren':r.krank?'an der Krankheit gestorben':'gestorben';weg(S,r,`${r.name} ist ${g}.`);for(const o of S.l)o.laune-=5;S._ereignis='tod'}
  else if(r.laune<9&&wuerfel(S)<.5)weg(S,r,`${r.name} hat das Dorf verlassen.`)}
 if(st>=4){if(wuerfel(S)<.07*(1+S.l.length/20)){const r=wahl(S,S.l);if(r&&!r.krank){r.krank=4;sag(S,`${r.name} ist krank.`,'schlecht',[r.x,r.y])}}for(const r of S.l)if(r.krank>1&&wuerfel(S)<(heil?.08:.22)){const o=S.l.find(o=>!o.krank&&(o.heim==r.heim||o.beruf&&o.beruf==r.beruf));if(o){o.krank=4;sag(S,`${o.name} hat sich angesteckt.`,'schlecht',[o.x,o.y])}}
  if(!S.mods.frieden&&S.l.length>3&&wuerfel(S)<.12){const a=wahl(S,S.l),b=wahl(S,S.l);if(a!=b){a.laune-=14;b.laune-=14;a.streik=b.streik=S.t+.8;sag(S,`${a.name} und ${b.name} reden nicht mehr miteinander.`,'schlecht')}}}
 // Zuzug
 const la=stimmung(S);if(la>46&&S.res.essen>S.l.length*2.2&&betten(S)>S.l.length&&S.l.length<60&&wuerfel(S)<.34*S.mods.zuzug){const n=Math.min(betten(S)-S.l.length,1+(wuerfel(S)*2.4|0)),nn=[];for(let i=0;i<n;i++)nn.push(ankunft(S,zahl(S,14,22),wuerfel(S)<.5||S.c.welt=='berg'?N-.6:.6).name);sag(S,`${nn.join(' und ')} ${n>1?'ziehen':'zieht'} ins Dorf.`,'gut')}
 // Eigener Kopf
 const st0=S._streik;S._streik=S.l.filter(r=>r.typ=='stur'&&r.laune<38).length>=3||(S.c.variante=='aufstand'&&la<34);if(S._streik&&!st0)sag(S,'Die Sturen haben sich abgesprochen. Sie arbeiten nicht.','schlecht');if(!S._streik&&st0)sag(S,'Der Streik ist vorbei.','gut');if(S.c.variante=='aufstand'&&S._streik)for(const r of S.l)if(r.id%2)r.streik=S.t+.8;
 for(const r of S.l)if(r.typ=='frei'&&!r.beruf&&!r.krank){const not=[['essen',S.res.essen/S.l.length/3],['torf',S.res.torf/14],['holz',S.res.holz/25],['stein',S.res.stein/8]].sort((a,b)=>a[1]-b[1]);for(const[w]of not){const b=S.b.find(b=>fertig(b)&&BAU[b.typ].gibt==w&&b.arb.length<BAU[b.typ].plaetze&&!(b.typ=='feld'&&j>1));if(b){r.beruf=b.id;b.arb.push(r.id);r.tut=null;r.weg=null;break}}}
 const fr=S.l.filter(r=>r.typ=='frei'&&!r.krank);if(fr.length&&wuerfel(S)<.09){const r=wahl(S,fr),typ=betten(S)<S.l.length?'haus':S.res.essen<S.l.length*4?'sammler':'lager',k=preis(S,typ,.7);if(kann(S,k))for(let n=0;n<40;n++){const f=S.b[0],x=f.x+zahl(S,-9,9)|0,y=f.y+zahl(S,-9,9)|0;if(!pruef(S,typ,x,y)){zahle(S,k);bauen(S,typ,x,y,1);sag(S,`${r.name} baut ein ${typ=='haus'?'Haus':typ=='lager'?'Lager':'Sammlerhaus'}. Gefragt wurdest du nicht.`,'stimme',[x+1,y+1]);break}}}
 for(const m of mechs(S))MECH[m].tag&&MECH[m].tag(S);
 if(st>=6)fremd(S);
 if(st>=7&&T%JAHR==0)kippen(S);
 S.hoch=Math.max(S.hoch,S.l.length);wohnen(S);mods(S);warnen(S);abschluss(S);S._tag=1;
 if(!S.l.length&&!S.ende){S.ende=1}}
export const stimmung=S=>S.l.length?S.l.reduce((a,r)=>a+r.laune,0)/S.l.length:0;
function kippen(S){const a=Object.keys(REGELN).filter(k=>REGELN[k].kipp&&mech(S,REGELN[k].m));if(!a.length)return;const k=wahl(S,a);S.kipp[k]=S.kipp[k]?0:1;if(S.regeln[k]&&S.regeln[k].ok){S.regeln[k].alt=1;S.regeln[k].ok=0;S.regeln[k].n=0}sag(S,'Heute Morgen ist etwas anders. Niemand kann sagen, was.','fremd')}
function fremd(S){if(S.t<(S.fremdAb||4))return;S.fremdAb=S.t+zahl(S,3,8);const a=wahl(S,['lauf','tausch','haus','kalt','spur','tausch','lauf']);
 if(a=='lauf'&&S.l.length>4){const r=wahl(S,S.l);if(wuerfel(S)<.25)weg(S,r,`${r.name} ist nachts hinausgegangen. Die Spur hört mitten im Feld auf.`);else{r.laune+=15;const w=wahl(S,['essen','holz','stein']);S.res[w]+=8;sag(S,`${r.name} war die ganze Nacht fort und bringt ${{essen:'Essen',holz:'Holz',stein:'Steine'}[w]} mit. Woher, weiß er oder sie nicht mehr.`.replace('er oder sie',r.name),'fremd',[r.x,r.y])}}
 else if(a=='tausch'){const k=['holz','stein','torf','essen'],x=wahl(S,k),y=wahl(S,k);if(x!=y){const n=Math.round(S.res[x]*.25);S.res[x]-=n;S.res[y]+=n;sag(S,`Im Lager liegt ${{holz:'Holz',stein:'Stein',torf:'Brennstoff',essen:'Essen'}[y]}, wo gestern ${{holz:'Holz',stein:'Stein',torf:'Brennstoff',essen:'Essen'}[x]} lag.`,'fremd')}}
 else if(a=='haus'){for(let n=0;n<60;n++){const x=wuerfel(S)*(N-3)|0,y=wuerfel(S)*(N-3)|0,typ=wahl(S,['haus','lager','sammler']);if(!pruef(S,typ,x,y)){const b=roh(S,typ,x,y);for(const i of kacheln(b))S.baum[i]=0;b.bau=1;b.zust=.6;b.sink=.2;S._baum=1;sag(S,'Da steht ein Gebäude. Es war gestern nicht da, und keiner von uns hat es gebaut.','fremd',mitte(b));break}}}
 else if(a=='kalt'){S.res.torf*=.8;for(const r of S.l)r.warm-=.2;sag(S,'Alle Feuer waren am Morgen aus. Alle zur selben Zeit.','fremd')}
 else sag(S,wahl(S,['Um das Dorf führt eine Spur. Sie hat keinen Anfang.','Jemand hat nachts alle Türen auf der Wetterseite geöffnet.','Beim Abzählen am Morgen war einer zu viel. Beim zweiten Mal stimmte es wieder.','Die Glocke hat geläutet. Wir haben keine Glocke.']),'fremd')}
export function warnen(S){const w=[],p=S.l.length;if(S.c.stufe<8){if(S.res.essen<p*2)w.push(['essen',S.res.essen<p?'Das Essen reicht keinen Tag mehr.':'Das Essen reicht noch etwa einen Tag.']);if(S.temp<9&&S.res.torf<S.b.filter(b=>b.typ=='haus').length*1.5)w.push(['torf','Der Brennstoff geht aus. Danach verheizen sie Bauholz.']);const o=S.l.filter(r=>!r.heim).length;if(o)w.push(['haus',`${o} ${o>1?'Leute schlafen':'Person schläft'} im Freien.`]);const s=S.b.filter(b=>b.sink>.6);if(s.length)w.push(['sink',`${BAU[s[0].typ].name} versinkt bald.`,mitte(s[0])]);const z=S.b.filter(b=>b.zust<.3&&!b.ruine);if(z.length)w.push(['zust',`${BAU[z[0].typ].name} wird baufällig.`,mitte(z[0])]);const lee=S.b.find(b=>b.leer&&b.arb.length&&b.typ!='feld'&&fertig(b));if(lee)w.push(['leer',lee.typ=='grube'?'Die Pflanzgrube hat keinen Brennstoff.':`${BAU[lee.typ].name}: In der Umgebung ist nichts mehr zu holen.`,mitte(lee)]);if(stimmung(S)<30&&p)w.push(['laune','Die Stimmung kippt.'])}S.warn=w}

export function schritt(S){if(S.ende)return;const a=S.t;S.t+=DT;for(let i=S.l.length-1;i>=0;i--)person(S,S.l[i],DT);
 if(Math.floor(a*20)!=Math.floor(S.t*20))takt(S,.05);if(Math.floor(a)!=Math.floor(S.t))tag(S);else if(Math.floor(a*4)!=Math.floor(S.t*4))warnen(S)}

export function packen(S){const o={};for(const k in S)if(k[0]!='_'&&!SCHICHTEN.includes(k)&&k!='bau')o[k]=S[k];o.l=S.l.map(r=>({...r,weg:null,tut:null}));o.sch=SCHICHTEN.map(k=>Array.from(S[k],v=>Math.round(v*100)));return JSON.stringify(o)}
export function auspacken(s){const S=JSON.parse(s);SCHICHTEN.forEach((k,j)=>{S[k]=Float32Array.from(S.sch[j],v=>v/100)});delete S.sch;S.bau=new Int16Array(N*N);S._b=new Map();S._neu=[];S._karte=[];S._dreck=S._baum=1;for(const b of S.b){S._b.set(b.id,b);for(const i of kacheln(b))S.bau[i]=b.id}if(S.flussAb===undefined){S.flussAb=S.t;S.da=S.l.length+S.tote;merke(S)}mods(S);return S}