import * as T from 'three';
import{RoundedBoxGeometry}from'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';
import{Maschine}from'./maschine.js';import*as Ton from'./ton.js';import{kerze}from'../../../quelle/kerze.js';
const PI=Math.PI,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
let ren;try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){document.getElementById('titel').hidden=true;document.getElementById('fehler').hidden=false;throw e}
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;document.body.prepend(ren.domElement);
const sc=new T.Scene();sc.background=new T.Color('#070605');sc.fog=new T.Fog('#070605',34,62);
const cam=new T.PerspectiveCamera(27,1,1,120);
sc.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.22;
const spot=new T.SpotLight('#ffd3a0',1500,60,.5,.75,1.9);spot.position.set(-11,14,17);spot.target.position.set(0,-1,0);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.normalBias=.03;spot.shadow.camera.near=8;spot.shadow.camera.far=45;sc.add(spot,spot.target);
const mond=new T.DirectionalLight('#7fa5d8',.55);mond.position.set(14,8,6);sc.add(mond);
const crtL=new T.PointLight('#5dffa0',0,16,1.8);crtL.position.set(-1.1,.95,1.7);const neoL=new T.PointLight('#ff7a30',0,9,1.8);neoL.position.set(0,-2.1,1.6);sc.add(crtL,neoL);

// ---- Oberflächen ----
function zellen(n,s){const[c,x]=cv(s,s),im=x.createImageData(s,s),p=Array.from({length:n},()=>[rnd(s),rnd(s)]);
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){let a=1e9,b=1e9;for(const q of p){let dx=Math.abs(i-q[0]),dy=Math.abs(j-q[1]);dx=Math.min(dx,s-dx);dy=Math.min(dy,s-dy);const d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}
  const v=clamp((Math.sqrt(b)-Math.sqrt(a))*22,0,255),k=(j*s+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255}
 x.putImageData(im,0,0);return c}
const hammer=zellen(150,192),tex=(c,farbe,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(farbe)t.colorSpace=T.SRGBColorSpace;return t};
function flecken(x,w,h,n,farbe,r0,r1){for(let i=0;i<n;i++){const r=rnd(r1,r0),a=rnd(w),b=rnd(h),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,farbe);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}}
function holz(w,h,bretter,ton){const[c,x]=cv(w,h),b=w/bretter;for(let i=0;i<bretter;i++){const l=rnd(1.15,.75);x.fillStyle=`rgb(${ton.map(v=>v*l|0)})`;x.fillRect(i*b,0,b,h);x.save();x.beginPath();x.rect(i*b,0,b,h);x.clip();
  for(let k=0;k<90;k++){x.strokeStyle=`rgba(${Math.random()<.6?'12,7,3':'190,140,90'},${rnd(.22,.03)})`;x.lineWidth=rnd(2.2,.4);const a=i*b+rnd(b),f=rnd(9);x.beginPath();for(let y=0;y<=h;y+=16)x.lineTo(a+Math.sin(y/90+f)*5+Math.sin(y/31+f)*1.5,y);x.stroke()}
  if(Math.random()<.7){const a=i*b+b*rnd(.7,.3),y=rnd(h);for(let r=16;r>1;r-=3){x.strokeStyle='rgba(10,5,2,.4)';x.beginPath();x.ellipse(a,y,r*.7,r*1.5,0,0,7);x.stroke()}}
  x.restore();x.fillStyle='#050302';x.fillRect(i*b-2,0,4,h)}return c}
const wandC=holz(1024,1024,7,[74,54,38]),tischC=holz(1024,1024,4,[104,73,46]);
const wand=new T.Mesh(new T.PlaneGeometry(70,46),new T.MeshStandardMaterial({map:tex(wandC,1,2.4,1.4),bumpMap:tex(wandC,0,2.4,1.4),bumpScale:4,roughness:.95,color:'#8a8078'}));wand.position.set(0,6,-7);wand.receiveShadow=true;
const tm=tex(tischC,1,2,1),tb=tex(tischC,0,2,1);for(const t of[tm,tb]){t.rotation=PI/2;t.repeat.set(1,3)}
const tisch=new T.Mesh(new T.BoxGeometry(60,1.4,15),new T.MeshStandardMaterial({map:tm,bumpMap:tb,bumpScale:3,roughness:.72}));tisch.position.set(0,-7.15,0);tisch.receiveShadow=true;sc.add(wand,tisch);

