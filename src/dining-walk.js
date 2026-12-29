import {pi} from './engine.js'
import {sideFlight as F,sideTread,trellisPath,hallTrees,northCourt} from './dining-plan.js'
import {deck} from './levels.js'
import {bays} from './parking.js'
const wall=0xa57a68,hedge=0x639132,stone=0xe5c6a3,iron=0x346253,signs=[-1,1]
function sideStairs(E,M){
 const {x,z,width:w,per,rise,run,count}=F
 const a=E.anchored(x,z,0,deck.liberal),v=i=>sideTread(i)-z
 for(let i=0;i<count;i++){
   const b=v(i),e=v(i+1),m=(b+e)/2,h=(i+1)*rise
   a.box(0,h-.135,m,w+.064,.284,b-e+.013,0xb0a79d)
   a.box(0,h+.028,m+.009,w+.098,.04,b-e+.018,0xe7d7c7)
   a.panel(0,h+.051,m+.009,w+.095,b-e+.02,0,M.step,1.416,(b-e)*.591,true,0,0xe5e0d7)
   a.box(0,h+.053,b-.064,w,.009,.036,0x8d867e,0,2)
 }
 const flight=(s,start,end,y0,y1)=>{
   const u=s*(w/2+.227),dz=start-end,dy=y1-y0,m=(y0+y1)/2,t=(start+end)/2
   const angle=Math.atan2(dy,dz)
   a.shape('box',u,m-1.351,t,.456,3.567,Math.hypot(dz,dy)+.041,wall,0,angle)
   a.shape('box',u,m+.421,t,.498,.094,Math.hypot(dz,dy)+.025,stone,0,angle)
   for(let h of [.784,.998])a.line(u,h+y0,start,u,h+y1,end,.034,iron,1)
   const n=Math.ceil(dz/.84)
   for(let j=0;j<n;j++){
      const l=j/n,h=y0+dy*l
      a.box(u,h+.74,start-dz*l,.052,.55,.057,iron,0,1)
   }
   a.block(u,t,.466,dz+.045,dy+3.966,y0-2.914)
 }
 for(let s of signs){
    for(let i=0;i<count;i+=per){
       let k=i+per,b=v(i),e=b-per*run
       flight(s,b,e,i*rise,k*rise)
       if(k<count)flight(s,e,v(k),k*rise,k*rise)
    }
    const u=s*(w/2+.227)
    for(let [h,p] of [[0,0],[rise*count,v(count)]]){
       a.box(u,h+.271,p,.572,.562,.55,wall)
       a.box(u,h+.541,p,.601,.068,.596,stone,0,1)
       a.box(u,h+.76,p,.075,.456,.083,iron,0,1)
    }
 }
 E.roads.push([x,z,x,F.end,w,'steps'])
}
function terraceWall(E,M){
 const a=E.anchored(0,0,0,F.level),h=F.count*F.rise
 // Copings hold the service yard and flower beds below the two landings.
 for(let [x,z,L,r] of [[352.055,-25.61,12.36,0],[350.174,-31.71,4.171,pi/2],[363.62,-19.918,10.61,pi/2]]){
   let b=a.sub(x,z,r)
   b.box(0,-h/2,0,.464,h+.397,L,0xb1846e)
   b.box(0,.195,0,.557,.117,L+.055,stone)
   b.block(0,0,.494,L,h+.92,-h)
   for(let y of [.32,.68,1.04])b.box(0,y,0,.054,.053,L,iron,0,1)
   for(let j=0;j<Math.ceil(L/.317);j++){
      b.box(0,.651,L*(j/Math.ceil(L/.317)-.5),.041,.818,.036,iron,0,2)
   }
 }
 const garden=E.anchored(0,0,0,F.level)
 // Curved, open-sided trellis. The fan-like change of direction is built into
 // the separate rafters. Both ends lead onto the paved strip.
 function tangent(i){
    const [x,z]=trellisPath[Math.max(i-1,0)],[u,v]=trellisPath[Math.min(i+1,trellisPath.length-1)]
    return Math.atan2(z-v,u-x)
 }
 const point=(i,s)=>{
    const [x,z]=trellisPath[i],theta=tangent(i)
    return [x+s*.977*Math.sin(theta),z+s*.977*Math.cos(theta)]
 }
 for(let i=0;i<trellisPath.length;i++){
   const [x,z]=trellisPath[i]
   const b=garden.sub(x,z,tangent(i))
   for(let s of signs){
      b.box(0,1.611,s*.977,.167,3.159,.172,0xb6372b)
      b.box(0,.27,s*.977,.291,.504,.294,0xae4b36)
      b.box(0,3.098,s*.977,.376,.215,.263,0xd84a2b,0,1)
      b.block(0,s*.977,.214,.214,3.39,0,0,'post')
      if(!i)continue
      const [x0,z0]=point(i-1,s),[x1,z1]=point(i,s),L=Math.hypot(x1-x0,z1-z0)
      const q=garden.sub(.5*(x0+x1),.5*(z0+z1),Math.atan2(z0-z1,x1-x0))
      q.box(0,3.257,0,L+.217,.205,.163,0xbb452d)
      q.box(0,.213,s*.261,L+.147,.427,.45,0xcfa176,0,1)
      q.box(0,.46,s*.261,L+.18,.077,.537,0xfae2be,0,1)
      if(s===1||i%3===1){
        q.box(0,.634,s*.257,L,.373,.49,hedge,0,1)
        for(let k=0;k<Math.ceil(L/.56);k++)q.shape('twig',.52*k-L/2+.277,.8,s*.244,.34,.236,.284,0x81a43c,0,0,0,1)
      }else{
        for(let k=0;k<4;k++)q.box(0,.51,s*.267+(k-1.5)*.1,L-.32,.043,.084,0xbe7236,0,2)
      }
      q.block(0,s*.256,L,.52,.629,.036,0,'bench')
   }
   if(!i)continue
   const [u,v]=trellisPath[i-1],L=Math.hypot(x-u,z-v),num=Math.ceil(L/.425)
   const base=garden.sub((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u))
   base.panel(0,.069,0,L+.47,2.58,0,M.paving,L*.53,1.27,true,1,0xebae9b)
   for(let j=0;j<num;j++){
      const r=j/num,yaw=(1-r)*tangent(i-1)+r*tangent(i)
      garden.box(u+(x-u)*r,3.448,v+(z-v)*r,.141,.189,3.067,0xf2ab28,yaw)
   }
 }
 for(let [x,z] of hallTrees){
   const b=E.anchored(x,z)
   b.shape('disk',0,.26,0,1.02,.432,1.02,0xcda978)
   b.shape('disk',0,.472,0,1.097,.076,1.097,0xf4d295)
   b.shape('disk',0,.51,0,.734,.043,.734,0x724729,0,0,0,1)
   b.block(0,0,1.593,1.593,.435,.079,0,'bench')
   seatJoints(b)
 }
 function seatJoints(b){
   for(let k=0;k<21;k++)b.box(.85*Math.sin(k*2*pi/21),.518,.85*Math.cos(k*2*pi/21),.03,.034,.307,0x94633d,k*2*pi/21,2)
 }
}
function marker(E){
 let a=E.anchored(366.073,-40.56,.563)
 a.box(0,.244,0,2.337,.494,1.243,0x9e745d)
 a.box(0,.531,0,2.465,.106,1.32,0xc9b090)
 a.shape('stone',0,1.706,0,.774,1.594,.537,0x9b8d79,.21,.025,-.142)
 a.block(0,0,2.364,1.34,2.621,-.14)
}
// A fan of convex pieces lets the renderer cut every paving edge against
// the actual TIN. The north side has a notch in the outline at the turn.
function flagstones(E,M,ring,[x,z],tone,offset=.04){
 for(let i=0;i<ring.length;i++)E.panel(x,offset,z,85,77,0,M.paving,16.44,14.98,[[x,z],ring[i],ring[(i+1)%ring.length]],0,tone)
}
export function gardenWalk(E,M,G){
 E.groupAs('B042')
 G.square(352.02,4.524,11.93,20.748,M.paving,0,.037,4.3)
 E.decal(352.02,.038,4.524,11.93,20.748,M.paving,3,5,0,0xd99483)
 G.square(349.66,-18.55,4.03,25.751,M.stone,0,.041)
 G.square(361.984,-28.602,19.642,17.576,M.paving,0,.042,4.6)
 flagstones(E,M,[[350.52,-53.21],[361.37,-59.55],[369.98,-54.05],[379.14,-43.12],[373.39,-35.79],[351.88,-35.89]],[362,-44.32],0xfef8ef,.041)
 flagstones(E,M,[[346.36,-64.31],[355.33,-63.38],[365.44,-57.26],[358.14,-42.61],[346.14,-47.03]],[354.67,-53.39],0xf9efe5,.039)
 flagstones(E,M,[[346.92,-5.91],[361.84,-5.91],[358.58,9.25],[357.62,18.53],[346.31,17.67]],[353.62,2.51],0xd8b5a7,.036)
 for(let i=0;i<2;i++){
    const x=349.31+i*1.534
    for(let j=0;j<14;j++){
       const z=-33-j*.85
       E.shape('bud',x,.435,z,.568,.525,.576,i?0x9aba48:0x63962f,0,0,0,1)
    }
 }
 sideStairs(E,M)
 terraceWall(E,M)
 for(let [x,z] of hallTrees)G.tree(x,z,7.21,'broad','green',.31)
 marker(E)
 bays(E,M,349.134,4.71,pi/2,4,{0:4,2:0,3:8},2.589,5.016)
 for(let [x,z] of [[350.9,13.61],[350.2,-2.63],[360.366,-11.31],[372.35,-34.61]])G.tree(x,z,5.2,'broad','green')
}


