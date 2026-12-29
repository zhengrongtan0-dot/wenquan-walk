import {H,flights,stairLevel,smooth,mix,downhill,roadZ} from '../src/campus-grade.js'
// Set broad level aprons first. All building pads, vertical transition strips
// and the independent TIN boundary are enforced downstream in height-design.
export const platformById={4:H.rest,5:H.rest,6:H.library,7:H.library,8:H.library,
  9:H.science,13:H.canteen,14:H.works,15:H.services,108:H.science}
const sq=t=>t*t
function span(z,a,b){
 const t=Math.max(0,Math.min(1,(z-a)/(b-a)))
 return t*(.72+.28*t*(3-2*t))
}
export function northTerrain(x,z,h,track){
 if(x< -304||x>175||z< -381||z>95)return h
 let w=smooth(x,-304,-199)*smooth(x,175,143)*smooth(z,-381,-324)*smooth(z,95,87.5)
 if(z>17)w*=smooth(x,148,123)
 let a=H.library
 if(z>27){
    // Broad horizontal table across the front of Xingyuan and Xingzhi.
    // Kept independent from the lower plaza used by the second teaching hall.
    let rise=smooth(z,87,76.8),rise2=smooth(z,45.25,33.75)
    if(x< -22){
       rise=mix(rise,smooth(z,83.93,80.05),smooth(-x,22,38))
       rise2=mix(rise2,smooth(z,42.9,35.76),smooth(-x,25,37))
    }
    if(x>22){
       rise=mix(rise,smooth(z,83.3,75.1),smooth(x,22,43))
       rise2=mix(rise2,smooth(z,42,33.1),smooth(x,26,52))
    }
    if(x>95)rise2*=smooth(x,132,97)
    // Footpath to the lab on the left. Grade spreads out west of the teaching blocks.
    if(x< -115){
      rise=mix(rise,smooth(z,93,55),smooth(-x,115,143))
      rise2=mix(rise2,smooth(z,65,37),smooth(-x,115,142))
    }
    a=H.rest*rise+(H.library-H.rest)*rise2
    if(x>122)a*=smooth(x,136,122)
 }
 if(z< -24){
   // North-west ascent beside the library, then the car park and higher campus.
   let start=mix(-37,-78,smooth(x,-93,-25))
   let end=mix(-85.2,-101,smooth(x,-89,-34))
   let higher=smooth(z,start,end)
   a=mix(H.library,H.science,higher)
   // Front and side approaches ease down to the top landing of the survey stair.
   const e=smooth(x,50,96)*smooth(z,-17,-48)
   a=mix(a,0,e)
   if(x>30){
     // Eastern shoulder of the activity-centre knoll. The courts remain on a
     // level platform and the high lane turns along the top edge of this bank.
     const eastEdge=47-14*smooth(z,-125,-83)
     let t=smooth(x,eastEdge,83)
     const lane=smooth(z,-82,-111)
     a=mix(a,track,t*lane)
   }
   if(z< -168){
     const rz=roadZ(x)
     const schoolSide=smooth(x,-165,-94)
     const shoulder=mix(-177,-188,schoolSide)-22.5*Math.exp(-sq((x-5)/40))
     let arrival=downhill(x,track)
     if(x>84)arrival=mix(track,arrival,smooth(z,rz+14,rz+5))
     let b=smooth(z,shoulder,rz+5.06)
     if(x< -100)b=smooth(z,-184.35,-230.05)
     a=mix(a,arrival,b)
     if(z<rz-5)a=mix(arrival,h,smooth(z,rz-5,rz-45))
   }
 }
 // Return the TIN, stream and eastern teaching ground to their own local frame.
 if(x>93)w*=1-smooth(x,93,118)*smooth(z,-78,-50)*smooth(z,54,25)
 w*=1-smooth(x,115,148)*smooth(z,-204,-181)*smooth(z,-62,-84)
 if(z>60&&x<-104)w*=smooth(x,-240,-104)
 if(x< -154&&z< -62)w*=smooth(x,-251,-154)
 return mix(h,a,w)
}
export function finishNorth(x,z,y,track){
 if(x< -245||x>175||z< -317||z>94)return y
 // Clear, full-width aprons, including the library, its fan wings and west paving.
 if(x>=-210&&x<=97&&z>=-73&&z<=34){
   const rear=smooth(z,-34,-68)
   const t=smooth(x,-79,-62)*smooth(x,83,61)*rear
   y=mix(y,H.library,t*(1-smooth(-z,53,73)))
   if(z>=-31&&z<=33.64&&x<=96&&x>=-197)y=H.library
 }
 if(z>=-82.9&&z<=-29&&x>=-66&&x<=76){
    // The back of the library abuts the uphill road. Its footprint has a fixed datum.
    const e=Math.abs(x-4)
    const w=smooth(e,73.8,66)*smooth(-z,87-e*.42,80-e*.42)
    y=mix(y,H.library,w)
 }
 if(x>-96&&x<98&&z>=-20&&z<=31)y=H.library
 if(x>-143&&x<162&&z>=-249&&z< -201){
   const dz=z-roadZ(x)
   y=mix(y,downhill(x,track),smooth(Math.abs(dz),8.14,5.12))
 }
 if(x>=-103&&x<=-47&&z>=-110.7&&z<=-85)y=H.science
 if(x>=-94&&x<=46&&z< -181&&z> -219){
    // Separate the high curved road from the long, lower road visually and physically.
    const bank=-189-23.5*Math.exp(-sq((x-4)/36.7))
    y=mix(y,H.science,smooth(z,bank-6.2,bank-.6)*smooth(x,46,39))
 }
 if(x>=-79&&x<=-29&&z<=-244.22&&z> -250)y=H.works
 if(z>=-105.2&&z<=-83&&x>=-106&&x<=-46)y=mix(y,H.science,smooth(x,-106,-103)*smooth(x,-46,-47)*smooth(z,-83,-85))
 if(z>=-196&&z<=-112&&x>=-113.8&&x<=47.3)y=mix(y,H.science,smooth(z,-196,-185.9)*smooth(x,47.3,44.8))
 if(z< -176&&z> -220&&x>=-84&&x<=49){
    // Level crest beside the rounded roof and above the descending road.
    const lip=-188.3-22.83*Math.exp(-sq((x-4)/34))
    y=mix(y,H.science,smooth(z,lip-6.4,lip+.48)*smooth(x,49,39))
 }
 if(z>28){
   if(x>=-24&&x<=24&&z>45.5&&z<77)y=H.rest
   for(let f of flights){
      const u=Math.abs(x-f.x),extent=f.w/2,side=f.x!==0
      if(u>extent+5.5||z<f.end-2.55||z>f.z+2.55)continue
      let t=smooth(u,extent+(side?2.26:5.46),extent+.6)*smooth(z,f.end-2.54,f.end-.07)*smooth(z,f.z+2.54,f.z+.07)
      const bed=stairLevel(f,z,false)-.18*smooth(z,f.end,f.end+.59)*smooth(z,f.z,f.z-.59)
      y=mix(y,bed,t)
   }
 }
 return y
}

