import {build} from 'esbuild'
import {start} from './browser.mjs'
import fs from 'node:fs'
fs.mkdirSync('.work',{recursive:true});fs.mkdirSync('三维模型',{recursive:true})
const js=(await build({entryPoints:['tools/campus-export.js'],bundle:true,write:false,minify:true})).outputFiles[0].text
fs.writeFileSync('.work/export.html','<!doctype html><meta charset="utf-8"><body><script>'+js+'</script>')
const {page,browser,load}=await start(900,600,{acceptDownloads:true})
try{
 const download=page.waitForEvent('download',{timeout:180000})
 await load('.work/export.html')
 const file=await download;await file.saveAs('三维模型/温泉校区.glb');
 console.log('Saved',fs.statSync('三维模型/温泉校区.glb').size)
}finally{await browser.close()}
