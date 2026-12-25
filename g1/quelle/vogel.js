import{buehne,T,RoundedBoxGeometry,PI,rnd,cv,tex,flecken,kratzer,holz,M,zyl,clamp}from'./buehne.js';
import{Vogel}from'./vogel-logik.js';import*as Ton from'./ton.js';
const b=buehne({breite:9.7,hoehe:15,mitte:-.2}),{add,schein,lampe,teil,sc}=b,L=new Vogel();
const messing=M('#c1913f',1,.28),alt=M('#8d6a33',1,.42),dunkel=M('#1c120c',.1,.4),FARBE=['#ff4a3d','#ff9a2e','#f4df4a','#4fd57a','#4aa8ff'],TON=[523.25,587.33,659.25,783.99,880];
const W=8.4,H=6.9,CY=-2.95,FZ=1.6,VZ=FZ+.012;
const hc=holz(1024,1024,1,[112,58,30],0),hm=new T.MeshPhysicalMaterial({map:tex(hc,1),bumpMap:tex(hc,0),bumpScale:.6,roughness:.4,clearcoat:.5,clearcoatRoughness:.3});hm.map.rotation=hm.bumpMap.rotation=PI/2;
add(new RoundedBoxGeometry(W,H,3.6,4,.16),hm,0,CY,-.2);for(const y of[CY+H/2-.05,CY-H/2+.14])add(new RoundedBoxGeometry(W+.45,.34,4.05,4,.1),hm,0,y,-.2);
for(const s of[-1,1])for(const y of[.2,-6])add(new RoundedBoxGeometry(.62,.62,.1,3,.04),alt,s*(W/2-.33),y,VZ-.03);
// Tafel: fünf Zeilen (Höhe) mit Farbe links, sechs Stifte
const TX=0,TY=-2.35,TW=6.7,TH=2.1,S=170,[pc,px]=cv(TW*S,TH*S);px.fillStyle='#a87f3a';px.fillRect(0,0,pc.width,pc.height);flecken(px,pc.width,pc.height,30,'rgba(50,30,8,.3)',50,200);flecken(px,pc.width,pc.height,20,'rgba(255,225,150,.2)',50,160);kratzer(px,pc.width,pc.height,60,'255,230,170');
const zy=t=>TY+(t-2)*.36,sx=i=>TX-1.95+i*.92;px.strokeStyle='#3a260c';px.lineWidth=5;px.strokeRect(14,14,pc.width-28,pc.height-28);px.lineWidth=3;for(let t=0;t<5;t++){px.beginPath();px.moveTo(.85*S,(TH/2-(zy(t)-TY))*S);px.lineTo((TW-.3)*S,(TH/2-(zy(t)-TY))*S);px.stroke()}
add(new RoundedBoxGeometry(TW+.2,TH+.2,.12,3,.05),alt,TX,TY,VZ);add(new T.PlaneGeometry(TW,TH),M('#fff',.75,.38,{map:tex(pc,1)}),TX,TY,VZ+.066).castShadow=false;
for(let t=0;t<5;t++){const m=new T.MeshPhysicalMaterial({color:FARBE[t],roughness:.15,clearcoat:1,emissive:FARBE[t],emissiveIntensity:.35});add(new T.SphereGeometry(.12,20,12),m,TX-2.95,zy(t),VZ+.08)}
const stifte=L.tafel.map((t,i)=>{const m=M('#e8c06a',1,.18,{emissive:'#ffd27a',emissiveIntensity:0});add(new T.SphereGeometry(.15,24,14),m,sx(i),zy(t),VZ+.1);return{m,s:schein('#ffd27a',1.3,sx(i),zy(t),VZ+.4),v:0}});
// Tasten mit farbigem Stein
const KX=[-3.2,-1.6,0,1.6,3.2],tasten=KX.map((x,i)=>{const l=lampe(x,-4.02,.2,FARBE[i],sc,VZ-.03,messing),g=new T.Group();g.position.set(x,-5.2,VZ);sc.add(g);add(zyl(.66,.7,.12,48),alt,x,-5.2,VZ+.03);add(zyl(.2,.2,.5,24),messing,0,0,.25,g);const kap=new T.LatheGeometry([[0,.62],[.3,.6],[.48,.52],[.53,.42],[.5,.34],[0,.32]].map(p=>new T.Vector2(...p)).reverse(),48).rotateX(PI/2);add(kap,M('#d8a850',1,.22,{side:T.DoubleSide}),0,0,0,g);const m=new T.MeshPhysicalMaterial({color:FARBE[i],roughness:.2,clearcoat:1});add(new T.SphereGeometry(.2,24,12,0,2*PI,0,PI/2).rotateX(PI/2).scale(1,1,.5),m,0,0,.6,g);const k={l,g,d:0};teil('t'+i,x,-4.85,1.55,2.4,{druck:()=>taste(i)},sc,VZ+.7);return k});
// Federzeiger, Fortschritt, Kurbel
const GX=-2.75,GY=-.42;add(zyl(.78,.82,.2,60),messing,GX,GY,VZ+.05);const[zc,zx]=cv(320,320);zx.fillStyle='#eee3c2';zx.fillRect(0,0,320,320);flecken(zx,320,320,10,'rgba(120,80,30,.2)',30,110);const bg=(a,c,f,w)=>{zx.strokeStyle=f;zx.lineWidth=w;zx.beginPath();zx.arc(160,170,112,PI*(.85+1.3*a),PI*(.85+1.3*c));zx.stroke()};bg(0,.25,'#b3301d',24);bg(.25,1,'#3e7a4a',24);
// Spiralfeder als Zeichen
zx.strokeStyle='#33200e';zx.lineWidth=5;zx.beginPath();for(let i=0;i<=80;i++){const a=i*.2;zx.lineTo(160+Math.cos(a)*i*.32,238+Math.sin(a)*i*.32)}zx.stroke();
add(new T.CircleGeometry(.69,60),new T.MeshStandardMaterial({map:tex(zc,1),roughness:.8}),GX,GY,VZ+.155).castShadow=false;const nadel=new T.Group();nadel.position.set(GX,GY-.02,VZ+.18);sc.add(nadel);add(new T.BoxGeometry(.035,.52,.012),M('#111',.2,.6),0,.22,0,nadel).castShadow=false;add(zyl(.08,.08,.05,20),messing,0,0,0,nadel);
const fort=[-.9,-.3,.3,.9].map(x=>lampe(x,-.42,.14,'#ffd27a',sc,VZ-.03,messing));
const KUX=2.75,KUY=-.42,kur=new T.Group();kur.position.set(KUX,KUY,VZ);sc.add(kur);add(zyl(.36,.42,.16,40),messing,KUX,KUY,VZ+.05);add(zyl(.14,.14,.6,24),alt,0,0,.3,kur);add(new RoundedBoxGeometry(.24,1.05,.12,3,.05),messing,0,.4,.58,kur);add(zyl(.15,.2,.62,28),new T.MeshPhysicalMaterial({color:'#5d1f14',roughness:.25,clearcoat:1}),0,.8,.92,kur);
let feder=0,kw=0,raste=0;teil('kurbel',KUX,KUY+.05,2.3,2.3,{r:.85,dreh(d){if(L.fertig)return;if(d<0){kw+=d*.12;return}kw+=d;feder=Math.min(1,feder+d*.24);if(Math.floor(kw*10)!=raste){raste=Math.floor(kw*10);Ton.raste()}}},sc,VZ+.8);
// Sockel, Glocke, Vogel
const SY=CY+H/2+.1;add(new T.CylinderGeometry(2.35,2.55,.34,72),messing,0,SY+.15,0);add(new T.CylinderGeometry(2.1,2.1,.1,72),M('#2f4a2c',0,.95),0,SY+.35,0);
for(let i=0;i<46;i++){const a=rnd(7),r=Math.sqrt(rnd())*1.95,h=rnd(.4,.12);const o=add(new T.ConeGeometry(.035,h,5),M(['#4d7a3b','#6b8f45','#38602f'][i%3],0,.9),Math.cos(a)*r,SY+.4+h/2,Math.sin(a)*r);o.rotation.set(rnd(.3,-.3),0,rnd(.3,-.3));o.castShadow=false}
add(new T.TubeGeometry(new T.CatmullRomCurve3([[-1.35,SY+.3,-.2],[-1.05,SY+1.1,-.1],[-.3,SY+1.5,0],[.8,SY+1.62,.05],[1.5,SY+2,-.1]].map(p=>new T.Vector3(...p))),50,.09,10),M('#5b3d24',0,.85),0,0,0);
for(const[x,y,r]of[[-1,1.35,.6],[1.35,2.2,-.5],[.95,1.4,2.6],[-.75,1.0,2.2]]){const g=new T.SphereGeometry(.24,16,10).scale(1,.45,.12);const o=add(g,M('#7e9a4a',.6,.4,{side:T.DoubleSide}),x,SY+y,.1);o.rotation.z=r}
const glocke=new T.Group();sc.add(glocke);const gm=new T.MeshPhysicalMaterial({color:'#dfeef0',transparent:true,opacity:.1,roughness:.02,clearcoat:1,envMapIntensity:2.6,side:T.DoubleSide,depthWrite:false});add(new T.LatheGeometry([[2.02,0],[2.05,1],...Array.from({length:33},(_,i)=>[2.05*Math.cos(i/32*PI/2),2.15+2.03*Math.sin(i/32*PI/2)])].map(p=>new T.Vector2(...p)),72),gm,0,SY+.36,0,glocke).castShadow=false;add(new T.SphereGeometry(.17,24,16),messing,0,SY+4.66,0,glocke);
const V=new T.Group(),VY=SY+2.42;V.position.set(.05,VY,.1);V.rotation.y=-.62;sc.add(V);
const blau=M('#2f7f8c',.85,.3),gold=M('#e0aa48',1,.25),feders=(g,m,...p)=>add(g,m,...p);
add(new T.SphereGeometry(.72,40,28).scale(1.28,1,.95),blau,0,0,0,V).rotation.z=.32;add(new T.SphereGeometry(.6,40,28).scale(1.12,.98,.94),gold,.2,-.1,0,V).rotation.z=.4;
const kopf=new T.Group();kopf.position.set(.72,.62,0);V.add(kopf);add(new T.SphereGeometry(.47,36,24),blau,.05,.12,0,kopf);add(new T.SphereGeometry(.36,30,20),gold,.17,.03,0,kopf);
const ob=add(new T.ConeGeometry(.13,.46,16).rotateZ(-PI/2).translate(.2,0,0),messing,.46,.12,0,kopf),un=add(new T.ConeGeometry(.1,.36,16).rotateZ(-PI/2).translate(.15,0,0),alt,.46,.04,0,kopf);
for(const s of[-1,1]){add(new T.SphereGeometry(.1,20,14),gold,.27,.25,s*.33,kopf);add(new T.SphereGeometry(.075,20,14),new T.MeshPhysicalMaterial({color:'#050505',roughness:.05,clearcoat:1}),.3,.26,s*.375,kopf)}
for(let i=0;i<3;i++){const o=add(new T.ConeGeometry(.05,.42,8).translate(0,.2,0),i%2?gold:blau,-.05-i*.1,.5-i*.03,0,kopf);o.rotation.z=.35+i*.3}
const schwanz=new T.Group();schwanz.position.set(-.8,-.2,0);V.add(schwanz);for(let i=-2;i<=2;i++){const o=add(new T.SphereGeometry(.5,16,10).scale(1.25,.07,.2).translate(-.55,0,0),i%2?gold:blau,0,0,0,schwanz);o.rotation.y=i*.2;o.rotation.z=.28}
const fluegel=[-1,1].map(s=>{const g=new T.Group();g.position.set(.1,.18,s*.6);V.add(g);for(let i=0;i<4;i++){const o=add(new T.SphereGeometry(.5,18,12).scale(1.05-.13*i,.5-.07*i,.1),i%2?gold:blau,-.32-i*.13,-.05-i*.09,s*(.03+i*.045),g);o.rotation.z=.3+i*.07}return{g,s}});
for(const s of[-1,1])add(new T.CylinderGeometry(.035,.035,.5,8),alt,.1,-.75,s*.2,V);
const ei=add(new T.SphereGeometry(.42,36,28).scale(1,1.28,1),M('#f0b848',1,.16),0,SY+.9,.75);ei.visible=false;const eiS=schein('#ffd27a',3.4,0,SY+.9,1.5);
const warm=new T.PointLight('#ffd08a',0,12,1.8);warm.position.set(0,SY+2.5,2.6);sc.add(warm);
// Ablauf
let modus='steht',idx=0,uhr=0,schnabel=0,hops=0,nein=0,flug=0,blick=0;
const wach=()=>feder>.22&&!L.fertig;
function klang(i,l=.34){Ton.pfeife(TON[i],l);tasten[i].an=l*.85;schnabel=l}
function singe(warte=.7){modus='singt';idx=0;uhr=warte;L.da=0}
function taste(i){tasten[i].d=1;Ton.taste();if(L.fertig)return;if(!wach()){return}
 if(modus!='hoert'){modus='hoert';L.da=0}Ton.pfeife(TON[i],.3);tasten[i].an=.26;uhr=0;const st=L.stufe,r=L.spiele(i);
 if(r=='falsch'){nein=1;setTimeout(Ton.nein,180);L.stufe<3?singe(1.5):modus='hoert'}
 if(r=='stufe'){hops=1;setTimeout(()=>{Ton.glocke(1046,.22);Ton.glocke(1318,.18)},330);if(L.fertig){modus='flug';b.aus();setTimeout(b.ende,9500)}else if(L.stufe<3)singe(1.7);else modus='hoert'}}