const lackC='#57665b',W=8.8,H=12.2,K=new T.Group();sc.add(K);
const koerper=new T.Mesh(new RoundedBoxGeometry(W+.5,H+.5,4,5,.28),new T.MeshStandardMaterial({color:'#3d4a42',metalness:.35,roughness:.42,bumpMap:tex(hammer,0,6,8),bumpScale:.7}));koerper.position.z=-2.05;koerper.castShadow=koerper.receiveShadow=true;K.add(koerper);
const S=160,[pc,px]=cv(W*S,H*S),X=x=>(x+W/2)*S,Y=y=>(H/2-y)*S;
px.fillStyle=lackC;px.fillRect(0,0,pc.width,pc.height);flecken(px,pc.width,pc.height,60,'rgba(20,28,22,.20)',80,340);flecken(px,pc.width,pc.height,40,'rgba(150,160,130,.10)',60,260);
// Schmutz an Rändern und unter Bedienteilen
for(const[a,b,r]of[[-2.9,-.3,1.4],[0,-.4,1.6],[2.9,-.3,1.4],[-3.2,-5,1.2],[1.2,-5,.9],[3.1,-5,.9]]){const g=px.createRadialGradient(X(a),Y(b),20,X(a),Y(b),r*S);g.addColorStop(0,'rgba(10,9,6,.6)');g.addColorStop(1,'transparent');px.fillStyle=g;px.fillRect(0,0,pc.width,pc.height)}
const rg=px.createLinearGradient(0,pc.height*.75,0,pc.height);rg.addColorStop(0,'transparent');rg.addColorStop(1,'rgba(48,28,14,.55)');px.fillStyle=rg;px.fillRect(0,0,pc.width,pc.height);
// Aufdruck: nur Zeichen, keine Wörter
const creme='#ddd3b4';px.strokeStyle=px.fillStyle=creme;px.lineCap=px.lineJoin='round';
const linie=(p,w=7)=>{px.lineWidth=w;px.beginPath();p.forEach(([a,b],i)=>i?px.lineTo(X(a),Y(b)):px.moveTo(X(a),Y(b)));px.stroke()};
const skala=(cx,cy,r,n,gross,l=.17)=>{for(let i=0;i<=n;i++){const a=(-135+270*i/n)*PI/180,g=i%gross==0?l*1.6:l;linie([[cx+Math.sin(a)*r,cy+Math.cos(a)*r],[cx+Math.sin(a)*(r+g),cy+Math.cos(a)*(r+g)]],i%gross==0?7:4)}};
const KY=-.15;skala(-2.95,KY,.98,10,5);skala(0,KY,1.28,50,5,.12);skala(2.95,KY,.98,15,15);
linie([[-2.83,-1.0],[-3.05,-1.3],[-2.85,-1.3],[-3.07,-1.6]],8);
px.lineWidth=7;px.beginPath();for(let i=0;i<=40;i++){const a=-.45+i*.0225;px.lineTo(X(a),Y(-1.58+Math.sin(i/40*PI*4)*.11))}px.stroke();
for(let i=0;i<4;i++)linie([[2.72,-1.16-i*.13],[3.12,-1.16-i*.13]],6);px.beginPath();px.moveTo(X(2.42),Y(-1.2));px.lineTo(X(2.62),Y(-1.29));px.lineTo(X(2.42),Y(-1.38));px.fill();
linie([[-4.0,-1.85],[4.0,-1.85]],3);linie([[-4.0,-4.15],[4.0,-4.15]],3);
// Betriebsart: Welle / Raster
px.lineWidth=7;px.beginPath();for(let i=0;i<=30;i++)px.lineTo(X(-1.62+i*.021),Y(-4.42+Math.sin(i/30*PI*4)*.08));px.stroke();for(let i=0;i<3;i++)for(let j=0;j<4;j++)if((i*5+j*3)%4)px.fillRect(X(-1.52+j*.13),Y(-5.62-i*.13),15,15);
px.beginPath();px.arc(X(1.2),Y(-5.85),15,0,7);px.fill();px.beginPath();px.moveTo(X(2.98),Y(-5.75));px.lineTo(X(3.25),Y(-5.87));px.lineTo(X(2.98),Y(-5.99));px.fill();
linie([[-3.2,-4.28],[-3.2,-4.46]],8);px.lineWidth=7;px.beginPath();px.arc(X(-3.2),Y(-5.78),14,0,7);px.stroke();
// Spuren: abgewetzter Lack, Kratzer, eingeritzte Zeichen des Vorbesitzers
px.globalCompositeOperation='source-over';
for(let i=0;i<150;i++){px.strokeStyle=`rgba(${Math.random()<.5?'200,205,190':'15,18,14'},${rnd(.28,.04)})`;px.lineWidth=rnd(2.2,.5);const a=rnd(pc.width),b=rnd(pc.height),l=rnd(170,15),w=rnd(7);px.beginPath();px.moveTo(a,b);px.lineTo(a+Math.cos(w)*l,b+Math.sin(w)*l);px.stroke()}
for(let i=0;i<260;i++){const kante=i%4,a=kante<2?rnd(pc.width):(kante==2?rnd(26):pc.width-rnd(26)),b=kante>1?rnd(pc.height):(kante?rnd(26):pc.height-rnd(26));px.fillStyle=Math.random()<.5?'#8d9189':'#6b4125';px.globalAlpha=rnd(.9,.3);px.beginPath();px.ellipse(a,b,rnd(20,3),rnd(12,2),rnd(3),0,7);px.fill()}px.globalAlpha=1;
const ritz=p=>{px.strokeStyle='rgba(8,9,7,.75)';linie(p.map(([a,b])=>[a+.012,b-.014]),6);px.strokeStyle='#c3c8bd';linie(p,3.5)};
const auf=(cx,cy,r,v)=>{const a=(-135+270*v)*PI/180;return[[cx+Math.sin(a)*r,cy+Math.cos(a)*r],[cx+Math.sin(a+.03)*(r+.36),cy+Math.cos(a+.03)*(r+.36)]]};
const STATION=.632,HERZ=.207;ritz(auf(-2.95,KY,1.1,.62));ritz(auf(0,KY,1.42,STATION));
ritz([[-.9,-2.0],[-.92,-3.1],[-.89,-4.05]]);// trennt 3 | 5
for(let i=0;i<4;i++)ritz([[-4.1+i*.09,2.0],[-4.12+i*.09,1.72]]);ritz([[-4.17,1.77],[-3.74,1.95]]);for(let i=0;i<3;i++)ritz([[-3.6+i*.09,2.0],[-3.62+i*.09,1.73]]);
const platte=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map:tex(pc,1),bumpMap:tex(hammer,0,7,9.7),bumpScale:.55,metalness:.3,roughness:.46}));platte.receiveShadow=true;K.add(platte);

