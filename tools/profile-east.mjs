// Sightline / highway acceptance. Samples the built TIN in land.js (not the
// interpolation function that designed it) and excludes plants, props and fog.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {groundBase as g} from '../src/land.js'
import {eastDrive,outpatient,clinicWings,clinicAccess,stairCut,hospitalDrive,northBend,toBoulevard} from '../src/arts-plan.js'
import {deck} from '../src/levels.js'
import places from '../src/places.json' with {type:'json'}
const mix=(a,b,t)=>a+t*(b-a),fix=v=>+v.toFixed(4)
function profile(line,offset=0){
 const a=[]
 let dist=0,slope=0,loc
 for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[u,v]=line[j],len=Math.hypot(u-x,v-z),n=Math.ceil(len/.4)
   let prev=null
   for(let i=0;i<=n;i++){
      const X=mix(x,u,i/n)+offset*(v-z)/len,Z=mix(z,v,i/n)-offset*(u-x)/len
      const y=g(X,Z)
      if(prev!==null&&Math.abs(y-prev)*n/len>slope){slope=Math.abs(y-prev)*n/len;loc=[fix(X),fix(Z)]}
      a.push(y)
      prev=y
   }
   dist+=len
 }
 return {metres:fix(dist),count:a.length,min:fix(Math.min(...a)),max:fix(Math.max(...a)),peakGrade:fix(slope),loc}
}
const roads=[-5.34,-2.65,0,2.65,5.34].map(o=>profile(eastDrive,o))
let clearance=100,worst=null,count=0
const roof=places.recut[79].map(([x,z])=>[x,z,deck.clinic+9.62])
const aux=clinicWings.map(([a,b,c,d])=>[[a,c],[a,d],[b,d],[b,c]].map(q=>[...outpatient(...q),deck.clinic+5.65]))
for(const ox of [326.4,330.8,334.7])for(const oz of [48.3,50.765,53.1]){
 // Include the full height of the raised sill at every origin so the
 // test is conservative on the lower landings too.
 const eye=g(ox,oz)+.38+1.73
 for(const r of [roof,...aux])for(let j=0;j<r.length;j++){
  const [x,z,h]=r[j],[u,v]=r[(j+1)%r.length]
  let n=Math.ceil(Math.hypot(x-u,z-v)/1.16)
  for(let i=0;i<n;i++){
    const hx=mix(x,u,i/n),hz=mix(z,v,i/n)
    let margin=-100
    for(let a=370;a<Math.min(392,hx);a+=.127){
       const t=(a-ox)/(hx-ox)
       margin=Math.max(margin,g(a,mix(oz,hz,t))-mix(eye,h,t))
    }
    if(margin<clearance){clearance=margin;worst=[ox,oz,fix(hx),fix(hz)]}
    count++
  }
 }
}
let report={road:roads[2],minY:Math.min(...roads.map(q=>q.min)),maxY:Math.max(...roads.map(q=>q.max)),samples:roads.reduce((n,v)=>n+v.count,0),rays:count,screenMargin:fix(clearance),worst,steps:profile(clinicAccess),rear:profile(hospitalDrive),northBend:profile(northBend),approach:profile(toBoulevard)}
console.log(report)
fs.mkdirSync('.work',{recursive:true})
fs.writeFileSync('.work/east-profile.json',JSON.stringify(report,null,2))
assert(Math.abs(report.maxY-report.minY)<.006,'东侧车行道有起伏')
assert(clearance>.2,'文八门口有可见的校医院屋顶')
let rise=0,prev=null,risers=0
for(let i=0;i<=1600;i++){
 const y=g(...outpatient(stairCut.low-.4+(stairCut.high-stairCut.low+.8)*i/1600,stairCut.v+.84))
 if(prev!==null&&Math.abs(prev-y)>.002){rise+=y-prev;risers++;assert(y>prev&&y-prev<.19,'校医院步梯高度不连续')}
 prev=y
}
console.log({rise:fix(rise),risers})
assert(risers===stairCut.count&&Math.abs(rise-(deck.clinic-deck.liberal))<.01)
assert(Math.max(report.rear.peakGrade,report.northBend.peakGrade,report.approach.peakGrade)<.19,'医院引道局部过陡')
