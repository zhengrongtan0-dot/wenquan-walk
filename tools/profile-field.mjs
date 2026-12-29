// Sample the actual triangles used by the walker, never the input raster.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {groundBase as ground} from '../src/land.js'
import {alignRoads} from '../src/survey-frame.js'
import layout from '../src/layout.json' with {type:'json'}
import {sites} from '../src/sites.js'
import {deck} from '../src/levels.js'
import {residencePads} from './field-ground.mjs'
const R=alignRoads(layout.R),round=n=>+n.toFixed(5)
const report={trackSamples:0,trackError:0,pads:{},roads:{},section:[]}
for(let x=227;x<=331;x+=.5)for(let z=-261;z<=-93;z+=.5){
  report.trackSamples++
  report.trackError=Math.max(report.trackError,Math.abs(ground(x,z)-deck.track))
}
assert(report.trackError<.006)
assert(deck.track<deck.lawn&&deck.lawn<deck.dining&&deck.dining<deck.shops&&deck.shops<deck.frontDorm&&deck.frontDorm<deck.north)
for(const [id,y] of Object.entries(residencePads)){
 const p=sites[id]
 let err=0
 for(let i=0;i<p.length;i++){
   const [a,b]=p[i],[c,e]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(a-c,b-e)/.2)
   for(let k=0;k<=n;k++)err=Math.max(err,Math.abs(ground(a+(c-a)*k/n,b+(e-b)*k/n)-y))
 }
 assert(err<.02,'B'+id+' pad '+err)
 report.pads[id]={error:round(err),above:round(y-deck.track)}
}
for(const k of [24,25,34,35,36,37,38,39,40,41,42,43]){
 // Only the north-campus section of the long road 25 belongs to this test.
 const line=k===25?R[k].slice(0,13):R[k],grades=[]
 for(const s of [-1,0,1]){
  let grade=0
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,d]=line[i],L=Math.hypot(a-c,b-d),n=Math.ceil(L/.25),w=([34,25].includes(k)?4.06:2.76)*s
   assert(L>0)
   let last
   for(let j=0;j<=n;j++){
    const x=a+(c-a)*j/n+(d-b)/L*w,z=b+(d-b)*j/n+(a-c)/L*w,y=ground(x,z)
    if(j>0){
     grade=Math.max(grade,Math.abs(y-last)*n/L)
     if(k===37&&s===0)assert(y-last<.001,'reversed gradient in the lane between 7 and 8')
    }
    last=y
   }
  }
  assert(grade<.18,'R'+k+' gradient '+grade)
  grades.push(round(grade))
 }
 report.roads[k]=grades
}
const z=-215
for(let x=188;x<=500;x+=.25)report.section.push([x,round(ground(x,z)-deck.track)])
report.sectionZ=z
report.maxGrade=Math.max(...Object.values(report.roads).flat())
report.trackError=round(report.trackError)
fs.mkdirSync('.work',{recursive:true})
fs.writeFileSync('.work/field-section.json',JSON.stringify(report))
console.log('Track samples',report.trackSamples,'max error',report.trackError,'m, pads',Object.keys(report.pads).length,'roads',Object.keys(report.roads).length,'max grade',report.maxGrade)
