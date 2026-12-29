// Run after the full panorama test. The pictures are generated from the local model.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const panoramas=JSON.parse(fs.readFileSync('src/vistas.json','utf8'))
const shots=JSON.parse(fs.readFileSync('.work/vr-qa.json','utf8'))
const result=[]
for(let [i,view] of panoramas.entries()){
   assert.deepEqual(view.xyz,shots[i].xyz)
   assert.equal(shots[i].index,i)
   const image=sharp('.work/vr'+i+'.jpg')
   const m=await image.metadata();assert(m.width>=700&&m.width>m.height)
   const b=await image.resize(294,166).webp({quality:75,effort:5}).toBuffer()
   result.push({name:view.name,data:'data:image/webp;base64,'+b.toString('base64')})
}
fs.writeFileSync('src/gallery-data.json',JSON.stringify(result))
console.log(result.length,'thumbnails',fs.statSync('src/gallery-data.json').size,'bytes')
