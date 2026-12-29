import {pi,randomizer} from './engine.js'
import {flights,tread,parking,ridgeLane} from './campus-grade.js'
import {serviceDrives} from './north-halls.js'
import {bays} from './parking.js'
import {lowerSquare} from './lower-square.js'

// Steps and collision in land.js share dimensions, including each long middle
// tread. The meshed ground drops below the granite to avoid slivers in the sun.
function stairwell(E,M,f){
 const a=E.anchored(f.x,f.z,0,f.y)
 const half=f.w/2,side=f.x!==0,w=side?.385:.575,dY=f.rise/f.n
 const stone=0xcab99f,cap=0xe4d4ba,rail=0x959d9a
 for(let i=0;i<f.n;i++){
   let z0=tread(f,i)-f.z,z1=tread(f,i+1)-f.z
   let z=(z0+z1)*.5,d=z0-z1,y=(i+1)*dY+.054
   a.box(0,y-.292,z,f.w+.09,.488,d+.001,0x837f7b)
   a.box(0,y-.0257,z+.009,f.w+.086,.049,d+.02,0xaea9a0,0,0)
   a.panel(0,y,z+.009,f.w+.09,d+.022,0,M.step,side?.68:2.16,Math.max(.5,Math.round(d*2)*.5),true,0,i%2?0xd1d1d0:0xd8d6d5)
   a.panel(0,y+.002,z0-.034,f.w,.028,0,M.paint,1,1,true,2,0x777570)
   if(!side)for(let u of [-9.1,9.1])a.panel(u,y+.003,z,.038,d,0,M.paint,1,1,true,2,0x635e58)
 }
 const lengths=[.0,f.run*f.n/2,f.run*f.n/2+f.landing,f.len],heights=[.102,f.rise/2+.104,f.rise/2+.104,f.rise+.102]
 const strip=(x,a0,h0,b0,h1,r,thick,c,q=0)=>{
    const diff=b0-a0,dy=h1-h0,phi=Math.atan2(dy,diff)
    a.shape('box',x,(h0+h1)*.5,-(a0+b0)*.5,r,thick,Math.hypot(diff,dy)+.043,c,0,phi,0,q)
 }
 for(let s of [-1,1]){
   const x=s*(half+w*.5+.014)
   for(let j=0;j<3;j++){
      if(lengths[j+1]-lengths[j]<.001)continue
      const l=lengths[j],t=lengths[j+1],b=heights[j],e=heights[j+1]
      strip(x,l,b-.076,t,e-.076,w,1.622,stone)
      strip(x,l,b+.662,t,e+.662,w+.057,.053,0x957f67,1)
      strip(x,l,b+.761,t,e+.761,w+.132,.135,cap)
      strip(x,l,b+.857,t,e+.857,w+.084,.071,0xe7d7bc,1)
      if(!side){
        let u=x-s*(w*.5+.139)
        for(let k of [.774,.516])a.line(u,b+k,-l,u,e+k,-t,.034,rail,1)
        for(let i=0,n=Math.ceil((t-l)/1.94);i<=n;i++){
           let k=i/n,h=b+(e-b)*k
           a.shape('post',u,h+.414,-l-(t-l)*k,.034,.763,.034,rail,0,0,0,1,'metal')
        }
      }
   }
   a.block(x,-f.len/2,w+.088,f.len+.34,f.rise+1.92,-f.rise/2-.32,0,'wall')
   for(let i of [0,3]){
      const z=-lengths[i],y=heights[i]
      a.box(x,y+.291,z,w+.119,1.422,w+.11,stone)
      a.box(x,y+.91,z,w+.156,.061,w+.156,0x9c8e7f,0,1)
      a.box(x,y+.997,z,w+.225,.129,w+.225,cap)
      a.box(x,y+1.094,z,w+.091,.078,w+.083,0xe1d3bc,0,1)
   }
   if(!side){
      const u=s*9.1
      for(let j=0;j<3;j++)for(let lift of [.512,.86])
        a.line(u,heights[j]+lift,-lengths[j],u,heights[j+1]+lift,-lengths[j+1],.036,rail,1)
      for(let i=0;i<=f.n;i+=3){
        let l=tread(f,i)-f.z,y=i*dY+.084
        a.shape('post',u,y+.424,l,.044,.884,.044,rail,0,0,0,1,'metal')
        a.box(u,y,l,.139,.155,.139,0x77786e,0,2)
      }
      a.shape('post',u,heights[1]+.42,-lengths[1],.044,.882,.044,rail,0,0,0,1)
      // Split the rail into short collision pieces for the pitched handrail.
      for(let j=0;j<3;j++)a.block(u,-(lengths[j]+lengths[j+1])*.5,.107,lengths[j+1]-lengths[j],heights[j+1]-heights[j]+1.16,heights[j]-.227,0,'post')
   }
 }
 E.roads.push([f.x,f.z,f.x,f.end,f.w,'steps'])
}