const M=(c,m=.9,r=.35,e={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...e});
const chrom=M('#b9bdb8',1,.24),stahl=M('#7e837e',1,.42),bakelit=new T.MeshPhysicalMaterial({color:'#15110f',roughness:.34,clearcoat:.6,clearcoatRoughness:.25}),schwarz=M('#0a0a09',.2,.8);
const add=(g,m,x,y,z,p=K)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const zyl=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n).rotateX(PI/2);
for(const a of[-1,1])for(const b of[-1,1]){const s=add(zyl(.17,.19,.1,24),stahl,a*4.12,b*5.82,.05);const f=add(new T.BoxGeometry(.28,.045,.02),schwarz,0,0,.045,s);f.rotation.z=rnd(3);f.castShadow=false}
// Leuchtschein
const[gc,gx]=cv(128,128),gg=gx.createRadialGradient(64,64,0,64,64,64);gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.25,'rgba(255,255,255,.35)');gg.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);const scheinT=tex(gc,1);
const schein=(farbe,s,x,y,z)=>{const o=new T.Sprite(new T.SpriteMaterial({map:scheinT,color:farbe,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));o.scale.set(s,s,1);o.position.set(x,y,z);K.add(o);return o};

// ---- Bildröhre ----
const CX=-1.45,CY=3.55,[bc,bx]=cv(512,512);bx.fillStyle='#020503';bx.fillRect(0,0,512,512);const bt=tex(bc,1);bt.generateMipmaps=false;bt.minFilter=T.LinearFilter;
const ring=new T.LatheGeometry([[1.93,.02],[1.95,.3],[2.03,.4],[2.2,.38],[2.33,.2],[2.36,0]].map(p=>new T.Vector2(...p)),80).rotateX(PI/2);ring.scale(1,1,1);add(ring,new T.MeshStandardMaterial({color:'#1a1a18',metalness:.6,roughness:.36,side:T.DoubleSide}),CX,CY,0);
for(let i=0;i<8;i++){const a=i*PI/4+.39;add(zyl(.065,.075,.06,14),stahl,CX+Math.cos(a)*2.14,CY+Math.sin(a)*2.14,.41)}
const kap=new T.SphereGeometry(4.2,64,32,0,2*PI,0,.475);kap.rotateX(PI/2);{const p=kap.attributes.position,u=kap.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,.5+p.getX(i)/3.86,.5+p.getY(i)/3.86);p.setZ(i,p.getZ(i)-3.72)}kap.computeVertexNormals()}
const glas=new T.MeshPhysicalMaterial({color:'#050b08',roughness:.16,specularIntensity:.12,emissive:'#ffffff',emissiveMap:bt,emissiveIntensity:1.7,envMapIntensity:.7});add(kap,glas,CX,CY,.1).castShadow=false;
const crtS=schein('#38ff90',8,CX,CY,.7);

// ---- Zeigerinstrument ----
const GX=2.65,GY=4.62;add(new RoundedBoxGeometry(2.7,1.95,.34,4,.13),bakelit,GX,GY,.1);
const[zc,zx]=cv(512,352);zx.fillStyle='#e6dab6';zx.fillRect(0,0,512,352);flecken(zx,512,352,14,'rgba(120,80,30,.22)',40,170);
const bogen=(a,b,f,w)=>{zx.strokeStyle=f;zx.lineWidth=w;zx.beginPath();zx.arc(256,340,236,PI*(1.2+.6*a),PI*(1.2+.6*b));zx.stroke()};bogen(.54,.7,'#3e7a4a',20);bogen(.85,1,'#b3301d',20);bogen(0,1,'#1c1915',4);
for(let i=0;i<=20;i++){const a=PI*(1.2+.03*i),l=i%5?18:34;zx.strokeStyle='#1c1915';zx.lineWidth=i%5?3:6;zx.beginPath();zx.moveTo(256+Math.cos(a)*236,340+Math.sin(a)*236);zx.lineTo(256+Math.cos(a)*(236+l*.6),340+Math.sin(a)*(236+l*.6));zx.stroke()}
zx.lineWidth=6;zx.beginPath();zx.moveTo(262,190);zx.lineTo(246,216);zx.lineTo(262,216);zx.lineTo(248,244);zx.stroke();
const zif=add(new T.PlaneGeometry(2.3,1.55),new T.MeshStandardMaterial({map:tex(zc,1),roughness:.8,emissive:'#ffb060',emissiveMap:tex(zc,1),emissiveIntensity:0}),GX,GY,.275);zif.castShadow=false;
const nadel=new T.Group();nadel.position.set(GX,GY-.72,.3);K.add(nadel);const nm=add(new T.BoxGeometry(.028,1.12,.012),M('#111',.2,.6),0,.56,0,nadel);nm.castShadow=false;add(zyl(.13,.13,.05,24),bakelit,0,0,0,nadel);
add(new T.PlaneGeometry(2.3,1.55),new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.09,roughness:.05,clearcoat:1,envMapIntensity:2.5}),GX,GY,.33).castShadow=false;

