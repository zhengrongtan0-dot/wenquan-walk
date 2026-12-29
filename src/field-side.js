import {pi,randomizer} from './engine.js'
import {groundBase} from './land.js'
import {fieldstone} from './embankment.js'

// Edge treatments visible from the canteen and playing-field panoramas.
// Gate intervals and the extents of the revetments are model estimates.
export function fieldSide(E,M,G,R,cx,cz){
 const rng=randomizer(4927),rail=0x25584e,base=0xbbad95
 const fence=(x,z,yaw,length)=>{
   const span=E.area(x,z,yaw),count=Math.ceil(length/3.22)
   for(let i=0;i<=count;i++){
      const u=length*(i/count-.5)
      span.box(u,.782,0,.083,1.603,.085,rail)
      if(i===count)break
      const dx=length/count,t=u+dx/2
      span.panel(t,.88,0,dx,1.32,0,M.net,dx/2.15,.77,false,1,0x427e61)
      span.box(t,.127,0,dx+.012,.25,.302,base)
      for(let h of [.224,1.54])span.box(t,h,0,dx+.024,.068,.086,rail)
      for(let j=0;j<3;j++){
         const a=u+dx*(j+.5)/3
         span.box(a,.303,-.417,dx*.363,.515+rng()*.117,.54,0x447042,0,1)
         span.box(a,.574,-.43,dx*.367,.093+rng()*.073,.575,rng()>.5?0x769a43:0x7c9e44,0,1)
      }
   }
   span.block(0,0,length,.39,1.61,0,0,'fence')
 }
 // Keep the openings opposite the residential climb, the food court
 // and the paved entrance from the south lane.
 for(const [lo,hi] of [[-78,-70],[-59,-27],[-17,12],[23,58],[69,79]])
    fence(cx+51.21,cz+(lo+hi)/2,-pi/2,hi-lo)
 for(const [lo,hi] of [[-47,-16],[-8,22],[27,35]])
    fence(cx+(lo+hi)/2,cz+83.21,pi,hi-lo)
 G.square(cx+42.9,cz+92.94,7.31,17.82,M.walk,0,.036)
 G.square(cx+54.7,cz-64.75,5.49,6.24,M.walk,0,.036)
 // Keep the north gate and the front walk clear all the way to the kerb.
 const wall=fieldstone(E)
 function bank(x0,x1,line,offset,w){
   const l=x1-x0,n=Math.ceil(l/3.66)
   for(let j=0;j<n;j++){
      const a=x0+l*j/n,b=x0+l*(j+1)/n,c=(a+b)/2,za=line(a)+offset,zb=line(b)+offset
      const top=Math.min(za,zb),bottom=Math.max(za,zb)+w
      E.panel(c,.048,(top+bottom)/2,b-a,bottom-top,0,wall,(b-a)/3.5,(bottom-top)/2.6,
          [[a,za],[b,zb],[b,zb+w],[a,za+w]],0,0xf6eee1,a/3.5,-bottom/2.6)
      const anchor=E.anchored(c,(za+zb)/2,0,0)
      for(const d of [0,w]){
         const start=groundBase(a,za+d)+.092,end=groundBase(b,zb+d)+.092
         anchor.line(a-c,start,(za-zb)/2+d,b-c,end,(zb-za)/2+d,.104,0xc8bba5,0)
      }
      const angle=Math.atan2(za-zb,b-a)
      const hedge=E.area(c,(za+zb)/2-.54,angle)
      hedge.box(0,.194,0,Math.hypot(b-a,zb-za)+.015,.505,.71,0x41613c)
      hedge.box(0,.476,0,Math.hypot(b-a,zb-za)+.015,.145,.756,0x678445)
   }
 }
 const [[a,b],[u,v]]=R[40].slice(-2)
 bank(438,508,x=>v+(b-v)*(x-u)/(a-u),5.48,4.77)
 bank(359,412,()=>-151.7,0,8)
}
