// Legt einen gespielten Spielstand ab: node stand.js welt variante stufe kopf jahre seed datei
import{spiele}from'./test.js';import*as K from'./src/kern.js';import fs from'fs';
const[,,w,v,st,ko,j,s,d]=process.argv;const S=spiele({welt:w,variante:v,stufe:+st,kopf:+ko,modus:'baum',seed:+s},+j);fs.writeFileSync(d,K.packen(S));console.log(w,v,S.l.length,'Leute',S.b.length,'Bauten',JSON.stringify(S.res),Object.keys(S.regeln).length,(K.packen(S).length/1024|0)+'KB');
