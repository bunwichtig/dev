import{szene}from'./szene.js';import*as K from'./kern.js';import{MECH,handeln}from'./mechanik.js';import{BAU,WELTEN,REGELN,BAUM}from'./daten.js';import*as UI from'./ui.js';import*as Ton from'./ton.js';
const{$,lies,schreib}=UI,OFFEN=Object.keys(WELTEN);
let V;try{V=szene()}catch(e){document.body.classList.add('kaputt');throw e}
let S=null,w=UI.wahl0(),imSpiel=false,tempo=1,vor=1,acc=0,blatt='',sel=null,bau=null,karten=[],karteOffen=false,alt=performance.now(),uhr=0,frisch=0,sicher=0;
if(!OFFEN.includes(w.welt)||!WELTEN[w.welt].v[w.variante]){w.welt='moor';w.variante='pfahl'}
const saat=()=>1+Math.random()*2e9|0;
function conf(){const c={welt:w.welt,variante:w.variante,stufe:w.stufe,kopf:w.kopf,modus:w.modus,seed:saat()};if(w.modus=='baum'){const x=lies('wissen',{punkte:0,hat:[],regeln:[]});c.baum=x.hat;if(x.hat.includes('m3'))c.altregeln=x.regeln||[]}if(w.modus=='ruinen'){const r=lies('ruinen.'+w.welt);if(r){c.seed=r.seed;c.variante=r.variante;c.ruinen=r.b}}return c}
let vorschauSeed=saat();
function vorschau(){const c=conf();if(!c.ruinen)c.seed=vorschauSeed;S=K.neu(c);S.t=.68;V.neu(S);V.zonen(0);V.blick.zd=V.blick.d=innerWidth<700?21:25;hoch()}
const hoch=()=>{};
function zeigStart(){imSpiel=false;blatt='';bau=null;sel=null;V.ring(null);V.geist(null);document.body.className='startet';$('#start').innerHTML=UI.start(w,OFFEN,!!lies('stand'));vorschau()}
const neuStart=()=>{const s=$('#start').scrollTop;$('#start').innerHTML=UI.start(w,OFFEN,!!lies('stand'));$('#start').scrollTop=s;schreib('wahl',w)};
function beginne(st){S=st;imSpiel=true;document.body.className='spielt';V.neu(S);V.blick.zd=20;V.blick.d=34;V.blick.zw=.7;tempo=1;acc=0;karten=[];karteOffen=false;$('#karte').innerHTML='';$('#meld').innerHTML='';blatt='';malBlatt(1);malTempo();frisch=0;uhr=0;sichere()}
function gruende(){schreib('wahl',w);const c=conf();if(!c.ruinen)c.seed=vorschauSeed;beginne(K.neu(c));vorschauSeed=saat();zeigKarte(WELTEN[c.welt].name,`${WELTEN[c.welt].satz} ${WELTEN[c.welt].v[c.variante][1]}`,[['Anfangen','zu']],c.ruinen?'Zwischen den Bäumen stehen Reste eines alten Dorfs.':'Zwölf Leute, zwei Häuser, Essen für ein paar Tage. Fang mit einer Sammlerhütte und einem Holzfäller an.')}
function sichere(){if(!S||S.ende)return;schreib('stand',K.packen(S))}
function zeigKarte(t,x,k,l){karten.push([t,x,k,l]);naechste()}
function naechste(){if(karteOffen||!karten.length)return;karteOffen=true;$('#karte').innerHTML=UI.karte(...karten.shift());$('#karte button')?.focus({preventScroll:true})}
const schliesse=()=>{karteOffen=false;$('#karte').innerHTML='';naechste()};
function melde(m){const d=document.createElement('button');d.className='m '+m.art;d.textContent=m.text;if(m.ort)d.onclick=()=>{V.blick.zx=m.ort[0];V.blick.zy=m.ort[1];V.blick.zd=Math.min(V.blick.zd,18)};const o=$('#meld');o.prepend(d);while(o.children.length>3)o.lastChild.remove();setTimeout(()=>d.classList.add('fort'),m.art=='regel'?12000:7000);setTimeout(()=>d.remove(),m.art=='regel'?12700:7700);
 ({regel:Ton.regel,ahnung:Ton.brief,gut:Ton.gut,schlecht:Ton.schlecht,fremd:Ton.fremd,brief:Ton.brief,fund:Ton.brief}[m.art]||Ton.tipp)()}
