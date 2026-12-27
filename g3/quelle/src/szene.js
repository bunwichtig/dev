// Darstellung: Gelände, Wasser, Wald, Dorf, Leute, Wetter, Kamera. Liest den Spielstand, ändert ihn nie.
import{T,U,stoff,holzstoff,gebaeude,ruine,geruest,tanne,birke,kahl,fels,halme,heide,mensch}from'./modelle.js';
import{N,I,kl,mix,drin,rausch,stunde,jz,wasser,mitte,nacht,mech,K,fertig}from'./kern.js';
import{zone}from'./mechanik.js';
const grob=matchMedia('(pointer:coarse)').matches,PI=Math.PI,R=3,V=N*R+1,AUS=34;const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
const PAL={
 moor:{nass:C('#241d15'),weich:C('#3d3121'),fest:C('#5a5a34'),hell:C('#6e5a3c'),weg:C('#6b543a'),rand:C('#1c1813'),wasser:'#0d1311',nebel:['#8d8f86','#b39a7c'],dichte:.021,schnee:.18},
 winter:{nass:C('#43372c'),weich:C('#6d6a66'),fest:C('#8f98a0'),hell:C('#8b8c84'),weg:C('#9a917f'),rand:C('#5d676e'),wasser:'#16242c',nebel:['#a9b9c7','#c3b0ad'],dichte:.021,schnee:.95},
 berg:{nass:C('#4b4336'),weich:C('#5f5a41'),fest:C('#66704a'),hell:C('#7c7655'),weg:C('#7f6c50'),rand:C('#4a4a40'),wasser:'#17282b',nebel:['#9fb0bd','#c9a88a'],dichte:.013,schnee:.12},
 lehen:{nass:C('#4a4128'),weich:C('#55602f'),fest:C('#65753a'),hell:C('#848047'),weg:C('#856d4b'),rand:C('#4c4a30'),wasser:'#16292b',nebel:['#a9b7b4','#d6ae86'],dichte:.014,schnee:0}};
