import fs from'fs';import{buildSync}from'esbuild';
const js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',write:false}).outputFiles[0].text;
fs.writeFileSync('../index.html',fs.readFileSync('src/seite.html','utf8').replace('/*JS*/',()=>js.replace(/<\/script/g,'<\\/script')));console.log('index.html',fs.statSync('../index.html').size>>10,'KB');
