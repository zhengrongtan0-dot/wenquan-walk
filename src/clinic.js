// Clinic at the uphill end of the steps. The original digitisation describes
// the whole court. Only the back range has an upper floor in the panorama.
import {clinicYaw,clinicCorner,clinicWings,outpatient,stairCut as S} from './arts-plan.js'
import {pi} from './engine.js'
import {dressed} from './stonework.js'
import {deck} from './levels.js'
import {car} from './parking.js'
const sides=[-1,1],red=0xb45945,brick=0xb95c49,chestnut=0x643f36,stone=0xc3bfaf,
 white=0xf1f2e8,black=0x39494c,green=0x097667,post=0xc1c4b7
function windows(E,M,a,x,L,base,count,low){
 const pitch=L/count,ww=Math.min(pitch*.61,low?1.62:2.44),height=low?2.17:2.38
 for(let j=0;j<count;j++){
    const k=x+(j+.5)*pitch-L/2,b=a.sub(k,.028,0,base),y=2.04
    b.box(0,y,.024,ww+.35,height+.35,.159,chestnut)
    b.box(0,y,.097,ww+.22,height+.22,.075,0x8a5545)
    b.box(0,y,.147,ww,height,.073,0x264a4e)
    b.panel(0,y,.186,ww-.12,height-.13,0,M.facade('atrium'),.25,.25,false,1,0xc0e6da)
    for(const s of sides)b.box(s*(ww*.5-.058),y,.201,.108,height,.12,0x313839,0,1)
    b.box(0,y+.453,.22,ww,.087,.127,0x393430,0,1)
    b.box(0,y,.22,.088,height,.125,0x483d37,0,1)
    b.box(0,y-height/2-.106,.18,ww+.39,.16,.385,stone,0,1)
    b.box(0,y+height/2+.023,.133,ww+.43,.214,.31,0x904438,0,1)
 }
}
function facade(E,M,a,L,h,lobby,one){
 function lower(x,w){
    if(w<.07)return
    let b=a.sub(x,0)
    const k=one?h:4.56
    b.box(0,k/2,-.135,w,k,.27,red)
    b.block(0,-.108,w,.31,k)
    dressed(E,b,0,k/2,.008,w,k,brick,'brick')
    b.box(0,.217,.021,w,.443,.106,0x795f53)
    if(w>=3.2)windows(E,M,b,0,w-.24,0,Math.max(1,Math.round((w-.24)/(one?3.72:4.52))),true)
 }
 if(lobby){
    const a=L/2+lobby.offset-4.35,b=L/2-lobby.offset-4.35
    lower((a-L)/2,a);lower((L-b)/2,b)
 }else lower(0,L)
 if(!one){
    a.box(0,(h+4.5)/2,-.151,L,h-4.5,.302,red)
    a.block(0,-.101,L,.33,h-4.5,4.5)
    dressed(E,a,0,(h+4.5)/2,.009,L,h-4.5,brick,'brick')
    a.box(0,4.52,.058,L+.075,.095,.18,0x934338)
    windows(E,M,a,0,L-.87,4.33,Math.max(1,Math.round(L/5.25)),false)
 }
 a.box(0,h-.39,-.125,L+.096,.684,.457,one?0xc2b3a9:0x954e43)
 a.box(0,h-.15,-.039,L+.285,.174,.437,one?0xdbd7c9:0x634239)
 a.box(0,h-.024,-.123,L+.452,.118,.63,one?0xe4e4db:0x49362e)
 if(one){
    // Very light metal roof-edge guard seen in the uphill panorama.
    for(let s of [.328,.62])a.box(0,h+s,-.17,L,.038,.034,black,0,1)
    const count=Math.round(L/1.75)
    for(let i=0;i<=count;i++)a.box((i/count-.5)*(L-.16),h+.32,-.17,.048,.68,.047,black,0,1)
 }else{
    a.box(-L*.5+.098,h/2,-.05,.19,h,.26,0x9e5042)
    a.shape('post',L/2-.494,h*.48,.147,.086,h*.905,.086,0xb6b1a1,0,0,0,1)
    for(let i=1;i<6;i++)a.box(L/2-.494,i*1.48,.136,.21,.074,.228,chestnut,0,1)
 }
}
export function clinicWall(E,M,e,door,h){
 facade(E,M,e.a,e.length,h,e===door?.edge?door:null,false)
}
function ward(E,M,b,[u0,u1,v0,v1],index){
 const w=u1-u0,d=v1-v0,u=(u0+u1)/2,v=(v0+v1)/2,h=4.94,
 a=b.sub(u,v),[x,z]=a.at(0,0)
 a.box(0,h-.296,0,w-.23,.33,d-.23,0xa7a8a4)
 a.block(0,0,w,d,h)
 for(let j=0;j<4;j++)facade(E,M,a.sub(0,0,j*pi/2).sub(0,j%2?w/2:d/2),j%2?d:w,h,null,true)
 const points=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(q=>b.at(...q))
 const name=['校医院北厢','校医院北翼','校医院南厢','校医院南翼','校医院后附房'][index]
 E.plans.push({x,z,w,d,points,modelHeight:h+.66,nFloors:1,kind:'wing',name,color:'#c58872',yaw:clinicYaw})
 for(let i=0;i<Math.floor(d/4);i++)a.box(0,h-.086,-d/2+2.21+i*4,w-.6,.113,.097,0x979792,0,1)
}
function gate(E,a){
 // Local z points towards the stairs. No board across the walking opening.
 for(let s of sides){
   let x=s*3.19
   a.box(x,2.11,0,.76,4.19,.78,white)
   a.box(x,.35,0,.84,.69,.86,stone)
   a.block(x,0,.81,.87,4.58)
   for(let j=0;j<6;j++)a.box(x,1.15+j*.446,.396,.76,.017,.024,0xb9c4bd,0,2)
   // Folding gate leaves, pinned in the open position.
   const wing=a.sub(s*2.781,0,-s*.99).sub(-s*1.31,0)
   for(let i=0;i<=16;i++)wing.box((i-8)*.161,1.08,0,.038,1.91,.047,black,0,1)
   for(let y of [.21,.37,1.58,1.81])wing.box(0,y,0,2.68,.064,.089,black)
   wing.block(0,0,2.68,.122,1.96,0,0,'fence')
   wing.box(-s*1.26,1.05,0,.108,1.92,.106,black)
   a.box(x,2.294,.414,.366,.707,.087,0x1d685d,0,1)
 }
 a.box(0,4.24,0,8.73,.968,1.005,white)
 a.box(0,4.772,0,8.86,.132,1.14,0x9ea6a0)
 a.box(0,3.751,0,8.757,.123,1.042,0xc8c3b9)
 a.block(0,0,8.67,1.04,1.115,3.66)
 a.sign('新疆师范大学医院',0,4.271,.52,6.72,.853,0,'#006a5c',null,{script:true})
 a.sign('新疆师范大学医院',0,4.271,-.52,6.72,.853,pi,'#006a5c',null,{script:true})
 for(let i=-1;i<=1;i++)a.shape('disk',i*2,3.68,0,.119,.061,.119,white,0,0,0,2,'glow')
}
export function clinicCourt(E,M,G,door,h){
 const a=E.anchored(...clinicCorner,clinicYaw,deck.clinic),b=door.a
 for(let i=0;i<clinicWings.length;i++)ward(E,M,a,clinicWings[i],i)
 b.box(0,4.314,1.5,10.41,.28,3.287,white)
 b.box(0,4.768,2.94,10.47,1.019,.415,white)
 b.box(0,5.311,2.923,10.52,.092,.485,stone)
 b.block(0,1.476,10.44,3.3,1.28,4.12)
 b.sign('门  诊  部',0,4.742,3.16,4.91,.946,0,'#006554',null)
 for(let s of sides){
   b.box(s*4.51,2.12,2.68,.57,4.24,.57,white)
   b.box(s*4.51,.39,2.68,.67,.79,.68,stone)
   b.block(s*4.51,2.68,.58,.58,4.36)
   b.box(s*3.719,4.764,3.178,.79,.248,.083,green)
   b.box(s*3.719,4.764,3.176,.246,.79,.083,green)
   for(let x=0;x<3;x++)b.shape('disk',s*(.68+x*1.465),4.14,2.35,.086,.038,.086,white,0,0,0,1,'glow')
   for(let j=0;j<2;j++){
      const x=s*(3.28+j*.73)
      b.box(x,1.857,1.67,.197,3.65,.197,white,0,1)
   }
 }
 gate(E,a.sub(-.07,S.v,-pi/2))
 G.square(...outpatient(10.86,26.7),9.73,38.59,M.paving,clinicYaw,.031,5.43)
 for(let sign of sides){
    let v=26.7+sign*10.63
    G.square(...a.at(10.92,v),5.57,11.84,M.field,clinicYaw,.046)
    for(let j=0;j<4;j++){
       const z=v+(j-1.5)*2.41
       G.tree(...a.at(10.21,z),5.46+Math.sin(j)*.64,j%2?'spire':'courtyard','green')
    }
    G.bench(...a.at(13.95,v),clinicYaw-pi/2)
    for(let q of [-1,1])a.box(10.76,.129,v+q*5.972,5.96,.209,.168,stone,0,1)
    for(let q of [-1,1])a.box(10.76+q*2.961,.129,v,.139,.208,12.01,stone,0,1)
 }
 // Rooftop services. The hospital is set back behind two single-storey wings.
 for(let v of [4.11,6.52,8.93,11.34]){
    a.box(20.21,h+.077,v,1.53,.398,2.06,0x646462)
    a.shape('box',20.21,h+.669,v,1.986,.103,2.176,0x42596a,0,0,.413,1)
    a.line(21.073,h+1.191,v-.931,21.073,h+1.191,v+.931,.169,0xe2ded2,1)
    for(let j=-3;j<=3;j++)a.shape('box',20.212,h+.723,v+j*.277,1.946,.021,.028,stone,0,0,.413,2)
 }
 a.box(20.8,h+.253,41.66,1.58,.741,2.37,0x8d9089,0,1)
 a.box(20.8,h+.681,41.66,1.74,.137,2.52,stone,0,1)
}
function slopeStairs(E,M){
 const a=E.anchored(...clinicCorner,clinicYaw,deck.liberal)
 const rise=deck.clinic-deck.liberal,w=S.width,grey=0xc5c4ba
 // Include the supporting cheek walls on both sides of the cut, without a
 // transparent wedge below the nose of the last step.
 for(let i=0;i<S.count;i++){
    const x=S.low+(i+.5)*S.step,y=(i+1)*S.rise
    a.box(x,y-.14,S.v,S.step+.012,.36,w+.012,grey)
    a.box(x-.14,y-.021,S.v,.05,.088,w,0xaaa99e,0,1)
    for(let s of sides){
       a.box(x,y+.005,S.v+s*(w+.245)/2,S.step+.025,.347,.253,0x888881)
       a.box(x,y+.174,S.v+s*(w+.245)/2,S.step+.025,.099,.286,0xbab7ad)
       a.box(x,y-1.628,S.v+s*(w+.29)/2,S.step+.021,3.33,.223,0xafa597)
    }
    if(i%4===0)for(let s of [-1,0,1]){
       const v=S.v+s*(w/2+.091)
       a.shape('post',x,y+.463,v,.044,.995,.044,black,0,0,0,1,'metal')
       a.box(x,y+.094,v,.132,.179,.132,0x677167,0,1)
       a.block(x,v,.135,.165,1.07,y-.03,0,'fence')
    }
 }
 for(let s of [-1,0,1]){
    const z=S.v+s*(w/2+.091)
    for(let k of [.426,.673,1.047]){
       a.line(S.low,k+.083,z,S.high,k+rise+.083,z,k>1?.054:.029,black,1)
       a.line(S.low-.56,k+.083,z,S.low,k+.083,z,k>1?.054:.029,black,1)
       a.line(S.high,k+rise+.083,z,S.high+.56,k+rise+.083,z,k>1?.054:.029,black,1)
    }
    for(let [x,y] of [[S.low-.56,0],[S.high+.56,rise],[S.high-.19,rise-.02]]){
       a.shape('post',x,y+.596,z,.047,1.136,.047,black,0,0,0,1,'metal')
    }
    for(let j=0;j<S.count;j+=2){
       a.block(S.low+S.step*(j+1),z,.639,.106,1.252,S.rise*j,0,'fence')
    }
    for(let k of [-1,1])a.block(k===1?S.high+.336:S.low-.336,z,.672,.116,1.177,k===1?rise:0,0,'fence')
 }
 // Also register the stone treads with the fine grass exclusion mask.
 for(let i=0;i<S.count;i++){
    const k=S.low+S.step*(i+.5)
    a.panel(k,(i+1)*S.rise+.045,S.v,S.step,w,0,M.step,S.step/4,w/6,true,1,0xe5e5df)
 }
 // The paving at each landing is kept at the true level of that landing.
 a.panel(S.low-.665,.048,S.v,1.36,w+.6,0,M.step,.37,.98,true)
 a.panel(S.high+1.179,rise+.044,S.v,2.415,w+.61,0,M.step,.42,.953,true)
 const [x,z]=outpatient(S.low,S.v),[u,v]=outpatient(S.high,S.v)
 E.roads.push([x,z,u,v,w,'stairs'])
}
function pergola(E,M,G,a,u,start,end){
 const v=(start+end)/2,L=end-start,width=2.51,n=Math.ceil(L/2.692),cream=0xe2dfc9
 a.box(u,-.073,v,width+.44,.24,L+.23,stone)
 a.panel(u,.054,v,width+.28,L+.19,0,M.paving,.83,L/3.47,true,0,0xd9958c)
 for(let s of sides){
    const q=u+s*width/2
    for(let i=0;i<=n;i++){
       const k=start+L*i/n
       a.box(q,1.401,k,.124,2.81,.124,cream)
       a.box(q,.24,k,.238,.442,.239,0x8a897d)
       a.block(q,k,.154,.154,2.845,0,0,'post')
       if(s===1){
          a.box(u,2.72,k,width+.4,.134,.142,cream)
          for(let side of sides)a.line(u+side*width/2,2.26,k,u+side*(width/2-.48),2.674,k,.071,post,1,'box')
       }
    }
    a.box(q,2.785,v,.129,.179,L+.61,cream)
 }
 const k=Math.round(L/.338)
 for(let i=0;i<k;i++){
    a.box(u,2.891,start+(i+.5)*L/k,width+.86,.082,.087,0xe8dcb5,0,1)
 }
 for(let i=-4;i<=4;i++)a.box(u+i*.219,2.965,v,.034,.031,L+.53,0xe8d482,0,1)
 for(let s of sides)G.bench(...a.at(u-.684,v+s*L*.253),clinicYaw+pi/2)
}
function notice(E,M,a,u,v){
 const b=a.sub(u,v,pi/2)
 b.box(0,1.53,0,3.09,1.52,.207,0x587f73)
 for(let s of sides){
    b.box(s*1.349,.51,0,.102,1,.132,black)
    b.box(s*.664,1.381,.14,1.279,1.021,.045,0xe0ecdd,0,1)
    b.box(s*.664,1.682,.179,1.083,.094,.017,0x499488,0,2)
    for(let j=0;j<6;j++)b.box(s*.664,1.524-j*.092,.176,1.09,.024,.031,0x788788,0,2)
 }
 b.box(0,2.361,0,3.43,.122,.78,0x435750)
 b.sign('健康宣传栏',0,2.086,.119,1.633,.279,0,'#e9eee3',null)
 b.block(0,0,3.137,.32,2.42,0,0,'fence')
}
export function clinicSteps(E,M,G){
 const a=E.anchored(...clinicCorner,clinicYaw,deck.clinic)
 slopeStairs(E,M)
 a.panel(-5.057,.038,21.15,9.01,42.38,0,M.asphalt,1.55,7.16,true)
 for(let v=2.36;v<=39.83;v+=4.07)a.panel(-6.68,.046,v,.116,2.049,0,M.paint,1,1,true,1,0xfaf7f3)
 a.panel(-9.558,.048,21.29,.09,42.33,0,M.paint,1,1,true,1,0xe0dccc)
 for(let [base,count] of [[5.56,5],[31.22,3]]){
    for(let i=0;i<=count;i++){
      const v=base+3.03*i
      a.panel(-2.95,.047,v,.097,4.982,clinicTilt,M.paint,1,1,true,1,white)
      if(i===count||i===2&&base<10||i===1&&base>30)continue
      car(E,...a.at(-3.042,v+1.54),clinicYaw+clinicTilt+(i%2?pi:0),base<10?i:9-i)
    }
 }
 for(let [v,count,delta] of [[23.4,4,.881],[29.9,3,1.071]]){
    for(let i=0;i<count;i++)a.shape('post',-.79,.382,v+(i-(count-1)*.5)*delta,.115,.744,.115,0x878f8b,0,0,0,1,'metal')
 }
 pergola(E,M,G,a,-11.258,13.69,23.83)
 pergola(E,M,G,a,-11.198,29.66,35.68)
 notice(E,M,a,-10.65,38.34)
 G.square(...outpatient(2.71,26.7),10.84,7.421,M.walk,clinicYaw,.052,5.243)
 for(let v of [2.71,21.283,32.11,41.54]){
    const [x,z]=a.at(-.962,v)
    a.box(-.962,.073,v,1.35,.13,1.45,0x695841)
    G.tree(x,z,4.673+Math.cos(v)*.589,'courtyard','green')
 }
 G.guidepost(...a.at(-9.952,22.764),'门诊大厅','文科楼')
}
const clinicTilt=-1.135