// ---- Lautsprecher ----
add(new RoundedBoxGeometry(2.7,1.5,.12,3,.06),M('#23221f',.5,.5),GX,2.55,.03);add(new T.PlaneGeometry(2.46,1.26),new T.MeshBasicMaterial({color:'#040403'}),GX,2.55,.095);for(let i=0;i<9;i++)add(new RoundedBoxGeometry(.13,1.3,.1,2,.04),stahl,GX-1.1+i*.275,2.55,.12);

// ---- Drehknöpfe ----
const teile=[],fass=(name,x,y,w,h,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,.75);K.add(m);const t={name,m,x,y,...o};m.userData=t;teile.push(t);return t};
function knopf(name,x,y,r,o){const sh=new T.Shape(),n=r>1?40:28;for(let i=0;i<=n*4;i++){const a=i/(n*4)*2*PI,q=r*.8*(1+.028*Math.sign(Math.sin(a*n))*Math.min(1,Math.abs(Math.sin(a*n))*3));i?sh.lineTo(Math.sin(a)*q,Math.cos(a)*q):sh.moveTo(Math.sin(a)*q,Math.cos(a)*q)}
 const g=new T.Group();g.position.set(x,y,0);K.add(g);add(zyl(r*.92,r,.14,64),bakelit,0,0,.09,g);add(new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:3}),bakelit,0,0,.18,g);
 add(zyl(r*.6,r*.62,.05,48),chrom,0,0,.76,g);const s=add(new T.BoxGeometry(.06,r*.52,.03),M('#efe6cc',0,.5),0,r*.7,.75,g);s.castShadow=false;add(new T.BoxGeometry(.06,r*.2,.03),M('#efe6cc',0,.5),0,r*.89,.165,g);
 return fass(name,x,y,r*2.5,r*2.4,{knopf:true,g,r,...o})}
const Z={netz:false,volt:0,freq:.38,adr:0,raster:false,schalter:Array(8).fill(false)};
const kVolt=knopf('volt',-2.95,KY,.8),kFreq=knopf('freq',0,KY,1.08),kAdr=knopf('adr',2.95,KY,.8);kFreq.fein=.55;

// ---- Lampen und Schalter ----
const lampen=[],lampe=(x,y,r,farbe,z=0)=>{add(zyl(r*1.28,r*1.42,.16,6),chrom,x,y,z+.07);const m=new T.MeshPhysicalMaterial({color:'#3a1408',roughness:.2,clearcoat:1,emissive:farbe,emissiveIntensity:0});const d=new T.SphereGeometry(r,28,14,0,2*PI,0,PI/2).rotateX(PI/2);add(d,m,x,y,z+.14).castShadow=false;return{m,s:schein(farbe,r*8,x,y,z+.5),v:0,z:0}};
for(let i=0;i<8;i++)lampen.push(lampe(-3.15+i*.9,-2.42,.2,'#ff5a18'));const funk=lampe(3.95,1.35,.13,'#ffb020'),pilot=lampe(-3.2,-4.02+.0,.0001,'#f00');
function kipp(name,x,y,gr,f,o={}){add(zyl(.27*gr,.29*gr,.12,6),chrom,x,y,.06);add(zyl(.17*gr,.17*gr,.2,24),stahl,x,y,.12);const g=new T.Group();g.position.set(x,y,.2);K.add(g);const h=new T.CylinderGeometry(.115*gr,.065*gr,.62*gr,20).rotateX(PI/2);add(h,f||chrom,0,0,.32*gr,g);add(new T.SphereGeometry(.118*gr,20,12),f||chrom,0,0,.62*gr,g);return fass(name,x,y,o.w||.89,o.h||1.35,{kipp:true,g,w:0,...o})}
const kS=[];for(let i=0;i<8;i++)kS.push(kipp('s'+i,-3.15+i*.9,-3.38,1,null,{i}));
const rotM=new T.MeshPhysicalMaterial({color:'#a51d12',roughness:.3,clearcoat:.7,emissive:'#ff2a10',emissiveIntensity:0});const kNetz=kipp('netz',-3.2,-5.08,1.7,rotM,{w:1.7,h:1.7}),kArt=kipp('art',-1.32,-5.0,1.2,null,{w:1.5,h:1.6});
function taste(name,x,y,farbe){add(zyl(.52,.58,.14,48),chrom,x,y,.07);const m=new T.MeshPhysicalMaterial({color:farbe,roughness:.32,clearcoat:.6});const g=add(zyl(.38,.4,.34,48),m,x,y,.26);return fass(name,x,y,1.6,1.7,{taste:true,g,d:0})}
const kSchreib=taste('schreib',1.2,-5.02,'#d8cba4'),kLauf=taste('lauf',3.1,-5.02,'#2f6f4c');

