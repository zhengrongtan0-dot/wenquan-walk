import * as T from 'three'
import {texture,pi} from './engine.js'
import {deck} from './levels.js'
import {boulevard} from './arts-plan.js'
const white=0xecefe8,grey=0x96a39f,dark=0x294647,signs=[-1,1]
// Visible on the historic panorama in front of Wen Ze. Kept apart from the
// 37 vector sport points. The line layout is inferred from court proportions.
export const smallCourts=[]
for(let row=0;row<5;row++)for(let col=0;col<2;col++)
 smallCourts.push([330.64+col*17.32,222.77+row*10.29,17.29,10.25])
function nets(E,M,G){
 const rubber=(x,z,w,d)=>{
    E.decal(x,.044,z,w,d,M.paint,1,1,0,0xc8495e)
    for(const s of signs)E.decal(x,.046,z+s*(d*.5-.109),w,.148,M.paint,1,1,0,0xf5d8cd)
 }
 rubber(339.3,243.35,35.48,52.24)
 rubber(330.5,293,52.96,39.774)
 for(let [x,z,w,d] of smallCourts)G.pitch(x,z,w,d,'shuttleEast',true)
 // Pollards and clipped edges only on the street side of the walk.
 for(let z of [220.158,236.71,250.953,265.173,277.22,293.96,309.4,331.18,356.65,373.12,398.11]){
    let x=boulevard(z)-6.54
    if(E.contact(x,z,1.428,3,E.level(x,z)))continue
    const a=E.area(x,z)
    a.box(0,.11,0,1.64,.246,2.66,0xb0aca2,0,1)
    a.box(0,.247,0,1.441,.041,2.422,0x675334,0,1)
    G.tree(x,z,4.2+Math.sin(z)*.472,'courtyard','green')
 }
 for(let [x,z] of [[321.54,222.37],[321.57,243.33],[320.76,267.82],[358.37,223.3],[358.39,265.37],[304.73,273.63],[305.42,311.96],[303.74,319.57],[303.78,365.46],[358.74,319],[358.83,363]]){
    const a=E.anchored(x,z)
    a.shape('post',0,4.69,0,.104,9.38,.104,white)
    a.box(0,.677,0,.347,1.371,.347,grey)
    a.block(0,0,.308,.31,9.95,0,0,'post')
    for(let i=-1;i<=1;i++){
       a.box(0,9.089,.443*i,.182,.412,.402,dark,0,1)
       a.shape('box',x<337?.085:-.085,9.036,.443*i,.162,.371,.372,0xfff6ce,0,0,x<337?-.49:.49,1,'glow')
    }
 }
 for(let x of [307.029,311.57,316.89,325.52,329.61,335.13,341.6,347.9,352.946]){
    G.tree(x,271.01,3.49+.681*Math.sin(x),'broad','green',0,true)
 }
 for(let [x,z,n,d] of [[301.18,255.13,21,6.52],[316.12,222.6,4,3.37],[294.01,318.26,13,4.45]]){
    for(let j=0;j<n;j++){
       let Z=z+d*j
       if(E.contact(x,Z,1.517,4,E.level(x,Z))||E.entries.some(e=>Math.hypot(x-e.x,Z-e.z)<9.61))continue
       if(Math.abs(Z-265)<3||Math.abs(Z-351)<2||Math.abs(Z-382)<3)continue
       G.tree(x,Z,9.6+Math.sin(j*27.1)*1.667,'spire','green')
    }
 }
}
function canopy(E,M,G,x,z,L){
 const a=E.anchored(x,z,0,deck.liberal)
 a.panel(0,.056,0,L+2.88,8.66,0,M.paving,L/4.877,1.763,true,0,0xcf9f96)
 // Barrel vault glazed in shallow strips. Structural ribs face the aisle.
 const r=5.32,arc=.654,n=14,ceiling=2.421-r*Math.cos(arc)
 const panes=E.canvasMat('BikeCanopy',()=>texture(256,256,(c,w,h)=>{
   const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#70a795');q.addColorStop(.5,'#acd5be');q.addColorStop(1,'#6e9f91')
   c.fillStyle=q;c.fillRect(0,0,w,h)
   for(let i=0;i<16;i++){c.fillStyle='#e9fffa45';c.fillRect(i*16,0,3,h)}
 },true),{transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide})
 E.mats.bikeGlazing=panes
 let N=Math.round(L/3.34)
 for(let j=0;j<n;j++){
    const theta=(j+.5)*arc*2/n-arc,U=r*Math.sin(theta),V=ceiling+r*Math.cos(theta),w=2*r*Math.tan(arc/n)
    a.shape('box',0,V,U,L+.27,.025,w+.012,0xe3fff7,0,theta,0,1,'bikeGlazing')
    if(j%4===0)a.box(0,V,U,L+.316,.062,.056,white,0,1)
    for(let i=0;i<=N;i++){
       const k=(i/N-.5)*L
       a.shape('box',k,V+.039,U,.083,.093,w+.045,0xe9e8d7,0,theta,0,1)
    }
 }
 for(let s of signs){
    for(let i=0;i<=N;i++){
       const X=(i/N-.5)*L
       a.box(X,1.245,s*2.892,.13,2.47,.126,white,0,1)
       a.line(X,1.785,s*2.892,X,2.89,s*1.927,.067,white,1,'box')
    }
    a.box(0,2.37,s*3.209,L+.367,.236,.187,grey)
    a.box(0,2.432,s*3.239,L+.39,.088,.243,white,0,1)
    a.box(0,.37,s*1.654,L,.086,.105,0x9baba6,0,2)
    let count=Math.floor(L/.734)
    for(let j=0;j<count;j++){
       if((j+23*s)%7===0)continue
       const q=L*((j+.5)/count-.5)
       G.bike(...a.at(q,s*(2.39+Math.sin(j)*.08)),s*pi/2+.151,j%8?0x00a9ae:0xf3ae26)
       a.box(q,.775,s*2.87,.342,.23,.319,0x40868e,0,2)
       a.box(q,1.024,s*2.466,.092,.181,.135,dark,0,2)
    }
    a.block(0,s*2.298,L+.084,1.914,1.22,0,0,'bench')
 }
}
function solar(a){
 const steel=0xbac5c0
 a.shape('post',0,3.812,0,.085,7.61,.085,white)
 a.shape('post',0,.902,0,.139,1.81,.139,steel)
 a.box(0,.188,0,.412,.373,.412,0x988d86,0,1)
 a.block(0,0,.243,.245,8.921,0,0,'post')
 for(let s of signs){
    a.line(0,6.18,0,s*.926,6.893,0,.058,white,1)
    a.line(s*.926,6.893,0,s*2.16,7.061,0,.052,white,1)
    a.box(s*2.347,7.067,0,.836,.111,.278,white)
    a.box(s*2.347,6.994,0,.718,.031,.222,0xfff6d6,0,1,'glow')
    a.box(s*.297,6.999,0,.172,.993,.131,steel,0,1)
 }
 for(let i of [-1,1]){
    a.shape('box',i*.669,7.874,0,1.3,.076,.964,white,0,-.488,0,1)
    a.shape('box',i*.669,7.927,-.026,1.213,.046,.872,0x2c5065,0,-.488,0,1)
    for(let j=-3;j<=3;j++)a.shape('box',i*.669+j*.166,7.957,-.037,.013,.025,.879,0x8ca5bb,0,-.488,0,2)
 }
}
function streetPaint(E,M){
 const symbol=left=>E.canvasMat(left?'ApproachArrows':'ForwardArrow',()=>texture(256,512,(c,w,h)=>{
    c.fillStyle='#fff8ed';c.beginPath()
    for(let [x,z] of [[137,4],[210,173],[156,139],[156,498],[118,498],[118,139],[64,173]])c.lineTo(x,z)
    c.fill()
    if(left){
       c.beginPath()
       for(let [x,z] of [[120,390],[61,300],[28,335],[5,212],[108,241],[84,266],[138,347]])c.lineTo(x,z)
       c.fill()
    }
 }),{alphaTest:.51})
 for(let z of [44.11,101.87,176.642,225.922,303.123,381.2]){
    const x=boulevard(z),rot=Math.atan2(boulevard(z+2)-boulevard(z-2),4)
    for(let s of signs)E.decal(x+s*2.682,.042,z+s*3.081,1.61,4.166,symbol(z===176.642||z===225.922),1,1,rot+(s<0?pi:0),0xffffff,1)
 }
 for(let z of [26.52,199.75,214.12,313.94,421.7]){
    const a=E.anchored(boulevard(z),z,Math.atan2(boulevard(z+2)-boulevard(z-2),4),deck.liberal)
    for(let j=-12;j<=12;j++){
       a.box(j*.395,.048,0,.39,.056,.379,j%2?0x303337:0xd9a228,0,1)
       for(let s of signs)a.box(j*.395+.069*s,.081,0,.026,.015,.242,0x827968,0,2)
    }
 }
 for(let z of [38.56,76.99,115.875,154.47,192.55,232.125,266.964,298.57,336.112,373.334,408.11]){
    solar(E.anchored(boulevard(z)-5.794,z))
 }
}
export function artsFronts(E,M,G){
 rearCampus(E,M,G)
 canopy(E,M,G,331.42,73.026,22.942)
 canopy(E,M,G,331.42,163.573,22.942)
 // Planted islands and bollards set back from the hall and the through lane.
 for(let z of [43.84,62.248,85.2,106.856,126.127,151.93,172.604,196.51]){
    let x=353.916
    const a=E.anchored(x,z)
    if(!E.contact(x,z,1.461,1.65,E.level(x,z))){
       a.box(0,.153,0,1.793,.328,5.75,0xad9584)
       a.box(0,.324,0,1.498,.099,5.511,0x645341,0,1)
       for(let j=-3;j<=3;j++)a.shape('twig',0,.493,j*.678,.701,.475,.689,j%3?0x61923c:0x648040,j,0,0,1)
       a.block(0,0,1.732,5.745,.61,0,0,'hedge')
    }
 }
 for(let z of [68.22,78.56,157.59,168.578])for(let x of [345.11,346.741,348.38,350.02]){
    const a=E.area(x,z)
    a.shape('ball',0,.396,0,.298,.298,.298,0x8e847c,0,0,0,1)
    a.shape('post',0,.104,0,.238,.138,.238,0x998f86,0,0,0,1)
    a.block(0,0,.477,.477,.661,0,0,'post')
 }
 nets(E,M,G)
 streetPaint(E,M)
}