const stat={teil:'vorrat',ware:'essen',zeit:'jahr'};let bHtml='';function malBlatt(neu){let h='';if(S&&imSpiel){if(blatt=='bauen')h=UI.blattBauen(S);if(blatt=='welt')h=UI.blattWelt(S);if(blatt=='buch')h=UI.blattBuch(S);if(blatt=='statistik')h=UI.blattStatistik(S,stat);if(blatt=='menu')h=UI.blattMenu(S,Ton.an);if(blatt=='wahl'&&sel){if(sel.g){if(!S._b.has(sel.id)){sel=null;blatt=''}else h=UI.blattBau(S,sel)}else if(!S.l.includes(sel)){sel=null;blatt=''}else h=UI.blattPerson(S,sel)}}
 if(h===bHtml&&!neu)return;if(gedrueckt&&!neu)return;const e=$('#inhalt'),s=neu?0:e.scrollTop;bHtml=h;e.innerHTML=h;e.scrollTop=s;$('#blatt').hidden=!h;V.ring(blatt=='wahl'?sel:null);V.zonen(blatt=='welt'&&K.mech(S,'berg')?1:0);document.querySelectorAll('#leiste [data-b]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.b==blatt))}
let gedrueckt=false;$('#hud').addEventListener('pointerdown',()=>gedrueckt=true);addEventListener('pointerup',()=>setTimeout(()=>gedrueckt=false,60));addEventListener('pointercancel',()=>gedrueckt=false);
const auf=b=>{blatt=blatt==b&&b!='wahl'?'':b;if(b!='wahl')sel=null;malBlatt(1)};
function malTempo(){document.querySelectorAll('#tempo button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v==tempo))}
const setTempo=t=>{if(t)vor=t;tempo=t;malTempo()};
// Bauen und Versetzen (bau.id = Gebäude, das umzieht)
const HIN=matchMedia('(pointer:coarse)').matches?'Zieh das Gebäude mit dem Finger oder tippe auf einen Platz.':'Klicke auf den Platz.';
const bauPruef=()=>bau.id?K.pruefVersetzen(S,S._b.get(bau.id),bau.x,bau.y):K.pruef(S,bau.typ,bau.x,bau.y),bauKann=()=>!!bau.id||K.kann(S,K.preis(S,bau.typ));
function versetzStart(b){bau={typ:b.typ,g:b.g,x:b.x,y:b.y,id:b.id};blatt='';sel=null;malBlatt(1);document.body.classList.add('baut');malBau()}
const bauHin=(x,y)=>{const m=K.N-bau.g,a=K.kl(Math.round(x-bau.g/2),0,m),b=K.kl(Math.round(y-bau.g/2),0,m);if(a==bau.x&&b==bau.y)return;bau.x=a;bau.y=b;malBau()};
function bauStart(typ){bau={typ,g:BAU[typ].g,x:0,y:0};blatt='';sel=null;malBlatt(1);document.body.classList.add('baut');const g=bau.g;let[bx,by]=[V.blick.zx,V.blick.zy],best=[Math.round(bx-g/2),Math.round(by-g/2)];such:for(let r=0;r<12;r++)for(let k=0;k<Math.max(1,r*8);k++){const a=k/(r*8||1)*6.283,x=Math.round(bx-g/2+Math.cos(a)*r),y=Math.round(by-g/2+Math.sin(a)*r);if(!K.pruef(S,typ,x,y)){best=[x,y];break such}}[bau.x,bau.y]=best;malBau()}
let barHtml='';function malBau(){if(!bau)return;if(bau.id&&!(S._b.has(bau.id)&&K.nochNeu(S,S._b.get(bau.id)))){bauEnde();melde({text:'Das Gebäude lässt sich nicht mehr verschieben.',art:'info'});return}
 const f=bauPruef(),k=K.preis(S,bau.typ),arm=!bauKann();let b='';if(!f&&(K.mech(S,'moor')||K.mech(S,'winter'))&&bau.typ!='pfahl'){const a=K.kacheln(bau),v=a.reduce((s,i)=>s+S.fest[i],0)/a.length,t=a.reduce((s,i)=>s+S.tau[i],0)/a.length;b=a.some(i=>S.h[i]<0)?'Untergrund: Eis':t>.3?'Boden: aufgetaut':v>.72?'Boden: fest':v>.5?'Boden: gibt etwas nach':v>.3?'Boden: weich':'Boden: Morast'}
 V.geist(bau.typ,bau.x,bau.y,!f&&!arm,BAU[bau.typ].r,bau.id);const h=`<div><b>${BAU[bau.typ].name}</b> ${bau.id?'verschieben':UI.preisHtml(k,S)}<p>${f||(arm?'Dafür reicht das Material nicht.':(b?b+'. ':'')+HIN)}</p></div><button class="neben" data-a="bauweg">Abbrechen</button><button class="haupt" data-a="bauja" ${f||arm?'disabled':''}>${bau.id?'Hier hinstellen':'Bauen'}</button>`;if(h!=barHtml)$('#baubar').innerHTML=barHtml=h}
const bauEnde=()=>{bau=null;zieh=null;V.geist(null);document.body.classList.remove('baut')};
function bauJa(){if(bau.id){const f=K.versetzen(S,S._b.get(bau.id),bau.x,bau.y);if(f){malBau();return}Ton.setzen();bauEnde();return}const f=K.bauen(S,bau.typ,bau.x,bau.y);if(f){malBau();return}Ton.setzen();if(bau.typ=='pfahl'&&K.kann(S,K.preis(S,'pfahl')))bauStart('pfahl');else bauEnde()}
// Aktionen
let abrissFrage=0;
const A={weiter(){const s=lies('stand');if(!s)return;beginne(K.auspacken(JSON.stringify(s)))},zufall(){const z=a=>a[Math.random()*a.length|0];w.welt=z(OFFEN);w.variante=z(Object.keys(WELTEN[w.welt].v));w.modus=w.modus||'baum';vorschauSeed=saat();gruende()},
 welt(v){w.welt=v;w.variante=Object.keys(WELTEN[v].v)[0];neuStart();vorschau()},variante(v){w.variante=v;neuStart();vorschau()},stufe(v){w.stufe=+v;neuStart()},kopf(v){w.kopf=+v;neuStart()},modus(v){w.modus=v;neuStart();vorschau()},los:gruende,
 lernen(v){const x=lies('wissen',{punkte:0,hat:[]});if(x.punkte>=BAUM[v][2]&&!x.hat.includes(v)){x.punkte-=BAUM[v][2];x.hat.push(v);schreib('wissen',x);neuStart()}},
 stat(v){const[k,x]=v.split(':');stat[k]=x;blatt='statistik';sel=null;malBlatt(1)},zeig(v){const b=S._b.get(+v);if(!b)return;sel=b;blatt='wahl';[V.blick.zx,V.blick.zy]=K.mitte(b);V.blick.zd=Math.min(V.blick.zd,18);malBlatt(1)},
 versetzen(){versetzStart(sel)},bau:bauStart,bauweg:bauEnde,bauja:bauJa,mehr(){const f=K.zuweisen(S,sel,1);if(f)melde({text:f,art:'info'})},weniger(){K.zuweisen(S,sel,-1)},ofen(){K.ofen(S,sel)},heben(){K.auftrag(S,sel,'heben')||melde({text:'Dafür reicht das Material nicht.',art:'info'})},reparieren(){K.auftrag(S,sel,'reparieren')||melde({text:'Dafür reicht das Material nicht.',art:'info'})},richten(){K.auftrag(S,sel,'richten')||melde({text:'Dafür reicht das Material nicht.',art:'info'})},
 abriss(v,e){if(sel.bau>=1&&!sel.ruine&&performance.now()-abrissFrage>3500){abrissFrage=performance.now();e.textContent='Wirklich? Noch einmal tippen';return 1}abrissFrage=0;K.abreissen(S,sel);sel=null;blatt=''},
 geben(v){MECH.moor.geben(S,isNaN(v)?v:+v);Ton.versinkt()},glut(v){S.glut=+v},oefen(v){for(const b of S.b)if(b.typ=='haus'&&b.heizt!=+v)K.ofen(S,b)},schwere(v){const[z,d]=v.split(',').map(Number);if(!MECH.berg.schieben(S,z,d))melde({text:'Weiter lässt es sich nicht verschieben.',art:'info'});V.zonen(0);V.zonen(1)},
 gesetz(v){const f=S.gesetze.some(g=>g.k==v)?MECH.lehen.aufheben(S,v):MECH.lehen.erlassen(S,v);if(f)melde({text:f,art:'info'})},zahlen(v){MECH.lehen.zahlen(S,v=='1');if(karteOffen)schliesse()},spaeter:schliesse,handel(v){handeln(S,v);Ton.gut()},
 tipp(){const a=UI.regelnVon(S).filter(([k])=>!S.regeln[k]?.ok).sort((p,q)=>(p[1].geheim||0)-(q[1].geheim||0));if(!a.length)return;const k=S.tippId&&a.some(x=>x[0]==S.tippId)?S.tippId:a[0][0];S.tippSt=S.tippId==k?1:0;S.tippId=k;S.tipptext=REGELN[k].tipp[S.tippSt];S.letzte=S.t-1.5},
 ton(){Ton.init();Ton.schalter()},sichern(){schreib('hand',K.packen(S));melde({text:'Stand gesichert.',art:'info'})},laden(){const s=lies('hand');if(s)beginne(K.auspacken(JSON.stringify(s)))},start(){sichere();zeigStart()},aufgeben(v,e){if(performance.now()-abrissFrage>3500){abrissFrage=performance.now();e.textContent='Wirklich aufgeben?';return 1}ende(1)},zu:schliesse,fertig(){schliesse();zeigStart()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;Ton.init();Ton.tipp();const r=A[b.dataset.a]?.(b.dataset.v,b);if(!r&&imSpiel)malBlatt()});
document.querySelectorAll('#leiste [data-b]').forEach(b=>b.onclick=()=>{Ton.init();Ton.tipp();auf(b.dataset.b)});
$('#vorrat').onclick=e=>{const k=e.target.closest('[data-r]')?.dataset.r;if(!k||bau)return;Ton.init();Ton.tipp();const teil=k=='leute'||k=='laune'?'leute':'vorrat',da=blatt=='statistik'&&stat.teil==teil&&(teil=='leute'||stat.ware==k);stat.teil=teil;if(teil=='vorrat')stat.ware=k;blatt=da?'':'statistik';sel=null;malBlatt(1)};
// Ablesen im Verlauf: Finger oder Maus über die Kurve führen
function ablesen(e){const f=e.target.closest?.('.feld');for(const x of document.querySelectorAll('.verlauf .lot:not([hidden]),.verlauf .wert:not([hidden])'))if(!f||!f.contains(x))x.hidden=true;if(!f)return;const v=JSON.parse(f.parentNode.dataset.v),r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,n=v.reduce((a,b)=>Math.abs(b[2]-x)<Math.abs(a[2]-x)?b:a),[l,w]=[f.querySelector('.lot'),f.querySelector('.wert')];l.hidden=w.hidden=false;l.style.left=n[2]+'%';l.style.setProperty('--y',n[3]+'%');w.textContent=`${n[0]}: ${n[1]}`;w.style.left=K.kl(n[2],16,84)+'%'}
for(const t of['pointerdown','pointermove'])$('#inhalt').addEventListener(t,ablesen);
$('#menu').onclick=()=>auf('menu');$('#zu').onclick=()=>{blatt='';sel=null;malBlatt(1)};document.querySelectorAll('#tempo button').forEach(b=>b.onclick=()=>{Ton.init();setTempo(+b.dataset.v)});
function ende(auf){S.ende=1;schreib('stand',null);const j=S.t/12,ok=UI.regelnVon(S).filter(([k])=>S.regeln[k]?.ok&&!(S.c.altregeln||[]).includes(k)).map(r=>r[0]);let z=`${Math.floor(j)} ${Math.floor(j)==1?'Jahr':'Jahre'} und ${Math.floor(S.t%12)} ${Math.floor(S.t%12)==1?'Tag':'Tage'}, höchstens ${Math.max(S.hoch,S.l.length)} Leute, ${ok.length} ${ok.length==1?'Regel':'Regeln'} erkannt.`;
 if(S.c.modus=='baum'){const x=lies('wissen',{punkte:0,hat:[],regeln:[]}),p=Math.floor(j)+ok.length+3*Object.keys(S.wahr).length;x.punkte+=p;x.regeln=[...new Set([...(x.regeln||[]),...ok])];schreib('wissen',x);z+=` Das bringt ${p} Punkte Wissen.`}
 if(S.c.modus=='ruinen'){const b=S.b.filter(b=>b.typ!='feuer'&&b.bau>.5).map(b=>[b.typ,b.x,b.y]);for(const v of S.versunken.slice(-6))b.push(v);schreib('ruinen.'+S.c.welt,{seed:S.c.seed,variante:S.c.variante,b:b.slice(0,30)});z+=' Was noch steht, bleibt stehen.'}
 karten=[];karteOffen=false;blatt='';malBlatt(1);zeigKarte(auf?'Ihr geht fort':'Das Dorf ist leer',auf?'Die Feuer sind aus. Hinter euch schließt sich der Weg.':'Eine Tür schlägt im Wind. Sonst ist es still.',[['Zum Startbild','fertig']],z)}
// Eingabe auf der Karte. zieh = Finger hält das Gebäude (dx, dy: Abstand vom Finger zur Mitte des Gebäudes)
const el=V.ren.domElement,fing=new Map();let bewegt=0,pz=null,zieh=null,lang=0;
const schwelle=e=>e.pointerType=='mouse'?7:12;
function schiebe(dx,dy){const B=V.blick,m=B.d*(innerWidth<innerHeight?.78:.62)/innerHeight,c=Math.cos(B.w),s=Math.sin(B.w);B.zx=K.kl(B.zx-(dx*c+dy*1.35*s)*m,0,K.N);B.zy=K.kl(B.zy-(-dx*s+dy*1.35*c)*m,0,K.N);B.x=B.zx;B.y=B.zy}
function greif(x,y,ueberall){const[u,v]=V.schirm(bau.x+bau.g/2,bau.y+bau.g/2),[a,b]=V.schirm(bau.x+bau.g/2+1,bau.y+bau.g/2),r=Math.max(48,Math.hypot(a-u,b-v)*bau.g*.75);if(!ueberall&&Math.hypot(u-x,v-y)>r)return;zieh={x,y,sx:x,sy:y,dx:u-x,dy:v-y}}
function ziehen(){const h=V.strahl(zieh.x+zieh.dx,zieh.y+zieh.dy);if(h)bauHin(h.x,h.y)}
// Am Bildrand läuft die Karte unter dem gezogenen Gebäude mit
function randschub(dt){const u=$('#baubar').getBoundingClientRect().top||innerHeight,X=zieh.x-zieh.sx,Y=zieh.y-zieh.sy,x=zieh.x<44&&X<-8?1:zieh.x>innerWidth-44&&X>8?-1:0,y=zieh.y<Math.min(100,innerHeight*.16)&&Y<-8?1:zieh.y>u-36&&Y>8?-1:0;if(!x&&!y||!zieh.los)return;schiebe(x*dt*260,y*dt*260);ziehen()}
el.addEventListener('pointerdown',e=>{Ton.init();el.setPointerCapture(e.pointerId);fing.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,b:e.button});clearTimeout(lang);pz=null;if(fing.size>1){bewegt=99;zieh=null;return}bewegt=0;if(!imSpiel||e.pointerType=='mouse')return;
 if(bau){greif(e.clientX,e.clientY);return}
 const h=V.strahl(e.clientX,e.clientY),b=h&&h.haus;if(b&&K.nochNeu(S,b))lang=setTimeout(()=>{if(fing.size!=1||bewegt>=12||bau||!imSpiel||!S._b.has(b.id)||!K.nochNeu(S,b))return;const f=[...fing.values()][0];versetzStart(b);greif(f.x,f.y,1);bewegt=99;Ton.tipp();try{navigator.vibrate?.(15)}catch(e){}},380)});
el.addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f){if(bau&&e.pointerType=='mouse'){const h=V.strahl(e.clientX,e.clientY);if(h)bauHin(h.x,h.y)}return}
 const dx=e.clientX-f.x,dy=e.clientY-f.y;bewegt=Math.max(bewegt,Math.hypot(e.clientX-f.sx,e.clientY-f.sy));f.x=e.clientX;f.y=e.clientY;const B=V.blick;if(!imSpiel)return;
 if(fing.size==1){if(bewegt<schwelle(e))return;clearTimeout(lang);if(zieh){zieh.los=1;zieh.x=f.x;zieh.y=f.y;ziehen();return}if(f.b==2||e.shiftKey){B.zw-=dx*.006;B.zd=K.kl(B.zd*(1+dy*.003),7,46);return}schiebe(dx,dy)}
 else{const[a,b]=[...fing.values()],d=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),w=Math.atan2(a.y-b.y,a.x-b.x),x=(a.x+b.x)/2,y=(a.y+b.y)/2;let dreh=0;if(pz){B.zd=K.kl(B.zd*pz.d/d,7,46);let q=w-pz.w;q-=Math.round(q/6.2832)*6.2832;dreh=pz.dreh+q;if(Math.abs(pz.dreh)>.18)B.zw+=q;schiebe(x-pz.x,y-pz.y)}pz={d,w,x,y,dreh}}});
