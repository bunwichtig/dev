// Die vier Weltmechaniken. Jede hängt sich über Haken in den Kern ein, Welt 5 nutzt alle zugleich.
import{BAU,FUNDE,GESETZE,WELTEN}from'./daten.js';
import{N,JAHR,I,K,kl,mix,wuerfel,zahl,wahl,drin,kacheln,mitte,fertig,beob,sag,nacht,jz,stimmung,entfernen,roh,pruef,mods,verbrenne,platz,mech}from'./kern.js';
const nahe=(a,b)=>{const[x,y]=mitte(a),[u,v]=mitte(b);return Math.hypot(x-u,y-v)};
const last=(S,b)=>{let w=BAU[b.typ].last+b.hub*.4;if(b.typ=='lager')w+=1.1*kl((S.res.holz+S.res.stein+S.res.torf+S.res.essen)/(platz(S)*2.6));return w};
const einmal=(b,k)=>{b.merk=b.merk||{};if(b.merk[k])return false;return b.merk[k]=1};
const haendler=(S,W)=>S.c.variante==W;

const moor={
 sinken(S,b,k){let f=0,s=0;for(const i of k){f+=S.fest[i];s+=K(S,'moor',i)}f/=k.length;s/=k.length;if(!s)return 0;if(S.wetter&&S.wetter.art=='regen')f-=.1;if(S.temp<-4)f+=.12;
  let w=last(S,b);if(S.kipp.m1)w=kl(1.9-w,.2,2);let n=0;for(const o of S.b)if(o!=b&&o.typ!='feld'&&nahe(o,b)<3.3)n++;
  const r=.17*w*Math.pow(kl(1-f),1.5)*(1+n*.2)*moor.schuld(S)*s;
  if(b.sink>.22){if((S.kipp.m1?w>1.1:(w>.95||n>1))&&einmal(b,'m1'+(S.kipp.m1||0)))beob(S,'m1');if(b.hub&&einmal(b,'m4'+b.hub))beob(S,'m4');if(b.stich>.25&&einmal(b,'m2'))beob(S,'m2')}
  return r},
 schuld:S=>kl(.45+S.schuld/22,.4,2.4)*(S.wahr.moor?.75:1),
 gestochen(S,i,b){const s=K(S,'moor',i);if(!s)return;S.schuld+=.13*s;S.h[i]-=.045*s;const x=i%N,y=i/N|0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)if(drin(x+u,y+v)){const j=I(x+u,y+v);S.fest[j]=Math.max(.04,S.fest[j]-.011*s);const o=S.bau[j]&&S._b.get(S.bau[j]);if(o)o.stich=(o.stich||0)+.011*s}S._boden=1;
  if(wuerfel(S)<(S.c.variante=='fund'?.05:.011)&&S.funde.length<9){const fr=FUNDE.map((_,n)=>n).filter(n=>!S.funde.includes(n)&&!(S.weg||[]).includes(n));if(fr.length){const f=wahl(S,fr);S.funde.push(f);mods(S);sag(S,`Im Torf lag etwas: ${FUNDE[f][0]}.`,'fund',[x,y])}}},
 gefaellt(S,i){const s=K(S,'moor',i);if(!s)return;const x=i%N,y=i/N|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(drin(x+u,y+v)){const j=I(x+u,y+v);S.fest[j]=kl(S.fest[j]+(S.kipp.m3?.05:-.05)*s,.04,.95)}S._boden=1;beob(S,'m3',.15)},
 pfahl(S,b){if(!K(S,'moor',I(b.x,b.y)))return;for(const i of kacheln(b,2))if(!kacheln(b).includes(i)){S.fest[i]=Math.max(.04,S.fest[i]-.07);S.h[i]-=.03}beob(S,'m5')},
 verschluckt(S){S.schuld=Math.max(0,S.schuld-12);beob(S,'m6')},
 geben(S,was){if(was>=0){S.funde=S.funde.filter(f=>f!=was);(S.weg=S.weg||[]).push(was);S.schuld-=9}else{if(S.res[was]<10)return;S.res[was]-=10;S.schuld-=5}S.schuld=Math.max(0,S.schuld);mods(S);if(!(S.gabe>=Math.floor(S.t))){S.gabe=Math.floor(S.t);S.gabeOffen=1}sag(S,'Es sinkt langsam, ohne Blasen.','info')},
 tag(S){S.schuld=Math.max(0,S.schuld-.7+S.funde.length*.35);if(S.gabeOffen){S.gabeOffen=0;beob(S,'m6')}
  for(let i=0;i<N*N;i++)if(K(S,'moor',i)){if(S.baum[i]>.6)S.fest[i]=kl(S.fest[i]+(S.kipp.m3?-.004:.002),.04,.92);if(S.pfad[i]>.7&&S.fest[i]>.2)S.fest[i]-=.002}
  if(S.wahr.moor&&Math.round(S.t)%6==0&&S.versunken.length){const v=S.versunken.pop();if(!pruef(S,...v)){const b=roh(S,...v);b.bau=1;b.sink=.1;b.zust=.7;for(const i of kacheln(b))S.fest[i]=Math.max(S.fest[i],.7);sag(S,`Über Nacht ist etwas aufgetaucht: ${BAU[v[0]].name}. Der Ofen ist noch warm.`,'fremd',mitte(b))}}
  if(haendler(S,'torf')&&S.c.welt=='moor')markt(S)},
 temp:S=>S.c.variante=='torf'?-3:0};