// Lixing's east apron joins the two low ranges. Tables are in the open
// bays of the two courts with a clear passage to the west-side colonnade.
function rearCampus(E,M,G){
 const brick=0xc28275,slab=0xe3d6c5
 function paved(x,z,w,d,c=slab,y=.032){
   E.decal(x,y,z,w,d,M.paving,w/5.432,d/5.432,0,c)
   E.squares.push([x,z,w,d,0,'#e1ccb0'])
 }
 paved(249.34,74.19,7.3,74.61,brick)
 paved(259.81,77.565,13.91,69.03)
 paved(250.75,115.43,103.08,9.52,slab,.0341)
 paved(250.75,119.36,103.08,1.498,brick,.037)
 paved(275.57,117.99,47.72,31.81)
 paved(254.89,143.6,9.28,47.81,slab,.0342)
 paved(264.56,65.91,9.39,15.76)
 paved(273.94,117.57,6.5,29.93,0xd4b196,.0347)
 paved(290.69,70.67,20.86,24.61)
 paved(290.64,164.52,19.54,27.22,slab,.035)
 paved(307.62,82.42,18.42,7.24)
 paved(307.88,174.6,18.71,7.19)
 for(let x of [246.47,251.64])paved(x,74.19,.26,74.4,0xebd5bd,.038)
 for(let z of [49.55,59.02,74.05,89.61,102.24,110.33])paved(257,z,10.82,.44,brick,.044)
 for(let x of [254,260.32,281.09,290.58])paved(x,116.61,.35,7.76,brick,.043)
 for(let [x,z,h] of [[255.26,47.73,5.19],[257.43,55.629,5.7],[256.16,62.53,5.91],[255.99,78.59,5.83],[260.692,102.54,5.67],[260.45,109.04,4.63],[260.45,128.25,5.32],[266.31,127.72,5.59],[265.82,106.94,6.38],[277.45,61.06,5.16],[285.71,78.86,5.33],[296.84,80.1,5.49],[296.21,151.84,5.6]]){
   if(E.contact(x,z,1.252,2.64,E.level(x,z)))continue
   const a=E.anchored(x,z)
   a.box(0,.191,0,2.19,.363,2.19,0xada9a1)
   a.box(0,.364,0,2.265,.129,2.265,0xd2ccc2)
   a.box(0,.429,0,1.853,.043,1.86,0x6c543a)
   a.block(0,0,2.19,2.19,.43,0,0,'hedge')
   G.tree(x,z,h,'courtyard','green')
   for(let i=0;i<13;i++){
      const b=a.sub(0,0,i*2.4)
      b.shape('twig',0,.551,.756,.407,.273,.422,i%3?0x6c943c:0x628a41,0,0,0,1)
   }
 }
 // Painted cast-iron legs, separate table tops, a fine centre cord and
 // markings on blue laminate. The net is modelled, including both end clamps.
 function table(x,z,rot=0){
   const a=E.anchored(x,z,rot)
   a.block(0,0,2.744,1.53,.94,0,0,'bench')
   a.shade(0,.06,0,3.991,2.848)
   a.box(0,.794,0,2.744,.052,1.526,0x185d94)
   for(let s of signs){
      a.box(1.356*s,.823,0,.025,.007,1.514,white,0,1)
      a.box(0,.823,.748*s,2.74,.008,.023,white,0,1)
      a.box(0,.731,.685*s,2.62,.08,.043,0x253d64,0,1)
      a.box(0,.849,.815*s,.031,.278,.034,0x29393b,0,1)
      a.box(0,.755,.771*s,.114,.051,.14,0x242e3d,0,2)
      a.line(.27*s,.076,0,.721*s,.788,0,.099,0x285b7d,1,'box')
      a.box(.285*s,.117,0,.11,.119,1.257,0x235372,0,1)
      a.box(.713*s,.686,0,.11,.114,1.257,0x24486a,0,1)
   }
   a.box(0,.823,0,2.716,.006,.007,white,0,2)
   a.box(0,.98,0,.015,.016,1.674,white,0,1)
   a.panel(0,.903,0,1.641,.146,pi/2,M.net,3,.4,false,1)
 }
 for(let x of [281.39,286.16,295.823])for(let z of [63.26,72.37])table(x,z,pi/2)
 for(let x of [281.53,286.122,295.96])table(x,165.68,pi/2)
 // Parasols and stools beside the tea window.
 for(let [x,z,c] of [[260.2,83.16,0xc65044],[260.16,98.98,0xe1ab4b],[260.03,78.69,0xc44c42]]){
   if(E.contact(x,z,1.567,2.59,E.level(x,z)))continue
   const a=E.area(x,z)
   a.shape('post',0,1.318,0,.036,2.65,.036,grey)
   a.shape('cone',0,2.59,0,1.577,.626,1.577,c)
   a.shape('post',0,2.238,0,1.575,.098,1.575,white)
   a.shape('post',0,.786,0,.712,.084,.712,0xb98b62,0,0,0,1)
   a.block(0,0,1.33,1.33,.846,0,0,'bench')
   for(let i=0;i<4;i++){
      const b=a.sub(0,0,i*pi/2)
      b.shape('post',1,.459,0,.24,.055,.24,0x8a6041,0,0,0,1)
      b.shape('post',1,.25,0,.069,.438,.069,grey,0,0,0,1)
   }
 }
}