const los=e=>{const f=fing.get(e.pointerId);fing.delete(e.pointerId);pz=null;clearTimeout(lang);if(!fing.size)zieh=null;if(!f||!imSpiel||bewegt>=schwelle(e)||e.type=='pointercancel'||f.b==2)return;
 const h=V.strahl(e.clientX,e.clientY);
 if(bau){if(h){bauHin(h.x,h.y);if(e.pointerType=='mouse'&&!bauPruef()&&bauKann())bauJa()}return}
 sel=V.person(e.clientX,e.clientY,h&&h.haus?8:26)||(h&&h.haus)||null;blatt=sel?'wahl':'';if(sel)Ton.tipp();malBlatt(1)};
el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los);el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('wheel',e=>{e.preventDefault();if(imSpiel)V.blick.zd=K.kl(V.blick.zd*(1+Math.sign(e.deltaY)*.09),7,46)},{passive:false});
const taste={};addEventListener('keydown',e=>{if(!imSpiel||e.target.closest('input'))return;if(e.key=='Escape'){if(bau)bauEnde();else{blatt='';sel=null;malBlatt(1)}}if(e.code=='Space'&&!e.target.closest('button')){e.preventDefault();setTempo(tempo?0:vor)}if('123'.includes(e.key))setTempo([1,3,8][e.key-1]);if(e.key=='b')auf('bauen');taste[e.code]=1});addEventListener('keyup',e=>delete taste[e.code]);addEventListener('blur',()=>{for(const k in taste)delete taste[k]});
addEventListener('resize',V.groesse);V.groesse();addEventListener('visibilitychange',()=>{Ton.still(document.hidden);if(document.hidden&&imSpiel)sichere();alt=performance.now()});addEventListener('pagehide',()=>{if(imSpiel)sichere()});

