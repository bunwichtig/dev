import{buehne,T,RoundedBoxGeometry,PI,rnd,cv,tex,flecken,kratzer,M,zyl}from'./buehne.js';
import{Tresor}from'./tresor-logik.js';import*as Ton from'./ton.js';
const b=buehne({breite:9.6,hoehe:14.4,mitte:-.35,spotFarbe:'#ffe0ba'}),{add,schein,lampe,teil,sc}=b,L=new Tresor(),W=8.2,H=11.2,Y0=-.62;
const messing=M('#b98b3f',1,.3),stahl=M('#848b90',1,.38),dunkel=M('#14171a',.6,.5),creme='#e4d9b8';
// Gehäuse: hohler Kasten
const lack=M('#26343d',.45,.42),[rc,rx]=cv(256,256);rx.fillStyle='#808080';rx.fillRect(0,0,256,256);for(let i=0;i<9000;i++){rx.fillStyle=Math.random()<.5?'#6d6d6d':'#939393';rx.fillRect(rnd(256),rnd(256),2,2)}lack.bumpMap=tex(rc,0,3,3);lack.bumpScale=.6;
const G=new T.Group();G.position.y=Y0;sc.add(G);for(const s of[-1,1]){add(new RoundedBoxGeometry(.6,H+1,5,4,.12),lack,s*(W/2+.12),0,-2.6,G);add(new RoundedBoxGeometry(W+.8,.6,5,4,.12),lack,0,s*(H/2+.2),-2.6,G)}add(new T.BoxGeometry(W,H,.2),M('#0d1114',.3,.8),0,0,-4.9,G);
for(const s of[-1,1])add(new T.CylinderGeometry(.42,.5,.3,24),dunkel,s*3.4,-H/2-.55+.04,-1.4,G);
// Tür
const tuer=new T.Group();tuer.position.set(-W/2,Y0,0);sc.add(tuer);const D=new T.Group();D.position.x=W/2;tuer.add(D);add(new RoundedBoxGeometry(W-.24,H-.24,.5,4,.09),lack,0,0,-.27,D);
const S=150,[pc,px]=cv((W-.4)*S,(H-.4)*S),X=x=>(x+(W-.4)/2)*S,Y=y=>((H-.4)/2-y)*S;px.fillStyle='#33464f';px.fillRect(0,0,pc.width,pc.height);flecken(px,pc.width,pc.height,60,'rgba(8,14,18,.25)',80,330);flecken(px,pc.width,pc.height,30,'rgba(130,160,165,.10)',60,260);
px.strokeStyle=px.fillStyle='#b98b3f';px.lineWidth=5;px.strokeRect(38,38,pc.width-76,pc.height-76);px.lineWidth=2;px.strokeRect(50,50,pc.width-100,pc.height-100);
kratzer(px,pc.width,pc.height,120);
const strich=(x,p,zu)=>{x.beginPath();p.forEach(([a,c],i)=>i?x.lineTo(a,c):x.moveTo(a,c));if(zu)x.closePath();x.stroke()};
// sechs Zeichen: Sonne, Mond, Fisch, Haus, Schlüssel, Baum
const ZEICHEN=[(x,r)=>{x.beginPath();x.arc(0,0,r*.45,0,7);x.stroke();for(let i=0;i<8;i++){const a=i*PI/4;strich(x,[[Math.cos(a)*r*.65,Math.sin(a)*r*.65],[Math.cos(a)*r,Math.sin(a)*r]])}},
 (x,r)=>{x.beginPath();x.arc(0,0,r*.9,.9,5.4);x.arc(r*.42,0,r*.76,4.75,1.55,true);x.closePath();x.stroke()},
 (x,r)=>{x.beginPath();x.moveTo(r*.45,0);x.quadraticCurveTo(-r*.2,-r*.95,-r,0);x.quadraticCurveTo(-r*.2,r*.95,r*.45,0);x.lineTo(r,-r*.5);x.lineTo(r,r*.5);x.closePath();x.stroke();x.beginPath();x.arc(-r*.55,-r*.1,r*.07,0,7);x.fill()},
 (x,r)=>{strich(x,[[-r*.9,-r*.05],[0,-r*.9],[r*.9,-r*.05]]);strich(x,[[-r*.65,-r*.2],[-r*.65,r*.85],[r*.65,r*.85],[r*.65,-r*.2]]);strich(x,[[-r*.18,r*.85],[-r*.18,r*.3],[r*.2,r*.3],[r*.2,r*.85]])},
 (x,r)=>{x.beginPath();x.arc(-r*.55,0,r*.38,0,7);x.stroke();strich(x,[[-r*.17,0],[r*.95,0],[r*.95,r*.45]]);strich(x,[[r*.55,0],[r*.55,r*.38]])},
 (x,r)=>{strich(x,[[0,-r],[-r*.7,r*.4],[r*.7,r*.4]],1);strich(x,[[0,r*.4],[0,r]])}];
