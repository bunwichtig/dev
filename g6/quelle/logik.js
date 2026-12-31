// Regeln aller Geräte, ohne Grafik. Jedes Gerät: zustand(p) -> Objekt mit fertig, dazu loese(p) -> Zugliste und par(p).
export const zufall=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const mische=(a,z)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=z()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const breit=(start,ziel,nach,max=2e6)=>{const k=JSON.stringify,her=new Map([[k(start),null]]);let q=[start];while(q.length){const n=[];for(const s of q){if(ziel(s)){const w=[];let x=k(s);while(her.get(x)){const[v,z]=her.get(x);w.unshift(z);x=v}return w}for(const[z,t]of nach(s)){const x=k(t);if(!her.has(x)){her.set(x,[k(s),z]);n.push(t)}}}if(her.size>max)return null;q=n}return null};

// 1 STRAHL. feld: Zeilen. / \ Spiegel, % & halbdurchlässig (/ und \), G Stein, # Klotz. von:[zeile,spalte,richtung 0N 1O 2S 3W] außerhalb des Feldes.
const DR=[-1,0,1,0],DC=[0,1,0,-1],SP={'/':[1,0,3,2],'\\':[3,2,1,0]};
export const strahl={
 lauf(f,von){const an=new Set(),st=[],ges=new Set(),q=[[...von]];while(q.length){let[r,c,d]=q.pop();for(;;){const a=[r,c];r+=DR[d];c+=DC[d];const k=r+','+c+','+d;if(ges.has(k)){st.push([a,[r,c],d]);break}ges.add(k);st.push([a,[r,c],d]);const z=(f[r]||'')[c];if(z===undefined)break;if(z=='#')break;if(z=='G')an.add(r+','+c);if(z=='/'||z=='\\')d=SP[z][d];if(z=='%'||z=='&')q.push([r,c,SP[z=='%'?'/':'\\'][d]])}}return{an,st}},
 zustand(p){const o={f:p.feld.map(z=>[...z]),n:p.feld.join('').split('G').length-1,dreh(r,c){const t={'/':'\\','\\':'/','%':'&','&':'%'}[o.f[r][c]];if(!t)return false;o.f[r][c]=t;return true},get lauf(){return strahl.lauf(o.f,p.von)},get fertig(){return o.lauf.an.size==o.n}};return o},
 loese(p){const m=[];p.feld.forEach((z,r)=>[...z].forEach((c,i)=>{if('/\\%&'.includes(c))m.push([r,i])}));let b=null;for(let k=0;k<1<<m.length;k++){const w=m.filter((_,i)=>k>>i&1);if(b&&w.length>=b.length)continue;const s=strahl.zustand(p);w.forEach(q=>s.dreh(...q));if(s.fertig)b=w}return b},
 erzeuge(z,{n,m,k,g,b,t=0}){for(;;){const f=Array.from({length:n},()=>Array(m).fill('.')),pl=mische([...Array(n*m).keys()],z);let i=0;const setz=(x,c)=>{for(let j=0;j<x;j++,i++)f[pl[i]/m|0][pl[i]%m]=c()};setz(k-t,()=>'/\\'[z()*2|0]);setz(t,()=>'%&'[z()*2|0]);setz(g,()=>'G');setz(b,()=>'#');const von=[z()*n|0,-1,1],p={feld:f.map(r=>r.join('')),von};let l=0,best=99;const M=[];f.forEach((r,a)=>r.forEach((c,q)=>{if('/\\%&'.includes(c))M.push([a,q])}));for(let x=0;x<1<<k;x++){const s=strahl.zustand(p);M.forEach((q,j)=>x>>j&1&&s.dreh(...q));if(s.fertig){l++;best=Math.min(best,M.filter((_,j)=>x>>j&1).length)}}if(l&&l<=Math.max(2,1<<(k-Math.min(k,5)))&&best>=Math.ceil(k*.42))return p}}};

