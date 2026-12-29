import {pi,randomizer,texture} from './engine.js'
import {groundBase} from './land.js'
import {W} from './west-frame.js'

// Service edge visible in the first-snow view. Local placement is inferred from
// the low building's parapet and the sightline, not additional site surveying.
export function annexYard(E,M,t){
 const navy=0x487383,rail=0x708f9a,concrete=0xb4aa95,deep=0x474a45,white=0xe4dfd0
 const rr=randomizer(50811),height=(u,v)=>groundBase(...W(u,v))
 const cabin=t.sub(57.91,131.96)
 const datum=height(57.91,134.2)
 const box=(x,y,z,w,h,d,c,l=1)=>cabin.box(x,y+datum-height(x+57.91,z+131.96),z,w,h,d,c,0,l)
 // Low service cabinets. Keep the asphalt lane open on the uphill side.
 box(0,-.012,0,2.43,.443,4.262,concrete)
 {
   const v=0
   box(0,1.242,v,2.098,2.187,3.846,0xb5c4c1)
   box(0,2.352,v,2.226,.134,3.934,0x33525c)
   for(let s of [-1,1]){
     box(s*1.028,1.324,v,.065,2.161,3.846,0xdce1d8)
     for(let i=0;i<4;i++){
        let z=v-1.416+.944*i
        box(s*1.076,1.25,z,.036,1.957,.913,0xc9d0c8)
        box(s*1.091,1.297,z+.344,.032,.216,.049,deep)
        for(let k=0;k<4;k++)box(s*1.105,.477+k*.034,z,.015,.018,.37,0x70827f,2)
     }
     for(let j of [-1,1])box(s*1.045,1.307,v+j*1.888,.13,2.231,.113,0x355563)
     for(let i=0;i<3;i++)box(s*.535*(i+.5)/1.31,2.483-.035*i,v,.438,.067,3.887,0xd4d6cc)
   }
   for(let i=-6;i<=6;i++)box(i*.176,2.514-Math.abs(i)*.014,v,.014,.041,3.918,white,2)
 }
 cabin.block(0,0,2.466,4.28,2.88,-.16)
 cabin.shade(0,.051,0,3.89,5.33)
 // Painted steel fence, with space behind the open end.
 const f=cabin.sub(-1.51,0)
 for(let j=0;j<=3;j++){
    let v=-2.382+j*1.588
    f.box(0,.735,v,.068,1.633,.074,navy,0,1)
    f.box(0,1.57,v,.11,.058,.117,rail,0,1)
    if(j===3)break
    f.box(0,.065,v+.794,.278,.232,1.598,concrete,0,1)
    for(let h of [.343,1.33,1.403])f.box(0,h,v+.794,.058,.045,1.598,rail,0,1)
    for(let n=1;n<11;n++)f.box(0,.805,v+n*.144,.021,1.236,.022,navy,0,1)
 }
 f.block(0,0,.244,4.83,1.612,-.11)
 for(let v of [2.382,-2.382]){
   let side=f.sub(0,v)
   side.box(1.458,.062,0,2.938,.227,.286,concrete,0,1)
   for(let i=0;i<=18;i++)side.box(.162*i,.801,0,.026,1.274,.029,navy,0,1)
   for(let h of [.343,1.33,1.403])side.box(1.453,h,0,2.941,.038,.044,rail,0,1)
   side.box(2.913,.767,0,.068,1.554,.061,navy,0,1)
   side.block(1.45,0,2.93,.22,1.554,-.11)
 }
 // Parallel concrete rims and metal grates follow the pad, turning at the parking lot.
 const grate=E.canvasMat('雨水沟盖板',()=>texture(192,256,(g,w,h)=>{
    g.fillStyle='#404344';g.fillRect(0,0,w,h)
    for(let i=0;i<=16;i++){
       g.fillStyle='#a39e8e';g.fillRect(0,i*16,w,6)
       g.fillStyle='#ddd0ab';g.fillRect(0,i*16,w,2)
    }
    for(let x of [0,61,122,183]){g.fillStyle='#8a887f';g.fillRect(x,0,9,h)}
    g.fillStyle='#46443f';g.fillRect(0,0,w,4)
 },true))
 grate.userData.grate=true
 const line=[[55.56,127.9],[55.56,137.45],[56.52,141.9],[57.15,151.5],[57.15,166.5],[56.37,168.58],[54.53,169.89],[49.68,169.89],[42.17,169.89]]
 for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],angle=Math.atan2(u-x,v-z),L=Math.hypot(u-x,v-z)
    const a=t.sub((x+u)/2,(z+v)/2,angle)
    a.panel(0,.058,0,.415,L+.032,0,grate,1,L/.91,true,1,0xdcdede)
    for(let s of [-1,1]){
       a.panel(s*.274,.054,0,.145,L+.089,0,M.trim,.152,L*.498,true,1,0xc5b9a2)
       a.panel(s*.381,.048,0,.083,L+.11,0,M.trim,.158,L*.495,true,1,0x4d4743)
    }
 }
 const cover=t.sub(55.04,144.7,.033)
 cover.box(0,.015,0,1.124,.05,1.147,concrete,0,1)
 cover.shape('disk',0,.049,0,.42,.052,.42,0x46464b,0,0,0,1)
 cover.shape('disk',0,.077,0,.36,.012,.36,0x807c72,0,0,0,1)
 for(let i=-3;i<=3;i++)cover.box(0,.09,i*.086,.59-.041*Math.abs(i),.011,.026,0x535456,0,2)
 // Curb follows the diagonal continuation of the road. Path crossings are flush.
 for(let j=2;j<28;j++){
   let v=139.43+j*1.015
   t.box(66.781,.037,v,.182,.153,1.002,0xb6b29e,0,1)
   if(j<23)t.box(59.642,.044,v,.19,.157,1.002,0xb8b4a9,0,1)
 }
 // Uneven traces of excavation, scattered among existing terrace contours.
 for(let i=0;i<870;i++){
   const u=68+rr()*72,v=139+rr()*68
   if(v<159&&u>112||v<151&&u<78||v>177&&u<71)continue
   const k=.018+Math.pow(rr(),4)*.154, light=rr()
   t.shape('bud',u,-k*.275,v,k*1.36,k,k*.812,light<.22?0xb5aa9a:light<.52?0x796b61:0x534d4a,rr()*pi,rr()*.29,rr()*.26,2)
 }
}