function graniteSeat(E,x,z,ang=0){
 const a=E.anchored(x,z,ang)
 a.box(0,.18,0,1.53,.304,.427,0x726b64,0,1)
 a.box(0,.342,0,1.685,.32,.585,0xada9a1)
 a.box(0,.51,0,1.7,.028,.595,0xccc6b8,0,1)
 a.shade(0,.062,0,2.77,1.344)
 a.block(0,0,1.69,.596,.534,0,0,'bench')
}
function post(E,x,z){
 const a=E.anchored(x,z)
 a.shape('post',0,.379,0,.074,.701,.074,0x44433e,0,0,0,1)
 for(let k=0;k<2;k++)a.shape('post',0,.465+k*.188,0,.076,.098,.076,0xf6ba3d,0,0,0,1)
 a.shape('ball',0,.724,0,.074,.05,.074,0x45453e,0,0,0,1)
 a.block(0,0,.151,.151,.778,0,0,'post')
}
function planting(E,M,G,x,z,height,species,style,w=2.26,d=2.26){
 const a=E.anchored(x,z)
 a.panel(0,.051,0,w,d,0,M.field,w*.25,d*.25,true,1,0xb09d7c)
 for(let s of [-1,1]){
   a.box(w*.5*s,.054,0,.112,.05,d+.1,0xb9aa98,0,1)
   a.box(0,.054,d*.5*s,w,.05,.11,0xb9aa98,0,1)
 }
 G.tree(x,z,height,species,style)
}
// In the plaza photos, open planting pits and pale stone seats form rows.
// The central route is clear at the raised junctions and along the whole axis.
function promenade(E,M,G){
 const r=randomizer(941),L=88.7
 G.square(0,(L+220)/2,65,220-L,M.paving,0,.032,7.22)
 for(let x of [-28,-11.9,11.9,28])E.decal(x,.043,154.5,.393,130.67,M.trim,.125,41,0,0xb5aaa8)
 for(let i=0;i<6;i++){
   let z=95.8+i*21
   E.decal(0,.044,z,64.82,.473,M.trim,24,.25,0,0xc2b6af)
   E.decal(0,.045,z+.937,64.82,.128,M.trim,24,.071,0,0xe0dbd4)
   for(let s of [-1,1]){
     for(let k=0;k<2;k++){
       // The first west tree sits past the stone. Keep the stair cheek visible.
       let u=(k?21.661:i===0&&s<0?28.94:14.34)*s,v=z+3.076+(k?3.433:0)
       planting(E,M,G,u,v,4.84+r()*2.133,i%4===2?'spire':'broad','green',k?3.93:1.91,k?8.93:2.6)
       if(!k)graniteSeat(E,u,v+2.683)
       if(k)graniteSeat(E,u-s*2.631,v,-s*pi/2)
     }
     if(i%2===0)G.lamp(s*(i===0?12.72:17.66),z+8.359,true)
     if(i>0)planting(E,M,G,s*29.6,z+2.367,6.9+r()*1.9,'spire','green',2.16,3.4)
     E.decal(s*20.42,.043,z+11.498,23.8,.419,M.trim,8,.2,0,0xb9afac)
     E.decal(s*5.935,.044,z+13.73,11.87,.402,M.trim,4,.2,0,0xb1adac)
   }
 }
}

