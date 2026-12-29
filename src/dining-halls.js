// Two different dining halls face each other across the turn by the stadium.
// The roof ducts, tall paired lights and round tower windows follow the 食堂
// and 校医院 panoramas. Internal uses behind the windows are illustrative.
import * as T from 'three'
import {pi} from './engine.js'
import {dressed} from './stonework.js'
import {deck} from './levels.js'
import {hallTop} from './dining-plan.js'
import {roofAir} from './facade-trim.js'
import {gardenWalk,tableCourt} from './dining-walk.js'

const installed=new WeakSet()
const iron=0x423c40,bronze=0x76574e,granite=0x9e746a,bright=0xf6ddba,side=[-1,1]
const sand=0xe5c490,cream=0xf3dcb4,shade=0x8e694e
function shapes(E){
 if(installed.has(E))return
 installed.add(E)
 function ring(key,inside,arch){
    const a=new T.Shape()
    a.moveTo(1,0)
    a.absarc(0,0,1,0,arch?pi:pi*2,false)
    if(inside>0){
       if(arch){a.lineTo(-inside,0);a.absarc(0,0,inside,pi,0,true)}
       else{const hole=new T.Path();hole.absarc(0,0,inside,0,pi*2,true);a.holes.push(hole)}
    }
    a.closePath()
    const g=new T.ExtrudeGeometry(a,{depth:1,curveSegments:20,bevelEnabled:false})
    g.translate(0,0,-.5)
    E.addGeo(key,g)
 }
 ring('hallRound',.867);ring('hallSpoke',.899);ring('hallGlass',0)
 ring('hallFan',0,true);ring('hallArc',.869,true);ring('hallLip',.952,true)
}
function cornice(a,w,y,wall){
 a.box(0,y-.578,0,w+.144,.34,.504,wall)
 a.box(0,y-.214,0,w+.337,.616,.608,bronze)
 a.box(0,y+.153,0,w+.489,.156,.724,0xb09179)
 a.box(0,y+.272,0,w+.555,.102,.771,0xdac9b8,0,1)
 const n=Math.round(w/.38)
 for(let i=0;i<n;i++)a.box(w*((i+.5)/n-.5),y-.18,.327,.176,.504,.072,0x937063,0,1)
}
function windowUnit(a,M,x,y,w,h,tint=0xc9d0c7,q=0){
 a.box(x,y,.062,w+.188,h+.19,.115,shade,0,q)
 a.box(x,y,.119,w+.056,h+.06,.083,iron,0,q)
 a.panel(x,y,.167,w,h,0,M.facade('atrium'),.25,.25,false,q,tint)
 a.box(x,y-h*.5-.033,.198,w+.218,.081,.268,0xe6cead,0,1)
 a.box(x,y+.18*h,.184,w,.069,.063,iron,0,1)
 if(w>1.26)for(let s of side)a.box(x+s*w*.196,y,.181,.054,h,.074,iron,0,1)
 for(let s of side)a.box(x+s*(w*.5+.094),y,.119,.108,h+.32,.211,0xe2bf91,0,1)
}
function lightWell(a,M,x,w,h=13.25,pattern=true){
 let q=a.sub(x,0)
 q.box(0,(h+3.73)/2,.042,w+.461,h-5.15,.077,0xcba775)
 windowUnit(q,M,0,6.307,w,2.47)
 windowUnit(q,M,0,h-2.565,w,2.392)
 if(!pattern)return
 const t=7.652,e=h-3.877
 if(e<=t)return
 q.box(0,(t+e)*.5,.12,w+.152,e-t,.097,0xf1d6ae)
 for(let i=0;i<6;i++)q.box((i/5-.5)*(w-.249),t+(e-t)*.307,.18,.108,(e-t)*.512,.069,0xbc976c,0,1)
 q.box(0,e-.344,.177,w+.11,.703,.09,0x946e5d)
 for(let i=0;i<6;i++)for(let v of [-.115,.115])
    q.box((i/5-.5)*(w-.322),e-.347+v,.224,.099,.109,.042,0x594243,0,2)
}
function lattice(a,x,y,w){
 a.box(x,y,.071,w,2.975,.126,0x374e59)
 for(let i=0;i<5;i++)a.box(x,y+(i-2)*.654,.204,w+.196,.326,.344,0xdec094)
 for(let k of [-1,0,1])a.box(x+k*w*.254,y,.139,.071,2.87,.064,0x373234,0,1)
}
function tower(E,M,frame,u,h){
 const w=7.823,D=w/2,t=frame.sub(u,-D+.88)
 t.box(0,h*.5,0,w,h,w,sand)
 t.block(0,0,w,w,hallTop,0)
 t.box(0,h+.583,0,w+.18,1.165,w+.18,0xa8806d)
 t.box(0,(h+hallTop-.448)*.5,0,w+.346,hallTop-h-.878,w+.346,sand)
 t.box(0,hallTop-.432,0,w+.14,.112,w+.14,0x847870)
 for(let k=0;k<3;k++)t.box(.957*k-1.97,hallTop-.286,-2.44,.623,.238,.52,0xd3c9b8,0,1)
 for(let k=0;k<4;k++){
   const b=t.sub(Math.sin(k*pi/2)*D,Math.cos(k*pi/2)*D,k*pi/2)
   const y=16.614
   dressed(E,b,0,y-.051,.199,w+.295,3.984,0xe9c99e,'brick',1)
   b.box(0,h+.218,.22,w+.468,.255,.566,0xb18e76)
   b.box(0,h+.991,.217,w+.465,.226,.624,0x76594f)
   b.shape('hallGlass',0,y,.244,1.333,1.333,.071,0x6c8790)
   b.shape('hallRound',0,y,.287,1.506,1.506,.262,0xcba373)
   b.shape('hallSpoke',0,y,.294,1.347,1.347,.109,iron)
   b.shape('hallSpoke',0,y,.296,.688,.688,.096,iron)
   for(let j=0;j<8;j++){
     let r=pi*.25*j
     b.line(.62*Math.cos(r),y+.62*Math.sin(r),.34,1.258*Math.cos(r),y+1.258*Math.sin(r),.34,.046,iron,1)
   }
   for(let i of side){
      for(let j of [0,1,2])windowUnit(b,M,i*.981,2.51+j*4.156,.796,3.23,0xa9b5bd)
   }
   b.box(0,4.49,.149,w+.273,.557,.448,granite)
   b.box(0,4.84,.175,w+.361,.102,.511,0xc29576,0,1)
   cornice(b,w+.387,hallTop-.145,sand)
 }
}
function basal(E,M,a,L,id,main){
 const shop=id===106&&main,gran=id===42?granite:0xa37e69
 if(L<.02)return
 a.box(0,1.867,-.178,L+.02,5.26,.356,gran)
 a.box(0,.186,.051,L,.387,.225,0x7c6057,0,1)
 a.block(0,-.108,L,.487,5.27,-.75)
 dressed(E,a,0,2.328,.023,L,4.21,shop?0x795851:gran)
 let n=Math.floor((L+.52)/(shop?4.62:4.09))
 if(L<2.4)return
 for(let i=0;i<n;i++){
    let u=L*((i+.5)/n-.5)
    windowUnit(a,M,u,shop?2.137:2.296,Math.min(L/n*.68,shop?3.69:2.061),shop?3.52:2.644,0xaeb9b7)
 }
}
export function hallWall(E,M,e,door,id,h){
 shapes(E)
 const {a,length:L,ang}=e,main=door.edge===e,boya=id===42,wall=boya?sand:cream
 const east=boya&&ang>1.41&&ang<1.586
 const left=-L*.5,right=L*.5
 if(main){
    const d=door.offset
    basal(E,M,a.sub(.5*(left+d-4.35),0),d-4.35-left,id,true)
    basal(E,M,a.sub(.5*(right+d+4.35),0),right-d-4.35,id,true)
 }else basal(E,M,a,L,id,false)
 a.box(0,(h+4.32)/2,-.186,L+.036,h-4.26,.364,wall)
 a.block(0,-.117,L,.532,h-4.32,4.32)
 dressed(E,a,0,(h+4.19)/2,.011,L,h-4.81,wall,'brick')
 a.box(0,4.475,0,L+.261,.453,.417,0xa57867)
 a.box(0,4.79,.065,L+.35,.167,.527,0xbd9b79,0,1)
 cornice(a,L,h,wall)
 if(east||(!boya&&main)){
   const first=east?left+11.493:door.offset+10.587
   const spot=right-3.689
   const last=spot-10.356
   if(east)for(let u of [left+2.5,left+6.36])lightWell(a,M,u,1.505,h,false)
   const n=east?6:8
   for(let i=0;i<n;i++)lightWell(a,M,first+i*(last-first)/(n-1),1.946,h)
   for(let y of [6.653,10.77])lattice(a,spot-6.515,y,4.176)
   tower(E,M,a,spot,h)
 }else if(L>2.9){
   const n=Math.max(1,Math.round(L/4.536))
   for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*L
      if(main&&Math.abs(u-door.offset)<6.48)continue
      if(boya&&ang<-3.01&&u<left+7.3)continue
      lightWell(a,M,u,Math.min(2.04,L/n*.536),h)
   }
 }
}


