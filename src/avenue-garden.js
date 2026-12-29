import {randomizer} from './engine.js'
import {sapling} from './slope-detail.js'

// Planted verge on the west side of 胡杨大道. Keep the east-west crossing
// and the space behind the signs open. Distances estimated from street photos.
export function birchGarden(E,M){
 const rng=randomizer(8037)
 const clear=(x,z,d)=>!E.contact(x,z,d,3.5,E.level(x,z))
 for(const [start,end] of [[221.5,250.45],[261.33,292.55],[296.76,316.45]]){
    const mid=(start+end)/2,d=end-start
    E.decal(28.27,.052,mid,8.356,d,M.field,1.85,d/4.52)
    for(let s of [-1,1]){
       E.box(28.27,.071,mid+s*d*.5,8.53,.087,.117,0xb9ad98)
       E.box(28.27+s*4.178,.071,mid,.119,.087,d,0xc3b49f)
    }
    for(let row=0;row<=1;row++){
       for(let p=start+1.88+row*1.63;p<end-1.02;p+=4.27+1.07*rng()){
          const x=25.55+row*4.831+(rng()-.5)*1.69,z=p+(rng()-.5)*.67
          if(row&&Math.abs(z-246)<1.5||!clear(x,z,1.15)||E.trees.some(([u,v])=>Math.hypot(u-x,v-z)<2.58))continue
          sapling(E,x,z,6.84+rng()*2.02,rng,true)
          E.shade(x,.069,z,2.89,2.96)
       }
    }
    for(let z=start+3.39;z<end-1.48;z+=5.68){
       const x=24.56
       if(!clear(x,z,1.08))continue
       const a=E.anchored(x,z)
       a.box(0,.127,0,.446,.167,1.326,0x877c70)
       a.box(0,.318,0,.593,.305,1.624,0xbcb5a5)
       a.box(0,.484,0,.611,.046,1.648,0xdfd8c5)
       a.block(0,0,.604,1.642,.465,.041,0,'seat')
       a.shade(0,.067,0,1.49,2.611)
    }
 }
 // Low, openwork wooden screen across the short end of the first bed.
 const frame=E.anchored(27.41,249.42)
 if([25.8,27.41,29.02].every(x=>clear(x,249.42,1))){
    frame.box(0,.174,0,4.58,.252,.336,0x514437)
    frame.box(0,1.925,0,4.51,.117,.158,0x926236)
    for(let j=-10;j<=10;j++)frame.box(j*.218,1.074,0,.082,1.666,j%5?.066:.122,j%5?0xbc8244:0x935a2e)
    frame.block(0,0,4.54,.267,2.009,0,0,'fence')
 }
}