// ---- Röhren obenauf und Antennendraht ----
const roehren=[];for(let i=0;i<3;i++){const x=-2.6+i*1.25,g=new T.Group();g.position.set(x,H/2+.25,-1.5);K.add(g);add(new T.CylinderGeometry(.36,.4,.3,32),bakelit,0,.15,0,g);
 const f=new T.MeshStandardMaterial({color:'#3a322a',metalness:.8,roughness:.5,emissive:'#ff6a18',emissiveIntensity:0});add(new T.CylinderGeometry(.17,.17,.8,20,1,true),M('#4a4d4c',.9,.45,{side:T.DoubleSide}),0,.8,0,g);for(const d of[-.06,.06])add(new T.CylinderGeometry(.022,.022,1.05,8),f,d,.85,.2,g);add(new T.TorusGeometry(.2,.014,8,30).rotateX(PI/2),f,0,1.26,0,g);
 const gl=new T.LatheGeometry([[.33,.28],[.34,.5],[.35,1.3],[.3,1.55],[.16,1.7],[.05,1.76],[0,1.84]].map(p=>new T.Vector2(...p)),36);const gm=add(gl,new T.MeshPhysicalMaterial({color:'#cfe0dc',transparent:true,opacity:.17,roughness:.03,clearcoat:1,envMapIntensity:3,side:T.DoubleSide,depthWrite:false}),0,0,0,g);gm.castShadow=false;
 const s=schein('#ff7a28',2.6,x,H/2+1.15,-1.1);roehren.push({f,s})}
add(new T.TubeGeometry(new T.CatmullRomCurve3([[3,6.2,-1.5],[3,7.4,-1.6],[3.9,9.2,-2.4],[3.4,12,-4],[4.4,20,-6]].map(p=>new T.Vector3(...p))),60,.045,8),M('#8a5a35',.9,.45),0,0,0);add(new T.CylinderGeometry(.16,.24,.4,20),M('#e8e0cc',0,.3),3,6.6,-1.5);
add(new T.TubeGeometry(new T.CatmullRomCurve3([[-4.4,-5,-2.6],[-5.6,-5.6,-2.2],[-6.2,-6.36,-.6],[-7.6,-6.36,1],[-10,-6.36,.4],[-16,-6.36,2]].map(p=>new T.Vector3(...p))),70,.12,10),M('#17120f',0,.8),0,0,0);
// Staub
const sg=new T.BufferGeometry(),sn=130,sp=new Float32Array(sn*3);for(let i=0;i<sn;i++){sp[i*3]=rnd(9,-9);sp[i*3+1]=rnd(11,-6);sp[i*3+2]=rnd(9,1.5)}sg.setAttribute('position',new T.BufferAttribute(sp,3));const staub=new T.Points(sg,new T.PointsMaterial({map:scheinT,color:'#ffd9a8',size:.085,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending}));sc.add(staub);

// ---- Zustand ----
const ma=new Maschine();let hitze=0,volt=0,ueber=0,zeit=0,takt=-1,q=0,puls=0,pulsBit=0,reg=0,schrittT=0,zeile=-1,antwort=0,fund=null,zuckt=0,herzT=0,fertig=false,ruhe=0,etappe='',nLampe=0,falschT=0;
const lebt=()=>Z.netz&&hitze>.6;
const bitF=b=>220*2**(b*3/12),bit=v=>v?31-Math.clz32(v):0;
function sende(v,ich){puls=1;pulsBit=bit(v);if(v)Ton.ton(bitF(pulsBit),.26,ich?.5:.42)}
function aus(knall){Z.netz=false;hitze*=knall?.2:1;ma.reset();zeile=-1;fund=null;falschT=0;if(knall){Ton.knall();zuckt=1}}
const TEXT=[['WER IST DA?'],['41 JAHRE','HAT NIEMAND','GEANTWORTET.'],['DU SUCHST','DEN SENDER','DRAUSSEN.'],['ICH BIN NICHT','DRAUSSEN.'],['ICH BIN','IN DER KISTE.']];
function schreib(){if(!lebt()||ma.laeuft||fund)return;ma.mem[Z.adr]=Z.schalter.reduce((s,b,i)=>s|b<<7-i,0);Ton.ton(660,.05,.25);if(Z.raster){Z.adr=Math.min(15,Z.adr+1)}}
function lauf(){if(!lebt()||fund)return;if(ma.laeuft){ma.laeuft=false;zeile=-1;return}ma.start();schrittT=.15;takt=-1}
function druck(t){Ton.init();ruhe=0;licht.versuch();
 if(t.kipp){if(t.name=='netz'){Ton.haupt();Z.netz?aus():Z.netz=true}else{Ton.klick();if(t.name=='art')Z.raster=!Z.raster;else Z.schalter[t.i]=!Z.schalter[t.i]}}
 if(t.taste){Ton.taste();t.d=1;t.name=='lauf'?lauf():schreib()}}
let adrF=0;
function dreh(t,d){ruhe=0;if(t.name=='adr'){const a=Z.adr;if(Math.round(adrF*15)!=a)adrF=a/15;adrF=clamp(adrF+d,0,1);Z.adr=Math.round(adrF*15);if(a!=Z.adr)Ton.raste()}else{const a=Z[t.name];Z[t.name]=clamp(a+d*(t.fein||1),0,1);if(Math.floor(a*40)!=Math.floor(Z[t.name]*40))Ton.raste()}}