function exhaust(a,h,north){
  const b=north?a.sub(10.6,-30.56):a.sub(-1.02,-16.25,-.055)
  const w=north?17.34:37.34,count=north?2:5
  b.box(.04,h-.027,-.4,w+1.3,.274,count*3.764+3.48,0x898784)
  for(let r=0;r<count;r++){
     let d=r*3.764-(count-1)*1.882
     const x=north?-1.068:(r%2?1.02:-.936),L=w-5.33
     b.box(x,h+.64,d,L,1.112,1.232,0xb9bbb6)
     b.box(x,h+1.209,d,L,.108,1.245,0xe3e4da,0,1)
     let n=Math.round(L/2.11)
     for(let k=0;k<=n;k++){
        const u=x+(k/n-.5)*L
        b.box(u,h+.671,d,.115,1.24,1.354,k%2===0?0x846e5b:0x848c90,0,1)
     }
     roofAir(b,x-L*.5-1.31,d,h-.012,1)
     b.box(x+L/2-.4,h+.818,d,1.131,1.69,1.523,0xb9c7c3)
     if(!north&&r%2===0)roofAir(b,L/2-6.91,d+1.7,h,2)
  }
  b.box(w/2,h+.496,0,1.225,.98,count*3.96,0xcbd2d1)
  for(let s of side)b.box(w/2,h+.392,s*(count*1.98),2.439,.972,1.179,0xcbd2d1)
  if(north){
     roofAir(a,-2.25,-29,h,2)
     a.box(-7.08,h+.726,-28.44,6.25,1.83,6.58,0xd6b897)
     a.box(-7.08,h+1.676,-28.44,6.47,.155,6.76,0xae8e7a)
  }else{
     a.box(15.98,h+.966,-3.921,5.894,2.19,5.74,0xe4c496)
     a.box(15.98,h+2.168,-3.921,6.164,.25,6.046,0x796454)
     for(let x of [-22,-2,9,20])for(let z of [-29,-36,-43])
       a.shape('post',x,h+.221,z,.123,.631,.123,0xada296,0,0,0,1)
     for(let z of [-34.27,-43.04])a.box(0,h-.059,z,31,.158,.066,0x857574,0,1)
  }
}
function courtGate(E,M,a,h){
 // A deep entry arch with a real opening, set towards the track.
 const r=4.01,cy=4.29
 for(let s of side){
   let b=a.sub(s*6.04,1.784)
   b.box(0,6.87,0,4.27,13.76,4.04,cream)
   b.block(0,0,4.25,4.093,13.81)
   b.box(-s*1.481,4.96,2.068,.535,9.858,.575,bright)
   b.box(s*1.751,4.863,2.06,.598,9.79,.629,bright)
   b.box(0,1.082,2.044,4.266,2.16,.256,0xd8b38b)
   b.box(0,9.35,2.136,4.573,.345,.791,0xf0d29e)
   b.box(0,11.276,2.041,1.446,2.231,.456,sand)
   b.panel(0,11.276,2.273,1.22,1.995,0,M.facade('atrium'),.25,.25)
   dressed(E,b,0,5.535,2.034,2.688,6.512,cream,'ashlar')
 }
 a.box(0,11.39,1.481,9.607,6.498,4.593,cream)
 a.box(0,12.1,1.885,8.491,4.04,4.859,0xf2d9ac)
 a.box(0,11.52,4.339,7.76,2.636,.138,0x4c8d89)
 for(let i=-4;i<=4;i++)a.box(i*.84,11.52,4.43,.081,2.647,.081,0xa3ccbe,0,1)
 for(let y of [10.37,11.655,12.712])a.box(0,y,4.43,7.82,.091,.088,0xb6d7c7,0,1)
 cornice(a.sub(0,4.27),16.41,h+.987,cream)
 a.box(0,h+.481,.977,16.214,.591,6.923,0xe8d2b2)
 a.box(0,h+.812,.888,15.873,.156,6.732,0xa79887)
 for(let s of side)a.box(7.721*s,h+1.084,.808,.342,.724,6.94,0xe0c6a7)
 a.box(0,h+1.083,-2.523,15.817,.721,.349,0xe0c6a7)
 a.shape('hallFan',0,cy,.494,r,r,.368,0x314856)
 a.shape('hallArc',0,cy,2.088,r+.425,r+.281,3.817,0xeed2a5)
 a.shape('hallLip',0,cy,4.052,r+.556,r+.423,.182,0xc19e72)
 // Shape the masonry above the intrados instead of capping it with a rectangle.
 for(let k=0;k<22;k++){
    const x=((k+.5)/22-.5)*r*2
    let y=cy+Math.sqrt(Math.max(0,(r+.072)**2-x*x))
    a.box(x,(y+9.14)/2,1.829,r/11+.01,9.14-y,3.821,cream)
 }
 for(let k=1;k<8;k++)a.line(0,cy,.79,r*Math.cos(pi*k/8),cy+r*Math.sin(pi*k/8),.79,.059,iron,1)
 a.box(0,cy,.793,r*2,.174,.197,iron)
 a.block(0,2,8.96,4.05,10.51,4.345)
 a.sign('北 苑 食 堂',0,9.352,4.073,5.638,.873,0,'#323f3d','#f5dbad')
 for(let i=0;i<2;i++){
   const u=11.126+i*4.237
   a.shape('box',u,5.02,.891,3.803,.125,1.808,0x24b4c1,0,.391)
   a.box(u,4.58,1.719,3.817,.308,.093,0x1389a0)
 }
 // The long pale awning and the steel braces are separate meshes.
 a.shape('box',22.366,3.908,1.551,28.77,.108,3.293,0xdddcd6,0,.165)
 a.box(22.366,3.511,3.154,28.761,.314,.084,0xcac6b7)
 for(let j=0;j<97;j++)a.shape('box',8.09+j*.298,3.965,1.551,.024,.044,3.25,0xa5adac,0,.165,0,1)
 for(let j=0;j<8;j++){
    const u=8.13+j*4.031
    a.line(u,2.968,.22,u,3.598,2.795,.061,iron,1)
    a.line(u,4.091,.22,u,3.565,3.059,.05,iron,1)
 }
 // Short arcades beside the track.
 for(let k=0;k<2;k++){
    let x=-9.664-k*3.361
    a.shape('hallArc',x,2.774,2.82,1.682,1.291,.665,granite)
    a.box(x-1.557,1.44,2.84,.453,2.85,.697,granite)
    a.block(x-1.557,2.84,.49,.732,3.006)
 }
 a.box(-11.39,4.248,1.559,6.853,.842,3.423,granite)
 a.box(-11.39,4.711,1.559,6.993,.116,3.527,bright)
}
function eastService(E,M,a){
  // Along the low side at the foot of the stair: a small brick shed, a red
  // pitched shelter for the service yard and the screened bin bays.
  const b=E.anchored(349.4,-17.97,.044,deck.liberal)
  b.box(0,1.442,0,2.65,2.884,6.477,0xa56a52)
  b.block(0,0,2.65,6.477,2.91)
  const c=b.sub(1.353,0,pi/2)
  dressed(E,c,0,1.414,0,6.466,2.77,0xb66e50,'brick')
  for(let x of [-2,0,2])windowUnit(c,M,x,1.94,.674,.524)
  for(let s of side)b.shape('box',s*.769,3.049,0,1.7,.16,6.88,0xa54e44,0,0,-s*.297)
  b.box(0,3.322,0,.208,.17,7,0xcd725d)
  const d=E.anchored(350.999,-12.77,0,deck.liberal)
  d.shape('box',0,2.947,0,1.693,.131,13.13,0xad3341,0,0,-.063)
  for(let i=0;i<36;i++)d.box(0,3.014,.37*(i-17.5),1.666,.028,.047,0xcd545e,0,1)
  for(let z of [6.398,3.29,0,-3.29,-6.398])for(let s of side){
    d.box(.713*s,1.47,z,.077,2.945,.077,0x61414a,0,1)
    d.block(.713*s,z,.101,.101,3.1,0,0,'post')
  }
  for(let j=0;j<6;j++){
    const q=E.anchored(349.664,-23.232-j*1.055,pi/2,deck.liberal)
    q.box(0,.64,0,.888,1.173,.881,j%3===2?0x36635b:0x4e515b,0,1)
    q.box(0,1.27,0,.932,.116,.938,0x37393e,0,1)
  }
  E.block(349.664,-25.869,.997,6.348,1.348,0,0,'bench')
  loggia(a,M)
}
function loggia(a,M){
 // The small projecting open loggia on the end facing Wenrun.
 for(let y of [4.344,8.677]){
    a.box(0,y,2.141,10.357,.519,4.57,granite)
    a.box(0,y+.288,2.141,10.562,.096,4.663,0xcca482,0,1)
    a.block(0,2.14,10.371,4.576,.612,y-.259)
 }
 for(let s of side){
    a.box(s*4.746,4.39,3.929,.803,8.79,.813,granite)
    a.block(s*4.746,3.929,.803,.813,8.91)
    a.box(s*4.742,4.26,2.11,.514,.463,4.053,granite)
 }
 a.box(0,5.023,4.119,9.202,.926,.453,0xb18a79)
 a.box(0,5.554,4.119,9.305,.17,.503,bright,0,1)
 a.sign('博 雅 餐 厅',0,4.448,4.535,6.16,.935,0,'#ffdf94','#71433e')
 for(let x of [-3.11,-1.132,1.132,3.11])windowUnit(a,M,x,6.712,1.536,2.436)
}
export function finishHalls(E,M,G,id,door,h){
 const {a}=door
 exhaust(a,h,id===106)
 if(id===106){
   courtGate(E,M,a,h)
   tableCourt(E,M,G,a)
 }else{
   eastService(E,M,a)
   gardenWalk(E,M,G)
 }
}