let lebt=false,lebtSchon=false,fl=0;b.takt=(dt,zeit)=>{
 if(!L.fertig)feder=Math.max(0,feder-dt/110);const w=wach();if(w&&!lebt){lebt=lebtSchon=true;Ton.glocke(784,.15);L.stufe<3?singe(.9):modus='hoert'}if(!w)lebt=false;
 if(w){uhr-=modus=='singt'?dt:0;if(modus=='singt'&&uhr<=0){if(idx<L.soll.length){klang(L.soll[idx++]);uhr=.52}else{modus='hoert';uhr=0}}else if(modus=='hoert'&&L.stufe<3){uhr+=dt;if(uhr>(L.da?6:4.5))singe(.2)}}
 schnabel=Math.max(0,schnabel-dt);hops=Math.max(0,hops-dt*1.3);nein=Math.max(0,nein-dt*1.1);
 tasten.forEach((k,i)=>{k.an=Math.max(0,(k.an||0)-dt);k.l.soll=k.an>0?1:0;k.l.tick(dt);k.d=Math.max(0,k.d-dt*5);k.g.position.z=VZ-k.d*.2});fort.forEach((l,i)=>{l.soll=L.stufe>i?1:0;l.tick(dt)});
 const drei=L.stufe==3&&w;stifte.forEach((s,i)=>{const z=L.fertig||(drei&&i<L.da)?1:drei?.22+.18*Math.sin(zeit*3-i*.7):0;s.v+=(z-s.v)*Math.min(1,dt*8);s.m.emissiveIntensity=Math.max(0,s.v)*.9;s.s.material.opacity=Math.max(0,s.v)*.65});
 nadel.rotation.z=(.65-1.3*feder)*PI+Math.sin(zeit*31)*.008*(w?1:0);kur.rotation.z=-kw*2*PI;
 const leb=L.fertig?1:clamp((feder-.1)*8,0,1);blick+=((drei?1:0)-blick)*Math.min(1,dt*3);
 kopf.rotation.z=-(1-leb)*.75-blick*.55+Math.sin(zeit*1.7)*.05*leb+(schnabel>0?.18:0);kopf.rotation.y=Math.sin(zeit*.9)*.22*leb*(1-blick)+Math.sin(nein*22)*.65*Math.min(1,nein*2)-blick*.35;
 const o=schnabel>0?.32+.12*Math.sin(zeit*50):0;ob.rotation.z=o*.6;un.rotation.z=-o;schwanz.rotation.z=Math.sin(zeit*2.3)*.06*leb+(schnabel>0?-.16:0)-(1-leb)*.2;V.rotation.z=(schnabel>0?.07:0);warm.intensity=leb*9;
 let fw=.05+Math.max(0,Math.sin(hops*26))*.9*hops;
 if(modus=='flug'){flug+=dt;const t=flug;if(t<2.6){const n=Math.floor((t-.7)/.27);if(n>=0&&n<7&&n!=fl-1){fl=n+1;klang([0,2,3,4,3,2,4][n],.24)}}
  const h=clamp((t-2.4)/1.4,0,1),e=h*h*(3-2*h);glocke.position.y=e*7;glocke.position.x=e*1.2;glocke.visible=h<1;
  if(t>3.4){const q=t-3.4,k=Math.min(1,q/.9);fw=.35+Math.sin(q*27)*.95;V.position.set(.05+Math.sin(q*1.5)*2.1*Math.min(1,q/2)+(q>3?(q-3)**2*1.5:0),VY+k*.7+Math.max(0,q-.6)*.75,.1+Math.sin(q*1.1)*1.6*k);V.rotation.y=-.62-Math.sin(q*1.5)*.7;if(Math.floor(q/.3)!=fl){fl=Math.floor(q/.3);if(q<4.5)Ton.raste();if(fl%4==1&&q<5)klang([3,4,2,4][fl>>2&3],.2)}if(q>6)V.visible=false;
   ei.visible=true;const g=clamp(q/1.1,0,1);ei.scale.setScalar(Math.max(.01,1-(1-g)**3));ei.rotation.z=Math.sin(q*5)*.25*Math.exp(-q*.6);eiS.material.opacity=g*(.32+.12*Math.sin(zeit*2))}}
 fluegel.forEach(f=>f.g.rotation.x=-f.s*fw)};
