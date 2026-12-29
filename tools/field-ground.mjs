// Local vertical design. The field, the dining entrance and two rows of
// residences are distinct benches. Only their order is known. Nothing
// in this file changes a measured elevation or a measured triangle.
import {deck as D} from '../src/levels.js'
import {smooth,mix} from '../src/campus-grade.js'
import {alignRoads} from '../src/survey-frame.js'
import layout from '../src/layout.json' with {type:'json'}
import {drive} from './terrace-design.mjs'
export const residencePads={
 44:D.frontDorm,45:D.north,46:D.north,47:D.north,48:D.frontDorm,49:D.shops,
 50:D.north,51:D.north,52:D.north,53:D.north,54:D.eastDorm,57:D.eastDorm,
 55:D.outerDorm,56:D.outerDorm,105:D.dining,106:D.dining,109:D.dining,
 111:D.north,112:D.north,113:D.north
}
const R=alignRoads(layout.R)
const [[jx,jz],[bx,bz],[tx,tz],[nx,nz]]=R[34]
const clamp=t=>Math.min(1,Math.max(0,t))
const edge=(z,u,v)=>clamp((z-u)/(v-u))
// Constant central gradient with eased approach and departure.
function easing(u,b=.18){
 const t=clamp(u)
 return (t<b?t*t/(2*b):t>1-b?1-b-(1-t)**2/(2*b):t-b/2)/(1-b)
}
export function laneX(z){
 if(z>bz)return mix(jx,bx,edge(z,jz,bz))
 if(z>tz)return mix(bx,tx,edge(z,bz,tz))
 return mix(tx,nx,edge(z,tz,nz))
}
const turn=D.lawn+.42
const lowerLane=z=>z>tz?
 mix(D.dining,turn,easing((z+88)/(tz+88))):
 mix(turn,D.frontDorm,easing((z-tz+7)/(nz-tz+8)))
// This lane climbs longitudinally in the gap between the front two blocks.
// Flatten the junction until it clears the full width of the track-side road.
const crossZ=x=>mix(tz,R[37][0][1],edge(x,tx,R[37][0][0]))
const riseEast=x=>mix(turn,D.frontDorm,easing((x-tx-4.81)/40.28))
const spine=z=>mix(D.shops,D.frontDorm,smooth(z,-160,-205))
const lip=x=>mix(...R[40].slice(-2).reverse().map(v=>v[1]),edge(x,R[40].at(-1)[0],R[40].at(-2)[0]))
// The upper road behind the dining court crosses the toe of the residential
// slope. Drop toward the gate in two shallower banks between dorm wings.
function northBase(x,z){
 const d=z-lip(x)
 const upper=mix(D.shops,D.north,easing((x-425.92)/35))
 const low=mix(D.dining,D.eastDorm,smooth(x,515,539))
 const east=mix(low,D.outerDorm,smooth(x,598,622))
 const crest=mix(D.north,upper,smooth(z,-220,-165))
 const ramp=mix(crest,east,smooth(d,4.3,18.2))
 const front=mix(D.dining,spine(z),smooth(z,-138,-155))
 let base=mix(front,ramp,smooth(x,413.5,436))
 // The terrace meets the rising cross street, with a lower grass verge on
 // the west side and a higher return at the back of No. 8.
 if(x<418){
   const a=laneX(z),lane=lowerLane(z)
   const top=mix(351.4,346.6,smooth(z,-235,-306))
   base=mix(lane,base,easing((x-a-4.55)/(top-a-4.55)))
   const center=crossZ(x),bank=z-center
   const width=bank<0?13.28:19.5
   base=mix(base,riseEast(x),smooth(Math.abs(bank),width,3.58)*smooth(x,tx+3.5,tx+9))
 }
 return base
}
export function residences(x,z,old){
 if(x<307||x>708||z< -406||z> -68)return old
 const skirt=-72-29*smooth(x,457,679)
 const north=smooth(z,-406,-362),east=smooth(x,705,683)
 const apron=smooth(z,skirt,skirt-15)
 const fade=smooth(x,310,335)
 return mix(old,northBase(x,z),apron*north*east*fade)
}
// Keep short level approaches at the junctions. Only the travelling
// direction carries grade, never the full width of an intersecting road.
const constant=(line,y)=>line.map(p=>[...p,y])
function ramp(line,start,end,lead=7,trail=7){
 const [a,b]=line,[x,z]=a,[u,v]=b,L=Math.hypot(x-u,z-v)
 const station=(s,h)=>[mix(x,u,s/L),mix(z,v,s/L),h]
 return [[...a,start],station(lead,start),station(L-trail,end),[...b,end]]
}
export const fieldLanes=[
 [ramp(R[40].slice(-2).reverse(),D.shops,D.north,7.3,102),4.04,6.9],
 [ramp(R[43],D.shops,D.dining,8,29),3.96,6.4],
 [ramp(R[42],D.dining,D.north,9.3,8.3),3.97,6.4],
 [ramp(R[24].slice(1,3),D.dining,D.eastDorm,9.6,7.7),3.8,6.5],
 [ramp(R[24].slice(2,4),D.eastDorm,D.outerDorm,8,7),3.82,6.62],
 [ramp(R[24].slice(3,5),D.outerDorm,D.dining,7.2,7.2),3.66,6.37],
 [constant(R[25].slice(0,2),D.dining),4.72,8.64],
 [constant(R[24].slice(0,2),D.dining),3.87,6.8],
 [ramp(R[41],D.frontDorm,D.shops),3.91,6.21],
 [constant(R[40].slice(0,2),D.frontDorm),3.91,6.54],
 [ramp(R[40].slice(1,3),D.frontDorm,D.north,7.6,88),3.85,5.87],
 [constant(R[35].slice(0,4),D.frontDorm),3.96,6.54],
 [ramp(R[35].slice(3,5),D.frontDorm,D.north,7.6,18.9),3.96,6.54],
 [constant(R[38],D.frontDorm),4.03,6.33],
 [ramp(R[39],D.frontDorm,D.north,8.1,21.8),4.06,6.2],
 [constant(R[34].slice(3),D.frontDorm),4.94,7.36]
]

