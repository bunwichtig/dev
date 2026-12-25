const fs=require('fs');const js=require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,format:'esm',write:false,nodePaths:['node_modules']}).outputFiles[0].text;
fs.writeFileSync('../index.html',fs.readFileSync('src/seite.html','utf8').replace('/*JS*/',()=>js.replace(/<\/script/g,'<\\/script')));console.log(fs.statSync('../index.html').size>>10,'KB')
