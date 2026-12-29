// Run after compare-capture.mjs. The output contains no external dependencies.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const path='.work/compare'
const data=JSON.parse(fs.readFileSync(path+'/index.json','utf8'))
const {choices,store}=data
assert.equal(choices.length,16);assert.equal(store.length,6)
assert.equal(choices[14].minutes,1153)
assert.equal(choices[13].minutes,1107)
const webp=b=>'data:image/webp;base64,'+b.toString('base64')
for(let [i,v] of store.entries()){
 const repo=choices.map((_,j)=>fs.readFileSync(path+'/'+v.id+'_'+j+'.webp'))
 v.images=repo.map(webp)
 assert.equal(new Set(v.images).size,16)
 v.mini=webp(await sharp(repo[[0,14,2,1,13,6][i]]).resize(400,200).webp({quality:82}).toBuffer())
}
const text=name=>fs.readFileSync('tools/compare'+name,'utf8')
const js=text('-client.js').replace('/*DATA*/{}',()=>JSON.stringify(data))
const all=text('.html').replace('/*SCRIPT*/',()=>js)
const file='预览/温泉校区景色对照.html'
fs.mkdirSync('预览',{recursive:true});fs.writeFileSync(file,all)
console.log(file,fs.statSync(file).size,'bytes')