// 2 ROHRE. Bits N1 O2 S4 W8. feld: Startstellung, quelle: Index.
const RB=[1,2,4,8],dreh=b=>(b<<1&15)|(b>>3);
export const rohre={
 nb:(i,k,n,m)=>{const r=i/m|0,c=i%m,a=r+[-1,0,1,0][k],b=c+[0,1,0,-1][k];return a<0||b<0||a>=n||b>=m?-1:a*m+b},
 zustand(p){const{n,m}=p,o={f:[...p.feld],dreh(i){o.f[i]=dreh(o.f[i])},get nass(){const s=new Set([p.quelle]),q=[p.quelle];while(q.length){const i=q.pop();for(let k=0;k<4;k++)if(o.f[i]&RB[k]){const j=rohre.nb(i,k,n,m);if(j>=0&&o.f[j]&RB[(k+2)%4]&&!s.has(j)){s.add(j);q.push(j)}}}return s},get lecks(){let l=0;o.f.forEach((b,i)=>{for(let k=0;k<4;k++)if(b&RB[k]){const j=rohre.nb(i,k,n,m);if(j<0||!(o.f[j]&RB[(k+2)%4]))l++}});return l},get fertig(){return o.lecks==0&&o.nass.size==n*m}};return o},
 loese(p){const w=[];p.feld.forEach((b,i)=>{let x=b;while(x!=p.loesung[i]){w.push(i);x=dreh(x)}});return w},
 erzeuge(z,{n,m}){const N=n*m,l=Array(N).fill(0),drin=new Set(),quelle=(n-1)*m+(m>>1);drin.add(quelle);const rand=[quelle];while(drin.size<N){const i=rand[z()<.55?rand.length-1:z()*rand.length|0],f=[0,1,2,3].filter(k=>{const j=rohre.nb(i,k,n,m);return j>=0&&!drin.has(j)});if(!f.length||[0,1,2,3].filter(k=>l[i]&RB[k]).length>2){rand.splice(rand.indexOf(i),1);if(!rand.length){rand.push(...drin)}if(!f.length)continue}const k=f[z()*f.length|0],j=rohre.nb(i,k,n,m);l[i]|=RB[k];l[j]|=RB[(k+2)%4];drin.add(j);rand.push(j)}return{n,m,quelle,loesung:l,feld:l.map(b=>{let x=b;for(let q=z()*4|0;q>0;q--)x=dreh(x);return x})}}};

// 3 STERNBILD. Antippen schaltet einen Stern und alle, die mit ihm verbunden sind.
export const sternbild={
 zustand(p){const o={an:[...p.start],dreh(i){for(const j of[i,...p.linien.filter(l=>l.includes(i)).map(([a,b])=>a==i?b:a)])o.an[j]^=1},get fertig(){return o.an.every(Boolean)}};return o},
 loese(p){const n=p.sterne.length;let b=null;for(let k=0;k<1<<n;k++){const w=[];for(let i=0;i<n;i++)if(k>>i&1)w.push(i);if(b&&w.length>=b.length)continue;const s=sternbild.zustand(p);w.forEach(s.dreh);if(s.fertig)b=w}return b},
 erzeuge(z,{sterne,linien,min}){for(;;){const p={sterne,linien,start:sterne.map(()=>1)},s=sternbild.zustand(p);sterne.forEach((_,i)=>z()<.5&&s.dreh(i));p.start=s.an;if((sternbild.loese(p)||[]).length>=min)return p}}};

// 4 KRÜGE. Umfüllen, bis ein Krug leer oder der andere voll ist.
export const kruege={giesse(s,a,b,v){const m=Math.min(s[a],v[b]-s[b]);if(a==b||!m)return null;const t=[...s];t[a]-=m;t[b]+=m;return t},
 zustand(p){const o={s:[...p.start],giesse(a,b){const t=kruege.giesse(o.s,a,b,p.voll);if(!t)return 0;const m=o.s[a]-t[a];o.s=t;return m},get fertig(){return o.s.every((x,i)=>x==p.ziel[i])}};return o},
 loese:p=>breit(p.start,s=>s.every((x,i)=>x==p.ziel[i]),s=>s.flatMap((_,a)=>s.map((_,b)=>[[a,b],kruege.giesse(s,a,b,p.voll)]).filter(x=>x[1])))};

// 5 TURM. scheiben[i] = Stab der Scheibe i (0 = kleinste).
export const turm={darf:(s,i,b)=>s[i]!=b&&!s.slice(0,i).some(x=>x==s[i]||x==b),
 zustand(p){const o={s:[...p.start],oben:b=>o.s.indexOf(b),zieh(a,b){const i=o.oben(a);if(i<0||!turm.darf(o.s,i,b))return false;o.s[i]=b;return true},get fertig(){return o.s.every((x,i)=>x==p.ziel[i])}};return o},
 loese:p=>breit(p.start,s=>s.every((x,i)=>x==p.ziel[i]),s=>{const r=[];for(let a=0;a<p.staebe;a++){const i=s.indexOf(a);if(i<0)continue;for(let b=0;b<p.staebe;b++)if(turm.darf(s,i,b)){const t=[...s];t[i]=b;r.push([[a,b],t])}}return r})};

