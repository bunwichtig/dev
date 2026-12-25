// Spielt viele Dörfer ohne Grafik durch. Aufruf: node test.js [Welt] [Jahre]
import*as K from'./src/kern.js';import{MECH,handeln}from'./src/mechanik.js';import{BAU,WELTEN,REGELN}from'./src/daten.js';
const{N}=K;
function setzen(S,typ,weit=12){const f=S.b[0];let best=null,w=-1e9;for(let y=0;y<N-2;y++)for(let x=0;x<N-2;x++){const d=Math.hypot(x-f.x,y-f.y);if(d>weit||K.pruef(S,typ,x,y))continue;const k=K.kacheln({x,y,g:BAU[typ].g});let fe=k.reduce((a,i)=>a+S.fest[i],0)/k.length,q=fe*7-d*(typ=='haus'||typ=='lager'?.5:.3);
  if(typ=='torf')q=d>6?-d*.2+fe*2:-20;if(typ=='holz'){for(const i of K.kacheln({x,y,g:2},4))q+=S.baum[i]>.3?.35:0}if(typ=='sammler'){for(const i of K.kacheln({x,y,g:2},4))q+=S.wild[i]*.2;for(const b of S.b)if(b.typ=='sammler')q-=Math.max(0,12-Math.hypot(b.x-x,b.y-y))}
  q-=S.b.filter(b=>Math.hypot(b.x-x,b.y-y)<3).length*.6;if(q>w){w=q;best=[x,y]}}
 return best?K.bauen(S,typ,...best):'x'}
export function bot(S){const n=t=>S.b.filter(b=>b.typ==t&&!b.ruine).length,off=S.b.filter(b=>b.bau<1).length,p=S.l.length;if(S.markt)for(let i=0;i<4;i++)handeln(S,S.res.essen<p*4?'essen':'holz');
 if(S.abgabe)MECH.lehen.zahlen(S,S.res.essen>p*3);
 if(off<2){const will=[];if(n('sammler')<1)will.push('sammler');if(n('holz')<1)will.push('holz');if(n('haus')*4<p)will.push('haus');if(n('torf')<1)will.push('torf');if(n('sammler')+n('steg')+n('grube')+n('feld')<Math.ceil(p/4.5))will.push(...[['steg','sammler','feld','grube'],['sammler','steg','grube','feld'],['feld','sammler','grube','steg']][S.c.variante=='eis'&&!n('steg')?0:n('sammler')%3]);if(S.res.holz<15&&n('holz')<2)will.push('holz');if(n('torf')<Math.ceil(p/14))will.push('torf');if(n('stein')<1)will.push('stein');if(S.c.stufe>2&&n('werk')<1)will.push('werk');if(S.c.stufe>3&&n('heiler')<1)will.push('heiler');if(S.c.stufe>4&&n('rauch')<1)will.push('rauch');if(p>16&&n('halle')<1)will.push('halle');if(n('haus')*4<p+4&&p<34&&S.res.essen>p*3)will.push('haus');if(n('lager')<p/14)will.push('lager');
  for(const t of will)if(K.verfuegbar(S,t)&&K.kann(S,K.preis(S,t))){if(!setzen(S,t))break}}
 for(const b of S.b){if(b.sink>.45&&!b.auf&&!b.ruine)K.auftrag(S,b,'heben');if(b.zust<.5&&!b.auf&&!b.ruine)K.auftrag(S,b,'reparieren')}
 for(const b of[...S.b])if(b.leer&&b.typ!='feld'&&K.fertig(b)&&b.typ!='grube'){b.leerT=(b.leerT||0)+1;if(b.leerT>4)K.abreissen(S,b)}
 if(S.c.klug)klug(S);
 const bed={essen:S.res.essen/p/3,torf:(S.res.torf+3)/16/(S.temp<4?1.4:.7),holz:(S.res.holz+5)/32,stein:(S.res.stein+4)/16};
 for(const b of S.b){const g=BAU[b.typ].gibt;if(g&&bed[g]>2.2&&b.arb.length>1&&K.ledig(S).length<1)K.zuweisen(S,b,-1)}
 const fr=S.b.filter(b=>K.fertig(b)&&BAU[b.typ].plaetze&&b.arb.length<BAU[b.typ].plaetze&&!(b.typ=='feld'&&K.jz(S)>1)).sort((a,b)=>(bed[BAU[a.typ].gibt]??.8)-(bed[BAU[b.typ].gibt]??.8));for(const b of fr)if(K.ledig(S).length>1)K.zuweisen(S,b,1);
 for(const b of S.b)if(b.typ=='feld'&&K.jz(S)>1)while(b.arb.length)K.zuweisen(S,b,-1)}
