import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
import {sites as assembled} from '../src/sites.js'
import {roadSpan} from '../src/road-span.js'
import {libraryFootprint} from '../src/library.js'
import {activityOutline} from '../src/hall-plan.js'
const sites={...assembled,7:libraryFootprint(),108:activityOutline()}
import {alignRoads} from '../src/survey-frame.js'
const R=alignRoads(read('src/layout.json').R),{links}=read('src/places.json')
const inside=([x,z],P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){
 let [a,b]=P[i],[u,v]=P[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c
}return c}
const bad=[]
const pointGap=([x,z],[a,b],[u,v])=>{
 const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(x-a-dx*t,z-b-dz*t)
}
const cross=([a,b],[x,z],[u,v])=>(x-a)*(v-b)-(z-b)*(u-a)
function segmentGap(a,b,c,d){
 if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0
 return Math.min(pointGap(a,c,d),pointGap(b,c,d),pointGap(c,a,b),pointGap(d,a,b))
}
let clearance=Infinity
for(const [id,line] of Object.entries(R))for(let j=1;j<line.length;j++){
 const w=roadSpan(+id,j,line.length)
 if(!w)continue
 const a=line[j-1],b=line[j]
 for(const [k,pg] of Object.entries(sites)){
   if([1,22,36,43,78].includes(+k))continue
   const gap=inside(a,pg)?0:Math.min(...pg.map((c,i)=>segmentGap(a,b,c,pg[(i+1)%pg.length])))
   clearance=Math.min(clearance,gap-w/2)
   if(gap<w/2+.20)bad.push(['width',id,j,k,gap-w/2])
 }
}
console.log('Minimum model clearance',clearance.toFixed(4))
for(let [id,w,...a] of [...links,...(process.argv.includes('--base')?Object.entries(R).map(([id,a])=>['R'+id,5,...a]):[])]){
 let hits={}
 for(let j=1;j<a.length;j++){
   let [x,z]=a[j-1],[u,v]=a[j],d=Math.hypot(x-u,z-v)
   for(let t=0;t<=d;t+=1){
     let p=[x+(u-x)*t/d,z+(v-z)*t/d]
     for(let [k,pg] of Object.entries(sites)){
        if([22,43].includes(+k))continue;
        if(inside(p,pg)!=(k==='1')){hits[k]??=[];hits[k].push(p.map(Math.round))}
     }
   }
 }
 for(let [k,v] of Object.entries(hits)){
    if(+k===36||+k===78)continue
    // These original gate continuations extend beyond the survey frame.
    if(k==='1'&&['R1','R2','R3','R14','R21','R48','R49'].includes(id))continue
    bad.push([id,k,v.length,v[0],v.at(-1)])
 }
}
console.log(JSON.stringify(bad));if(bad.length)process.exitCode=1