// 6 MOSAIK. Zahlen am Rand: Längen der gefüllten Blöcke.
const bloecke=z=>z.reduce((a,x,i)=>{if(x)z[i-1]?a[a.length-1]++:a.push(1);return a},[]);
export const mosaik={
 zahlen(b){const f=b.map(z=>[...z].map(c=>c=='#'?1:0));return{z:f.map(bloecke),s:f[0].map((_,c)=>bloecke(f.map(r=>r[c])))}},
 zustand(p){const{z,s}=mosaik.zahlen(p.bild),n=p.bild.length,m=p.bild[0].length,o={f:Array.from({length:n},()=>Array(m).fill(0)),z,s,okZ:r=>bloecke(o.f[r].map(x=>x==1?1:0))+''==z[r]+'',okS:c=>bloecke(o.f.map(r=>r[c]==1?1:0))+''==s[c]+'',get fertig(){return o.f.every((_,r)=>o.okZ(r))&&s.every((_,c)=>o.okS(c))}};return o},
 anzahl(b,max=2){const{z,s}=mosaik.zahlen(b),n=b.length,m=b[0].length,mu=z.map(q=>{const r=[];(function g(i,a){if(i==q.length){r.push([...a,...Array(m-a.length).fill(0)]);return}const rest=q.slice(i+1).reduce((x,y)=>x+y+1,0);for(let k=a.length;k+q[i]+rest<=m;k++){const t=[...a,...Array(k-a.length).fill(0),...Array(q[i]).fill(1)];if(i<q.length-1)t.push(0);g(i+1,t)}})(0,[]);return r});let l=0;const passt=(f)=>{for(let c=0;c<m;c++){const k=bloecke(f.map(r=>r[c])),w=s[c];if(f.length==n){if(k+''!=w+'')return false;continue}if(k.length>w.length)return false;const of=f[f.length-1][c];for(let i=0;i<k.length;i++)if(i<k.length-1||!of?k[i]!=w[i]:k[i]>w[i])return false}return true};(function g(f){if(l>=max)return;if(f.length==n){l++;return}for(const r of mu[f.length]){f.push(r);if(passt(f))g(f);f.pop()}})([]);return l},
 loese:p=>p.bild.flatMap((z,r)=>[...z].map((c,i)=>c=='#'?[r,i]:0).filter(Boolean))};

// 7 BRÜCKEN. Jede Verbindung genau einmal. linien: [a,b,bogen?]
export const bruecken={
 zustand(p){const o={weg:[],kanten:[],setz(i,k){if(!o.weg.length){o.weg=[i];return'start'}const a=o.weg.at(-1);if(a==i)return false;const fr=p.linien.map((l,j)=>j).filter(j=>!o.kanten.includes(j)&&(p.linien[j][0]==a&&p.linien[j][1]==i||p.linien[j][1]==a&&p.linien[j][0]==i));const j=k!==undefined&&fr.includes(k)?k:fr[0];if(j===undefined)return false;o.weg.push(i);o.kanten.push(j);return'gut'},zurueck(){o.weg.pop();o.kanten.pop();},get fertig(){return o.kanten.length==p.linien.length}};return o},
 loese(p){const n=p.punkte.length,g=Array(n).fill(0);p.linien.forEach(([a,b])=>{g[a]++;g[b]++});const u=g.map((x,i)=>x%2?i:-1).filter(i=>i>=0);if(u.length>2)return null;const s=bruecken.zustand(p);let fund=null;const such=()=>{if(s.fertig){fund=[...s.weg];return true}const a=s.weg.at(-1);for(let i=0;i<n;i++)if(s.setz(i)){if(such())return true;s.zurueck()}return false};s.setz(u[0]??0);such();return fund}};