// ---- Eingabe ----
const el=ren.domElement,ray=new T.Raycaster(),zeiger=new T.Vector2(),aktiv=new Map();let paX=0,paY=0;
const treffer=e=>{zeiger.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(zeiger,cam);const h=ray.intersectObjects(teile.map(t=>t.m));return h[0]&&h[0].object.userData};
const mitte=t=>{const v=new T.Vector3(t.x,t.y,.5).project(cam),w=new T.Vector3(t.x+t.r,t.y,.5).project(cam);return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight,r:(w.x-v.x)/2*innerWidth}};
el.addEventListener('pointerdown',e=>{const t=treffer(e);Ton.init();if(!t)return;el.setPointerCapture(e.pointerId);if(t.knopf)licht.versuch(),aktiv.set(e.pointerId,{t,x:e.clientX,y:e.clientY});else druck(t)});
el.addEventListener('pointermove',e=>{const a=aktiv.get(e.pointerId);if(a){const m=mitte(a.t),rx=a.x-m.x,ry=a.y-m.y,dx=e.clientX-a.x,dy=e.clientY-a.y,l=Math.max(Math.hypot(rx,ry),m.r*.75);dreh(a.t,(rx*dy-ry*dx)/(l*l)/(PI*1.5));a.x=e.clientX;a.y=e.clientY}
 else if(e.pointerType=='mouse'){const t=treffer(e);el.style.cursor=t?(t.knopf?'grab':'pointer'):'';paX=e.clientX/innerWidth*2-1;paY=e.clientY/innerHeight*2-1}});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>aktiv.delete(e.pointerId));
el.addEventListener('wheel',e=>{const t=treffer(e);if(t&&t.knopf){e.preventDefault();dreh(t,-Math.sign(e.deltaY)*(t.name=='adr'?1/15:.012))}},{passive:false});
addEventListener('keydown',e=>{if(e.repeat&&!/Arrow/.test(e.key)||e.ctrlKey||e.metaKey||e.target.tagName=='BUTTON')return;const k=e.key;if(k>='1'&&k<='8')druck(kS[k-1]);else if(k=='Enter')druck(kSchreib);else if(k==' '){e.preventDefault();druck(kLauf)}else if(k=='n')druck(kNetz);else if(k=='m')druck(kArt);else if(k=='ArrowUp'||k=='ArrowDown'){e.preventDefault();dreh(kAdr,(k=='ArrowUp'?-1:1)/15)}else if(k=='ArrowLeft'||k=='ArrowRight'){e.preventDefault();dreh(kFreq,k=='ArrowLeft'?-.01:.01)}else if(k=='q'||k=='w')dreh(kVolt,k=='q'?-.02:.02)});
const tonK=document.getElementById('ton');tonK.onclick=()=>{Ton.init();const a=Ton.stumm();tonK.textContent=a?'Ton an':'Ton aus';tonK.setAttribute('aria-pressed',a)};
let dist0=40;function groesse(){const w=innerWidth,h=innerHeight;ren.setSize(w,h);cam.aspect=w/h;const t=Math.tan(cam.fov*PI/360);dist0=Math.max(15.6/2/t,9.75/2/t/cam.aspect)+.6;cam.updateProjectionMatrix()}addEventListener('resize',groesse);groesse();

// ---- Bild auf der Röhre ----
function bild(dt){const l=lebt()?clamp((hitze-.6)*4,0,1):0;bx.globalCompositeOperation='source-over';bx.fillStyle=`rgba(1,5,3,${Z.raster||fund?.35:.2})`;bx.fillRect(0,0,512,512);
 if(l>0){const wack=(volt<.54||volt>.72)?(Math.random()<.3?.35:.8):1,gr=a=>`rgba(120,255,170,${a*l*wack})`;bx.save();bx.translate(256+(wack<1?rnd(6,-6):0),256);
  if(fund&&fund.t>1.5){const t=fund.t-1.5,n=Math.floor(t/3.6);if(n<TEXT.length){const z=TEXT[n],k=Math.floor((t%3.6)*16);let rest=k;bx.fillStyle=gr(1);bx.font='700 42px "Courier New",monospace';bx.textAlign='left';z.forEach((s,i)=>{const teil=s.slice(0,Math.max(0,rest));rest-=s.length;bx.fillText(teil,-s.length*12.6,(i-(z.length-1)/2)*58+14)});if(k<z.join('').length&&Math.random()<.35)Ton.ton(rnd(420,360),.025,.12)}else auge(gr,t)}
  else if(Z.raster){const bw=33,bh=23;for(let r=0;r<16;r++)for(let i=0;i<8;i++){const an=ma.mem[r]>>7-i&1,akt=zeile>=0?r==zeile:r==Z.adr;bx.fillStyle=gr(an?(akt?1:.62):(akt?.2:.07));bx.fillRect(-4*bw+i*bw+2,-8*bh+r*bh+2,bw-4,bh-4)}
   const r=zeile>=0?zeile:Z.adr,y=-8*bh+r*bh+11;bx.fillStyle=gr(1);bx.beginPath();bx.moveTo(-4*bw-26,y-9);bx.lineTo(-4*bw-8,y);bx.lineTo(-4*bw-26,y+9);bx.fill()}
  else{bx.strokeStyle=gr(.1);bx.lineWidth=1;for(let i=-4;i<=4;i++){bx.beginPath();bx.moveTo(i*50,-240);bx.lineTo(i*50,240);bx.moveTo(-240,i*50);bx.lineTo(240,i*50);bx.stroke()}
   const h=Math.exp(-(((Z.freq-HERZ)/.02)**2)),n=(1-Math.max(q,h))*58+3,am=puls*105*(ma.laeuft?1:q),f=.05+pulsBit*.032;
   if(fertig)auge(gr,zeit,.16);bx.strokeStyle=gr(.95);bx.lineWidth=3.2;bx.shadowColor='#4dff9a';bx.shadowBlur=9;bx.beginPath();for(let x=-240;x<=240;x+=3){const e=Math.exp(-((x/150)**4)),hp=((x+240)/480+zeit*.45)%1,he=h*(120*Math.exp(-(((hp-.3)/.018)**2))-55*Math.exp(-(((hp-.36)/.03)**2)));bx.lineTo(x,Math.sin(x*f+zeit*22)*am*e+rnd(1,-1)*n*Math.sin(x*.02+zeit*5)-he)}bx.stroke();bx.shadowBlur=0}
  bx.restore();bx.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<512;y+=4)bx.fillRect(0,y,512,1.5)}
 bt.needsUpdate=true;return l}
