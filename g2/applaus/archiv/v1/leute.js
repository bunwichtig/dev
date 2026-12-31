// Einfache Figuren aus Rundungen: Kopf, Haar, Rumpf, zwei Arme.
import{T,PI,M,rnd}from'../../g1/quelle/buehne.js';
const HAUT=['#e2b594','#c98f68','#8d5a3c','#f0cbb0','#a9714d'],HAAR=['#2a1c14','#5b3a20','#8f8a84','#a8602c','#15120f','#cfc6b6'];
export function mensch(add,p,jacke,i=0,hut){const g=new T.Group();p.add(g);const jm=M(jacke,0,.8),hm=M(HAUT[i%5],0,.65),am=M(HAAR[(i*5+2)%6],0,.9);
 add(new T.CapsuleGeometry(.36,.5,6,18).scale(1.08,1,.8),jm,0,.55,0,g);add(new T.CylinderGeometry(.12,.14,.2,12),hm,0,1.12,0,g);const k=new T.Group();k.position.y=1.4;g.add(k);add(new T.SphereGeometry(.29,24,18).scale(.94,1.08,.98),hm,0,0,0,k);
 const wl=i%3;add(new T.SphereGeometry(.31,24,14,0,7,0,wl==1?1.75:1.35).scale(1,1.1,1.04),am,0,.03,-.035,k).rotation.x=-.32;if(wl==1)add(new T.SphereGeometry(.16,14,10),am,0,.3,-.2,k);if(hut){add(new T.CylinderGeometry(.44,.44,.04,28),M(hut,0,.85),0,.2,0,k);add(new T.CylinderGeometry(.24,.28,.26,24),M(hut,0,.85),0,.33,0,k)}
 const auge=new T.MeshBasicMaterial({color:'#1a120d'});for(const s of[-1,1])add(new T.SphereGeometry(.032,8,6),auge,s*.1,.02,.268,k).castShadow=false;add(new T.SphereGeometry(.045,8,6),hm,0,-.05,.285,k);const mund=add(new T.TorusGeometry(.07,.013,6,14,PI),new T.MeshBasicMaterial({color:'#6b2f26'}),0,-.12,.262,k);mund.rotation.z=PI;mund.castShadow=false;
 const arme=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.4,.85,.02);g.add(a);add(new T.CapsuleGeometry(.1,.4,4,10),jm,0,-.24,0,a);const u=new T.Group();u.position.y=-.48;a.add(u);add(new T.CapsuleGeometry(.085,.3,4,10),jm,0,-.17,0,u);add(new T.SphereGeometry(.105,12,10),hm,0,-.4,0,u);a.u=u;a.s=s;return a});
 return{g,k,arme,mund,jm,ph:rnd(7)}}
