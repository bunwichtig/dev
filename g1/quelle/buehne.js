// Gemeinsame Bühne für die Geräte: Scheune, Licht, Materialien, Bedienteile, Eingabe.
import * as T from 'three';
import{RoundedBoxGeometry}from'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import{RoomEnvironment}from'three/examples/jsm/environments/RoomEnvironment.js';
import*as Ton from'./ton.js';import{kerze}from'./kerze.js';
export{T,RoundedBoxGeometry};
export const PI=Math.PI,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mische=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
export const tex=(c,farbe,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(farbe)t.colorSpace=T.SRGBColorSpace;return t};
export function flecken(x,w,h,n,farbe,r0,r1){for(let i=0;i<n;i++){const r=rnd(r1,r0),a=rnd(w),b=rnd(h),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,farbe);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}}
export function kratzer(x,w,h,n,hell='200,205,190'){for(let i=0;i<n;i++){x.strokeStyle=`rgba(${Math.random()<.5?hell:'12,12,12'},${rnd(.26,.04)})`;x.lineWidth=rnd(2.2,.5);const a=rnd(w),b=rnd(h),l=rnd(170,15),q=rnd(7);x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(q)*l,b+Math.sin(q)*l);x.stroke()}}
export function holz(w,h,bretter,ton,fuge=4){const[c,x]=cv(w,h),b=w/bretter;for(let i=0;i<bretter;i++){const l=rnd(1.15,.8);x.fillStyle=`rgb(${ton.map(v=>v*l|0)})`;x.fillRect(i*b,0,b,h);x.save();x.beginPath();x.rect(i*b,0,b,h);x.clip();
  for(let k=0;k<90*b/160;k++){x.strokeStyle=`rgba(${Math.random()<.6?'12,7,3':'200,145,90'},${rnd(.2,.03)})`;x.lineWidth=rnd(2.2,.4);const a=i*b+rnd(b),f=rnd(9);x.beginPath();for(let y=0;y<=h;y+=16)x.lineTo(a+Math.sin(y/90+f)*5+Math.sin(y/31+f)*1.5,y);x.stroke()}
  x.restore();if(fuge){x.fillStyle='#050302';x.fillRect(i*b-fuge/2,0,fuge,h)}}return c}
export const M=(c,m=.9,r=.35,e={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...e});
export const zyl=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n).rotateX(PI/2);

