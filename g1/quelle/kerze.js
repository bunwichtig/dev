// Kerze auf der Werkbank. Nach 30 Versuchen ohne Fortschritt brennt sie; Klick darauf gibt einen Tipp zum aktuellen Stand.
// tipp(): {id, texte:[vage … deutlich]} oder null. fort(): Zahl, die mit jedem gelösten Schritt wächst.
export const VERSUCHE=30,DANACH=15;
export function kerze({T,sc,cam,zuenden,tipp,fort,ort}){
 const g=new T.Group();sc.add(g);const add=(geo,m,y)=>{const o=new T.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const blech=new T.MeshStandardMaterial({color:'#8d6a33',metalness:1,roughness:.42}),wachs=new T.MeshStandardMaterial({color:'#e6d8b4',roughness:.55,emissive:'#ff9a3c',emissiveIntensity:0});
 add(new T.CylinderGeometry(.62,.5,.1,40),blech,.05);add(new T.TorusGeometry(.61,.04,10,40).rotateX(Math.PI/2),blech,.1);add(new T.CylinderGeometry(.27,.3,.78,32),wachs,.48);add(new T.TorusGeometry(.23,.05,10,32).rotateX(Math.PI/2),wachs,.87);add(new T.CylinderGeometry(.018,.018,.16,8),new T.MeshStandardMaterial({color:'#15100c'}),.94);
 const c=document.createElement('canvas');c.width=96;c.height=192;const x=c.getContext('2d');for(const[r,f]of[[34,'rgba(255,120,20,.5)'],[25,'rgba(255,190,70,.8)'],[14,'rgba(255,250,220,1)']]){x.filter='blur(5px)';x.fillStyle=f;x.beginPath();x.moveTo(48,166-r*3.7);x.quadraticCurveTo(48+r*1.25,146-r*.6,48,166);x.quadraticCurveTo(48-r*1.25,146-r*.6,48,166-r*3.7);x.fill()}
 const h=document.createElement('canvas');h.width=h.height=64;const y=h.getContext('2d'),v=y.createRadialGradient(32,32,0,32,32,32);v.addColorStop(0,'rgba(255,170,80,.8)');v.addColorStop(1,'rgba(255,120,30,0)');y.fillStyle=v;y.fillRect(0,0,64,64);
 const sp=(cv,w,ho,py)=>{const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(w,ho,1);s.position.y=py;g.add(s);return s};
 const hof=sp(h,3.4,3.4,1.25),fl=sp(c,.62,1.24,1.36);fl.position.z=.02;const licht=new T.PointLight('#ff9b45',0,11,1.8);licht.position.set(0,1.5,.5);g.add(licht);
 const kn=document.createElement('button');kn.setAttribute('aria-label','Kerze: Tipp ansehen');kn.style.cssText='position:fixed;width:72px;height:84px;margin:-22px 0 0 -36px;min-height:0;padding:0;background:none;border:0;cursor:pointer;border-radius:12px;touch-action:manipulation';kn.hidden=true;
 const zt=document.createElement('button');zt.setAttribute('aria-live','polite');zt.className='zettel';zt.hidden=true;const st=document.createElement('style');
 st.textContent='.zettel{position:fixed;z-index:3;left:50%;top:max(50px,calc(env(safe-area-inset-top) + 46px));transform:translateX(-50%) rotate(-1deg);width:min(340px,calc(100vw - 32px));padding:14px 18px 12px;border:0;border-radius:2px;background:#e9dfc3;color:#241a10;font:700 16px/1.4 "Courier New",monospace;text-align:left;box-shadow:0 10px 30px #000a;cursor:pointer}.zettel[hidden]{display:none}.zettel:focus-visible{outline:3px solid #ffb35c}@media(min-width:900px) and (orientation:landscape){.zettel{left:3vw;top:34vh;width:min(270px,24vw);transform:rotate(-1.5deg)}}';
 document.head.append(st);document.body.append(kn,zt);
 let n=0,max=-1,an=false,glut=0,zeit=0;const stufe={};
 const aus=()=>{an=false;kn.hidden=true};
 kn.onclick=()=>{const t=tipp();if(!t)return;const i=stufe[t.id]||0;zt.textContent=t.texte[Math.min(i,t.texte.length-1)];stufe[t.id]=i+1;zt.hidden=false;n=VERSUCHE-DANACH;aus()};zt.onclick=()=>zt.hidden=true;addEventListener('keydown',e=>{if(e.key=='Escape')zt.hidden=true});
 const p=new T.Vector3();
 return{versuch(){if(tipp()&&++n>=VERSUCHE&&!an){an=true;kn.hidden=false;zuenden()}},get stand(){return{n,an,zettel:zt.hidden?'':zt.textContent}},
  tick(dt){zeit+=dt;const f=fort();if(f>max){if(max>=0){n=0;aus();zt.hidden=true}max=f}if(an&&!tipp())aus();
   const quer=cam.aspect>1;const o=ort?ort[quer?'quer':'hoch']:quer?[6.6,-6.45,1.2]:[2.9,-6.45,6.6];g.position.set(...o);g.scale.setScalar(quer?1:.8);glut+=((an?1:0)-glut)*Math.min(1,dt*(an?4:7));const w=glut*(.9+Math.sin(zeit*11)*.05+Math.sin(zeit*17.3)*.05);
   fl.material.opacity=w;fl.scale.set(.62+Math.sin(zeit*9)*.03,1.24*(.6+.4*glut)+Math.sin(zeit*7.1)*.06,1);fl.position.x=Math.sin(zeit*3.1)*.025;hof.material.opacity=w*(.5+.16*Math.sin(zeit*2.6));licht.intensity=w*16;wachs.emissiveIntensity=w*.28;
   if(an){p.set(0,quer?1.3:1.04,0).add(g.position).project(cam);kn.style.left=(p.x+1)/2*innerWidth+'px';kn.style.top=(1-p.y)/2*innerHeight+'px'}}}}