export function tableCourt(E,M,G,a){
 // Kept separate from the projecting entrance and the busier access road.
 flagstones(E,M,northCourt,[383,-72.64],0xf4eee7,.038)
 G.square(...a.at(15.95,6.031),52.969,12.201,M.paving,-.0204521,.033,5.244)
 for(let [x,z] of [[355.55,-76.42],[360.46,-76.17],[375.26,-67.516],[381.07,-63.364],[387.13,-60.213],[392.16,-61.46],[398.71,-64.188],[403.26,-67.55],[407.32,-72.27]]){
    G.tree(x,z,5.83,'broad','green')
    E.decal(x,.067,z,1.88,1.88,M.field,.33,.33,.072)
    const q=E.anchored(x,z,.072)
    for(let s of signs){
       q.box(s*.955,.11,0,.113,.196,2.019,0xc4ad95,0,1)
       q.box(0,.11,s*.958,1.777,.196,.111,0xc4ad95,0,1)
    }
 }
 G.road(405.7,-77.61,425.16,-80.14,5.1,'path')
 G.road(353.47,-78.47,342.467,-78.34,5.44,'path')
 for(let i=0;i<7;i++){
    let q=a.sub(22.31+i*1.793,1.078)
    q.box(0,.59,0,.938,1.08,.921,0x316580,0,1)
    q.box(0,1.198,0,1.027,.158,1.04,0x4385ae,0,1)
    q.box(0,.838,.473,.598,.148,.049,0xb6c7ca,0,2)
 }
 for(let i=0;i<7;i++){
   const u=10.03+i*4.178
   let [x,z]=a.at(u,9.14)
   G.tree(x,z,4.88+.1*(i%3),'broad','green')
   const q=a.sub(u,9.14)
   q.panel(0,.058,0,1.57,1.575,0,M.field,1,1,true)
   for(let s of signs){
      q.box(.807*s,.112,0,.144,.185,1.821,0xb7a797,0,1)
      q.box(0,.112,.807*s,1.67,.185,.144,0xb7a797,0,1)
   }
   const b=a.sub(u+.577,5.576,.06*((i%3)-1))
   b.shape('disk',0,.794,0,.759,.078,.759,i%2?0xd9c6ad:0x986345,0,0,0,1)
   b.shape('post',0,.428,0,.146,.741,.146,0x393736,0,0,0,1)
   for(let j=0;j<4;j++){
      const r=j*pi/2,p=b.sub(Math.sin(r)*1.049,Math.cos(r)*1.049,r)
      p.box(0,.307,0,.22,.57,.234,0x373938,0,1)
      p.box(0,.544,0,.498,.096,.532,0x406777,0,1)
      p.box(0,.814,.221,.523,.53,.106,0x294954,0,1)
   }
   if(i===1||i===5){
      b.shape('post',0,1.349,0,.046,2.65,.046,0x413534,0,0,0,1)
      b.shape('cone',0,2.502,0,1.672,.673,1.672,0xdf9490,.095,0,0,1)
   }
   b.block(0,0,2.277,2.358,1.075,0,0,'bench')
 }
}
