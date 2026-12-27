// Baut ../index.html aus src/. Die fertige Datei nie von Hand ändern.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = readFileSync('src/stil.css', 'utf8');
const html = readFileSync('src/seite.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
writeFileSync('../index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