// Profile controls on the narrow ridge between Kunlun Hall and the TIN.
// Each anchor is [east,south,relative height]. Only the surface under the
// carriageway and its approach verges is graded. Measured vertices win later.
const eastDrive=[[94.755,-53.67,0],[96.1,-40,1.102],[100.5,-13,4.18],[104.28,3,5.76],[107.8,18,5.76],[111.8,34.9,3.09],[122,40.5,1.78],[134,37.97,0],[136.16,85.48,0]]
const eastCross=[[56.48,32.95,5.76],[93,32.46,5.76],[111.8,34.9,3.09]]
const backDrive=[[-83.57,-34.56,5.76],[-55.59,-71.3,8.23],[-27.4,-82.55,10.32],[-19.32,-85.78,10.32],[-2.25,-96.45,10.32],[30.55,-91.514,10.32],[52.72,-88.2,6.44],[76.1,-69,2.63],[94.755,-53.67,0]]
const labLane=[[44.38,80.58,0],[73.1,80.58,0],[82,85.48,0],[103,85.48,0],[136.16,85.48,0]]
function drive(y,x,z,pts,core,side){
 let nearest=side,q=y
 for(let i=1;i<pts.length;i++){
   const [a,b,c]=pts[i-1],[u,v,h]=pts[i]
   const d=u-a,e=v-b,t=Math.max(0,Math.min(1,((x-a)*d+(z-b)*e)/(d*d+e*e)))
   const r=Math.hypot(x-a-t*d,z-b-t*e)
   if(r<nearest){nearest=r;q=mix(c,h,t)}
 }
 return mix(y,q,smooth(nearest,side,core))
}
export function serviceRoads(x,z,y){
 if(x< -105||x>156||z< -112||z>96)return y
 if(z<-23)y=drive(y,x,z,backDrive,4.82,8.4)
 if(x>74&&z>=-65)y=drive(y,x,z,eastDrive,4.53,6.66)
 if(x>=87&&x<94.5&&z>=-18&&z<=20)y=5.76
 if(x>43&&z>=23&&z<44)y=drive(y,x,z,eastCross,3.17,6.24)
 if(x>36&&z>74&&Math.abs(x-91.19)>5.36)y=drive(y,x,z,labLane,3.51,6.56)
 return y
}