function markt(S){const T=Math.round(S.t)%6;if(T==3){S.markt=S.t+1.05;sag(S,'Der Händler ist da und bleibt einen Tag.','gut')}else if(S.markt&&S.markt<S.t)S.markt=0}
export function handeln(S,was){const zahlt=S.c.welt=='moor'?'torf':'stein',n=zahlt=='torf'?10:6;if(!S.markt||S.res[zahlt]<n)return;S.res[zahlt]-=n;S.res[was]+={essen:12,stein:6,holz:11,torf:11}[was]}

const winter={
 temp(S){const s=K(S,'winter');return(S.c.welt=='grund'?-4*s:0)-s*Math.min(13,S.zug*.65)*(S.wahr.winter?.5:1)},
 start(S){if(S.c.welt=='grund')return;S.front=-8},
 sinken(S,b,k){let t=0,s=0,e=0;for(const i of k){t+=S.tau[i];s+=K(S,'winter',i);if(S.h[i]<0)e++}t/=k.length;s/=k.length;if(!s||S.temp>4)return 0;
  if((b.brennt||(S.c.variante=='feuer'&&b.warm>.4))&&t>.35&&einmal(b,'w1'))beob(S,'w1');if(!b.heizt&&b.typ=='haus'&&S.t-(b.kaltSeit||0)>2&&b.sink>.08&&t<.12&&einmal(b,'w3'+(b.kaltSeit|0)))beob(S,'w3');
  return .09*last(S,b)*Math.pow(kl(t),1.4)*(e>1?1.2:1)*s},
 takt(S,d){const gross=S.c.variante=='feuer'&&S.c.welt=='winter',f=S.b[0],[fx,fy]=mitte(f),rad=winter.radius(S);
  if(S.c.variante=='wander')S.front+=d*1.5,S.front>N+8&&(S.front=-8);
  for(let i=0;i<N*N;i++){let q=0;const x=i%N+.5,y=(i/N|0)+.5;if(S.bau[i]){const b=S._b.get(S.bau[i]);if(b&&b.brennt)q=.9;else if(b&&b.typ=='grube'&&b.arb.length)q=.6}
   if(gross&&S.glut&&f.warm>.3){const e=Math.hypot(x-fx,y-fy);if(e<rad*.62)q=Math.max(q,.5+.3*S.glut/3)}
   if(S.c.variante=='wander'&&Math.abs(x-S.front)<3.5)q=1.3;
   S.tau[i]=q?Math.min(q>1?.62:q,S.tau[i]+d*.075*q*(q>1?4:1)):Math.max(0,S.tau[i]-d*.11)}
  if(!gross)f.warm=1;S._boden=1},
 heizen(S,b,n){const s=K(S,'winter',I(b.x,b.y));if(!s)return 1;let v=S.kipp.w2?.7+n*.14:1.3-n*.13;if(n>=4)beob(S,'w2',.2);let w=0;for(const i of kacheln(b,2))if(S.baum[i]>.3)w++;const kahl=w<3;
  v*=S.kipp.w4?(w>3?1.3:.9):kahl?1.22:.9;if(S.kipp.w4?w>3:kahl)beob(S,'w4',.08);return mix(1,v,s)},
 radius:S=>[0,5.5,8.5,12][S.glut||0],
 gross(S){const f=S.b[0],w=S.glut?verbrenne(S,[0,2.2,4.6,8][S.glut]*kl((14-S.temp)/24,.5,1.6)*S.mods.heiz,f):0;f.warm=w;return w},
 nah(S,b){const e=nahe(b,S.b[0]);let r=winter.radius(S),w=0;for(const i of kacheln(b,2))if(S.baum[i]>.3)w++;const kahl=w<3;r+=S.kipp.w4?(w>3?-1.2:.4):kahl?-.7:.8;if(S.kipp.w4?w>3:kahl)beob(S,'w4',.08);const voll=(b.n||0)>=4;if(voll){r+=S.kipp.w2?-1:1;beob(S,'w2',.15)}return kl((r+1.5-e)/2.5)},
 tag(S){const a=S.brandAlt,n=a.length;S.zug=S.zug*.6+S.brand*.4;if(K(S,'winter')<.5)return;
  if(n>=4){const jetzt=(a[n-1]+a[n-2])/2,vor=(a[n-3]+a[n-4])/2;if(vor>1.5&&jetzt<vor*.75)beob(S,'w5')}
  if(S.c.variante=='wander'){const nah=S.b.filter(b=>{const e=b.x-S.front;return e>0&&e<6&&b.typ!='feuer'});if(nah.length&&S.c.stufe<8&&!(S.frontRuf>S.t)){S.frontRuf=S.t+5;sag(S,'Im Westen dampft der Boden. Es kommt näher.','schlecht',mitte(nah[0]))}}
  if(S.c.variante=='eis'&&S.c.stufe>1&&wuerfel(S)<.1){const x=2+wuerfel(S)*(N-4)|0,y=2+wuerfel(S)*(N-4)|0;if(S.eis[I(x,y)]>.5&&!S.bau[I(x,y)]){for(const i of kacheln({x:x-1,y:y-1,g:3}))if(!S.bau[i])S.eis[i]=.05;sag(S,'Ein Riss geht durchs Eis. Es klang wie ein Name.','info',[x,y]);S._boden=1}}
  for(let i=0;i<N*N;i++)if(S.h[i]<0&&S.temp<0&&S.eis[i]<1&&K(S,'winter',i))S.eis[i]=Math.min(1,S.eis[i]+.09)}};

