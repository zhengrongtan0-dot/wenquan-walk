// The clinic panorama shows stone with ivy, not the hexagonal units of the
// western works. Ground mesh and retaining-wall mesh use the same section.
import {texture,randomizer} from './engine.js'
import {bankBounds,clinicLocal,stairCut as S} from './arts-plan.js'
import {groundBase as ground} from './land.js'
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
// Tile irregular stone courses without leaving straight seams across the bare
// sections. U rises up the bank, V follows the kerb.
export function fieldstone(E){
 return E.canvasMat('RunlianFieldstone',()=>texture(768,768,(c,w,h)=>{
   const r=randomizer(1204),n=9,pitch=w/n
   const sites=Array.from({length:n*n},()=>[r()*.97,r()*.96])
   const at=(u,v)=>{
      const [a,b]=sites[(u+n)%n+n*((v+n)%n)]
      return [(u+a)*pitch,(v+b)*pitch]
   }
   c.fillStyle='#70695d';c.fillRect(0,0,w,h)
   const path=p=>{c.beginPath();for(let [x,y] of p)c.lineTo(x,y);c.closePath()}
   const tint=['#ba9b7d','#c6b9a3','#b4a38d','#a78f7f','#c1ab8f','#997c68','#b1a493','#d0b49d','#898073']
   for(let i=-1;i<=n;i++)for(let j=-1;j<=n;j++){
      const [x,z]=at(i,j)
      let p=[[-2,-2],[2,-2],[2,2],[-2,2]].map(([u,v])=>[u*pitch+x,v*pitch+z])
      for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
         if(u===i&&v===j)continue
         const [s,t]=at(u,v),dx=s-x,dz=t-z,k=((s+x)*dx+(t+z)*dz)*.5
         const d=([a,b])=>dx*a+dz*b-k
         let next=[]
         for(let j=0;j<p.length;j++){
            const a=p[j],b=p[(j+1)%p.length],l=d(a),h=d(b)
            if(l<=0)next.push(a)
            if((l>0)!==(h>0))next.push([a[0]+(b[0]-a[0])*l/(l-h),a[1]+(b[1]-a[1])*l/(l-h)])
         }
         p=next
      }
      const seed=((i+n)%n+n*((j+n)%n))*857+61344,rng=randomizer(seed)
      const face=p.map(([a,b])=>[x+(a-x)*.945,z+(b-z)*.945])
      path(face);c.fillStyle=tint[Math.floor(rng()*tint.length)];c.fill()
      c.save();c.clip()
      for(let j=0;j<face.length;j++){
         const a=face[j],b=face[(j+1)%face.length],l=.44+rng()*.38
         path([a,b,[x+((a[0]+b[0])/2-x)*l,z+((a[1]+b[1])/2-z)*l]])
         c.fillStyle=a[1]>b[1]?'#50302d36':'#faf3cf46';c.fill()
      }
      for(let j=0;j<53;j++){
        c.fillStyle=j%3?'#3c27191b':'#fff7df39'
        c.fillRect(x+(rng()-.5)*pitch*1.47,z+(rng()-.5)*pitch*1.47,rng()*15,2+rng()*4)
      }
      c.restore()
   }
   const pixels=c.getImageData(0,0,w,h),raw=pixels.data
   for(let j=0;j<raw.length;j+=4){
      const noise=(r()-.5)*25
      for(let k=0;k<3;k++)raw[j+k]+=noise
   }
   c.putImageData(pixels,0,0)
   c.strokeStyle='#51443788';c.lineWidth=1.68
   for(let k=0;k<23;k++){
     c.beginPath();c.moveTo(k*w/23,0);c.lineTo(k*w/23,h);c.stroke()
     if(k%3===0){c.beginPath();c.moveTo(0,k*h/23);c.lineTo(w,k*h/23);c.stroke()}
   }
 },true))
}
function oldStems(E){
 return E.canvasMat('RunlianStems',()=>texture(768,1536,(c,w,h)=>{
   const r=randomizer(2822)
   for(let i=0;i<167;i++){
      let x=r()>.42?0:w,z=r()*h,t=x?-1:1,u=r()*6-3
      const len=9+r()**1.7*93
      for(let j=0;j<len;j++){
         const a=x,b=z
         u=.82*u+(r()-.5)*5.8
         x+=t*(3+9*r());z+=u*2.13
         c.strokeStyle=i%3?'#623d27':'#98613d'
         c.lineWidth=(1-j/len)*2.7+.68;c.beginPath();c.moveTo(a,b);c.lineTo(x,z)
         if(r()>.43)c.lineTo(x-t*10*r(),z+(r()-.5)*37)
         c.stroke()
         if(r()<.19)for(let k=0;k<4;k++){
            c.fillStyle=['#8c3821','#8f3721','#c76627','#bd5c28'][k]
            c.beginPath();c.ellipse(x+r()*17,z+r()*14,1.8+r()*2.3,2+r()*6,r()*6,0,6.3);c.fill()
         }
      }
   }
 },true),{alphaTest:.48})
}

function cagedStones(E){
 // Low wire gabions alongside the drain, behind the sign on the Runlian cut.
 const r=randomizer(703),steel=0x6d4937
 const a=E.anchored(371.044,43.18).sub(0,0,0,.141)
 for(let i=0;i<11;i++){
    const u=i*1.66
    a.box(.185,.301,u,.301,.498,1.648,0x716557,0,1)
    a.box(.172,.568,u,.457,.037,1.671,steel,0,1)
    for(let j=0;j<6;j++){
       a.box(-.054,.324,u-.83+j*.277,.027,.48,.021,steel,0,1)
       for(let y=0;y<2;y++){
         const c=[0xd4a677,0xc8beb0,0x938581,0xb69c7c,0xd6c6a9][Math.floor(r()*5)]
         a.shape('stone',.069,.23+y*.208,u-.69+j*.277,.16,.176+r()*.028,.195,c,r()*.29,r()*.3,-.077,1)
       }
    }
    a.box(-.056,.328,u,.025,.02,1.682,steel,0,2)
    a.box(-.052,.564,u,.042,.061,1.67,steel,0,1)
 }
 a.block(.13,8.31,.417,18.32,.775,-.141,0,'hedge')
}
export function plantedCut(E,M,G){
 const wall=fieldstone(E),stems=oldStems(E),ivy=vines(E),r=randomizer(42855)
 cagedStones(E)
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
         E.panel((a+b)/2,.048,k,b-a,delta,0,wall,(b-a)/2.13,delta/3.175,[[x,z],[h,z],[t,v],[u,v]],0,0xf9f0de,a/2.13,-v/3.175)
         E.panel((a+b)/2,.068,k,b-a,delta,0,stems,1,delta/11.88,[[x,z],[h,z],[t,v],[u,v]],1,0xffffff,0,-v/11.88)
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