export function schritt(dt){
 if(imSpiel&&S){const B=V.blick,v=dt*B.d*.8,kx=(taste.KeyD||taste.ArrowRight?1:0)-(taste.KeyA||taste.ArrowLeft?1:0),ky=(taste.KeyS||taste.ArrowDown?1:0)-(taste.KeyW||taste.ArrowUp?1:0),c=Math.cos(B.w),s=Math.sin(B.w);if(kx||ky){B.zx=K.kl(B.zx+(kx*c+ky*s)*v,0,K.N);B.zy=K.kl(B.zy+(-kx*s+ky*c)*v,0,K.N)}if(taste.KeyQ)B.zw-=dt*1.4;if(taste.KeyE)B.zw+=dt*1.4;
  if(!karteOffen&&tempo&&!S.ende){acc+=dt*tempo/40/K.DT;let n=Math.min(90,Math.floor(acc));acc=Math.min(acc-n,2);while(n-->0&&!S.ende){const t=S.t;K.schritt(S);if(Math.floor(t)!=Math.floor(S.t))sicher=1}}
  for(const m of S._neu.splice(0).slice(-4))melde(m);if(S._rutsch){V.rutsch(S._rutsch);S._rutsch=null}if(S._ereignis){({rutsch:Ton.rumpeln,versinkt:Ton.versinkt,einsturz:Ton.rumpeln}[S._ereignis]||(()=>{}))();S._ereignis=''}
  for(const k of S._karte.splice(0)){const x=UI.WAHR[k];zeigKarte(x[0],x[1],[['Weiter','zu']],x[2])}if(S._abgabe){S._abgabe=0;if(S.abgabe)zeigKarte('Ein Brief der Krone',`Die Krone fordert ${UI.preisHtml(S.abgabe.k,S)}. Der Wagen wartet.`,[['Bezahlen','zahlen1'],['Nicht zahlen','zahlen0'],['Später entscheiden','zu']])}
  if(S.ende&&!karteOffen&&!karten.length&&document.body.className.includes('spielt'))ende(0);if(sicher){sicher=0;sichere()}
  uhr-=dt;if(uhr<=0){uhr=.3;const h=UI.leisten(S);if($('#vorrat').dataset.h!=h&&!gedrueckt){$('#vorrat').innerHTML=h;$('#vorrat').dataset.h=h}$('#zeit').innerHTML=UI.zeile(S);const q=S.warn.map((x,i)=>`<button data-w="${i}">${x[1]}</button>`).join('');if($('#warn').dataset.h!=q){$('#warn').innerHTML=q;$('#warn').dataset.h=q}malBlatt();if(bau&&!gedrueckt)malBau()}
  if(zieh)randschub(dt)}
 else{V.blick.zw+=V.ruhig?0:dt*.045;V.blick.w=V.blick.zw;S.t+=dt/400;if(S.t%1>.78)S.t-=.25}
 Ton.lage(S.c.welt,K.nacht(S));
 V.bild(dt)}
A.zahlen1=()=>A.zahlen('1');A.zahlen0=()=>A.zahlen('0');
$('#warn').onclick=e=>{const x=e.target.dataset.w!==undefined&&S.warn[+e.target.dataset.w];if(x&&x[2]){V.blick.zx=x[2][0];V.blick.zy=x[2][1];V.blick.zd=Math.min(V.blick.zd,16)}};
for(const e of document.querySelectorAll('[data-i]'))e.insertAdjacentHTML('afterbegin',UI.ICH[e.dataset.i]);
zeigStart();
if(location.hash.startsWith('#test'))window.spiel={get S(){return S},get bau(){return bau},V,K,w,schritt,beginne,setTempo,A,auf,MECH};
else{let mit=16,seit=0;requestAnimationFrame(function r(t){const ms=t-alt,dt=K.kl(ms/1000,0,.06);alt=t;if(imSpiel&&ms<400){mit+=(ms-mit)*.04;if(++seit>120&&mit>36){seit=0;mit=16;V.groeber()}}schritt(dt);requestAnimationFrame(r)})}