function auge(gr,t,a=1){const zu=t%4.2<.16;for(let r=0;r<6;r++)for(let i=0;i<8;i++)if(ma0[r]>>7-i&1){if(zu&&r!=2&&r!=3)continue;bx.fillStyle=gr(a);bx.fillRect(-160+i*40+3,-120+r*40+3,34,34)}}
const ma0=ma.mem.slice(9,15);

// ---- Kerze mit Tipps ----
let weit=0;const TIPPS=[
 ['Ohne Strom schweigt sie. Der rote Schalter.'],
 ['Links regelst du die Spannung. Der Zeiger oben zeigt, was ihr guttut.','Zeiger ins Grüne, dann ein paar Sekunden warten, bis die Röhren glühen. Im Roten fliegt die Sicherung.'],
 ['Das Rauschen ist kein Fehler. Da sendet jemand. Such ihn mit dem großen Regler.','Pfeift es? Je tiefer der Ton, desto näher bist du.','Jemand hat die Stelle in die Skala geritzt, rechts oben am großen Regler.'],
 ['Achte auf die Lampen: vier Zeichen, dann eine Pause. Worauf wartet er?','1, 2, 4, 8. Immer das Doppelte. Er will die nächsten vier hören.','Der kleine Schalter unten zeigt dir, was in der Kiste gespeichert ist.'],
 ['Jede Zeile ist ein Befehl. Drück den grünen Knopf und sieh zu, welche Zeile was auslöst.','Der Ritz trennt drei Schalter von fünf: links der Befehl, rechts eine Binärzahl.','Das Programm nimmt eine 1, sendet sie und verdoppelt dreimal. Mit welcher Zahl müsste es anfangen, um 16, 32, 64, 128 zu senden?','Rechter Regler ganz nach links. Nur den 3. und 4. Schalter hoch, heller Knopf, dann der grüne.']];
const stand=()=>!Z.netz?0:!lebt()?1:q<.4?2:!Z.raster&&weit<4?3:4;
const licht=kerze({T,sc,cam,zuenden:Ton.zuenden,tipp:()=>{if(fund||fertig)return null;const s=stand();return{id:s,texte:TIPPS[s]}},fort:()=>weit=Math.max(weit,stand())});