PAL.grund={...PAL.moor,nebel:['#8b8796','#a88f90'],dichte:.017};
const TYP=['alle'];
export function szene(){
 const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let px=Math.min(devicePixelRatio,grob?1.75:2),bz=0;ren.setPixelRatio(px);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=!grob;ren.toneMapping=T.ACESFilmicToneMapping;document.getElementById('bild').append(ren.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.5,220);sc.fog=new T.FogExp2('#888',.02);sc.background=new T.Color('#888');
 const hemi=new T.HemisphereLight('#cfd8dd','#5a4a38',1),son=new T.DirectionalLight('#fff',2);son.castShadow=true;son.shadow.mapSize.setScalar(grob?1024:2048);son.shadow.bias=-.0006;son.shadow.normalBias=.035;sc.add(hemi,son,son.target);
 const glut=new T.PointLight('#ff8a3c',0,15,1.6);glut.position.set(0,1,0);sc.add(glut);
 const dyn=new T.Group();sc.add(dyn);const mat=holzstoff(),fmat=new T.MeshStandardMaterial({color:'#17130f',emissive:'#ff9d45',emissiveIntensity:0,roughness:.4});
 const mk=(z)=>{const c=document.createElement('canvas');c.width=c.height=128;z(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const weich=mk(x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
 const wolke=mk(x=>{for(let i=0;i<26;i++){const a=i*2.4,r=34*Math.sqrt(i/26),px=64+Math.cos(a)*r,py=64+Math.sin(a)*r,q=26-r*.3,g=x.createRadialGradient(px,py,0,px,py,q);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}});
 // Gelände
 const bmat=stoff(new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0}),'boden');
 const geo=new T.PlaneGeometry(N,N,V-1,V-1).rotateX(-PI/2);geo.translate(N/2,0,N/2);geo.setAttribute('color',new T.BufferAttribute(new Float32Array(V*V*4),4));const land=new T.Mesh(geo,bmat);land.receiveShadow=true;land.castShadow=true;sc.add(land);
 const G2=N+AUS*2,g2=new T.PlaneGeometry(G2,G2,G2/2,G2/2).rotateX(-PI/2);g2.translate(N/2,0,N/2);g2.setAttribute('color',new T.BufferAttribute(new Float32Array(g2.attributes.position.count*4),4));const fern=new T.Mesh(g2,bmat);fern.receiveShadow=true;sc.add(fern);
 // Wasser
 const wt=new T.CanvasTexture((()=>{const c=document.createElement('canvas'),n=128;c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n),h=(i,j)=>{let v=0;for(const[a,b,p]of[[1,2,0],[2,-1,1],[3,2,2],[-2,3,4],[4,-3,1.7],[1,5,3]])v+=Math.sin((a*i+b*j)/n*2*PI+p)/Math.hypot(a,b);return v};for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;d.data[k]=128+(h(i-1,j)-h(i+1,j))*120;d.data[k+1]=128+(h(i,j-1)-h(i,j+1))*120;d.data[k+2]=255;d.data[k+3]=255}x.putImageData(d,0,0);return c})());wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(26,26);
 const wmat=new T.MeshPhongMaterial({color:'#0d1311',specular:'#9fb0b8',shininess:90,normalMap:wt,normalScale:new T.Vector2(.8,.8),transparent:true,opacity:.86});const see=new T.Mesh(new T.PlaneGeometry(G2,G2).rotateX(-PI/2),wmat);see.position.set(N/2,-.07,N/2);see.receiveShadow=true;sc.add(see);
 // Instanzen
 const inst=(g,n,m=mat,schatten=true)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=schatten;o.receiveShadow=true;o.frustumCulled=false;o.count=0;sc.add(o);return o};
 const baeume={tanne:[0,1].map(v=>inst(tanne(v),1500)),birke:[0,1].map(v=>inst(birke(v),1100)),kahl:[0].map(v=>inst(kahl(v),900))};
 const steine=[0,1].map(v=>inst(fels(v),500)),gras=[0,1].map(v=>inst(halme(v),1900,mat,false)),kraut=inst(heide(0),1300,mat,false),schweb=inst(fels(3),140);
 const[mk0,mk1]=mensch(),leute=inst(mk0,90),koepfe=inst(mk1,90),last=inst(new T.DodecahedronGeometry(.1,0),90,new T.MeshStandardMaterial({roughness:.9,flatShading:true}));
 const D=new T.Object3D(),Q=new T.Color();
 const punkte=(n,gr,farbe,tx,add)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3).fill(-99);g.setAttribute('position',new T.BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({map:tx,size:gr,color:farbe,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));o.frustumCulled=false;sc.add(o);return{o,p,g}};
 const schnee=punkte(1500,.1,'#fff',weich),schein=punkte(80,2.3,'#ff9a48',weich,1),lichter=punkte(60,.55,'#ffd28a',weich,1),rauch=[];
 for(let i=0;i<90;i++){const s=new T.Sprite(new T.SpriteMaterial({map:wolke,color:'#b9b4ad',transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.l=9;sc.add(s);rauch.push(s)}let ri=0;
 const baenke=[];for(let i=0;i<26;i++){const s=new T.Sprite(new T.SpriteMaterial({map:wolke,transparent:true,opacity:0,depthWrite:false}));s.scale.set(11,3.2,1);s.u=Math.random();s.w=Math.random();sc.add(s);baenke.push(s)}
 // Regen als Striche
 const rg=new T.BufferGeometry(),rp=new Float32Array(900*6);rg.setAttribute('position',new T.BufferAttribute(rp,3));const regen=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#b9c6cc',transparent:true,opacity:.35}));regen.frustumCulled=false;regen.visible=false;sc.add(regen);
 // Auswahlring und Vorschau
 const ring=new T.Mesh(new T.RingGeometry(.94,1,48).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffcf8a',transparent:true,opacity:.9,depthTest:false}));ring.renderOrder=5;ring.visible=false;sc.add(ring);
 const geist=new T.Group(),gfl=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#8fd08a',transparent:true,opacity:.35,depthTest:false,depthWrite:false}));gfl.renderOrder=4;geist.add(gfl);const gmat=holzstoff();gmat.transparent=true;gmat.opacity=.72;let gtyp='',gmod=null,gr=null;geist.visible=false;sc.add(geist);gr=new T.Mesh(new T.RingGeometry(.985,1,72).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffe2b0',transparent:true,opacity:.6,depthTest:false}));geist.add(gr);

 let S=null,P=PAL.moor,cache={},bm=new Map(),zeit=0,blick={x:N/2,y:N/2,d:22,w:.7,zx:N/2,zy:N/2,zd:22,zw:.7},anzeige={},fw=0,neuB=0;
 const roh=(x,y)=>{const i=I(kl(x,0,N-1),kl(y,0,N-1)),h=S.h[i];return h<0&&S.eis[i]>.15?0:h};
 const hv=(x,y)=>{x-=.5;y-=.5;const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b;return mix(mix(roh(a,b),roh(a+1,b),f),mix(roh(a,b+1),roh(a+1,b+1),f),g)};
 const eisig=(x,y)=>{const i=I(kl(x|0,0,N-1),kl(y|0,0,N-1));return S.h[i]<0&&S.eis[i]>.15};
 const ho=(x,y)=>{const h=hv(x,y);return h+(rausch(x*1.1+3,y*1.1,S.c.seed+31,2)-.5)*(eisig(x,y)||eisig(x-.5,y-.5)||eisig(x+.5,y+.5)?.03:.3)};
 const welt5=()=>S.c.welt=='grund';
 const palette=i=>welt5()&&S.c.variante=='viertel'?(K(S,'winter',i)?PAL.winter:K(S,'berg',i)?PAL.berg:K(S,'moor',i)?PAL.moor:PAL.lehen):welt5()&&S.h[i]>2.2?PAL.berg:P;
 const r1=new Float32Array(V*V),r2=new Float32Array(V*V);
 // Rauschen hängt nur am Seed: einmal rechnen, sonst ruckelt das Handy bei jedem Neuzeichnen des Bodens
 function rauschen(){for(let v=0;v<V;v++)for(let u=0;u<V;u++){const k=v*V+u,x=u/R,y=v/R;r1[k]=rausch(x*1.1+3,y*1.1,S.c.seed+31,2)-.5;r2[k]=rausch(x*.9,y*.9,S.c.seed+77,2)}}
 function boden(){const p=geo.attributes.position,c=geo.attributes.color.array;for(let v=0;v<V;v++)for(let u=0;u<V;u++){const k=v*V+u,x=u/R,y=v/R,tx=kl(x|0,0,N-1),ty=kl(y|0,0,N-1);
   const fx=x-.5,fy=y-.5,a=kl(Math.floor(fx),0,N-1),b=kl(Math.floor(fy),0,N-1),a1=kl(a+1,0,N-1),b1=kl(b+1,0,N-1),f=kl(fx-a),g=kl(fy-b),i0=I(a,b),i1=I(a1,b),i2=I(a,b1),i3=I(a1,b1),l=s=>mix(mix(s[i0],s[i1],f),mix(s[i2],s[i3],f),g);
   const h=hv(x,y)+r1[k]*(eisig(x,y)||eisig(x-.5,y-.5)||eisig(x+.5,y+.5)?.03:.3),fe=l(S.fest),pf=l(S.pfad),ta=l(S.tau),lo=l(S.locker),i=I(tx,ty),q=palette(i),n=r2[k],ei=l(S.eis);p.setY(k,h);
   let r,gg,bb;const mi=(A,B,t)=>{r=mix(A[0],B[0],t);gg=mix(A[1],B[1],t);bb=mix(A[2],B[2],t)},zu=(B,t)=>{r=mix(r,B[0],t);gg=mix(gg,B[1],t);bb=mix(bb,B[2],t)};
   const we=q===PAL.moor||q===PAL.grund?kl((fe-.08)/.75):kl(fe-.1);mi(we<.45?q.nass:q.weich,we<.45?q.weich:q.fest,we<.45?we/.45:(we-.45)/.55);zu(q.hell,kl((n-.45)*2.4)*.75*we);
   if(q===PAL.moor||q===PAL.grund)zu([.12,.045,.07],kl((.42-n)*3)*.35*we);
   zu(q.weg,kl(pf*1.3)*.85);zu(q.rand,kl(1-(h-.0)*4)*.8*(S.c.welt=='winter'?.4:1));if(ta>.05)zu([.055,.04,.03],kl(ta*1.25)*.85);if(lo>.3)zu([.33,.3,.26],(lo-.3)*.8);
   let schn=1-kl(pf*1.2)*.8-kl(ta*1.5);const bb0=S.bau[i]&&S._b.get(S.bau[i]);if(bb0&&bb0.typ!='pfahl'&&bb0.typ!='feld')zu(q.weg,.45),schn-=.3;
   if(S.h[i]<0&&ei>.12){zu([.25,.4,.5],kl(ei)*.95);schn=kl((n-.42)*2.6)*.8}
   if(hebt==1&&h>-.05){const z=zone(S,i);zu([[.1,.25,.4],[.35,.3,.12],[.45,.16,.1]][z],.35)}
   c[k*4]=r;c[k*4+1]=gg;c[k*4+2]=bb;c[k*4+3]=kl(schn)}
  p.needsUpdate=geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()}
 let hebt=0,fort=0;
 const aussen=(x,y)=>{const cx=kl(x,0,N),cy=kl(y,0,N),d=Math.hypot(x-cx,y-cy),n=rausch(x/7+9,y/7,S.c.seed+3)-.45;let h=ho(cx,cy);const berg=S.c.welt=='berg';
  if(berg){if(y<N*.4)h+=d*(S.c.variante=='gipfel'?-.45:.42)+n*d*.5;else if(S.c.variante=='gipfel')h-=d*.5;else h+=n*d*.18+(x<0||x>N?d*.1:0)}else h=mix(h,(n+.12)*2.6,kl(d/5))+kl((d-14)/20)*3.4*(n+.42);return h};
 function rand(){const p=g2.attributes.position,c=g2.attributes.color.array;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getZ(k),in_=x>1.5&&y>1.5&&x<N-1.5&&y<N-1.5,h=aussen(x,y);p.setY(k,in_?-8:h-.06);const n=rausch(x*.5,y*.5,S.c.seed+77,2),i=I(kl(x|0,0,N-1),kl(y|0,0,N-1)),q=palette(i),t=kl(h*1.4+n*.4);const A=q.weich,B=q.fest;for(let j=0;j<3;j++){let v=mix(A[j],mix(B[j],q.hell[j],kl(n*1.6-.5)),t);if(h<.1)v=mix(q.rand[j],v,kl(h*6+.4));c[k*4+j]=v}c[k*4+3]=1}p.needsUpdate=g2.attributes.color.needsUpdate=true;g2.computeVertexNormals()}
 const h2=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
 function wald(){const n={};const setz=(o,k,x,y,h,s,ry,kipp=0)=>{const j=n[k]=n[k]||0;if(j>=o.instanceMatrix.count)return;D.position.set(x,h,y);D.rotation.set(kipp,ry,kipp*.6);D.scale.setScalar(s);D.updateMatrix();o.setMatrixAt(j,D.matrix);n[k]=j+1};
  const baum=(i,x,y,h,s,q)=>{const v=h2(i,3),w=h2(i,5);let art='tanne';if(q===PAL.moor||q===PAL.grund)art=v<.42?'birke':v<.66?'kahl':'tanne';else if(q===PAL.lehen)art=v<.55?'birke':'tanne';else if(q===PAL.berg)art=v<.12?'kahl':'tanne';const l=baeume[art],z=w<.5?0:l.length-1;setz(l[z],art+z,x,y,h-.06,s,w*7,(h2(i,8)-.5)*.12)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=I(x,y),q=palette(i),b=S.baum[i];if(b>.05){for(let k=0;k<(b>.7?2:1);k++){const u=x+.18+h2(i,k*2+10)*.64,v=y+.18+h2(i,k*2+11)*.64;baum(i*3+k,u,v,ho(u,v),(.35+b*.6)*(.75+h2(i,k+20)*.5),q)}}
   if(S.fels[i]>0){const u=x+.5,v=y+.5;setz(steine[i%2],'s'+i%2,u,v,ho(u,v)-.05,.55+kl(S.fels[i]/12)*.75,h2(i,1)*7)}
   if(!S.bau[i]&&S.pfad[i]<.45&&q!==PAL.winter&&S.h[i]>-.25){const an=q===PAL.moor||q===PAL.grund?(S.h[i]<.25?3:1):q===PAL.berg?(h2(i,2)<.4?1:0):1;for(let k=0;k<an;k++){const u=x+h2(i,k+40),v=y+h2(i,k+50);setz(gras[(i+k)%2],'g'+(i+k)%2,u,v,ho(u,v)-.03,.55+h2(i,k+60)*.7,h2(i,k)*7)}if((q===PAL.moor||q===PAL.grund)&&S.h[i]>.2&&h2(i,9)<.6){const u=x+h2(i,70),v=y+h2(i,71);setz(kraut,'k',u,v,ho(u,v)-.02,.7+h2(i,72)*.8,h2(i,7)*7)}}}
  for(let k=0;k<1500;k++){const x=-AUS+h2(k,1)*(N+AUS*2),y=-AUS+h2(k,2)*(N+AUS*2);if(x>-.5&&y>-.5&&x<N+.5&&y<N+.5)continue;const f=rausch(x/5+40,y/5,S.c.seed+9);if(f<.46)continue;const h=aussen(x,y);if(h<.12||h>13)continue;baum(k*7+5000,x,y,h,.7+h2(k,4)*.6,palette(I(kl(x|0,0,N-1),kl(y|0,0,N-1))))}
  for(const a in baeume)baeume[a].forEach((o,z)=>{o.count=n[a+z]||0;o.instanceMatrix.needsUpdate=true});steine.forEach((o,z)=>{o.count=n['s'+z]||0;o.instanceMatrix.needsUpdate=true});gras.forEach((o,z)=>{o.count=n['g'+z]||0;o.instanceMatrix.needsUpdate=true});kraut.count=n.k||0;kraut.instanceMatrix.needsUpdate=true}
 const modell=(typ,s,ru)=>{const k=typ+(ru?'r':'')+(typ=='haus'?s%4:s%2);return cache[k]||(cache[k]=ru?ruine(typ,s%2):gebaeude(typ,typ=='haus'?s%4:s%2))};const geru={};
 function haeuser(){const da=new Set();for(const b of S.b){da.add(b.id);let o=bm.get(b.id);const art=(b.ruine?'r':'')+b.typ+b.x+','+b.y;if(o&&o.art!=art){dyn.remove(o);o=null}if(!o){o=new T.Group();o.art=art;const m=modell(b.typ,b.id,b.ruine),k=new T.Mesh(m.a,mat);k.castShadow=k.receiveShadow=true;o.k=new T.Group();o.k.add(k);if(m.f){o.f=new T.Mesh(m.f,fmat.clone());o.k.add(o.f)}o.add(o.k);const[x,y]=mitte(b);let dreh=0;if(b.typ!='feuer'&&b.typ!='pfahl'){const[fx,fy]=mitte(S.b[0]),w=Math.atan2(fx-x,fy-y);dreh=b.typ=='halle'||b.typ=='feld'?Math.round(w/PI*2)*PI/2:Math.round(w/PI*4)*PI/4+(h2(b.id,2)-.5)*.16}o.k.rotation.y=dreh;o.rauch=m.rauch;o.kx=(h2(b.id,5)-.5);o.kz=(h2(b.id,6)-.5);bm.set(b.id,o);dyn.add(o)}
   if(b.bau<1&&!b.ruine&&!o.g){const g=b.g;geru[g]=geru[g]||geruest(g);o.g=new T.Mesh(geru[g],mat);o.g.castShadow=true;o.add(o.g)}if(b.bau>=1&&o.g){o.remove(o.g);o.g=null}}
  for(const[id,o]of bm)if(!da.has(id)){dyn.remove(o);bm.delete(id)}}
 const KLEID=['#7a4a35','#4f5a64','#6b6340','#5b3f4d','#8a6a3c','#3f5548','#71584a','#8c7a5e'].map(c=>new T.Color(c)),TRAG={holz:'#8a6846',torf:'#2f231a',essen:'#8d4a3a',stein:'#918c85'};
 function personen(dt){let n=0,t=0;for(const r of S.l){if(n>=90)break;const o=r._v||(r._v={x:r.x,y:r.y,a:0});Object.defineProperty(r,'_v',{value:o,enumerable:false,writable:true,configurable:true});const e=Math.hypot(r.x-o.x,r.y-o.y);if(e>3){o.x=r.x;o.y=r.y}const f=Math.min(1,dt*14);o.x+=(r.x-o.x)*f;o.y+=(r.y-o.y)*f;const drinnen=r.tut&&(r.tut.art=='schlaf')&&r.heim;if(drinnen)continue;
   const geht=r.weg&&e>.002,ga=r.a||0;let da=ga-o.a;da-=Math.round(da/2/PI)*2*PI;o.a+=da*Math.min(1,dt*9);const leicht=mech(S,'berg')?1.6-S.schwere[zone(S,I(kl(o.x|0,0,N-1),kl(o.y|0,0,N-1)))]:0,arb=r.tut&&!r.weg&&(r.tut.art=='tu'||r.tut.art=='bau');
   const hop=geht?Math.abs(Math.sin(zeit*9+r.id))*.045*(1+Math.max(0,leicht-.6)*4):0;D.position.set(o.x,Math.max(ho(o.x,o.y),-.12)+hop,o.y);D.rotation.set(arb?.28+Math.sin(zeit*8+r.id)*.26:geht?.09:0,o.a,geht?Math.sin(zeit*9+r.id)*.07:0,'YXZ');D.scale.setScalar(1.18+h2(r.id,1)*.14);D.updateMatrix();leute.setMatrixAt(n,D.matrix);koepfe.setMatrixAt(n,D.matrix);leute.setColorAt(n,Q.copy(KLEID[r.id%8]).multiplyScalar(r.krank?.6:1));
   if(r.trag){D.translateY(.34);D.translateZ(-.13);D.scale.multiplyScalar(.95);D.updateMatrix();last.setMatrixAt(t,D.matrix);last.setColorAt(t,Q.set(TRAG[r.trag[0]]));t++}n++}
  leute.count=koepfe.count=n;last.count=t;for(const o of[leute,koepfe,last]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
 const puff=(x,h,y,g,f,o,l=3.4)=>{const s=rauch[ri=(ri+1)%rauch.length];s.position.set(x,h,y);s.l=0;s.m=l;s.g=g;s.o=o;s.material.color.set(f);s.material.rotation=Math.random()*6;s.visible=true};
 const A=new T.Color(),B=new T.Color();
 function licht(dt){const h=stunde(S),so=Math.sin((h-6)/12*PI),tag=kl(so*2.6+.35),daem=kl(1-Math.abs(so)*3.2),w=(h-6)/12*PI,tr=S.wetter?.45:0;
  const seite=Math.cos(w);son.position.set(blick.x+seite*26,8+Math.max(so,.0)*24+(so<0?14:0),blick.y+15);son.target.position.set(blick.x,0,blick.y);
  if(so>-.06){son.color.set('#fff1dc').lerp(A.set('#ff9a55'),daem*.85);son.intensity=3.3*kl(so*3.4+.2)*(1-tr*.8)}else{son.color.set('#8fb0e0');son.intensity=2.3}
  A.set(P.nebel[0]).lerp(B.set(P.nebel[1]),daem*.8);if(S.wetter)A.lerp(B.set('#7f868a'),.55);B.set('#2b3b50');A.lerp(B,1-kl(tag+.02));sc.fog.color.copy(A);sc.background.copy(A);const dz=S.wetter&&S.wetter.art=='schnee'?2.1:S.wetter&&S.wetter.art!='kaelte'?1.35:1;sc.fog.density+=(P.dichte*dz*(17/Math.max(17,blick.d))**.95-sc.fog.density)*Math.min(1,dt*.8);
  hemi.color.set('#cdd9e4').lerp(B.set('#86a3cc'),1-tag);hemi.groundColor.set('#6a5a48').lerp(B.set('#454a56'),1-tag);hemi.intensity=mix(2.9,1.35,tag);ren.toneMappingExposure=mix(1.42,1.12,tag)*(P===PAL.winter?mix(.68,.88,tag):P===PAL.moor||P===PAL.grund?mix(1.2,1,tag):1);
  wmat.specular.set('#8fa0a8').multiplyScalar(.25+tag*.75);wmat.color.set(P.wasser).lerp(A,.05);
  const ziel=S.c.welt=='winter'?.95:S.temp<3?.16+kl((1-S.temp)/9)*.72:P.schnee*(S.temp<8?.6:0);U.schnee.value+=(ziel-U.schnee.value)*Math.min(1,dt*.35);U.nass.value+=((S.wetter&&S.wetter.art=='regen'?1:P===PAL.moor?.45:.1)-U.nass.value)*Math.min(1,dt*.5);return{tag,daem}}
 const lampen=[];
 return{ren,cam,sc,blick,anzeige,hv,
  neu(s){S=s;P=PAL[S.c.welt];for(const[,o]of bm)dyn.remove(o);bm.clear();sc.fog.density=P.dichte;U.schnee.value=S.c.welt=='winter'?.95:S.temp<3?.16+kl((1-S.temp)/9)*.72:P.schnee;rauschen();boden();rand();wald();haeuser();const[x,y]=mitte(S.b[0]);Object.assign(blick,{x,y,zx:x,zy:y});neuB=0;S._boden=S._dreck=S._baum=0},
  zonen(an){if(hebt!=an){hebt=an;boden()}},
  geist(typ,x,y,ok,r,id=0){fort=id;if(!typ){geist.visible=false;return}if(gtyp!=typ){if(gmod)geist.remove(gmod);gmod=new T.Mesh(modell(typ,0).a,gmat);geist.add(gmod);gtyp=typ}const g=typ=='feld'||typ=='halle'?3:2;geist.visible=true;geist.position.set(x+g/2,Math.max(hv(x+g/2,y+g/2),0)+.04,y+g/2);gfl.scale.set(g,1,g);gfl.material.color.set(ok?'#8fd08a':'#e0553d');gmat.color.set(ok?'#fff':'#ff9b86');gr.visible=!!r;if(r)gr.scale.set(r,1,r)},
  ring(o){if(!o){ring.visible=false;return}ring.visible=true;if(o.g){const[x,y]=mitte(o);ring.position.set(x,hv(x,y)+.08,y);ring.scale.setScalar(o.g*.72)}else{const v=o._v||o;ring.position.set(v.x,ho(v.x,v.y)+.05,v.y);ring.scale.setScalar(.34)}},
  groesse(){const w=innerWidth,h=innerHeight;ren.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?42:34;cam.updateProjectionMatrix()},
  strahl(px,py){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(px/innerWidth*2-1,1-py/innerHeight*2),cam);const o=r.ray.origin,d=r.ray.direction;let haus=null;for(let t=2;t<130;t+=.14){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(x<0||z<0||x>=N||z>=N)continue;const h=Math.max(hv(x,z),-.07);const b=S.bau[I(x|0,z|0)]&&S._b.get(S.bau[I(x|0,z|0)]);if(!haus&&b&&y<h+(b.typ=='halle'?1.6:b.typ=='feld'?.15:.95)*Math.max(.2,b.bau)*(1-b.sink*.7))haus=b;if(y<=h)return{x,y:z,haus}}return null},
  schirm(x,y){const v=new T.Vector3(x,Math.max(hv(x,y),0),y).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},
  // Schafft das Gerät die Bildrate nicht, etwas gröber zeichnen
  groeber(){if(px<=1)return false;px=Math.max(1,px-.25);ren.setPixelRatio(px);return true},
  person(px,py,m=24){let best=null;const v=new T.Vector3();for(const r of S.l){if(r.tut&&r.tut.art=='schlaf'&&r.heim)continue;const o=r._v||r;v.set(o.x,ho(o.x,o.y)+.35,o.y).project(cam);const d=Math.hypot((v.x+1)/2*innerWidth-px,(1-v.y)/2*innerHeight-py);if(d<m){m=d;best=r}}return best},
  rutsch(weg){for(const w of weg)for(let k=0;k<3;k++){const x=w%N+Math.random(),y=(w/N|0)+Math.random();puff(x,hv(x,y)+.3,y,2.2,'#8d8373',.7,3)}},
  bild(dt){zeit+=dt;U.zeit.value=zeit;neuB-=dt;if(neuB<=0&&(S._boden||S._dreck||S._tag)){boden();S._boden=0;S._tag=0;neuB=.9}if(S._dreck||S._baum){wald();S._baum=0}haeuser();S._dreck=0;
   const f=Math.min(1,dt*9);blick.x+=(blick.zx-blick.x)*f;blick.y+=(blick.zy-blick.y)*f;blick.d+=(blick.zd-blick.d)*f;blick.w+=(blick.zw-blick.w)*f;const nei=mix(.62,1.02,kl((blick.d-8)/34)),bh=Math.max(0,hv(kl(blick.x,0,N),kl(blick.y,0,N)));blick.h=blick.h===undefined?bh:blick.h+(bh-blick.h)*f;
   cam.position.set(blick.x+Math.sin(blick.w)*Math.cos(nei)*blick.d,blick.h+Math.sin(nei)*blick.d,blick.y+Math.cos(blick.w)*Math.cos(nei)*blick.d);const ch=cam.position.x>0&&cam.position.x<N&&cam.position.z>0&&cam.position.z<N?hv(cam.position.x,cam.position.z):aussen(cam.position.x,cam.position.z);if(cam.position.y<ch+1.4)cam.position.y=ch+1.4;cam.lookAt(blick.x,blick.h+.4,blick.y);
   const{tag}=licht(dt),q=kl(blick.d*.95,14,38),sk=son.shadow.camera;if(Math.abs(sk.right-q)>1){sk.left=-q;sk.right=q;sk.top=q;sk.bottom=-q;sk.near=1;sk.far=80;sk.updateProjectionMatrix()}
   wt.offset.set(zeit*.006,zeit*.004);personen(dt);
   let ns=0;schein.p.fill(-99);lichter.p.fill(-99);const dunkel=1-tag;let nl=0;
   for(const b of S.b){const o=bm.get(b.id);if(!o)continue;const[x,y]=mitte(b),h=Math.max(hv(x,y),-.02);o.visible=b.id!=fort;o.position.set(x,h+.05-b.sink*1.15,y);o.rotation.set(o.kx*b.sink*.5,0,o.kz*b.sink*.5);if(!b.ruine)o.k.scale.y=b.bau<1?Math.max(.1,b.bau):1;if(o.g){o.g.position.y=0}
    const an=fertig(b)&&(b.typ=='haus'?(b.n||S.l.some(r=>r.heim==b.id)):b.typ=='halle'||b.arb.length),nachts=b.typ=='haus'||b.typ=='halle';if(o.f){const z=an&&(nachts?dunkel>.35:dunkel>.2&&!nacht(S)||b.typ=='grube')?(2.6+Math.sin(zeit*7+b.id)*.25)*Math.max(.5,dunkel):0;o.f.material.emissiveIntensity+=(z-o.f.material.emissiveIntensity)*Math.min(1,dt*3);if(z>.4&&ns<80){schein.p.set([x,h+.35,y],ns*3);ns++;if(S.c.stufe&&mech(S,'moor')&&nl<60){const s=S.b[0],mx=mitte(s)[0];/* Lichter unter Wasser */const wx=x+Math.sin(b.id)*7,wy=y+Math.cos(b.id*1.7)*7;if(drin(wx|0,wy|0)&&wasser(S,I(wx|0,wy|0))){lichter.p.set([wx,-.05,wy],nl*3);nl++}}}}
    const br=b.typ=='haus'?b.brennt||(S.temp<11&&an&&b.heizt):b.typ=='feuer'?1:b.typ=='grube'||b.typ=='rauch'||b.typ=='werk'||b.typ=='heiler'?b.arb.length&&!nacht(S):b.typ=='halle'&&S.temp<11;if(br&&o.rauch&&fertig(b)&&Math.random()<dt*(b.typ=='feuer'?2.2:1.1)){const c=Math.cos(o.k.rotation.y),s=Math.sin(o.k.rotation.y),[rx,ry,rz]=o.rauch;puff(x+rx*c+rz*s,o.position.y+ry,y-rx*s+rz*c,b.typ=='feuer'?.9:.6,'#c8c2ba',.42)}}
   if(S.c.variante=='wander'&&Math.random()<dt*14){const x=S.front+(Math.random()-.5)*6,y=Math.random()*N;if(x>0&&x<N)puff(x,hv(x,y)+.2,y,2.4,'#e4e6e6',.5,4)}
   schein.g.attributes.position.needsUpdate=lichter.g.attributes.position.needsUpdate=true;schein.o.material.opacity=.42*dunkel;lichter.o.material.opacity=.55*dunkel*(.7+.3*Math.sin(zeit*.7));
   const fe=S.b[0],[fx,fy]=mitte(fe),fk=S.c.welt=='winter'&&S.c.variante=='feuer'?.35+S.glut*.45:1;glut.position.set(fx,hv(fx,fy)+.8,fy);glut.intensity=(9+Math.sin(zeit*11)*1.4+Math.sin(zeit*17.3))*fk*(.25+dunkel*1.5);if(Math.random()<dt*9){const s=rauch[ri=(ri+1)%rauch.length];s.position.set(fx+(Math.random()-.5)*.2,hv(fx,fy)+.2,fy+(Math.random()-.5)*.2);s.l=0;s.m=.7;s.g=.42*fk+.1;s.o=1;s.material.color.set(Math.random()<.5?'#ffb24a':'#ff7a2a');s.feu=1;s.visible=true;s.material.blending=T.AdditiveBlending}
   for(const s of rauch){if(!s.visible)continue;s.l+=dt;const k=s.l/s.m;if(k>=1){s.visible=false;s.feu=0;s.material.blending=T.NormalBlending;continue}s.position.y+=dt*(s.feu?.9:.5);if(!s.feu){s.position.x+=dt*.28;s.material.color.lerp(sc.fog.color,dt*.35)}const g=s.g*(s.feu?1-k*.6:.45+k*1.5);s.scale.set(g,g,1);s.material.opacity=s.o*(s.feu?1-k:Math.min(1,k*6)*(1-k))}
   const ng=P===PAL.moor||P===PAL.grund?.34:P===PAL.winter?.2:.13;for(const s of baenke){s.u+=dt*.0035;if(s.u>1)s.u-=1;const x=-8+s.u*(N+16),y=-6+s.w*(N+12),h=x>0&&x<N&&y>0&&y<N?hv(x,y):0;s.position.set(x,Math.max(0,h)+.75,y);s.material.color.copy(sc.fog.color).lerp(B.set('#fff'),.12*tag);s.material.opacity=ng*Math.sin(s.u*PI)*(h>3?.4:1)*kl((blick.d-7)/9)}
   const art=S.wetter&&S.wetter.art,sch=S.temp<1&&(S.c.welt=='winter'||art),an=art=='schnee'?1500:sch?420:0;schnee.o.visible=an>0;if(an){const p=schnee.p,wi=art=='schnee'||art=='sturm'?4.5:.6;for(let i=0;i<an;i++){const k=i*3;p[k]+=dt*(wi+Math.sin(zeit+i)*.4);p[k+1]-=dt*(1.1+(i%7)*.12);p[k+2]+=dt*wi*.3;const L=24;p[k]=((p[k]-blick.x+L*50)%L+L)%L-L/2+blick.x;p[k+2]=((p[k+2]-blick.y+L*50)%L+L)%L-L/2+blick.y;const u=blick.h||0;if(p[k+1]<u-.5||p[k+1]>u+14)p[k+1]=u+Math.random()*13}schnee.g.setDrawRange(0,an);schnee.g.attributes.position.needsUpdate=true}
   const rn=(art=='regen'||art=='sturm')&&S.temp>=1;regen.visible=rn;if(rn){for(let i=0;i<900;i++){const k=i*6;const u=(h2(i,1)*24+zeit*(art=='sturm'?7:2))%24-12+blick.x,v=h2(i,2)*24-12+blick.y,h=(blick.h||0)+13-((h2(i,3)*13+zeit*15)%13);rp[k]=u;rp[k+1]=h;rp[k+2]=v;rp[k+3]=u-(art=='sturm'?.24:.07);rp[k+4]=h+.5;rp[k+5]=v}rg.attributes.position.needsUpdate=true}
   if(mech(S,'berg')){let n=0;for(let i=0;i<N*N&&n<140;i+=3){if(S.locker[i]<.35||S.h[i]<0)continue;const g=S.schwere[zone(S,i)];if(g>.95)continue;const x=i%N+h2(i,4),y=(i/N|0)+h2(i,5);D.position.set(x,ho(x,y)+.15+(1-g)*(1+h2(i,6))*(1+.25*Math.sin(zeit*.8+i)),y);D.rotation.set(zeit*.2+i,zeit*.13,0);D.scale.setScalar(.12+h2(i,7)*.2);D.updateMatrix();schweb.setMatrixAt(n++,D.matrix)}schweb.count=n;schweb.instanceMatrix.needsUpdate=true}else schweb.count=0;
   if(grob&&bz++%3==0)ren.shadowMap.needsUpdate=true;ren.render(sc,cam)},ruhig}}