const male=(x,z,cx,cy,r,w,f)=>{x.save();x.translate(cx,cy);x.strokeStyle=x.fillStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';ZEICHEN[z](x,r);x.restore()};
const punkte=(n,cx,cy,f,ab=.24,r=11)=>{px.fillStyle=f;for(let i=0;i<n;i++){px.beginPath();px.arc(X(cx+(i-(n-1)/2)*ab),Y(cy),r,0,7);px.fill()}};
// Walzen: Punkte darüber. Eingeritzte Zeichen mit denselben Punkten in den vier Ecken.
const WX=[-2.4,-.8,.8,2.4],WY=-1.95,ECK=[[-3.2,4.72],[3.2,4.72],[-3.1,.3],[.72,.3]],ecke=[2,0,3,1].map(i=>ECK[i]);
WX.forEach((x,i)=>punkte(i+1,x,WY+.9,creme));
ecke.forEach(([x,y],i)=>{for(const[o,f]of[[3,'#0b1012'],[0,'#d5dcdb']]){male(px,L.loesung[i],X(x)+o,Y(y)+o,40,6,f);px.save();px.translate(o,o);punkte(i+1,x,y-.48,f,.2,8);px.restore()}});
px.strokeStyle=creme;px.lineWidth=4;const RX=-1.2,RY=2.1,GX=2.5,GY=2.85;
px.beginPath();px.moveTo(X(RX),Y(RY+1.66));px.lineTo(X(RX-.13),Y(RY+1.9));px.lineTo(X(RX+.13),Y(RY+1.9));px.closePath();px.fillStyle=creme;px.fill();
const HX=[-2.8,-1.4,0,1.4,2.8];px.lineWidth=3;for(let i=0;i<5;i++)for(const j of[i-1,i,i+1])if(j>=0&&j<5)strich(px,[[X(HX[i]),Y(-4.45)],[X(HX[j]),Y(-3.55)]]);
const platte=add(new T.PlaneGeometry(W-.4,H-.4),new T.MeshStandardMaterial({map:tex(pc,1),bumpMap:tex(rc,0,5,7),bumpScale:.7,metalness:.4,roughness:.42}),0,0,-.012,D);platte.castShadow=false;
for(const y of[-4,4])add(new T.CylinderGeometry(.2,.2,1.3,24),messing,-W/2+.02,y,.05,D);
// drei große Lampen: ein Schloss, eine Lampe
const gross=[-.75,0,.75].map(x=>lampe(x,4.75,.2,'#54ff9a',D,0,messing));
// Zahlenrad
const rad=new T.Group();rad.position.set(RX,RY,0);D.add(rad);const[dc,dx]=cv(768,768);dx.fillStyle='#101214';dx.fillRect(0,0,768,768);dx.translate(384,384);dx.strokeStyle=dx.fillStyle='#efe6cc';dx.font='700 46px Georgia,serif';dx.textAlign='center';dx.textBaseline='middle';
for(let i=0;i<60;i++){dx.save();dx.rotate(i/60*2*PI);dx.lineWidth=i%5?4:8;dx.beginPath();dx.moveTo(0,-372);dx.lineTo(0,i%5?-346:-330);dx.stroke();if(i%5==0)dx.fillText(i,0,-296);dx.restore()}
add(zyl(1.62,1.68,.12,72),messing,0,0,.05,rad);add(zyl(1.5,1.55,.2,72),dunkel,0,0,.14,rad);const zf=add(new T.CircleGeometry(1.48,72),new T.MeshStandardMaterial({map:tex(dc,1),roughness:.4,metalness:.3}),0,0,.246,rad);zf.castShadow=false;
const sh=new T.Shape();for(let i=0;i<=160;i++){const a=i/160*2*PI,q=.74*(1+.035*Math.sign(Math.sin(a*26)));i?sh.lineTo(Math.sin(a)*q,Math.cos(a)*q):sh.moveTo(0,q)}add(new T.ExtrudeGeometry(sh,{depth:.42,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:3}),stahl,0,0,.26,rad);add(zyl(.5,.54,.06,48),messing,0,0,.78,rad);
let tickN=0;teil('rad',RX,RY,3.5,3.5,{r:1.5,dreh(d){L.drehe(d);const n=Math.round(L.rad*60);if(n!=tickN&&!L.radFertig){tickN=n;Ton.tick(L.naehe()**6*1.3)}}},D);
// Tastzeiger
add(new RoundedBoxGeometry(2.3,1.7,.3,4,.12),dunkel,GX,GY,.1,D);const[zc,zx]=cv(460,320);zx.fillStyle='#e9dfbf';zx.fillRect(0,0,460,320);flecken(zx,460,320,12,'rgba(120,80,30,.2)',40,150);const bg=(a,c,f,w)=>{zx.strokeStyle=f;zx.lineWidth=w;zx.beginPath();zx.arc(230,300,205,PI*(1.2+.6*a),PI*(1.2+.6*c));zx.stroke()};bg(.9,1,'#2f8a55',26);bg(0,1,'#1c1915',4);for(let i=0;i<=10;i++){const a=PI*(1.2+.06*i);zx.lineWidth=5;strich(zx,[[230+Math.cos(a)*205,300+Math.sin(a)*205],[230+Math.cos(a)*(i%5?218:232),300+Math.sin(a)*(i%5?218:232)]])}
const zif=add(new T.PlaneGeometry(1.95,1.36),new T.MeshStandardMaterial({map:tex(zc,1),roughness:.8,emissive:'#ffb060',emissiveMap:tex(zc,1),emissiveIntensity:.2}),GX,GY,.255,D);zif.castShadow=false;const nadel=new T.Group();nadel.position.set(GX,GY-.6,.29);D.add(nadel);add(new T.BoxGeometry(.03,.95,.012),M('#111',.2,.6),0,.47,0,nadel).castShadow=false;add(zyl(.11,.11,.05,20),messing,0,0,0,nadel);
const klein=[-.45,0,.45].map(x=>lampe(GX+x,GY-1.12,.1,'#ffb52e',D,0,messing));
// Speichenrad
const griff=new T.Group();griff.position.set(GX,.62,0);D.add(griff);add(zyl(.34,.4,.5,32),messing,0,0,.25,griff);for(let i=0;i<5;i++){const g=new T.Group();g.rotation.z=i*2*PI/5;griff.add(g);add(new T.CylinderGeometry(.06,.075,.8,16),messing,0,.5,.45,g);add(new T.SphereGeometry(.14,20,14),messing,0,.95,.45,g)}
let gw=0,gs=0,auf=0,offen=false;teil('griff',GX,.62,2.1,2.1,{r:.9,dreh(d){if(offen)return;if(!L.offen){gs=Math.max(-.07,Math.min(.07,gs+d));if(Math.abs(gs)>=.069&&!this.zu){this.zu=1;Ton.nein()}return}gw+=Math.abs(d);if(Math.floor(gw*12)!=this.n){this.n=Math.floor(gw*12);Ton.klick()}if(gw>.6)oeffne()},los(){this.zu=0}},D);
function oeffne(){offen=true;Ton.riegel();setTimeout(Ton.knarren,350);b.aus();setTimeout(b.ende,5200)}
// Walzen
const walzen=WX.map((x,i)=>{const n=6,[c,k]=cv(1536,256);k.fillStyle='#e6dcbd';k.fillRect(0,0,1536,256);flecken(k,1536,256,26,'rgba(110,75,30,.18)',30,120);for(let z=0;z<n;z++){k.save();k.translate((z+.5)*256,128);k.rotate(PI/2);male(k,z,0,0,72,12,'#1b1f22');k.restore();k.fillStyle='rgba(40,30,15,.5)';k.fillRect(z*256-2,0,4,256)}
 const g=new T.Group();g.position.set(x,WY,-.28);D.add(g);const o=add(new T.CylinderGeometry(.66,.66,1.02,72,1,true).rotateZ(PI/2),new T.MeshStandardMaterial({map:tex(c,1),roughness:.55}),0,0,0,g);for(const s of[-1,1])add(new T.CylinderGeometry(.7,.7,.08,48).rotateZ(PI/2),messing,s*.55,0,0,g);
 for(const s of[-1,1])add(new RoundedBoxGeometry(1.36,.16,.3,3,.05),stahl,x,WY+s*.66,.08,D);
 teil('w'+i,x,WY,1.55,1.75,{druck(){if(L.walzenFertig)return;L.walze(i);Ton.klick();if(L.walzenFertig)geschafft()}},D);return{o,ist:0,soll:0}});
// Hebel und Lampen
const hl=HX.map(x=>lampe(x,-3.3,.19,'#ff8a24',D,0,b.chrom)),hebel=HX.map((x,i)=>{add(zyl(.3,.33,.13,6),b.chrom,x,-4.6,.06,D);const g=new T.Group();g.position.set(x,-4.6,.18);D.add(g);add(new T.CylinderGeometry(.14,.075,.72,20).rotateX(PI/2),b.chrom,0,0,.36,g);add(new T.SphereGeometry(.145,20,12),M('#a3231a',.1,.3),0,0,.74,g);const h={g,an:false,w:.62};teil('h'+i,x,-4.5,1.36,1.5,{druck(){h.an=!h.an;Ton.klick();const v=L.hebelFertig;L.hebel(i);if(!v&&L.hebelFertig)geschafft()}},D);return h});
function geschafft(){setTimeout(()=>{Ton.riegel();Ton.glocke(660,.2)},220)}
// Im Tresor: eine kleine Kiste, die zurückschaut
const inn=new T.Group();inn.position.set(0,Y0-2.4,-2.4);sc.add(inn);add(new T.BoxGeometry(W-.3,.25,4),M('#5a3f28',0,.7),0,-1.75,0,inn);add(new RoundedBoxGeometry(2.7,3.2,1.6,5,.14),M('#57665b',.35,.45),0,0,0,inn);const[ac,ax]=cv(256,256),at=tex(ac,1);add(new T.TorusGeometry(.98,.1,16,60),dunkel,0,.35,.82,inn);const sch=add(new T.CircleGeometry(.96,60),new T.MeshBasicMaterial({map:at}),0,.35,.83,inn);for(const x of[-.8,0,.8])add(zyl(.2,.23,.2,30),dunkel,x,-1.1,.86,inn);
const licht=new T.PointLight('#59ff9d',0,14,1.7);licht.position.set(0,.6,2.4);inn.add(licht);const AUGE=[60,66,153,153,66,60];let hz=1;
let nz=0;b.takt=(dt,zeit)=>{
 if(!offen&&L.warte(dt)){Ton.riegel();if(L.radFertig)geschafft()}
 const z=L.radFertig?1:L.trifft?.96+rnd(.03):L.naehe()**2*.84+rnd(.012)*L.naehe();nz+=(z-nz)*Math.min(1,dt*12);nadel.rotation.z=(.5-nz)*PI*.6;rad.rotation.z=-L.rad*2*PI;
 klein.forEach((l,i)=>{l.soll=L.stelle>i||(L.stelle==i&&L.trifft&&zeit%.2<.1)?1:0;l.tick(dt)});
 walzen.forEach((w,i)=>{w.soll=L.walzen[i];let d=((w.soll-w.ist)%6+6)%6;if(d>5.99)d=0;w.ist+=d*Math.min(1,dt*13);w.o.rotation.x=WINKEL(w.ist)});
 hebel.forEach(h=>{h.w+=((h.an?-.8:.62)-h.w)*Math.min(1,dt*26);h.g.rotation.x=h.w});hl.forEach((l,i)=>{l.soll=L.lampen[i]?1:0;l.tick(dt)});
 [L.radFertig,L.walzenFertig,L.hebelFertig].forEach((f,i)=>{gross[i].soll=f?1:0;gross[i].tick(dt)});
 gs*=Math.exp(-dt*7);griff.rotation.z=-(gw+gs)*2*PI;
 if(offen){auf=Math.min(1,auf+dt/2.6);const e=auf<.18?0:1-(1-(auf-.18)/.82)**3;tuer.rotation.y=-e*1.95;licht.intensity=e*42;b.spot.intensity=1600*(1-.45*e);hz-=dt;if(e>.9&&hz<0){hz=2.2;Ton.herz()}
  ax.fillStyle='#031008';ax.fillRect(0,0,256,256);const zu=zeit%3.8<.16;ax.fillStyle='#8dffbb';const k=Math.round(Math.sin(zeit*.7)*8);for(let r=0;r<6;r++)for(let i=0;i<8;i++)if(AUGE[r]>>7-i&1&&(!zu||r==2||r==3))ax.fillRect(48+i*20+(r>1&&r<4&&i>1&&i<6?k:0),68+r*20,17,17);at.needsUpdate=true}};
const WINKEL=v=>(v+.5)*PI/3;
b.hilf=()=>offen?null:!L.radFertig?[GX,GY+Y0]:!L.walzenFertig?(()=>{const i=L.walzen.findIndex((w,i)=>w!=L.loesung[i]);return[ecke[i][0],ecke[i][1]+Y0]})():!L.hebelFertig?[0,-3.9+Y0]:[GX,.62+Y0];
// Tipp zu dem Schloss, an dem zuletzt gearbeitet wurde, sonst zum ersten offenen
const TIPPS={rad:['Das Zahlenrad und der Zeiger gehören zusammen.','Je weiter der Zeiger ausschlägt, desto näher bist du. Steht er im Grünen, lass das Rad kurz los.','Drei Stellen nacheinander, für jede geht eine kleine Lampe an. Dreh langsam und kehr um, sobald der Zeiger fällt.'],
 w:['Auf der Tür sind vier Zeichen eingeritzt. Sieh dir an, was darunter steht.','Zähl die Punkte. Über den Walzen stehen auch welche.','Das Zeichen mit einem Punkt gehört auf die Walze mit einem Punkt, und so weiter.'],
 h:['Die Linien zeigen, welcher Hebel welche Lampen schaltet.','Alle fünf Lampen müssen leuchten. Jeder Hebel dreht seine eigene und die direkten Nachbarn um.','Zwei Hebel reichen immer. Probier Paare durch, Reihenfolge egal.'],
 griff:['Alle drei grünen Lampen sind an. Fehlt nur noch das Messingrad.']};
b.tipps(()=>{if(offen)return null;if(L.offen)return{id:'griff',texte:TIPPS.griff};const zu={rad:!L.radFertig,w:!L.walzenFertig,h:!L.hebelFertig},z=b.zuletzt||'',k=z=='rad'?'rad':/^[wh]\d/.test(z)?z[0]:'',id=zu[k]?k:Object.keys(zu).find(i=>zu[i]);return{id,texte:TIPPS[id]}},()=>L.stelle+3*L.walzenFertig+3*L.hebelFertig);
b.L=L;b.los();
