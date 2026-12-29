import {build} from 'esbuild'
import fs from 'node:fs'
const script=(await build({entryPoints:['tools/characters.js'],bundle:true,loader:{'.glb':'binary'},minify:true,write:false,target:['es2020'],legalComments:'none'})).outputFiles[0].text
const body=fs.readFileSync('tools/characters.html','utf8').replace('/*BOOT*/',()=>script.replace(/<\/script/gi,'<\\/script'))
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
fs.writeFileSync('三维模型/角色三视图与动作.html',body+'\n<!-- Three.js\n'+license+'\n-->')
console.log('角色三视图与动作.html',fs.statSync('三维模型/角色三视图与动作.html').size)
