// The clinic panorama shows stone with ivy, not the hexagonal units of the
// western works. Ground mesh and retaining-wall mesh use the same section.
import {texture,randomizer} from './engine.js'
import {bankBounds,clinicLocal,stairCut as S} from './arts-plan.js'
import {groundBase as ground} from './land.js'
import {veneer} from './stonework.js'
const iron=0x344f48
// Tile along the length of the bank. Alpha-tested compound leaves keep a
// ragged edge without an extra mesh for every leaf. U increases uphill.
function vines(E){
 const m=E.canvasMat('StoneIvy',()=>texture(768,1536,(c,w,h)=>{
    const r=randomizer(202612),palette=['#507038','#546e23','#657c26','#799839','#85a334','#395d2d','#516923']
    for(let pass=0;pass<2;pass++)for(let i=0;i<188;i++){
       let y=r()*h,dist=.78+.12*Math.sin(y*.073)-.14*Math.cos(y*.021)
       let n=(.17+r()*.87)*dist*w,dir=r()*.38-.19,dy=0
       for(let j=0;j<n;j+=6+r()*10){
          const x=w-j
          dy+=dir*4+3*(r()-.5)
          for(let k=0;k<6;k++){
             const size=4+(1-j/n)*6+r()*6,dx=x+r()*63-26,dz=(y+dy+r()*78-39+h)%h
             c.save();c.translate(dx,dz);c.rotate(.375+r()*5.94);c.scale(size,size)
             c.fillStyle='rgba(24,40,17,.71)';c.beginPath();c.ellipse(0,.34,.7,1.22,0,0,6.29);c.fill()
             c.fillStyle=palette[Math.floor(r()*palette.length)]
             c.beginPath();c.moveTo(0,1.32);c.quadraticCurveTo(-1.28,.15,-.59,-.98);c.lineTo(0,-.73)
             c.lineTo(.48,-1.17);c.quadraticCurveTo(1.38,-.33,0,1.32);c.fill()
             c.fillStyle='#d6e37360';c.fillRect(-.065,-.89,.12,1.76);c.restore()
          }
       }
    }
 },true),{alphaTest:.52})
 m.userData.vine=true
 return m
}
export function plantedCut(E,M,G){
 const wall=veneer(E,'rubble'),ivy=vines(E),r=randomizer(42855)
 function strip(ax,az,bx,bz,dx,c,q=1,offset=.1){
    const y=ground((ax+bx)/2,(az+bz)/2)
    E.line(ax,ground(ax,az)-y+offset,az,bx,ground(bx,bz)-y+offset,bz,dx,c,q,'box')
 }
 function gap(x,z,margin=0){
    const [u,v]=clinicLocal(x,z)
    return z<2&&u<S.high+.8&&Math.abs(v-S.v)<S.width/2+.44+margin
 }
 // The angled front and its return. The guardrail ends at the staircase.
 const cuts=[-28,-21.33,-5.14,9.13,23.86,208.43,247.65,288.52,317.2,332.5,378.11,404.24,418.3,424.14]
 for(let section=1;section<cuts.length;section++){
    const from=cuts[section-1],to=cuts[section]
    const n=Math.ceil((to-from)/4.98),delta=(to-from)/n
    for(let j=0;j<n;j++){
       const z=from+delta*j,v=z+delta,k=(z+v)/2
       const [x,h]=bankBounds(z),[u,t]=bankBounds(v),[low,high]=bankBounds(k)
       const ang=Math.atan2(u-x,delta),len=Math.hypot(delta,u-x),w=(high-low)*Math.cos(ang)
       const open=gap((low+high)/2,k,delta*.365)
       if(!open){
         const a=Math.min(x,u),b=Math.max(h,t)
         E.panel((a+b)/2,.048,k,b-a,delta,0,wall,(b-a)/2.13,delta/3.175,[[x,z],[h,z],[t,v],[u,v]],0,0xa6a59e,a/2.13,-v/3.175)
         E.panel((a+b)/2,.084,k,b-a,delta,0,ivy,1,delta/12.16,[[x,z],[h,z],[t,v],[u,v]],1,0xffffff,0,-v/12.16)
         for(let f of [.04,.98]){
            strip(x+f*(h-x),z,u+f*(t-u),v,.127,0xbabbb4,1,.1)
         }
         if(j%3===0)for(let i=0;i<4;i++)strip(x+(h-x)*i/4,z,x+(h-x)*(i+1)/4,z,.104,0xcccac4,1,.085)
       }
       const m=Math.ceil(len/2.688)
       for(let i=0;i<m;i++){
          const a=z+i*delta/m,b=a+delta/m,c=(a+b)/2,[x0,x1]=bankBounds(a),[y0,y1]=bankBounds(b),[toe,lip]=bankBounds(c)
          if(!gap(toe,c,.681)){
             // Open drain, curb and scupper.
             const p=E.area(toe-.282,c,ang),depth=len/m
             p.panel(0,.051,0,.456,depth+.014,0,M.trim,.112,depth/6,true,1,0x4e5958)
             p.box(-.239,.089,0,.134,.176,depth,0xaaacaa,0,1)
             p.box(.066,.186,0,.206,.375,depth,0xb4b2a7)
             if(i===0){
                p.box(-.058,.186,.12,.116,.169,.206,0x282c2e,0,1)
                for(let j=-4;j<=4;j++)p.box(-.098,.078,.08+j*.093,.325,.041,.041,0x3d4441,0,2)
             }
          }
          if(gap(lip,c,1.12)||z< -17&&z> -26)continue
          const X=x1+.145,Y=y1+.145
          const p=E.anchored(X,a)
          p.box(0,.681,0,.072,1.29,.072,iron,0,1)
          p.box(0,.136,0,.252,.285,.231,0xb2afa1,0,1)
          const dy=ground(Y,b)-ground(X,a)
          for(let y of [.253,1.147,1.273])p.line(0,y,0,Y-X,y+dy,b-a,.043,iron,1,'box')
          for(let j=1;j<13;j++){
             const f=j/13
             p.box((Y-X)*f,.704+dy*f,(b-a)*f,.033,.938,.029,iron,0,2)
          }
          E.block((X+Y)/2,c,.113,len/m+.019,1.241,0,ang,'fence')
       }
       if(!open&&k> -24){
          // Irregular curtain of climbers. Autumn/winter use the same
          // deciduous material as the poplars, leaving the stone exposed.
          for(let j=0;j<6;j++){
             const Z=z+r()*delta,[t,b]=bankBounds(Z),span=b-t
             const mass=Math.min(1,.46+.36*Math.sin(Z*.37)+r()*.51)
             for(let i=0;i<mass*8;i++){
                const x=b-.11-i*.122*span+(r()-.5)*.29,V=Z+r()*.52-.32
                if(gap(x,V,.387))continue
                const w=.194+r()*.27,h=.215+r()*.253,d=.248+r()*.283
                const tone=[0x4e762f,0x6b8e3c,0x778d34,0x3a6f3d,0x90a044][Math.floor(r()*5)]
                E.shape('tendril',x,.127,V,w*1.48,h*.92,d*1.37,tone,Z*4.9,0,.82,1,'shoots')
             }
          }
       }
    }
 }
 for(let z=-2;z<=411;z+=2.698+r()*.88){
    const [toe,lip]=bankBounds(z)
    if(gap(lip,z,1))continue
    G.tree(lip+.96+r()*2.42,z,5.67+r()*5.86,r()>.344?'spire':'courtyard','green',0,true)
    if(z>4)G.tree(lip+4.15+r()*4.89,z+r()*2.31,6.5+r()*5.79,r()<.25?'fir':'spire','green',0,true)
 }
 for(let j=0;j<197;j++){
   const x=391+r()*63,z=61+r()*301
   if(x>445&&z>147)continue
   G.tree(x,z,6+r()*7.47,r()>.47?'broad':'spire',r()>.87?'gold':'green',0,true)
 }
}
