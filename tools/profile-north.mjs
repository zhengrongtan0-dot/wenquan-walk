// Test the terrain actually shipped in the game. No second elevation model.
// Thresholds check playability, not traffic engineering or surveyed levels.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {groundBase as y} from '../src/land.js'
import {sideFlight as F,sideElevation,hallTrees,trellisPath,gardenRoute} from '../src/dining-plan.js'
import {H,flights,ridgeLane,descent} from '../src/campus-grade.js'
import {galleryLink,galleryWidth,highConnections} from '../src/hall-plan.js'
import {alignRoads,interval} from '../src/survey-frame.js'
import layout from '../src/layout.json' with {type:'json'}
const num=x=>+x.toFixed(4)
function road([name,w,line]){
 const grades=[]
 let length=0
 for(const d of [-.47,0,.47]){
    let slope=0,at=null,dist=0,changes=0,min=Infinity,max=-Infinity
    for(let j=1;j<line.length;j++){
       const [x,z]=line[j-1],[u,v]=line[j],L=Math.hypot(u-x,v-z)
       let n=Math.ceil(L/.22),last
       for(let i=0;i<=n;i++){
          const X=x+(u-x)*i/n+d*w*(v-z)/L,Z=z+(v-z)*i/n-d*w*(u-x)/L,h=y(X,Z)
          min=Math.min(h,min);max=Math.max(h,max)
          if(i&&Math.abs(h-last)>slope*L/n){at=[num(X),num(Z)];slope=Math.abs(h-last)*n/L}
          if(i&&h>last+.001)changes++
          last=h
       }
       dist+=L
    }
    length=dist
    grades.push({offset:num(d*w),maxGrade:num(slope),at,min:num(min),max:num(max),up:changes})
 }
 return {name,length:num(length),grades}
}
const highway=alignRoads(layout.R)[33].slice(5,14)
const lanes=[...highConnections,['活动中心弯道',6.27,ridgeLane],['图书馆环路与步梯上口',8.37,highway],['五餐长下坡',8.37,descent]].map(road)
lanes.push(road(['博雅餐厅东侧平台至北苑',gardenRoute[1],gardenRoute.slice(4)]))
for(let x of [-2,-1,0,1,2]){
 let changes=0,prev
 for(let i=0;i<=750;i++){
   const z=F.z-(F.z-F.end)*i/750,actual=y(F.x+x,z)
   assert(Math.abs(actual-sideElevation(z))<.001)
   if(i&&Math.abs(actual-prev)>.01){
      assert(actual>prev&&actual-prev<.17)
      changes++
   }
   prev=actual
 }
 assert.equal(changes,F.count)
}
for(const [a,b] of [...hallTrees,...trellisPath])assert(Math.abs(y(a,b)-F.level)<.002,'廊架与两株树的台地不平')
const [start,end]=galleryLink
let clearance=100
for(let i=0;i<=25;i++)for(let j=0;j<=116;j++){
   const x=start[0]+(i/25-.5)*galleryWidth,z=start[1]+(end[1]-start[1])*j/116
   clearance=Math.min(clearance,15.103-y(x,z))
}
const levels=flights.map(f=>{
 let changes=0,last=y(f.x,f.z)
 for(let k=1;k<=1200;k++){
    const h=y(f.x,f.z-k*f.len/1200)
    if(Math.abs(h-last)>.003){changes++;assert(h>last&&h-last<.181)}
    last=h
 }
 assert.equal(changes,f.n)
 return {x:f.x,z:f.z,changes,end:num(last)}
})
const rest=Array.from({length:161},(_,i)=>-32+i*.4).flatMap(x=>
   Array.from({length:87},(_,i)=>y(x,flights[1].z+.02+(flights[0].end-flights[1].z-.04)*i/86)))
const report={lanes,clearance:num(clearance),levels,restMin:num(Math.min(...rest)),restMax:num(Math.max(...rest)),rise:num(y(0,28)-y(0,100)),descent:num(y(...descent[0])-y(...descent.at(-1)))}
fs.mkdirSync('.work',{recursive:true});fs.writeFileSync('.work/north-profile.json',JSON.stringify(report,null,2))
console.log(JSON.stringify({...report,lanes:lanes.map(q=>[q.name,...q.grades.map(g=>g.maxGrade)])}))
assert(clearance>4.7)
assert(Math.abs(report.rise-H.library)<.001)
assert(Math.abs(report.restMin-H.rest)<.002&&Math.abs(report.restMax-H.rest)<.002)
assert(Math.abs(report.descent-H.canteen-interval)<.04)
assert(lanes.find(q=>q.name==='五餐长下坡').grades[1].up===0)
for(let road of lanes){
   assert(road.grades[1].maxGrade<(road.name.startsWith('博雅')?.231:.205),road.name)
   assert(road.grades.every(g=>g.maxGrade<.275),road.name)
}