// ---- Schleife ----
function tick(dt){licht.tick(dt);zeit+=dt;ruhe+=dt;
 volt+=((Z.netz?Z.volt:0)-volt)*Math.min(1,dt*5);if(Z.netz&&volt>.85){ueber+=dt;if(ueber>1.3){ueber=0;aus(true)}}else ueber=0;
 const vor=hitze;hitze=clamp(hitze+(Z.netz&&volt>.48?dt/4.5:-dt/3),0,1);if(vor>.6&&hitze<=.6&&Z.netz){ma.reset();zeile=-1;fund=null}
 q=lebt()?Math.exp(-(((Z.freq-STATION)/.014)**2)):0;puls=Math.max(0,puls-dt*3.4);
 if(lebt()&&!fund){
  if(ma.laeuft){schrittT-=dt;if(schrittT<=0){schrittT=.36;const r=ma.schritt();zeile=r.zeile??-1;reg=ma.a;if(r.ton!=null)Ton.ton(110*2**(r.ton/12),.3,.4,'triangle');if(r.sende!=null){sende(r.sende,1);funk.v=1}
    if(!ma.laeuft){zeile=-1;if(ma.gesendet.length&&q>.55){if(ma.geloest&&!fertig)fund={t:0,k:0};else falschT=1.1}takt=-3}}}
  else if(q>.4&&!fertig){const n=Math.floor(zeit/.46);if(n!=tick.n){tick.n=n;if(falschT>0){falschT-=.46;Ton.ton(92,.3,.6,'sawtooth');puls=.6;pulsBit=0}else{takt=(takt+1)%11;if(takt>=0&&takt<4){reg=1<<takt;sende(reg)}else{reg=0;if(takt>=4&&takt<8)funk.v=1}}}}
  else if(!ma.laeuft)reg=0;
  const h=Math.exp(-(((Z.freq-HERZ)/.02)**2));if(h>.4||fertig){herzT-=dt;if(herzT<=0){herzT=2.2;Ton.herz()}}}
 if(fund){fund.t+=dt;const k=Math.floor(fund.t/.11);if(fund.t<1.5&&k!=fund.k){fund.k=k;reg=1<<k%8;Ton.ton(bitF(k%8),.09,.35)}if(fund.t>=1.5){reg=0;herzT-=dt;if(herzT<=0){herzT=2.2-Math.min(1,fund.t/25);Ton.herz();puls=1}}if(fund.t>1.5+3.6*TEXT.length+7){fund=null;fertig=true}}
 // Anzeigen
 const l=bild(dt),byte=!lebt()?0:fund?reg:ma.laeuft?ma.a:Z.raster?ma.mem[Z.adr]:reg;let summe=0;
 lampen.forEach((p,i)=>{const z=byte>>7-i&1;p.z+=(z-p.z)*Math.min(1,dt*(z?30:11));const f=p.z*(.93+Math.random()*.07);p.m.emissiveIntensity=f*4.2;p.s.material.opacity=f*.75;summe+=f});neoL.intensity=summe*5;
 funk.v=Math.max(0,funk.v-dt*3.5);funk.m.emissiveIntensity=funk.v*5;funk.s.material.opacity=funk.v*.8;
 rotM.emissiveIntensity=Z.netz?.75:0;zif.material.emissiveIntensity=Z.netz?.28:0;nadel.rotation.z=(.5-clamp(volt+(Z.netz?rnd(.005,-.005)*(volt>.8?6:1):0),-.02,1.04))*PI*.6;
 crtL.intensity=l*(Z.raster||fund?15:11)*(1+puls*.5);crtS.material.opacity=l*.13;glas.emissiveIntensity=1.9;
 roehren.forEach((r,i)=>{const h=hitze**2*(.95+Math.sin(zeit*13+i*2)*.05);r.f.emissiveIntensity=h*5;r.s.material.opacity=h*.5});
 spot.intensity=1500*(fund?.45:1)*(zuckt>0?(Math.random()<.5?.15:1.5):1);zuckt=Math.max(0,zuckt-dt*1.6);
 for(const t of teile){if(t.kipp){const an=t.name=='netz'?Z.netz:t.name=='art'?!Z.raster:Z.schalter[t.i];t.w+=((an?-.8:.62)-t.w)*Math.min(1,dt*28);t.g.rotation.x=t.w}if(t.taste){t.d=Math.max(0,t.d-dt*5);t.g.position.z=.26-t.d*.15}if(t.knopf)t.g.rotation.z=-(-135+270*Z[t.name]/(t.name=='adr'?15:1))*PI/180}
 // Wer lange feststeckt, dem hilft die Kiste selbst: das passende Teil glimmt.
 const ziel=fund||fertig?null:!Z.netz?kNetz:!lebt()?(volt<.48?kVolt:null):q<.4?kFreq:!Z.raster?kArt:kAdr,neu=ziel?ziel.name:'';if(neu!=etappe){etappe=neu;ruhe=Math.min(ruhe,0)}
 const w=ziel&&ruhe>30?Math.max(0,Math.sin(zeit*2.2))*.42:0;hilf.material.opacity=w;if(ziel)hilf.position.set(ziel.x,ziel.y,1.1);
 const g=Math.exp(-(((Z.freq-STATION)/.07)**2));Ton.pegel((Z.netz?.05+volt*.12:0)+(ueber?.25:0),lebt()&&!fund?.1*(1-q)*(fertig?.3:1):0,lebt()&&!fund?g*(1-q)*.1:0,120+Math.abs(Z.freq-STATION)*26000);
 for(let i=0;i<sn;i++){sp[i*3]+=Math.sin(zeit*.3+i)*dt*.09;sp[i*3+1]-=dt*.05;if(sp[i*3+1]<-6)sp[i*3+1]=11}sg.attributes.position.needsUpdate=true;
 const kx=ruhig?0:paX*1.7+Math.sin(zeit*.17)*.5,ky=ruhig?0:-paY*.8;cam.position.x+=(kx-cam.position.x)*Math.min(1,dt*2.5);cam.position.y+=(1.5+ky-cam.position.y)*Math.min(1,dt*2.5);cam.position.z=dist0;cam.lookAt(cam.aspect>1?0:0,.55,0)}
const hilf=schein('#ffc880',3.2,0,0,1);
let alt=performance.now();function rahmen(t){const dt=Math.min(.05,(t-alt)/1000);alt=t;tick(dt);ren.render(sc,cam);if(!halt)requestAnimationFrame(rahmen)}
let halt=location.hash=='#test';cam.position.set(0,1.5,dist0);
if(halt)window.kiste={licht,Z,ma,tick,render:()=>ren.render(sc,cam),druck,dreh,teile,mitte,cam,T,info:()=>({hitze,volt,q,fund:!!fund,fertig,reg,takt,zeile,lebt:lebt()})};else requestAnimationFrame(rahmen);
setTimeout(()=>document.getElementById('titel').classList.add('weg'),2600);
