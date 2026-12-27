import fs from 'fs'; import { buildSync } from 'esbuild';
const baue = (ein, seite, aus) => { const js = buildSync({ entryPoints: [ein], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false }).outputFiles[0].text; fs.writeFileSync(aus, fs.readFileSync(seite, 'utf8').replace('/*JS*/', () => js.replace(/<\/script/g, '<\\/script'))); console.log(aus, fs.statSync(aus).size >> 10, 'KB'); };
baue('src/mockup/main.js', 'src/mockup/seite.html', '../mockup/index.html');
