// Regression of the playable mesh against the independently measured TIN.
// Distances are scene metres. Do not infer campus elevations from this check.
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import {nodes,data,stair,stepAt,shoulder,drops,interval} from '../src/survey-frame.js'
import {groundBase as ground,measured} from '../src/land.js'
import {deck,plazaSteps,secondarySteps} from '../src/levels.js'
import {lowShelter} from '../src/timber.js'
const round=x=>+x.toFixed(6)
assert.equal(nodes.length,106)
assert.equal(data.tri.length,195)
let error=0
for(const [x,h,z] of [...nodes,...data.tri.map(a=>[0,1,2].map(k=>a.reduce((p,i)=>p+nodes[i][k],0)/3))]){
 const sample=measured(x,z)
 assert(sample)
 error=Math.max(error,Math.abs(sample.h-data.zero-h),Math.abs(ground(x,z)-h))
}
assert(error<1e-7)
const ring=data.hull.map(i=>nodes[i])
const margins=ring.map(([x,h,z],i)=>{
 const [a,k,b]=ring[(i+1)%ring.length]
 const L=Math.hypot(a-x,b-z),n=Math.ceil(L/.1)
 let seam=0,one=0
 for(let j=0;j<=n;j++){
   const X=x+(a-x)*j/n,Z=z+(b-z)*j/n,Y=h+(k-h)*j/n
   seam=Math.max(seam,Math.abs(ground(X,Z)-Y))
   one=Math.max(one,Math.abs(ground(X+(z-b)/L,Z+(a-x)/L)-Y))
 }
 return {index:i,seam:round(seam),outward1m:round(one)}
})
const [a,m,b]=shoulder
const offset=Math.abs(b.u-a.u)
assert(offset<1e-8)
// Retain the very same sample stations for the offline section viewer.
const cuts=[]
const compare=(p,r)=>{
 let max=0,across=0,sum=0,n=0
 // Probe the two sides of every riser as well as a 5 cm interval.
 const samples=drops.flatMap(d=>[d.v-1e-5,d.v+1e-5]).filter(t=>t>p.v&&t<r.v)
 const M=Math.ceil((r.v-p.v)/.05)
 for(let j=0;j<=M;j++)samples.push(p.v+(r.v-p.v)*j/M)
 for(let v of samples){
    const t=(v-p.v)/(r.v-p.v),u=p.u+t*(r.u-p.u),expected=p.y+t*(r.y-p.y)
    const h=ground(...stepAt(stair.x,v)),diff=Math.abs(expected-h)
    sum+=diff;n++;max=Math.max(max,diff)
    const side=stair.x+stair.width/2+.455
    const heights=[]
    for(let j=0;j<=30;j++){
       const y=ground(...stepAt(side+(u-side)*j/30,v))
       across=Math.max(across,Math.abs(y-expected))
       heights.push(round(y))
    }
    cuts.push([round(v-stair.start),round(u-stair.x),round(expected),round(h),heights])
 }
 return {length:round(r.v-p.v),n,mean:round(sum/n),max:round(max),verge:round(across)}
}
const cross=[compare(a,m),compare(m,b)]
const rises=(n,points)=>{
 let high=0,count=0,last=ground(...points(0))
 for(let j=1;j<=3300;j++){
   let h=ground(...points(j/3300)),dy=last-h
   if(Math.abs(dy)>.00001){assert(dy>0&&dy<.19);count++;high=Math.max(high,dy)}
   last=h
 }
 assert.equal(count,n)
 return {count,high:round(high),bottom:round(last)}
}
const checkSteps=Array.from({length:7},(_,i)=>rises(stair.flights*stair.risers,t=>stepAt(stair.x+(i-3)*1.335,stair.start+t*(stair.end-stair.start))))
const bank=[...plazaSteps.axes.map(z=>[plazaSteps,z]),[secondarySteps,secondarySteps.z]].map(([s,z])=>rises(s.flights*s.risers,t=>[s.start+t*(s.end-s.start),z]))
const spots={toe:[175,-69],grass:[245,-23.5],court:[149,-112],track:[279,-177],plaza:[222,73],road:[364,50],clinic:[416,0],north:[359,-220],hall1:[97,265],hall2:[90,128],admin:[77,370],gate:[0,536.4]}
const levels=Object.fromEntries(Object.entries(spots).map(([k,p])=>[k,round(ground(...p))]))
for(const title of ['grass','court','track','road'])assert(Math.abs(levels[title]+interval)<.002,title)
for(const title of ['hall1','hall2','admin'])assert.equal(levels[title],0,title)
assert.equal(levels.gate,-1.84)
assert.equal(levels.north,-10.8)
assert(Math.abs(levels.plaza-deck.plaza)<.001)
const recess=round(lowShelter.top+.027-levels.plaza)
assert(recess>0&&recess<1)
let runway=0
for(let i=0;i<8;i++)for(let j=0;j<8;j++)runway=Math.max(runway,Math.abs(ground(198+48*i/7,37+74*j/7)-levels.plaza))
const summary={pointCount:nodes.length,faceCount:data.tri.length,error,parallelError:round(offset),cross,levels,bank,steps:checkSteps[0],recess,plazaSpread:round(runway),outward:margins.map(p=>p.outward1m)}
console.log(JSON.stringify(summary))
fs.mkdirSync('.work',{recursive:true})
fs.writeFileSync('.work/survey-profile.json',JSON.stringify({...summary,margins,checkSteps},null,2))
fs.writeFileSync('.work/survey-cuts.json',JSON.stringify(cuts.sort((a,b)=>a[0]-b[0])))
assert(runway<.001)
assert(margins.every(k=>k.seam<.00001&&k.outward1m<.65))
assert(margins.slice(2,8).every(k=>k.outward1m<.21))
assert(cross.every(p=>p.max<.18&&p.verge<.24))