// Road crowns and the track cut are applied after all floor pads. Even
// the outermost lane stays level. The slope starts outside the stone apron.
export function sportsDistrict(x,z,y){
 if(x<202||x>718||z< -376||z> -55)return y
 if(x>=321&&z<-68){
   let base=y
   for(const [line,w,fade] of fieldLanes)base=drive(base,x,z,line,w,fade)
   if(z>nz-8&&x<384){
     const a=laneX(z),lane=lowerLane(z)
     const t=smooth(z,nz-8,nz+1)*smooth(z,jz+2,jz-4)
     base=mix(base,lane,smooth(Math.abs(x-a),7,4.84)*t)
     const d=Math.abs(z-crossZ(x))
     base=mix(base,riseEast(x),smooth(d,8.21,4.42)*smooth(x,tx-3.5,tx+1)*smooth(x,384,380))
   }
   y=mix(y,base,smooth(z,-68,-80))
 }
 if(x>280&&x<358&&z>-92&&z<-56){
   // The lower lane bends around the south-east corner. Ease into its
   // level approach along road 25 instead of lifting just the junction.
   const target=mix(D.lawn,D.dining,smooth(x,290,340))
   const mask=smooth(x,280,296)*smooth(x,356,342)*smooth(Math.abs(z+71.12),15.1,5.88)
   y=mix(y,target,mask)
 }
 if(x<=341&&z>=-285){
   // The service apron facing the gym only needs a short transition.
   const west=easing((x-203.15)/4.29)
   const east=easing((laneX(z)-4.49-x)/(laneX(z)-4.49-331.36))
   const ends=smooth(z,-282,-261.52)*smooth(z,-76.71,-92.65)
   y=mix(y,D.track,west*east*ends)
 }
 return y
}
// Breaklines are sampled on both sides of each carved strip. Denser knots
// along the toe and crest prevent long triangles crossing the running lanes.
export function fieldGrid(grid){
 for(let z=-280;z<=-76;z+=2.5){
   for(let x of [203.1,203.82,205.3,206.88,207.44,208,226.7,227,331.36,331.83])grid(x,z)
 }
 for(let x=205;x<333;x+=2.5)for(let z of [-279,-273,-267,-263,-261.52,-92.65,-90.7,-86,-80,-77])grid(x,z)
 for(let z=-313;z<=-70;z+=1.8)
   for(let d of [-5.18,-4.48,0,4.47,5.11,6.13,7.6,9.1,10.5,12.46,15.33])grid(laneX(z)+d,z)
 for(let x=337;x<420;x+=2)for(let d of [-13.45,-9,-7,-4,-3,0,3,4,7.1,11.3,16.8])grid(x,crossZ(x)+d)
 for(let z=-354;z<-80;z+=5.5)for(let x=350;x<701;x+=6){
    if(x>628&&z<-239||x>564&&z<-288)continue
    grid(x,z)
 }
 for(const [line,w,fade] of fieldLanes)for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,d]=line[i],L=Math.hypot(c-a,d-b),crowded=(a>400&&a<450||a>=505),n=Math.ceil(L/(crowded?1.31:2.65))
   const offsets=crowded?[-fade,-w,-2.88,0,2.88,w,fade]:[-fade,-w,0,w,fade]
   for(let j=0;j<=n;j++)for(let s of offsets)
      grid(mix(a,c,j/n)+s*(d-b)/L,mix(b,d,j/n)-s*(c-a)/L)
 }
}