// Probiert alle Weltmittel aus, um zu prüfen, dass jede Regel erreichbar ist
export function klug(S){const h=K.stunde(S),T=Math.floor(S.t),m=x=>K.mech(S,x);if(m('moor')){if(T%5==1&&S.funde.length)MECH.moor.geben(S,S.funde[0]);else if(T%5==3&&S.res.holz>30&&h<9)MECH.moor.geben(S,'holz');if(S.res.holz>40&&T%6==2&&h<9)setzen(S,'pfahl')}
 if(m('winter')){const a=S.b.filter(b=>b.typ=='haus');if(T%9==5)for(const b of a)if(b.heizt)K.ofen(S,b);if(T%9==8)for(const b of a)if(!b.heizt)K.ofen(S,b);if(S.c.variante=='feuer')S.glut=T%9>5?1:2}
 if(m('berg')){if(T%4==1&&h>18)MECH.berg.schieben(S,0,-.2);if(T%4==3&&h>8&&h<17)MECH.berg.schieben(S,1,.2);if(T%8==6)MECH.berg.schieben(S,0,.2);if(T%8==7)MECH.berg.schieben(S,1,-.2)}
 if(m('lehen')){const g=['teilen','ruhe','fremde','streit','offen'];if(T%3==0&&h<9){if(S.gesetze.length>=3)MECH.lehen.aufheben(S,S.gesetze[0].k);else MECH.lehen.erlassen(S,g[(T/3|0)%5])}if(S.abgabe&&T%12<6)MECH.lehen.zahlen(S,false)}}
export function spiele(c,jahre,mit=1){const S=K.neu(c);let t0=Date.now();while(S.t<jahre*12&&!S.ende){K.schritt(S);if(mit&&Math.floor(S.t*3)!=Math.floor((S.t-K.DT)*3))bot(S);S._neu.length=0;for(const k in S.res)if(!(S.res[k]>=-1e-6))throw Error('Vorrat kaputt '+k+S.res[k]+JSON.stringify(c))}for(const k of K.SCHICHTEN)for(const v of S[k])if(!Number.isFinite(v))throw Error('Schicht '+k);S.ms=Date.now()-t0;return S}
if(process.argv[1].endsWith('test.js')&&process.argv[2]=='regeln'){for(const w in WELTEN)for(const v in WELTEN[w].v){const g={};let wahr=0,tot=0,jahr=[];for(let s=1;s<=6;s++){const S=spiele({welt:w,variante:v,stufe:s>4?7:1,kopf:s%2,seed:s*41,modus:'neu',klug:1},8);if(S.ende)tot++;for(const k in S.regeln)if(S.regeln[k].ok)g[k]=(g[k]||0)+1;if(Object.keys(S.wahr).length)wahr++}
 console.log(w,v,'Ende',tot+'/6','Wahrheit',wahr+'/6','nie:',Object.keys(REGELN).filter(k=>(REGELN[k].m=='alle'||WELTEN[w].mech.includes(REGELN[k].m))&&!g[k]).join(' ')||'keine','|',JSON.stringify(g).replace(/"/g,''))}}
else if(process.argv[1].endsWith('test.js')){const wo=process.argv[2]||'alle',J=+process.argv[3]||6;
 for(const w in WELTEN){if(wo!='alle'&&wo!=w)continue;for(const v in WELTEN[w].v)for(const[st,kopf]of[[1,0],[4,1],[8,1]]){const e=[];for(let s=1;s<=5;s++){const S=spiele({welt:w,variante:v,stufe:st,kopf,seed:s*77,modus:'neu'},J);e.push(S)}
  const P=K.packen(e[0]),Q=K.auspacken(P);if(K.packen(Q).length!=P.length)console.log('Speichern weicht ab');
  console.log(w.padEnd(7),v.padEnd(8),'St',st,'| Leute',e.map(S=>S.ende?'†'+(S.t/12).toFixed(1):S.l.length).join(' ').padEnd(24),'| Essen',e.map(S=>S.res.essen|0).join(' ').padEnd(20),'| versunken',e.map(S=>S.versunken.length).join(' '),'| Regeln',e.map(S=>Object.values(S.regeln).filter(r=>r.ok).length).join(' '),'| Laune',e.map(S=>K.stimmung(S)|0).join(' '),'|',e[0].ms+'ms')}}
 if(wo!='alle')for(const s of[1,2]){const S=spiele({welt:wo,variante:Object.keys(WELTEN[wo].v)[0],stufe:1,kopf:0,seed:s,modus:'neu'},6,0);console.log('ohne Spieler:',S.ende?'† Jahr '+(S.t/12).toFixed(1):S.l.length+' leben noch')}}
