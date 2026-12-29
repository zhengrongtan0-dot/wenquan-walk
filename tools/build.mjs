import {build} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8');
const dev=process.argv.includes('--qa');
const {outputFiles}=await build({entryPoints:['src/main.js'],bundle:true,loader:{'.mp3':'binary'},minify:true,write:false,target:['es2020'],define:{__WENQUAN_QA__:dev?'true':'false'},legalComments:'none'});
const html=read('src/page.html').replace('/*STYLE*/',()=>read('src/ui.css')).replace('/*GAME*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
const license=read('node_modules/three/LICENSE');
fs.mkdirSync('.work',{recursive:true});
const file=dev?'.work/qa.html':'奶蛙游新师.html';
fs.writeFileSync(file,html+'\n<!-- Three.js\n'+license+'\nLayout reference © OpenStreetMap contributors, licensed under ODbL 1.0, https://www.openstreetmap.org/copyright\n-->');
console.log(file,(fs.statSync(file).size/1048576).toFixed(2)+' MiB')