export function buehne({breite,hoehe,mitte=0,spotFarbe='#ffd3a0',scheune=true,grund='#070605',nebel=[34,62],umgebung=.3,kamY=1.5,kerzeOrt,staub=true}){
 let ren;try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){document.getElementById('titel').hidden=true;document.getElementById('fehler').hidden=false;throw e}
 ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;document.body.prepend(ren.domElement);
 const sc=new T.Scene();sc.background=new T.Color(grund);sc.fog=new T.Fog(grund,...nebel);const cam=new T.PerspectiveCamera(27,1,1,240);
 sc.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=umgebung;
 const spot=new T.SpotLight(spotFarbe,1600,60,.52,.75,1.9);spot.position.set(-11,14,17);spot.target.position.set(0,-1,0);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.normalBias=.03;spot.shadow.camera.near=8;spot.shadow.camera.far=45;sc.add(spot,spot.target);
 const mond=new T.DirectionalLight('#7fa5d8',.6);mond.position.set(14,8,6);sc.add(mond);
 if(scheune){const wc=holz(1024,1024,7,[74,54,38]),tc=holz(1024,1024,4,[104,73,46]);
 const wand=new T.Mesh(new T.PlaneGeometry(70,46),new T.MeshStandardMaterial({map:tex(wc,1,2.4,1.4),bumpMap:tex(wc,0,2.4,1.4),bumpScale:4,roughness:.95,color:'#8a8078'}));wand.position.set(0,6,-9);wand.receiveShadow=true;
 const tm=tex(tc,1),tb=tex(tc,0);for(const t of[tm,tb]){t.rotation=PI/2;t.repeat.set(1,3)}const tisch=new T.Mesh(new T.BoxGeometry(60,1.4,18),new T.MeshStandardMaterial({map:tm,bumpMap:tb,bumpScale:3,roughness:.72}));tisch.position.set(0,-7.15,0);tisch.receiveShadow=true;sc.add(wand,tisch)}
 const add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const[gc,gx]=cv(128,128),gg=gx.createRadialGradient(64,64,0,64,64,64);gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.25,'rgba(255,255,255,.35)');gg.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);const st=tex(gc,1);
 const schein=(farbe,s,x,y,z,p=sc)=>{const o=new T.Sprite(new T.SpriteMaterial({map:st,color:farbe,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));o.scale.set(s,s,1);o.position.set(x,y,z);p.add(o);return o};
 const sn=130,sp=new Float32Array(sn*3),sg=new T.BufferGeometry();for(let i=0;i<sn;i++){sp[i*3]=rnd(9,-9);sp[i*3+1]=rnd(11,-6);sp[i*3+2]=rnd(9,1.5)}sg.setAttribute('position',new T.BufferAttribute(sp,3));const pt=new T.Points(sg,new T.PointsMaterial({map:st,color:'#ffd9a8',size:.085,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending}));if(staub)sc.add(pt);
 const chrom=M('#b9bdb8',1,.24);
 const lampe=(x,y,r,farbe,p=sc,z=0,fass=chrom)=>{add(zyl(r*1.28,r*1.42,.16,28),fass,x,y,z+.07,p);const m=new T.MeshPhysicalMaterial({color:new T.Color(farbe).multiplyScalar(.13),roughness:.2,clearcoat:1,emissive:farbe,emissiveIntensity:0});add(new T.SphereGeometry(r,28,14,0,2*PI,0,PI/2).rotateX(PI/2),m,x,y,z+.14,p).castShadow=false;const s=schein(farbe,r*7,x,y,z+.5,p);let v=0;return{soll:0,tick(dt){v+=(this.soll-v)*Math.min(1,dt*(this.soll>v?26:9));m.emissiveIntensity=v*.8;s.material.opacity=v*.45}}};
 // Bedienteile: unsichtbare Trefferfläche plus Rückruf
 const teile=[],teil=(name,x,y,w,h,o,p=sc,z=.8)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);p.add(m);const t={name,m,x,y,r:Math.min(w,h)/2.5,...o};m.userData=t;teile.push(t);return t};
 const el=ren.domElement,ray=new T.Raycaster(),zg=new T.Vector2(),aktiv=new Map();let letzter,paX=0,paY=0,ruhe=0;
 const treffer=e=>{zg.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(zg,cam);const h=ray.intersectObjects(teile.map(t=>t.m));letzter=h[0];return h[0]&&h[0].object.userData};
 const ort=t=>{const a=t.m.getWorldPosition(new T.Vector3()),b=a.clone();b.x+=t.r;a.project(cam);b.project(cam);return{x:(a.x+1)/2*innerWidth,y:(1-a.y)/2*innerHeight,r:(b.x-a.x)/2*innerWidth}};
 el.addEventListener('pointerdown',e=>{Ton.init();const t=treffer(e);if(!t)return;ruhe=0;b.zuletzt=t.name;b.kerze&&b.kerze.versuch();if(t.dreh||t.zieh){el.setPointerCapture(e.pointerId);aktiv.set(e.pointerId,{t,x:e.clientX,y:e.clientY})}else t.druck(letzter)});
 el.addEventListener('pointermove',e=>{const a=aktiv.get(e.pointerId);if(a&&a.t.zieh){ruhe=0;a.t.zieh((e.clientX-a.x)/ort(a.t).r,(a.y-e.clientY)/ort(a.t).r);a.x=e.clientX;a.y=e.clientY}else if(a){ruhe=0;const m=ort(a.t),rx=a.x-m.x,ry=a.y-m.y,l=Math.max(Math.hypot(rx,ry),m.r*.6);a.t.dreh((rx*(e.clientY-a.y)-ry*(e.clientX-a.x))/(l*l)/(2*PI));a.x=e.clientX;a.y=e.clientY}else if(e.pointerType=='mouse'){const t=treffer(e);el.style.cursor=t?(t.dreh||t.zieh?'grab':'pointer'):'';paX=e.clientX/innerWidth*2-1;paY=e.clientY/innerHeight*2-1}});
 for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>{const a=aktiv.get(e.pointerId);if(a&&a.t.los)a.t.los();aktiv.delete(e.pointerId)});
 el.addEventListener('wheel',e=>{const t=treffer(e);if(t&&t.dreh){e.preventDefault();ruhe=0;t.dreh(-Math.sign(e.deltaY)/60)}},{passive:false});
 const tk=document.getElementById('ton');tk.onclick=()=>{Ton.init();const a=Ton.stumm();tk.textContent=a?'Ton an':'Ton aus';tk.setAttribute('aria-pressed',a)};
 document.getElementById('nochmal').onclick=()=>location.reload();
 let d0=40;const groesse=()=>{const w=innerWidth,h=innerHeight;ren.setSize(w,h);cam.aspect=w/h;const t=Math.tan(cam.fov*PI/360);d0=Math.max(hoehe/2/t,breite/2/t/cam.aspect)+.6;cam.updateProjectionMatrix()};addEventListener('resize',groesse);groesse();
 const hilf=schein('#ffc880',3,0,0,1.3),ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;let zeit=0;
 const b={T,ren,sc,cam,spot,add,schein,lampe,teil,teile,ort,chrom,hilf:null,takt:null,aus(){for(const t of teile)t.m.visible=false;teile.length=0},tipps(tipp,fort){b.kerze=kerze({T,sc,cam,zuenden:Ton.zuenden,tipp,fort,ort:kerzeOrt})},sage(t){let e=document.getElementById('sage');if(!e){e=document.createElement('p');e.id='sage';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;top:14%;transform:translateX(-50%);width:min(520px,88vw);margin:0;text-align:center;font-weight:700;font-size:clamp(18px,4.6vw,24px);text-shadow:0 2px 14px #000,0 0 4px #000;transition:opacity 1.2s;pointer-events:none';document.body.append(e)}if(b.sageOben)e.style.top=b.sageOben;e.style.opacity=0;setTimeout(()=>{e.textContent=t;e.style.opacity=1},e.textContent?900:60)},ende(){document.getElementById('nochmal').hidden=false},
  tick(dt){zeit+=dt;ruhe+=dt;b.takt(dt,zeit);b.kerze&&b.kerze.tick(dt);const h=b.hilf&&b.hilf();hilf.material.opacity=h&&ruhe>18?Math.max(0,Math.sin(zeit*2.2))*.42:0;if(h)hilf.position.set(h[0],h[1],h[2]||1.3);
   for(let i=0;i<sn;i++){sp[i*3]+=Math.sin(zeit*.3+i)*dt*.09;sp[i*3+1]-=dt*.05;if(sp[i*3+1]<-6)sp[i*3+1]=11}sg.attributes.position.needsUpdate=true;
   const kx=ruhig?0:paX*1.7+Math.sin(zeit*.17)*.5,ky=ruhig?0:-paY*.8;cam.position.x+=(kx-cam.position.x)*Math.min(1,dt*2.5);cam.position.y+=(kamY+mitte+ky-cam.position.y)*Math.min(1,dt*2.5);cam.position.z=d0;cam.lookAt(0,mitte,0)},render:()=>ren.render(sc,cam),
  los(){cam.position.set(0,kamY+mitte,d0);setTimeout(()=>document.getElementById('titel').classList.add('weg'),2200);if(location.hash=='#test'||globalThis.TEST){window.spiel=b;return}let alt=performance.now();const r=t=>{const dt=clamp((t-alt)/1000,0,.05);alt=t;b.tick(dt);b.render();requestAnimationFrame(r)};requestAnimationFrame(r)}};
 return b}