function upperLot(E,M,G){
 const {x,z,width:w,depth:d}=parking
 G.square(x,z,w,d,M.asphalt,0,.035,5.61)
 E.squares.at(-1)[5]='#b7b6ab'
 G.road(-111.9,-98.39,-40.24,-98.39,7.33)
 G.road(-40.24,-98.39,-19.47,-85.85,6.62)
 G.road(-40.24,-98.39,-30,-98.39,6.06,'path')
 for(let u of [x-13.9,x+12.19]){
   for(let t of [-1,1]){
     const v=z+t*7.343
     bays(E,M,u,v,t>0?pi:0,7,u<x?(t<0?{0:4,3:2,4:9,6:6}:{1:1,2:0,5:3}):(t<0?{0:8,1:2,3:4,6:0}:{1:4,4:5,5:7}))
   }
 }
 // Keep a marked path through the centre of the car park. The lab opens to the east.
 for(let i=-4;i<=4;i++)E.decal(-77.2,.057,-98.54+i*.948,4.073,.38,M.paint,1,1,0,0xf4efdf,1)
 G.square(-77.2,-112.43,7.961,6.16,M.walk,0,.039)
 for(let u of [-98.6,-84.77,-68.9,-53.33]){
   G.tree(u,-112.03,6.46,'broad','green')
   G.tree(u,-83.18,6.3,'spire','green')
 }
 for(let u of [-94,-61])G.lamp(u,-111.23)
 serviceDrives(E,M,G)
 for(let i=1;i<ridgeLane.length;i++)G.road(...ridgeLane[i-1],...ridgeLane[i],6.27,'ridge')
}
function restTable(E,M,G){
 const z1=flights[0].end,z2=flights[1].z,mid=(z1+z2)*.5
 G.square(0,mid,64.7,z1-z2,M.paving,0,.034,7.21)
 for(let s of [-1,1]){
    const x=s*24.21
    for(let t of [-1,1]){
       let z=mid+t*8.6
       E.decal(x,.04,z,9.11,8.894,M.walk,1.45,1.42)
       bays(E,M,x,z,s<0?pi/2:-pi/2,3,t===-1?(s>0?{1:2,2:1}:{0:4}):(s<0?{1:5}:{2:8}))
       G.lamp(s*30.3,z,true)
       graniteSeat(E,s*17.02,z,-s*pi/2)
    }
    for(let v of [mid-4.18,mid+4.18])E.decal(s*15.94,.046,v,31.86,.322,M.trim,8.7,.148,0,0xb4ada7)
    E.decal(s*12.04,.043,mid,.333,z1-z2-.02,M.trim,.148,9.25,0,0xc1b9b6)
    const door=E.entries.find(e=>e.id===(s<0?4:5))
    G.road(s*23.74,mid,door.x,door.z,7.28,'path')
    for(let j of [-1,1]){
      const u=s*(s<0?34.38:42)
      planting(E,M,G,u,mid+j*8.8,6.84,'spire','green',2.274,4.1)
    }
    G.lamp(s*20.11,91,'garden');G.lamp(s*20.7,31.58,true)
 }
 for(let [i,f] of flights.slice(2).entries()){
   // The lateral stairs still meet the south wall. Main doors face the central landing.
   let z=i===0?75.205:68.975,span=f.end-z
   G.square(f.x,z+span*.5,12.24,span+.32,M.paving,0,.036)
   G.square(f.x,f.z+3.85,16.49,7.74,M.paving,0,.034)
   // Horizontal routes in front of the flanking buildings join the centre.
   const u=i===0?-29.72:27.8,v=i===0?77.45:72.349
   G.road(f.x,v,u,v,i===0?3.739:4.26,'path')
   G.road(u,v,u,mid,4,'path')
   for(let s of [-1,1])G.lamp(f.x+s*(f.w*.5+1.32),f.z+.27,true)
 }
}
function forecourt(E,M,G){
 const back=flights[1].end
 G.square(0,(back-5.2)/2,106,back+5.2,M.paving,0,.032,7.12)
 G.square(-72,17.41,38,31.28,M.paving,0,.031,7.12)
 G.square(-100.92,13.51,14.44,26.978,M.paving,-.0188,.0314,7.12)
 G.road(-85.85,15.946,-95.181,12.565,6.47,'path')
 G.road(-95.181,12.565,-108.095,12.805,6.47,'path')
 G.square(56.39,25,10.7,13.91,M.paving,0,.032,7.12)
 for(let s of [-1,1]){
   E.decal(0,.044,19.74+s*7.079,105.93,.5,M.trim,30,.23,0,0xada4a1)
   for(let x of [18,36,47])E.decal(s*x,.043,19.68,.41,27.978,M.trim,.19,7.4,0,0xc2bbba)
   for(let z of [8.12,30.81]){
      G.lamp(s*36.17,z,true)
      graniteSeat(E,s*39,z)
      planting(E,M,G,s*45.97,z,5.747,'broad','green')
   }
 }
 // A short crossing from the library walk to the east door of Duxue.
 for(let i=-3;i<=3;i++)E.decal(-87+i*.791,.055,15.426+i*.245,.424,5.71,M.paint,1,1,-.295,0xf5edda,1)
 for(let z of [2.99,29.166]){
   E.decal(-69.48,.038,z,30.91,7.48,M.asphalt,5.26,1.2)
   bays(E,M,-69.67,z,z<10?0:pi,9,z<10?{1:0,2:4,6:1}:{2:7,4:9,7:6})
 }
 for(let z of [9.55,23.51])for(let i=0;i<7;i++)post(E,-55.96-i*4.22,z)
 for(let x of [-83.64,-62.5])for(let z of [8.84,24.722])planting(E,M,G,x,z,5.532,'broad','green')
 G.road(-83.6,-34.6,-87,0,5.62,'path')
 G.road(-87,0,-87,16,5.62,'path')
 G.road(-87,16,-87,32,5.62,'path')
 for(let z of [-26,-18,-10,-2]){
   for(let s of [-1,1])G.tree(-87-z*.088+s*3.83,z,6.68+(z%3)*.265,'broad','green')
   if(z<-3)G.bench(-82.75-z*.088,z+3.2,-pi/2)
 }
}
export function axialCourt(E,M,G){
 E.groupAs('Avenue')
 promenade(E,M,G)
 lowerSquare(E,M)
 for(let f of flights)stairwell(E,M,f)
 restTable(E,M,G)
 forecourt(E,M,G)
 E.groupAs('Roads')
 upperLot(E,M,G)
}
