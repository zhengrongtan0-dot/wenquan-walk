// Self-contained, offline before/after sheet. Save the previous build under
// .work/north-before.html and render the matching cameras in field-views.json
// before rebuilding the comparison. No satellite-image pixels are embedded.
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const north=read('.work/orthogonal.json')
const {section,sectionZ}=read('.work/field-section.json')
const savedPage='预览/操场与北苑校正对照.html'
// On a clean checkout the historic terrain samples can be recovered
// from our published HTML. Read just the data block, never execute it.
const prev=fs.existsSync('.work/north-before.json')?read('.work/north-before.json'):{
 profile:JSON.parse(fs.readFileSync(savedPage,'utf8').split('const D=')[1].split('\\n')[0]).prev
}
assert.equal(prev.profile.length,section.length)
const illustrated=[['hero','从看台上空看北苑'],['from8','从宿舍区回望跑道'],['stand','在场内看西侧看台'],['side','沿操场东侧看道路']]
const photos=[]
const capture=dir=>read('.work/refine/'+dir+'/last-captures.json')
for(const [key,title] of illustrated){
 const pair=[]
 const cams=[]
 for(const dir of ['north-old','north-final']){
   cams.push(capture(dir).find(s=>s.id===key).pos)
   const buf=await sharp('.work/refine/'+dir+'/'+key+'.jpg').resize(1592).webp({quality:88}).toBuffer()
   pair.push('data:image/webp;base64,'+buf.toString('base64'))
 }
 assert.deepEqual(cams[0],cams[1])
 photos.push({key,title,now:pair[1],was:pair[0]})
}
const record=north.record.map(({uv,reg,prior,pt,...q})=>q)
const roads=north.roads.map(({v})=>v)
const data={record,roads,photos,section,sectionZ,prev:prev.profile,boundary:north.boundary}
const template=fs.readFileSync('tools/north-page.html','utf8')
const html=template.replace('/*CAMPUS_DATA*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
assert(!html.includes('CAMPUS_DATA'))
fs.writeFileSync('预览/操场与北苑校正对照.html',html)
console.log('Campus comparison',record.length,'footprints and',photos.length,'camera pairs,',Math.round(Buffer.byteLength(html)/1024),'KiB')
