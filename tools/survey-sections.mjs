// Common stationing for the gameplay regression, section viewer and GIS.
import {stair,stepAt,shoulder,drops} from '../src/survey-frame.js'
import {groundBase as ground} from '../src/land.js'
const round=x=>+x.toFixed(6)
export function surveySections(){
 const [a,m,b]=shoulder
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
 cuts.sort((a,b)=>a[0]-b[0])
 return {cross,cuts}
}
