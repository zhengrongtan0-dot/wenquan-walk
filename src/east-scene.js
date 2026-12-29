// Wenke street and the bank below the campus clinic. This is a model section,
// constrained by roof footprints and an eye-height test; it is not a second survey.
import {texture,pi,randomizer} from './engine.js'
import {groundBase} from './land.js'
import {boulevard,clinicAccess,eastDrive,eastWidth} from './arts-plan.js'
import {deck} from './levels.js'
const sides=[-1,1]
function crib(E){
 // Hexagonal precast cells, matching the surface treatment visible in the local bank photos.
 return E.canvasMat('PrecastCrib',()=>texture(768,887,(c,w,h)=>{
    const r=randomizer(6023),a=w/12,b=Math.sqrt(3)*a
    c.fillStyle='#978e81';c.fillRect(0,0,w,h)
    function cell(x,y,t,col){
       c.fillStyle=col;c.beginPath()
       for(let k=0;k<6;k++)c.lineTo(x+Math.cos(k*pi/3)*t,y+Math.sin(k*pi/3)*t)
       c.closePath();c.fill()
    }
    for(let i=-1;i<10;i++)for(let j=-1;j<10;j++){
       let x=i*1.5*a,y=(j+(i%2)/2)*b
       cell(x,y,a-.86,'#d6d4c9')
       cell(x,y-2,a-3.26,'#b8b9b2')
       cell(x,y-1,a-9.47,'#6d7069')
       const v=r()
       cell(x,y+2,a-12,v<.48?'#858475':v<.71?'#727755':'#807d64')
       for(let q=0;q<61;q++){
          let t=r()*6.28,d=Math.sqrt(r())*41
          c.fillStyle=r()>.48?'#dad8b326':'#2d3f222e'
          c.fillRect(x+d*Math.sin(t),y+d*Math.cos(t),r()*10+1,r()*7+1)
       }
    }
    let pixels=c.getImageData(0,0,w,h)
    for(let i=0;i<pixels.data.length;i+=4){
       let d=(r()+r()-1)*29
       for(let j=0;j<3;j++)pixels.data[i+j]+=d
    }
    c.putImageData(pixels,0,0)
 },true))
}
function toe(E,M,G){
 const face=crib(E),r=randomizer(42855),h=groundBase,ash=0xb5b5ab,iron=0x355c4d
 function rib(x,z,u,v,r,c,q=1){
   const y=h((x+u)/2,(z+v)/2)
   E.line(x,h(x,z)-y+.094,z,u,h(u,v)-y+.094,v,r,c,q,'box')
 }
 // The north crest returns to the high ground behind the screen, away from the gate.
 for(const [x,d,z,len,scale] of [[373.91,4.98,-4,81,.63],[380.92,3.55,-3,60,.42],[373.31,3.72,77,89,.675]]){
    E.decal(x,.059,z+len/2,d,len,face,d/(4.44*scale),len/5.14,0,0xf5eee2)
    const n=Math.ceil(len/9.8)
    for(let i=0;i<=n;i++){
      const Z=z+len*i/n
      for(let j=0;j<5;j++)rib(x-d/2+d*j/5,Z,x-d/2+d*(j+1)/5,Z,.164,ash)
    }
    for(const s of sides)E.decal(x+s*(d/2-.12),.104,z+len/2,.26,len,M.step,.155,len/1.47,0,0xc6c8c6)
 }
 // Drain, wall end caps and scuppers. The flat lanes remain clear.
 for(let j=0;j<55;j++){
    const z=1.321+j*3.146,x=371.16
    const a=E.anchored(x,z,0,deck.liberal)
    a.box(0,.245,0,.49,.67,3.142,0xaca798)
    a.box(-.064,.598,0,.624,.095,3.142,0xd8cebc)
    a.box(-.256,.234,0,.082,.174,.223,0x50514c,0,1)
    a.block(0,0,.513,3.146,.72,0,0,'wall')
 }
 for(let j=0;j<26;j++){
    const t=j*2.41-.91,a=E.anchored(383.28,t)
    a.shape('post',0,.64,0,.047,1.357,.047,iron,0,0,0,1)
    a.box(0,.101,0,.242,.237,.23,0xafa692,0,1)
    if(j<25){
       const y=h(383.28,t+2.41)-h(383.28,t)
       for(let v of [.29,1.26])a.line(0,v,0,0,v+y,2.41,.041,iron,1)
       a.panel(0,.738+y*.5,1.206,2.41,.939,-pi/2,M.net,4,1,false,1,0x64ab91)
    }
 }
 for(let j=0;j<84;j++){
    const z=1.87+j*.818
    for(let k=-1;k<=1;k++){
       E.shape('bud',377.9+k*.244,r()*.17+.23,z,.42+r()*.26,.33+r()*.22,.65,k===0?0x6b8936:0x617c42,j,0,0,1)
    }
 }
 for(let z of [6.7,14.75,25.76,39.91,53.95,63.78,86,110,128,154])G.tree(378.13,z,3.6+r()*2.3,z>80?'broad':'courtyard','green')
 for(let z=6;z<70;z+=7.48)G.tree(384.37,z,4.29+r()*2.4,r()<.4?'fir':'spire','green')
 for(let j=0;j<105;j++){
   const x=412+r()*50,z=90+r()*215
   if(x>448&&z>159)continue
   G.tree(x,z,7+r()*6.2,r()>.53?'broad':'spire',r()>.85?'gold':'green',0,true)
 }
}
function asphalt(E,M,G){
 const r=randomizer(51425)
 for(let j=1;j<clinicAccess.length;j++)G.road(...clinicAccess[j-1],...clinicAccess[j],5.66)
 const edges=eastDrive
 for(let i=1;i<edges.length;i++){
    let [x,z]=edges[i-1],[u,v]=edges[i],len=Math.hypot(u-x,v-z)
    let a=E.area((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z))
    for(let s of sides){
       const verge=s<0?2.87:1.385,b=s*(eastWidth/2+.1)
       const off=b+s*verge*.5
       if(s===1&&z>202&&z<211)continue
       a.panel(off,.03131+i*.000053,0,verge,len+.43,0,M.paving,verge/5.78,len/6.12,true)
       const n=Math.floor(len/2.09)
       for(let j=0;j<n;j++){
         const dz=(j+.5)*len/n-len/2
         a.box(b,.086,dz,.193,.136,len/n-.013,0xb9b5a8,0,1)
         if(j%8===6){
            a.box(b-.263*s,.0268,dz,.29,.026,.61,0x444949,0,2)
            for(let k=0;k<9;k++)a.box(b-.263*s,.044,dz+.063*(k-4),.229,.012,.024,0x1f2624,0,2)
         }
       }
       if(s===-1)a.panel(off,.0372,0,.307,len+.15,0,M.step,.32,len/.826,true,1,0xd7bb7b)
    }
 }
 for(let z of [34.27,69.28,115.97,163.44,197.92,217.19,267.82,311.36,373.37,413.81]){
    let x=boulevard(z),a=E.area(x,z,Math.atan2(boulevard(z+1.9)-boulevard(z-1.9),3.8))
    a.panel(0,.0355,0,eastWidth-.72,4.17,0,M.asphalt,1.7,.7,true)
    for(let j=-6;j<=6;j++)a.panel(j*.732,.041,0,.357,3.725,0,M.paint,1,1,true,1,0xf7f4df)
    for(let s of sides)a.panel(s*2.48,.043,-s*3.327,4.67,.214,0,M.paint,1,1,true,1,0xf0eeda)
 }
 G.guidepost(373.18,220.63,'校医院','文科楼')
 G.guidepost(395.22,-6.17,'门诊大厅','文科楼')
 G.guidepost(323.38,224.21,'文科4号楼','排球场')
 for(let z of [37,58.18,81,107.42,126.23,153.48,166.9,181,193.53,224,245,264.97,279.53,296,308.27,322.28,350.17,366,383,406.6,418.84]){
    let x=boulevard(z)-8.94
    if(z<160&&z>76)x=354.51
    if(z>265&&z<326)x=boulevard(z)-9.24
    if(z>391)x=358.24
    if(E.contact(x,z,1.46,3,E.level(x,z)))continue
    const a=E.area(x,z)
    a.panel(0,.049,0,1.99,1.99,0,M.trim,.88,.88,true,1)
    a.panel(0,.053,0,1.72,1.72,0,M.paint,.88,.88,true,1,0x594e3b)
    G.tree(x,z,5.77+r()*3.13,z>274?'spire':'courtyard','green')
 }
 for(let z of [39.7,61.9,81.4,107.5,130.1,154.8,174,195,257,274,295,316,341,368,394,419]){
    let x=boulevard(z)+6.92
    if(z<178)x=370.52
    G.tree(x,z,6.2+r()*2.13,'spire','green')
 }
}

