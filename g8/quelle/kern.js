// Datenzugriff, Spielstand, Punkte, Ränge, Trophäen, Zugang. Ohne Grafik, auch in Node prüfbar.
const S='wunderkammer-1',leer=()=>({v:1,erg:{},vers:{},tage:[],ehren:{},reihe:0});let mem=null;
export const stand={get d(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(S))}catch{}return mem=mem?.v==1?mem:leer()},sichere(){try{localStorage.setItem(S,JSON.stringify(mem))}catch{}},setze(d){mem=d;stand.sichere()}};
export let K,L=[];const pak={};let holt=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.json()};export const mitHoler=f=>holt=f;
export async function lade(){if(K)return;const[k,v]=await Promise.all([holt('daten/katalog.json'),holt('daten/verzeichnis.json')]);k.geraete.forEach((g,i)=>{g.nr=i;g.level=[]});L=v.level.map(([g,stufe,saal,titel],i)=>{const l={nr:i+1,id:'L'+String(i+1).padStart(5,'0'),g:k.geraete[g],geraet:k.geraete[g].id,stufe,saal,titel};l.g.level.push(l);return l});K=k}
export async function holeLevel(nr){const p=K.pakete.find(p=>nr>=p.von&&nr<=p.bis);if(!p)return null;pak[p.id]??=await holt('daten/'+p.datei);return pak[p.id].level[nr-p.von]}
// Zugang: 'frei' ist immer offen. 'abo' und 'kauf' sind vorbereitet; echter Schutz geht nur mit einem Server, der Pakete erst nach Prüfung ausliefert.
export const darf=l=>true;
export const geloest=l=>stand.d.erg[l.nr],anzahl=l=>l.reduce((a,x)=>a+(stand.d.erg[x.nr]?1:0),0),saal=k=>L.filter(l=>l.saal==k);
// Fundstücke eines Geräts: ab diesem Anteil gelöster Level. Letztes ist das Meisterstück.
const ANT={3:[0,.15,.42,.8],4:[0,.12,.3,.55,.8]};
export const stuecke=g=>{const l=[...g.stuecke,{...g.meister,meister:true}],n=g.level.length,k=anzahl(g.level);return l.map((s,i)=>{const ab=Math.max(i+1,Math.round(n*ANT[g.stuecke.length][i]))||1;return{...s,key:g.id+'-'+i,g,i,ab,hat:k>=ab,fort:Math.min(k,ab)}})};
export const ehren=()=>K.ehren.map((e,i)=>({...e,i,von:K.ehren.length,key:'e-'+e.id,ehre:true,hat:!!stand.d.ehren[e.id]}));
export const alleStuecke=()=>[...K.geraete.flatMap(stuecke),...ehren()];
// Metall eines Stücks: wie gut die gelösten Level dieses Geräts sind
export const metall=g=>{const m=g.level.map(l=>stand.d.erg[l.nr]?.m).filter(Boolean);if(!m.length)return 1;const s=m.reduce((a,b)=>a+b)/m.length;return s>=2.6?3:s>=1.8?2:1};
// Stufen 1 bis 5 sind immer offen. 6, 7, 8 öffnen sich mit dem 2., 3., 4. Fundstück des Geräts oder als Abschluss eines Saals nach 15 gelösten Leveln.
export const offen=l=>l.stufe<6||stand.d.erg[l.nr]||stand.d.alles||stuecke(l.g)[l.stufe-5]?.hat||anzahl(saal(l.saal))>=15;
export const wegZu=l=>{const s=stuecke(l.g)[l.stufe-5];return`${s.ab} gelöste Level an diesem Gerät oder 15 in Saal ${l.saal}`};
const MF=[0,1,1.5,2];export const punkteFuer=(l,m)=>Math.round(K.stufen[l.stufe-1].punkte*MF[m]);
export const punkte=()=>{let p=0;for(const n in stand.d.erg)L[n-1]&&(p+=punkteFuer(L[n-1],stand.d.erg[n].m));for(const s of alleStuecke())if(s.hat)p+=s.meister?1000:s.ehre?300:250;for(let k=1;k<=K.saele;k++)if(saalVoll(k))p+=500;return p};
export const saalVoll=k=>{const l=saalL(k);return l.every(x=>stand.d.erg[x.nr])};let sl;const saalL=k=>{if(!sl){sl={};L.forEach(l=>(sl[l.saal]??=[]).push(l))}return sl[k]};
const RN=['Neugier','Lupe','Laterne','Zirkel','Kompass','Sextant','Pendel','Mikroskop','Fernrohr','Astrolabium','Uhrwerk','Armillarsphäre','Planetarium','Observatorium','Bibliothek','Wunderkammer'];
export const braucht=n=>Math.round(250*n**1.8);
export const rang=p=>{let n=0;while(p>=braucht(n+1))n++;return{n,name:RN[Math.min(RN.length-1,n/5|0)],stufe:n%5+1,von:braucht(n),bis:braucht(n+1),p}};
// Gold: ohne Kerze und nah am kürzesten Weg. Silber: eins von beiden. Bronze: gelöst.
export const GRENZE={strahl:p=>p*2+3,rohre:p=>Math.ceil(p*1.35)+2,sternbild:p=>p*2+2,kruege:p=>Math.ceil(p*1.5)+1,turm:p=>Math.ceil(p*1.35)+1,mosaik:p=>Math.ceil(p*1.15)+2,bruecken:p=>Math.ceil(p*1.3)+2,masken:()=>1,tafel:p=>p*2+1,augenmass:()=>1,automat:p=>p,applaus:p=>p*2+3,stern:p=>p*2+2,fahrstuhl:p=>p*2+6,waage:p=>p};
export const werte=(l,par,zuege,kerzen)=>{const gut=zuege<=GRENZE[l.geraet](par);return gut&&!kerzen?3:gut||!kerzen?2:1};
export const begonnen=l=>{const d=stand.d;d.vers[l.nr]=(d.vers[l.nr]||0)+1;d.letzt=l.nr;stand.sichere()};
// Trägt ein Ergebnis ein und sagt, was dadurch neu ist
export function trageEin(l,par,zuege,kerzen,jetzt=new Date()){const d=stand.d,vorP=punkte(),vorS=new Set(alleStuecke().filter(s=>s.hat).map(s=>s.key)),vorO=new Set(l.g.level.filter(offen).map(x=>x.nr)),vorV=saalVoll(l.saal),m=werte(l,par,zuege,kerzen),alt=d.erg[l.nr];if(!alt||m>alt.m||m==alt.m&&zuege<alt.z)d.erg[l.nr]={m:Math.max(m,alt?.m||0),z:zuege,k:kerzen,t:jetzt.getTime()};d.reihe=kerzen?0:d.reihe+1;const tag=jetzt.getFullYear()+'-'+(jetzt.getMonth()+1)+'-'+jetzt.getDate();if(!d.tage.includes(tag))d.tage.push(tag);
 const e=(k,ok)=>{if(ok&&!d.ehren[k])d.ehren[k]=jetzt.getTime()},er=Object.values(d.erg);e('erstes',1);e('dunkel',d.reihe>=10);e('nacht',jetzt.getHours()<4);e('zaeh',(d.vers[l.nr]||0)>=3);e('wieder',d.tage.length>=3);e('quer',new Set(Object.keys(d.erg).map(n=>L[n-1]?.geraet)).size>=10);e('gold',er.filter(x=>x.m==3).length>=25);e('jenseits',l.stufe==8);stand.sichere();
 const p=punkte();return{m,neu:alleStuecke().filter(s=>s.hat&&!vorS.has(s.key)),auf:l.g.level.filter(x=>offen(x)&&!vorO.has(x.nr)),plus:p-vorP,p,rang:rang(p),rangVor:rang(vorP),saalVoll:!vorV&&saalVoll(l.saal),erst:!alt}}
// Nächstes offenes, ungelöstes Level nach nr
export const weiter=(nr=0)=>{for(let i=0;i<L.length;i++){const l=L[(nr+i)%L.length];if(!stand.d.erg[l.nr]&&offen(l))return l}return L[nr%L.length]};
