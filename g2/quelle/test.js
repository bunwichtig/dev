// Prüft, dass jede Zufallsstellung lösbar ist und nicht gelöst startet.
import a from'assert';import{Boot,diff}from'./boot-logik.js';import{Lichtung,WINKEL}from'./lichtung-logik.js';import{Zimmer}from'./zimmer-logik.js';import{Stellwerk}from'./stellwerk-logik.js';import{Garten}from'./garten-logik.js';
let m=0,g=0,mg=0;const N=400;
for(let n=0;n<N;n++){const b=new Boot(),w=b.weg();m=Math.max(m,w.length);
  // Kreuzpeilung auf ganze Grad gerundet trifft den Standort
  const G=Math.PI/180,[f,h]=[b.feuer[0],b.feuer[1]],p=Math.round(b.peilung(f))*G,q=Math.round(b.peilung(h))*G,d=[Math.sin(p),-Math.cos(p)],e=[Math.sin(q),-Math.cos(q)],det=d[0]*e[1]-d[1]*e[0];if(Math.abs(det)>.3){const s=((f.x-h.x)*e[1]-(f.y-h.y)*e[0])/det;g=Math.max(g,Math.hypot(f.x-s*d[0]-b.pos.x,f.y-s*d[1]-b.pos.y))}
  let r;for(const[k,z]of w)r=b.fahre(k,z);a.equal(r,'hafen');
 const l=new Lichtung();for(let k=0;k<10;k++){const i=l.soll;l.t=l.nacht?(l.wuermer.indexOf(i)+.5)/5:(WINKEL[i]+78)/156;a.equal(l.tippe(i),k==4?'nacht':k==9?'ende':'gut')}
 const z=new Zimmer(),lauf=s=>{for(let i=0;i<s*20;i++)z.tick(.05)};lauf(60);a(!z.bildAb&&!z.gesehen);z.fenster=z.vorhang=true;lauf(20);a(z.bildAb);z.lampe=z.vorhang=false;lauf(12);a(z.gesehen);a.equal(z.hoerer(),'still');while(!z.klingelt)lauf(.1);a.equal(z.hoerer(),'falsch');z.ziffern.forEach((x,i)=>{while(z.wahl[i]!=x)z.dreh(i)});a.equal(z.hoerer(),'frei');a.equal(z.tuer(),'zug');z.fenster=false;a.equal(z.tuer(),'raus');
 const s=new Stellwerk(),pl=Stellwerk.plan(s.folge);pl.forEach((k,i)=>{a(!s.fest);const v=s.gleis[k];if(v){a.deepEqual(s.ausfahrt().includes(k),true);s.ausfahrt()}for(let j=0;j<s.laenge;j++)s.laeute();a.equal(s.pruefe(),'ja');s.w1=k>0;s.w2=k==2;a.equal(s.einfahrt().r,'ein')});
  a(s.geist);let sicher=0;if(s.gleis[2]&&!s.bereit(2))s.geistWarten=1;
 const t=new Garten();a(!t.fertig);mg=Math.max(mg,t.loesungen().length);t.platz=[...t.loesung.platz];t.lampe=t.loesung.lampe;for(let i=0;i<5;i++)while(t.durst(i))t.giesse(i);a(t.fertig)}
console.log(N,'Runden je Spiel lösbar. Boot: höchstens',m,'Fahrten, Kreuzpeilung auf',g.toFixed(2),'genau. Garten: höchstens',mg,'Lösungen');
import{Fahrstuhl,F}from'./fahrstuhl-logik.js';import{Waage}from'./waage-logik.js';
let fm=0;for(let n=0;n<N;n++){const f=new Fahrstuhl();while(!f.fertig){const z=f.ziel,q=[[f.etage,[]]],s=new Set([f.etage]);let w;while(q.length){const[x,p]=q.shift();if(x==z){w=p;break}f.fn.forEach((k,j)=>{const y=F[k](x);if(y>=0&&y<=f.max&&!s.has(y)){s.add(y);q.push([y,[...p,j]])}})}fm=Math.max(fm,w.length);let r;for(const j of w)r=f.druecke(j);a(r.r=='ziel'||r.r=='ende',r.r)}}
// Waage: Suche über alle Wägungen (nach Klassen verdächtig schwer/leicht/beides/gut) schlägt die gemeine Waage
const merk=new Map(),geht=(u,h,l,g,w)=>{const c=u+h+l;if(c<=1)return true;if(!w)return false;const k=[u,h,l,g,w].join();if(merk.has(k))return merk.get(k);let gut=null;
 for(let ul=0;ul<=u&&!gut;ul++)for(let ur=0;ul+ur<=u&&!gut;ur++)for(let hl=0;hl<=h&&!gut;hl++)for(let hr=0;hl+hr<=h&&!gut;hr++)for(let ll=0;ll<=l&&!gut;ll++)for(let lr=0;ll+lr<=l&&!gut;lr++){const A=ul+hl+ll,B=ur+hr+lr,d=Math.abs(A-B);if(!A&&!B||d>g)continue;const T=u+h+l+g;
  const eq=[u-ul-ur,h-hl-hr,l-ll-lr],li=[0,ul+hl,ur+lr],re=[0,ur+hr,ul+ll];if([eq,li,re].every(([x,y,z])=>geht(x,y,z,T-x-y-z,w-1)))gut=[ul,ur,hl,hr,ll,lr,d,A<B]}merk.set(k,gut);return gut};
for(let n=0;n<N;n++){const w=new Waage();let r;while(!w.fertig){const kl=()=>{const u=[],h=[],l=[],g=[];w.ort.forEach((_,i)=>{const s=w.offen.filter(m=>m[0]==i).map(m=>m[1]);(s.length>1?u:!s.length?g:s[0]>0?h:l).push(i)});return[u,h,l,g]};
  for(;;){const[u,h,l,g]=kl();if(u.length+h.length+l.length==1){r=w.antworte([...u,...h,...l][0]);a(r=='richtig'||r=='ende');break}const p=geht(u.length,h.length,l.length,g.length,w.rest);a(p,'lösbar');w.ort.fill(0);const nimm=(v,k,s)=>v.splice(0,k).forEach(i=>w.ort[i]=s);nimm(u,p[0],-1);nimm(u,p[1],1);nimm(h,p[2],-1);nimm(h,p[3],1);nimm(l,p[4],-1);nimm(l,p[5],1);nimm(g,p[6],p[7]?-1:1);a.notEqual(w.wiege(),'ungleich')}}}
console.log('Fahrstuhl: höchstens',fm,'Fahrten je Ziel. Waage: jede Runde sicher lösbar.');