// 8 MASKEN. saetze[i]: was Maske i sagt. ['luegt',j] ['wahr',j] ['gleich',j,k] ['anders',j,k] ['zahl',k] (genau k lügen). Lügner sagen immer Falsches.
export const masken={
 stimmt:(s,w)=>s[0]=='luegt'?!w[s[1]]:s[0]=='wahr'?w[s[1]]:s[0]=='gleich'?w[s[1]]==w[s[2]]:s[0]=='anders'?w[s[1]]!=w[s[2]]:w.filter(x=>!x).length==s[1],
 alle(p){const n=p.saetze.length,r=[];for(let k=0;k<1<<n;k++){const w=p.saetze.map((_,i)=>!!(k>>i&1));if(p.saetze.every((s,i)=>masken.stimmt(s,w)==w[i]))r.push(w)}return r},
 loese:p=>masken.alle(p)[0],
 erzeuge(z,{n,arten}){for(;;){const s=Array.from({length:n},(_,i)=>{const a=arten[z()*arten.length|0],o=mische([...Array(n).keys()].filter(j=>j!=i),z);return a=='zahl'?[a,1+(z()*(n-1)|0)]:a=='gleich'||a=='anders'?[a,o[0],o[1]]:[a,o[0]]}),p={saetze:s},l=masken.alle(p);if(l.length!=1)continue;const f=l[0].filter(x=>!x).length;if(f<1||f>n-1||new Set(s.map(x=>x+'')).size<n||new Set(s.map(x=>x[0])).size<Math.min(arten.length,n-1,3))continue;return p}}};

// 9 TAFEL. Plätze im Uhrzeigersinn. regeln: ['neben',a,b] ['nicht',a,b] ['gegen',a,b] ['links',a,b] (a sitzt im Uhrzeigersinn direkt vor b)
export const tafel={
 ok(r,s){const n=s.length,a=s.indexOf(r[1]),b=s.indexOf(r[2]),d=(b-a+n)%n;return r[0]=='neben'?d==1||d==n-1:r[0]=='nicht'?d!=1&&d!=n-1:r[0]=='gegen'?d*2==n:d==1},
 alle(p){const n=p.gaeste,r=[];(function g(s,f){if(!f.length){if(p.regeln.every(q=>tafel.ok(q,s)))r.push([...s]);return}f.forEach((x,i)=>g([...s,x],f.filter((_,j)=>j!=i)))})([0],[...Array(n).keys()].slice(1));return r},
 loese:p=>tafel.alle(p)[0],
 zustand(p){const o={s:[...p.start],tausche(i,j){[o.s[i],o.s[j]]=[o.s[j],o.s[i]]},ok:i=>tafel.ok(p.regeln[i],o.s),get fertig(){return p.regeln.every((_,i)=>o.ok(i))}};return o},
 erzeuge(z,{n,r,arten}){for(;;){const l=mische([...Array(n).keys()],z),k=[];for(let v=0;v<400&&k.length<r;v++){const a=arten[z()*arten.length|0],[x,y]=mische([...Array(n).keys()],z),q=[a,x,y];if(a=='gegen'&&n%2)continue;if(tafel.ok(q,l)&&!k.some(w=>w.slice(1).sort()+''==[x,y].sort()+''))k.push(q)}if(k.length<r)continue;let p={gaeste:n,regeln:k};if(tafel.alle(p).length>1)continue;for(const q of[...k]){const w=p.regeln.filter(x=>x!=q);if(w.length>=r-1&&w.length>=n-2&&tafel.alle({gaeste:n,regeln:w}).length==1)p={gaeste:n,regeln:w}}let st;do st=mische([...Array(n).keys()],z);while(p.regeln.filter(q=>tafel.ok(q,st)).length>p.regeln.length*.4);return{...p,start:st}}}};

// 10 AUGENMASS. wert läuft von min bis max, gleich ist er bei 1. Fehler in Prozent.
export const augenmass={fehler:w=>Math.abs(w-1)*100,zustand(p){const o={w:p.start,ab:null,stell(x){o.w=Math.max(p.min,Math.min(p.max,x))},get fehler(){return augenmass.fehler(o.w)},get fertig(){return o.ab!==null}};return o},loese:()=>1};

export const LOGIK={strahl,rohre,sternbild,kruege,turm,mosaik,bruecken,masken,tafel,augenmass};
// Wertung: Gold ohne Kerze und nah am kürzesten Weg, Silber eins von beiden, sonst Bronze.
export const GRENZE={strahl:p=>p*2+2,rohre:p=>Math.ceil(p*1.35),sternbild:p=>p*2+1,kruege:p=>Math.ceil(p*1.5),turm:p=>Math.ceil(p*1.3),mosaik:p=>Math.ceil(p*1.2),bruecken:p=>Math.ceil(p*1.4),masken:()=>1,tafel:p=>p*2,augenmass:()=>3};
export const wertung=(geraet,par,zuege,kerzen)=>{const gut=zuege<=GRENZE[geraet](par);return gut&&!kerzen?3:gut||!kerzen?2:1};