function pens(E,M){
 // Main open gates line up with the cross walks. Keep escape routes at all corners.
 const a=E.anchored(0,0,0,deck.liberal)
 function rail(x,z,u,v,h=3.2){
    const L=Math.hypot(u-x,v-z),n=Math.ceil(L/3.93),d=L/n
    const b=a.sub((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    for(let i=0;i<=n;i++){
      b.box(i*d-L/2,h/2,0,.078,h,.078,0x406655)
      b.box(i*d-L/2,.106,0,.19,.218,.206,0xb4b4a2,0,1)
    }
    for(let y of [.204,h-1.12,h-.05])b.box(0,y,0,L,.069,.055,0x456c62,0,1)
    b.panel(0,(h+.11)/2,0,L,h-.21,0,M.net,L*1.06,h*1.01,false,1,0x74a18e)
    b.block(0,0,L,.11,h,0,0,'fence')
 }
 for(const [x,u,z,v,skip] of [[303.18,357.33,272.21,312.74,[282.23,303.58]],[303.19,357.51,313.42,370.56,[327.01,355.92]],[326.96,357.25,372.67,424.37,[389.92,406.12]]]){
    for(let X of [x,u]){
       let c=z+.47
       for(let i of skip){rail(X,c,X,i-2.01);c=i+2.01}
       rail(X,c,X,v-.43)
    }
    for(let Z of [z,v]){
       if(Z>312&&Z<313)continue
       const mid=Z<274?322:(x+u)/2
       rail(x+2.8,Z,mid-2.49,Z)
       rail(mid+2.49,Z,u-2.8,Z)
    }
 }
}
function garden(E,M,G){
 // Recessed benches, plane trees in square pits and shared courtyards.
 for(let [x,z,ang] of [[342.83,44.04,pi],[341.8,57.24,0],[315.83,161.71,pi/2],[331.7,194.96,0],[299.95,261.68,pi],[288.35,314.22,0],[253.71,344.04,pi],[244.2,387.85,pi],[228.69,385.61,pi],[261.5,406.72,0],[316.33,383.27,pi*.5]]){
   G.bench(x,z,ang)
   const a=E.area(x,z,ang)
   a.panel(0,.046,0,3.76,1.95,0,M.paving,.7,.365,true)
   a.box(-1.67,.44,.07,.5,.885,.56,0x405856,0,1)
   a.box(-1.67,.91,.07,.619,.083,.604,0x78644f,0,1)
   a.block(-1.67,.07,.55,.6,.967,0,0,'bench')
 }
 const r=randomizer(78429)
 for(const [x1,z1,x2,z2,n] of [[263.33,37.2,323.69,37.2,7],[259.05,49.6,259.05,79.56,4],[286.13,63.4,286.13,103,4],[295.33,62.54,295.33,80.2,3],[285.42,132.31,285.42,156.23,3],[296.06,121,316.64,121,3],[296.03,108.64,319.71,108.64,3],[326.02,110.44,326.02,119.76,2],[319.93,160.55,319.93,170.81,2],[254.24,173.87,270.33,173.88,3],[279.03,173.86,294.66,173.86,3],[253.65,235.8,253.65,265.08,4],[253.52,269.88,282.59,269.88,4],[239.56,291.63,239.56,304.7,2],[232.41,308.3,254.44,308.3,3],[277.25,296.6,277.25,302.2,2],[202.17,359.4,258.27,359.42,7],[208.12,405.67,253.2,405.67,5],[292.66,359.84,292.66,396.01,5],[318.47,377.75,318.47,413.28,5],[247.02,347.9,270.74,347.91,3]]){
    for(let i=0;i<n;i++){
       let x=x1+(x2-x1)*i/(n-1),z=z1+(z2-z1)*i/(n-1)
       if(E.contact(x,z,1.8,3,E.level(x,z))||E.entries.some(e=>Math.hypot(e.x-x,e.z-z)<8)||E.roads.some(([a,b,u,v,w])=>{
          const t=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/((a-u)**2+(b-v)**2||1)))
          return Math.hypot(x-a-t*(u-a),z-b-t*(v-b))<w/2+.72
       }))continue
       G.tree(x,z,5.17+r()*3.27,r()>.31?'courtyard':'spire',r()>.95?'pink':'green')
    }
 }
 for(let [x,z,w,d] of [[339.8,31.38,7.1,2.8],[339.5,72.61,6.4,2.46],[304.64,125.39,9.4,2.37],[329.48,174.59,6.8,1.75],[246.6,251.41,2.55,14.92],[283.61,336.67,9.4,2.06],[239.18,382.94,8.6,2.28],[307.72,377.36,6.4,2.28]])
    G.bed(x,z,w,d,[0xcea6da,0xefcfaa,0xe57768,0xc46059])
}
export function eastGardens(E,M,G){
 E.groupAs('ClinicBank');asphalt(E,M,G);toe(E,M,G)
 E.groupAs('Sports');pens(E,M)
 E.groupAs('ArtsWalk');garden(E,M,G)
}