// Zonen nach Höhe: 0 Tal, 1 Hang, 2 Gipfel
export const zone=(S,i)=>{if(!S._zg){const a=[];for(let j=0;j<N*N;j++)if(S.h[j]>0&&K0(S,j))a.push(S.h[j]);a.sort((p,q)=>p-q);S._zg=[a[a.length/3|0],a[a.length*2/3|0]]}return S.h[i]<S._zg[0]?0:S.h[i]<S._zg[1]?1:2};
const K0=(S,i)=>S.c.welt!='grund'||S.c.variante!='viertel'||(i%N>=N/2&&i<N*N/2);
const steil=(S,i)=>{const x=i%N,y=i/N|0;let m=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(drin(x+u,y+v))m=Math.max(m,S.h[i]-S.h[I(x+u,y+v)]);return m};
const berg={
 start(S){if(S.c.variante=='gipfel')S.schwere=[1.2,1,.8]},
 g:(S,i)=>mix(1,S.schwere[zone(S,i)],K(S,'berg',i)),
 tempo(S,i){const g=berg.g(S,i);return S.kipp.b1?.6+.4*g:1.38-.46*g},
 ertrag(S,i,r){let g=berg.g(S,i);if(S.kipp.b1)g=2-g;const f=kl(1.9-1.05*g,.45,1.6);if(f>1.2&&r)beob(S,'b1',.25);return f},
 schieben(S,z,d){const s=S.schwere,neu=Math.round((s[z]+d)*10)/10;if(neu<.4||neu>1.8)return false;const o=[0,1,2].filter(k=>k!=z).sort((a,b)=>d>0?s[b]-s[a]:s[a]-s[b])[0],on=Math.round((s[o]-d)*10)/10;if(on<.4||on>1.8)return false;s[z]=neu;s[o]=on;
  const wach=S.kipp.b5?nacht(S):!nacht(S);const zz=d>0?z:o;S.ruck=(S.ruck||0)+Math.abs(d);if(wach){let n=0;for(let i=0;i<N*N;i++)if(zone(S,i)==zz&&S.locker[i]>.45)n++;if(n>3&&wuerfel(S)<.35+S.ruck*.5){if(berg.rutsch(S,zz))beob(S,'b4')}}else if(!(S.stillTag==Math.floor(S.t+.3))){S.stillTag=Math.floor(S.t+.3);beob(S,'b5')}return true},
 takt(S,d){S.ruck=Math.max(0,(S.ruck||0)-d*.6);for(let i=0;i<N*N;i++){const k=K(S,'berg',i);if(!k||S.h[i]<0)continue;const g=berg.g(S,i),st=steil(S,i);let q=(g<.95?(1-g)*.22:0)+(S.baum[i]<.2?.006:-.02)*Math.min(1,st);if(st<.18)q*=.4;S.locker[i]=kl(S.locker[i]+q*d-(g>1.05?.03*d:0))}
  for(const b of S.b){const i=I(b.x,b.y);if(!K(S,'berg',i)||b.ruine||b.bau<1||b.typ=='feuer'||b.typ=='feld')continue;const g=berg.g(S,i);if(g>1.15){b.zust-=(g-1.15)*.11*d*S.mods.sink;if(b.zust<.85&&einmal(b,'b2'))beob(S,'b2')}}},
 tag(S){let l=0;for(let i=0;i<N*N;i++)if(S.locker[i]>.5)l++;if(l>12&&S.schwere.some(g=>g<.9))beob(S,'b3');const wind=S.wetter&&S.wetter.art!='kaelte'?.16:.03;if(l>6&&wuerfel(S)<wind*(S.c.variante=='hang'?1.7:1)*K(S,'berg'))berg.rutsch(S);
  if(haendler(S,'werk')&&S.c.welt=='berg')markt(S)},
 rutsch(S,z){if(S.wahr.berg&&wuerfel(S)<.5)return false;let b=-1,m=.4;for(let i=0;i<N*N;i++){if(z!==undefined&&zone(S,i)!=z)continue;const v=S.locker[i]*(.4+steil(S,i))*(.7+.6*wuerfel(S));if(v>m&&K(S,'berg',i)){m=v;b=i}}if(b<0)return false;const weg=[b],ges=new Set(weg);let i=b;for(let n=0;n<(S.c.variante=='hang'?22:14);n++){const x=i%N,y=i/N|0;let j=-1,t=S.h[i]+.05;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(drin(x+u,y+v)){const q=I(x+u,y+v);if(!ges.has(q)&&S.h[q]<t){t=S.h[q];j=q}}if(j<0)break;weg.push(j);ges.add(j);i=j}
  if(weg.length<3)return false;const hin=new Set();for(const w of weg){const x=w%N,y=w/N|0;for(const[u,v]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(drin(x+u,y+v)){const j=I(x+u,y+v);S.locker[j]=0;S.baum[j]=0;S.pfad[j]=0;if(S.bau[j])hin.add(S.bau[j])}}
  for(const w of weg.slice(0,3))S.h[w]-=.35;for(const w of weg.slice(-3))if(!S.bau[w]){S.h[w]+=.3;if(S.h[w]>0)S.fels[w]+=3}
  for(const id of hin){const o=S._b.get(id);if(o&&o.typ!='feuer')o.zust-=zahl(S,.35,.75)}for(const r of S.l)if(ges.has(I(kl(r.x|0,0,N-1),kl(r.y|0,0,N-1)))){r.ges-=.45;r.trag=null}
  S._boden=S._baum=1;S._rutsch=weg;S._ereignis='rutsch';sag(S,hin.size?'Ein Hang ist gekommen. Er hat Gebäude getroffen.':'Ein Hang ist gekommen. Unten liegt frischer Stein.','schlecht',[weg[weg.length>>1]%N,weg[weg.length>>1]/N|0]);return true}};

const lehen={
 plaetze:S=>S.c.variante=='aufstand'?5:3,
 lesen(S){let l=stimmung(S);if(S.kipp.l3)return l>66?2:l>46?1:0;return l>66?0:l>46?1:2},
 erlassen(S,k){if(S.gesetze.length>=lehen.plaetze(S)||S.gesetze.some(g=>g.k==k))return;if(S.c.variante=='rat'&&S.c.welt=='lehen'){if(S.wahlTag>S.t)return'Der Rat tagt nur einmal am Tag.';S.wahlTag=S.t+1;let ja=0;for(const r of S.l)if(wuerfel(S)*100<r.laune+4)ja++;if(ja*2<=S.l.length){sag(S,`Der Rat lehnt ab: ${ja} von ${S.l.length} dafür.`,'schlecht');return''}sag(S,`Der Rat stimmt zu: ${ja} von ${S.l.length} dafür.`,'gut')}
  S.gesetze.push({k,seit:S.t,les:-1});mods(S);return''},
 aufheben(S,k){const g=S.gesetze.find(g=>g.k==k);if(g&&g.vogt>S.t)return'Das ist das Gesetz des Vogts. Es gilt ein Jahr.';S.gesetze=S.gesetze.filter(g=>g.k!=k);mods(S);return''},
 forderung(S){let v=S.kipp.l4?kl(1.3-(S.res.essen+S.res.holz)/220,.25,1.3)*60:(S.res.essen+S.res.holz+S.res.torf+S.res.stein)*.16;return v*(S.c.variante=='vogt'?1.45:1)*K(S,'lehen')},
 zahlen(S,ja){const a=S.abgabe;if(!a)return;S.abgabe=null;if(ja){for(const k in a.k)S.res[k]=Math.max(0,S.res[k]-a.k[k]);S.gezahlt=(S.gezahlt||0)+1;beob(S,'l4');sag(S,'Der Wagen ist beladen und fährt ab. Er macht keinen Lärm.','info')}else{for(const r of S.l)r.laune-=S.regeln.l5&&S.regeln.l5.ok?1:11;S.angst=S.t+2;sag(S,'Ihr zahlt nicht. Heute Nacht schläft hier keiner gut.','schlecht')}},
 tag(S){for(const g of S.gesetze)if(g.les<0){g.les=lehen.lesen(S);const t=GESETZE[g.k];sag(S,`„${t[0]}“: ${t[1][g.les][0]}`,'stimme');beob(S,'l1');S.lesarten=S.lesarten||{};S.lesarten[g.les]=1;if(Object.keys(S.lesarten).length>1){beob(S,'l3');S.lesarten={[g.les]:1}}}
  if(S.gesetze.length>=3)beob(S,'l2');if(S.angst&&S.angst<S.t){S.angst=0;beob(S,'l5')}
  if(S.abgabe&&S.abgabe.bis<S.t)lehen.zahlen(S,false);
  const T=Math.round(S.t);if((S.c.variante=='kreis'?T%JAHR==2:T%6==4)&&!S.wahr.lehen&&K(S,'lehen')>.3&&S.l.length){const v=lehen.forderung(S),k={},w=[['essen',S.res.essen],['holz',S.res.holz],['torf',S.res.torf]].sort((a,b)=>b[1]-a[1]);if(v>4){k[w[0][0]]=Math.round(v*.65);k[w[1][0]]=Math.round(v*.35);S.abgabe={k,bis:S.t+1.6};S._abgabe=1;sag(S,'Ein Brief der Krone ist da.','brief')}}
  if(S.c.variante=='vogt'&&S.c.welt=='lehen'&&T%JAHR==2){for(const g of S.gesetze.filter(g=>g.vogt))S.gesetze.splice(S.gesetze.indexOf(g),1);const fr=Object.keys(GESETZE).filter(k=>!S.gesetze.some(g=>g.k==k)),k=wahl(S,fr);S.gesetze.push({k,seit:S.t,les:-1,vogt:S.t+JAHR});sag(S,`Der Vogt verkündet: „${GESETZE[k][0]}“.`,'brief')}}};
export const MECH={moor,winter,berg,lehen};