b.hilf=()=>L.fertig?null:!wach()?[KUX,KUY,VZ+1.2]:L.stufe==3?[TX-2.95,TY,VZ+1]:[KX[L.soll[L.da]],-5.2,VZ+1.2];
const NAME=['rote','orange','gelbe','grüne','blaue'];
b.tipps(()=>L.fertig?null:!wach()?{id:'feder',texte:['Ihm fehlt der Schwung. Rechts ist eine Kurbel.','Kurbel im Uhrzeigersinn drehen, bis der Zeiger links im Grünen steht.']}:
 L.stufe<3?{id:'lied',texte:['Er singt dir etwas vor. Achte darauf, welche Lampe zu welchem Ton leuchtet.','Warte, bis er fertig ist. Dann dieselben Tasten in derselben Reihenfolge.',`Als Nächstes kommt die ${NAME[L.soll[L.da]]} Taste.`]}:
 {id:'tafel',texte:['Er singt nicht mehr, er schaut nach unten. Was steht auf der Tafel?','Jeder Stift ist ein Ton. Lies sie von links nach rechts, die Farben links sagen dir die Taste.',`Als Nächstes kommt die ${NAME[L.soll[L.da]]} Taste.`]},()=>lebtSchon*1+L.stufe);
b.L=L;b.los();
