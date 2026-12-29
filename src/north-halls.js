import {pi,randomizer} from './engine.js'
import {highConnections,upperSky,hallSky,galleryLink,galleryWidth} from './hall-plan.js'
import {ridgeLane,H} from './campus-grade.js'
import {dressed} from './stonework.js'
import {roofAir,windowTrim} from './facade-trim.js'
import {car} from './parking.js'
const both=[-1,1],frame=0xe2e7df,trim=0xf2e1ca,ivory=0xe1d5c4,glass=0x325368,inner=0x2f3a41,weathering=0x92786b
// A circular segment in section, with independently modelled ribs and glazing
// bars. The activity hall has a deep arch. The library rooflight is low.
function glassBarrel(a,{x,z,angle,span,length:L,rise,y},bays){
 const b=a.sub(x,z,angle),half=span/2,R=(half*half+rise*rise)/(2*rise),sweep=Math.asin(half/R)
 const N=16,at=i=>(2*i/N-1)*sweep,point=i=>[R*Math.sin(at(i)),R*(Math.cos(at(i))-1)+rise+y]
 if(y!==upperSky.y){
   b.box(0,y-.136,0,span+.49,.42,L+.44,weathering)
   b.box(0,y+.045,0,span+.31,.127,L+.34,inner)
 }
 for(let i=0;i<N;i++){
    const [x0,y0]=point(i),[x1,y1]=point(i+1),X=(x0+x1)*.5,Y=(y0+y1)*.5
    let r=Math.atan2(y1-y0,x1-x0),w=Math.hypot(y1-y0,x1-x0)
    // Dark reflection on both shoulders, pale sky at the crown.
    b.shape('box',X,Y,0,w+.025,.103,L,[0x294552,0x344c62,0x415769,0x425c6c,0x547489,0x577489,0x64839a,0x738e9d][Math.min(i,N-1-i)],0,0,r)
    b.box(x0,y0+.048,0,.073,.072,L+.1,0xa7bec9)
    for(let k=0;k<=bays;k++){
       const main=k%4===0||k===bays
       b.shape('box',X,Y+(main?.116:.07),L*(k/bays-.5),w+.04,main?.206:.063,main?.24:.061,main?frame:0x9eb1be,0,0,r,main?0:1)
    }
    for(let s of both){
       b.box(X,(y+Y)/2,s*L/2,x1-x0+.042,Y-y,.093,glass)
       b.box(x0,(y+y0+.01)/2,s*(L/2+.071),.063,Math.max(.07,y0-y),.08,inner,0,1)
    }
 }
 for(let s of both){
    b.box(s*half,y+.115,0,.252,.328,L+.39,frame)
    b.box(0,y+.134,s*L/2,span,.193,.228,0xc7d6dc)
    for(let u=.993;u<rise-.72;u+=.95){
       b.box(0,y+u,s*(L/2+.069),2*Math.sqrt(R*R-(R-rise+u)**2),.085,.112,inner,0,1)
    }
 }
}
export function activityWall(E,M,e,door,h){
 const {a,length:L}=e,main=e===door.edge
 function lower(x,w){
   if(w<.02)return
   const b=a.sub(x,0),n=Math.max(1,Math.round(w/4.13))
   b.box(0,2.397,-.16,w+.055,4.794,.325,0xb5a28f)
   b.block(0,-.171,w,.441,4.822)
   dressed(E,b,0,2.33,.01,w,4.65,0xd1baa3,'ashlar',1)
   for(let j=0;j<n;j++){
      let q=(j+.5)*w/n-w/2,g=Math.min(2.778,w/n*.686)
      b.box(q,2.381,.05,g+.186,3.31,.177,0x897b70)
      b.panel(q,2.357,.15,g,3.046,0,M.facade('atrium'),.25,.25,false,0,0xdbe9de)
      b.box(q,.736,.173,g+.294,.179,.216,0xd0b8a3)
      b.box(q,3.307,.201,g,.118,.114,inner,0,1)
      for(let s of both)b.box(q+s*g/6,2.381,.181,.065,3.065,.095,inner,0,1)
   }
   b.box(0,.194,.011,w+.06,.401,.219,0x867765)
 }
 if(main){
    const left=L*.5+door.offset-4.35,right=L*.5-door.offset-4.35
    lower((left-L)*.5,left);lower((L-right)*.5,right)
 }else lower(0,L)
 // A round-ended hall with tall windows and stout cream limestone piers.
 a.box(0,(4.45+h)*.5,-.202,L+.093,h-4.45,.414,ivory)
 a.block(0,-.223,L,.44,h-4.46,4.46)
 dressed(E,a,0,8.674,.012,L+.03,8.29,0xeee7dc)
 let count=Math.max(1,Math.round(L/4.26))
 for(let j=0;j<count;j++){
    const q=(j+.5)*L/count-L/2,w=L/count*.639
    a.box(q,8.181,.097,w+.267,4.747,.174,0x958579)
    a.panel(q,8.158,.19,w,4.478,0,M.facade('atrium'),.25,.26,false,0,0xb6c6d0,.25*j,0)
    for(let s of both){
       a.box(q+s*(w*.5+.227),8.23,.184,.315,5.197,.325,ivory)
       a.box(q+s*w*.167,8.166,.221,.083,4.46,.103,inner,0,1)
    }
    for(let y of [6.728,9.44])a.box(q,y,.236,w,.097,.106,inner,0,1)
    a.box(q,10.668,.231,w+.657,.226,.484,0xded1c3)
    a.box(q,5.895,.144,w+.55,.193,.364,0xc5b29e)
 }
 for(let [y,w,h,c] of [[4.66,.37,.34,weathering],[4.889,.61,.2,trim],[5.102,.396,.226,ivory],[11.291,.373,.386,0xdbd1c0],[11.84,.37,.71,0xbba695],[12.679,.511,1.109,0x897269],[13.285,.832,.178,0x5e534d]]){
    a.box(0,y,0,L+.16,h,w,c)
 }
 a.box(0,13.486,-.224,L+.17,.335,.471,0x665a54)
 a.box(0,13.657,-.227,L+.241,.113,.551,0xbfb9ad)
}
export function activityRoof(E){
 const a=E.anchored(0,0,0,H.science)
 glassBarrel(a,upperSky,36)
 const b=a.sub(upperSky.x,upperSky.z,upperSky.angle)
 for(let s of both){
    b.box(11.88*s,13.29,2,10.96,.116,85,0x564f49)
    for(let i=0;i<10;i++){
       const z=-34.88+i*7.684,t=b.sub(12.76*s,z,-pi/2)
       t.box(0,13.482,0,6.54,.344,3.213,0x635e55)
       roofAir(t,0,0,13.658,i%3===0?3:2)
       for(let j=0;j<2;j++)t.box(0,13.818,s*(1.28+.27*j),7.68,.162,.155,0xdacaba,0,1)
    }
    for(let j=0;j<14;j++)b.box(11.66*s,13.382,(j-6.61)*5.653,10.59,.091,.093,0x79756d,0,1)
 }
}


// Repeat the broad frame and recessed band on the back of the tower.
// The arc-shaped lower building hides the lower rows from the north road.
export function towerNorth(E,M,tower){
 const a=tower.sub(0,-17,pi)
 a.box(0,29.72,.09,39.6,32.95,.113,0xe4c4a2)
 a.panel(0,27.713,.159,34.17,26.93,0,M.facade('tower'),2,1.75)
 windowTrim(a.sub(0,.167),34.17,14.248,26.93,8,7,'tower',true,(x,y)=>Math.abs(x)<3.33&&y>38.3)
 for(let s of both){
    a.box(s*18.17,28.398,.152,2.195,30.93,.396,inner)
    a.panel(s*17.875,28.236,.391,1.437,30.991,0,M.facade('atrium'),.25,2.25)
    a.box(s*20.46,30.413,.644,3.672,34.737,1.476,0xe6d3bc)
    a.box(s*18.577,29.1,.638,.283,33.91,1.42,0x9f7d62)
    dressed(E,a,s*20.469,30.438,1.406,3.592,34.72,0xeddac1)
 }
 a.box(0,43.927,.692,37.84,.42,1.327,0x675243)
 a.box(0,45.917,.647,44.55,3.536,1.538,0xe9d5b4)
 dressed(E,a,0,45.89,1.428,44.39,3.46,0xf4dec3)
 a.panel(0,42.491,.394,37,2.721,0,M.facade('atrium'),2.5,.25)
 a.box(0,42.314,.842,7.75,7.165,1.57,0xe3ceb5)
 a.panel(0,42.361,1.639,6.12,6.31,0,M.facade('atrium'),.501,.503)
 for(let i=-2;i<=2;i++)a.box(1.498*i,42.349,1.716,.112,6.417,.171,0x485051)
 a.box(0,38.731,.779,8.173,.305,2.299,trim)
 a.box(0,48.597,-15.428,.441,.74,35.2,0xab9684)
 a.box(0,49.034,-15.428,.507,.139,35.41,0xd5c9b9)
 for(let z of [-7.927,-24.212]){
    for(let s of both){
       const b=a.sub(s*6.47,z)
       b.box(0,48.564,0,12.65,.712,.506,0xbea593)
       b.box(0,48.947,0,12.65,.123,.594,0xe2cebc)
    }
 }
}
export function atrium(E,M,a,top){
 const rafter=a.sub(hallSky.x,hallSky.z)
 rafter.box(0,13.761,0,43.114,.574,41.845,0x57575a)
 glassBarrel(a,hallSky,16)
 for(let s of both){
    rafter.box(s*21.291,14.093,0,.637,.595,42.06,0xcdb7a4)
    rafter.box(0,14.089,s*20.647,43.04,.62,.63,0xe7cdaa)
    // Grouped plant wells at the square return of the fan, visible from above.
    for(let z of [-11.76,8.94]){
       let b=rafter.sub(s*15.678,z,pi/2)
       b.box(0,14.079,0,13.799,.191,8.253,0x34373b)
       for(let t of both){
          b.box(t*6.719,15.003,0,.391,1.909,8.661,0xb5967a)
          b.box(0,15.003,t*4.111,13.816,1.927,.449,0xcdb299)
          b.box(t*6.722,15.971,0,.553,.149,8.758,0xf0dac1)
          b.box(0,15.96,t*4.107,13.892,.138,.554,trim)
          roofAir(b,-2.73,1.98*t,14.171,3)
          roofAir(b,2.851,1.98*t,14.171,3)
       }
    }
    for(let j=0;j<4;j++)roofAir(a,4+s*(32+j*5.78),-34.2-j*1.764,top,2)
 }
 // The floor crosses over the road. Anchor the entire span to one datum so
 // grading beneath the bridge never tilts the parapet, the windows or collision.
 const [[x,z],[u,v]]=galleryLink,w=galleryWidth,length=Math.hypot(u-x,v-z)
 const X=(x+u)/2,Z=(z+v)/2,soffit=15.103
 let b=E.anchored(X,Z,pi/2,soffit)
 b.box(0,.207,0,length+.31,.417,w+.17,0x927b68)
 b.box(0,1.963,0,length,3.412,w-.36,0x384852)
 b.block(0,0,length,w+.36,4.19,0)
 b.box(0,3.844,0,length+.073,.384,w+.468,0x816653)
 b.box(0,4.077,0,length+.124,.106,w+.572,trim)
 b.box(0,4.138,0,length,.079,w-.148,0x646669)
 for(let s of both){
    const side=b.sub(0,s*w/2,s===1?0:pi)
    side.panel(0,2.071,0,length,2.942,0,M.facade('atrium'),3.5,.25,false,0,0xc9e2dd)
    for(let i=0;i<=14;i++){
       const g=i%7===0
       side.box((i/14-.5)*length,2.052,.082,g?.546:.087,3.571,g?.323:.117,g?ivory:0x504a43)
    }
    for(let j of [.584,2.597,3.547])side.box(0,j,.039,length,.156,.245,j>2&&j<3?inner:ivory)
    side.box(0,.271,.109,length,.536,.186,0xd8c4aa)
    side.box(0,.019,.081,length,.118,.302,0x968474,0,1)
    side.box(0,-.031,-.473,3.141,.033,.178,0xffedc7,0,1,'glow')
 }
 E.squares.push([X,Z,length,w,pi/2,'#c2b49b'])
}
// A change in paving and slanted stalls visible along the rear arc in the
// night photographs. Stop the sets at the end of the flat parts of the road.
export function curvedBays(E,M,G){
 for(let [x,z,angle,count] of [[45.44,-71.4,-.463,5],[-20.455,-141.36,pi/2,10]]){
    // +Z aims towards the facade. A walk and low hedge run between cars and wall.
    let a=E.area(x,z,angle)
    let w=3.023*count+3.1
    a.panel(0,.033,0,w,9.021,0,M.asphalt,w/5.2,1.6,true)
    a.panel(0,.034,5.547,w,2.121,0,M.walk,w/5.36,.4,true)
    E.squares.push([x,z,w,9.026,angle,'#baa999'])
    for(let j=0;j<=count;j++){
       const t=(j-count*.5)*3.023
       a.panel(t,.049,.534,.091,5.461,.403,M.paint,1,1,true,1,0xfbf5e9)
       if(j===count||j%3===1)continue
       const [u,v]=a.at(t+1.507,.439)
       if(E.contact(u,v,1.52,1.6,E.level(u,v)))continue
       car(E,u,v,pi+angle+.403,j+(x<0?1:0))
    }
    a.panel(0,.049,3.169,w,.088,0,M.paint,1,1,true,1,0xefede4)
    for(let i=0;i<Math.ceil(w/2.02);i++){
       a.box((i+.5)*w/Math.ceil(w/2.02)-w*.5,.146,4.446,w/Math.ceil(w/2.02)-.018,.291,.326,0xbaaf97,0,1)
    }
 }
}

// Keep the planted edge outside the road, and export the same access lines.
export function serviceDrives(E,M,G){
 G.square(92.845,-53.977,4.179,9.59,M.walk,.284,.036)
 G.road(90.12,-52.318,94.755,-53.672,7.92,'path')
 for(let [i,[name,width,path]] of highConnections.entries()){
    const lane=width>5
    for(let j=1;j<path.length;j++){
       const v=path[j-1],w=path[j]
       G.road(...v,...w,width,lane?'lane':'path')
       if(lane&&j!==1)E.decal(v[0],.026,v[1],width,width,M.junction)
    }
 }
 const r=randomizer(5801)
 for(let x of [-32.03,-14.116,33.689]){
    for(let j=0;j<10;j++){
       const z=-109.56-j*8.486
       if(x===-14.116&&j<7||x>20&&Math.abs(z+143)<11||x< -30&&(j===4||j===5))continue
       if(E.contact(x,z,1.69,2.887,E.level(x,z)))continue
       G.tree(x,z,5.135+r()*2.144,j%3===0?'spire':'courtyard','green')
    }
 }
 for(let [x,z] of [[-30.59,-115.811],[-30.71,-151.72],[-30.64,-186.16],[38.83,-123.81],[38.76,-159.21],[-15.69,-193.45],[33.89,-187.3]])G.lamp(x,z)
 // West and east terraces. Leave a continuous walking line by the main door.
 for(let [x,z,w,d] of [[-15.52,-141.89,3.16,33.5],[31.39,-143.05,8.281,23.98],[6.86,-98.913,41.1,1.32]])G.square(x,z,w,d,M.walk,0,.037)
 for(let z of [-123.38,-164.81])G.bench(33.18,z,pi/2)
 for(let i=-3;i<=3;i++)E.decal(44.55,.043,-143.34+i*.633,5.856,.281,M.paint,1,1,.012,0xf9f4e8,1)
 // Height-aware planting around the hairpin. Uneven verge, yellow flowers
 // and unpainted guard kerbs are taken from the ridge photographs.
 for(let j=1;j<ridgeLane.length;j++){
    const [x,z]=ridgeLane[j-1],[u,v]=ridgeLane[j],L=Math.hypot(u-x,v-z)
    const a=E.area((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z))
    const count=Math.ceil(L/1.02)
    for(let k=0;k<count;k++){
       const y=L*((k+.5)/count-.5)
       if(j>3&&j<16){
          a.box(3.144,.085,y,.172,.166,L/count-.014,0xb6b7b4,0,1)
          if(k%2===0)a.panel(0,.037,y,.098,Math.min(1.45,L/count*1.46),0,M.paint,1,1,true,1,0xf3f3e9)
       }
       for(let m=0;m<14;m++){
          const [X,Z]=a.at(3.36+r()*3.7,y+r()-.52)
          if(Z< -218||Z> -108&&X>20||X< -100||Z> -194&&X<27)continue
          const h=.19+r()*.52
          E.shape('grassTips',X,-.01,Z,.43+r()*.43,h,.43, m%3===0?0x81914a:0x678a39,10*r(),0,0,2,'grassTips')
          if(r()>.89){
             const b=E.area(X,Z,3*r())
             for(let l=-1;l<2;l++)b.shape('bloom',l*.169,h+.049+r()*.12,r()*.26,.063,.042,.063,l===0?0xffb231:0xffcc50,l,0,0,2)
          }
       }
    }
    if(j>=4&&j<=14){
       const [X,Z]=a.at(5.94,0)
       G.tree(X,Z,4.57+r()*3.25,j%3===0?'spire':'courtyard','green')
    }
 }
}

// Biology laboratory seen beyond the outdoor canteen tables. Upper windows
// form narrow pairs. AC positions are illustrative rather than a unit survey.
function condenser(a,x,y){
 const cover=0xdddcd4
 a.box(x,y,.389,.931,.644,.453,cover,0,1)
 a.box(x-.101,y,.628,.577,.515,.043,0x687674,0,2)
 a.box(x+.326,y+.115,.628,.132,.051,.035,0x5194a9,0,2)
 for(let p=-3;p<=3;p++)a.box(x-.101,y+p*.062,.663,.568,.026,.034,0xc9cecc,0,2)
 for(let s of both)a.line(x+.321*s,y-.347,.613,x+.321*s,y-.617,.077,.042,inner,2,'box')
 a.box(x,y-.336,.368,1.03,.076,.602,0x646264,0,1)
}
export function labWall(E,M,e,door,h){
 const {length:L,a}=e,flag=e===door.edge,roof=h-.396,brick=0xdac190
 function slots(y,x,L,number,H,level){
    if(L<1.09)return
    const pitch=L/number,top=level===4,g=top?.537:.62,w=Math.min(pitch*g,top?1.557:2.04)
    for(let j=0;j<number;j++){
       const q=x+(j+.5)*pitch-L/2
       if(flag&&Math.abs(q-door.offset)<4.8&&level>0)continue
       const b=a.sub(q,.032)
       b.box(0,y,.028,w+.21,H+.243,.136,top?0xbda17b:0x9f8463)
       b.box(0,y,.079,w+.082,H+.083,.081,0x443a32,0,1)
       b.panel(0,y,.135,w,H,0,M.facade('atrium'),.25,.25,false,0,0xc3d6dc,.25*(j%4),.25*(level%4))
       b.box(0,y-H/2-.083,.13,w+.341,.132,.232,top?0xf2dcae:0xb99e7a,0,1)
       b.box(0,y+.519,.172,w,.082,.076,inner,0,1)
       b.box(0,y,.171,.067,H,.08,inner,0,1)
       if(top){
         for(let s of both)b.box(s*(w/2+.132),y,.121,.17,H+.28,.231,0xf2d8a4,0,1)
         b.box(0,y+H/2+.098,.146,w+.407,.121,.346,0xf7dda8)
       }
       if((j*19+level*17+e.i*3)%11<3&&level>=1&&level<5)condenser(a,q+w*.351,y-H/2-.511)
    }
 }
 function wall(center,W){
    if(W<.055)return
    a.box(center,2.267,-.153,W+.041,4.535,.307,0xd6b987)
    a.block(center,-.119,W,.382,4.54)
    dressed(E,a,center,2.273,.019,W,4.457,brick)
    a.box(center,.451,.046,W,.911,.224,0xa1856e)
    if(W>2.96)slots(2.662,center,W-.81,Math.round(W/3.551),2.747,0)
 }
 if(flag){
    const l=L/2+door.offset-4.35,k=L/2-door.offset-4.35
    wall((l-L)/2,l);wall((L-k)/2,k)
 }else wall(0,L)
 a.box(0,(4.427+h)*.5,-.136,L+.058,h-4.427,.273,brick)
 a.block(0,-.148,L,.353,h-4.459,4.458)
 dressed(E,a,0,(h+4.414)/2,.018,L,h-4.5,0xddc69a)
 a.box(0,4.532,.082,L+.098,.163,.27,0xb39664,0,1)
 const body=L>27?L-5.024:L-1.06,columns=Math.max(1,Math.round(body/3.364))
 for(let k=0;k<3;k++)slots(6.401+k*3.86,0,body,columns,2.685,k+1)
 slots(18.396,0,body,Math.ceil(columns*1.366),2.812,4)
 for(let [base,t,d,c] of [[15.835,.141,.459,0x9e8762],[16.127,.454,.666,0x5d503e],[16.366,.113,.714,0xb29976],[20.404,.113,.387,0xbea06d],[20.69,.38,.372,0xdcc9a6],[21.036,.358,.677,0x685948],[21.242,.104,.804,0xd8bd99]]){
    a.box(0,base,.019,L+.184,t,d,c)
 }
 // Capped parapets and thin roof-edge balustrade.
 a.box(0,roof+.581,-.122,L+.086,.443,.411,0xbba071)
 if(L>13){
    for(let k=0;k<2;k++)a.box(0,h+.544+k*.394,-.208,L,.066,.07,0x3c494e,0,1)
    for(let j=0;j<=L/.83;j++)a.box(j*.83-L/2,h+.494,-.208,.036,.965,.049,0x404445,0,1)
 }
 if(L>25){
    for(let s of both){
       const x=s*(L*.5-1.03)
       a.shape('post',x,h*.501,.24,.078,h,.078,0xa48f70,0,0,0,1)
       for(let y=1;y<h;y+=3.41)a.box(x,y,.267,.24,.066,.229,0x625c53,0,2)
    }
 }
}
export function labRoof(E,M,G,h){
 const a=E.anchored(0,0,0,H.science)
 for(let [x,z,L,t] of [[-65.86,-167.69,54.15,.0266],[-77.37,-125.74,40.46,.011],[-84.64,-145.86,19.82,pi/2]]){
    const b=a.sub(x,z,t)
    for(let i=-1;i<=1;i++){
       b.box(0,h-.014,i*2.12,L,.326,.254,0x999083)
    }
    if(L>25){
       for(let s of both){
          b.box(s*(L*.5-4.63),h+1.268,-1.76,7.64,2.952,7.694,0xceb98e)
          b.box(s*(L*.5-4.63),h+2.764,-1.76,8.033,.243,8.02,0x524e48)
          for(let side of both){
             let c=b.sub(s*(L*.5-4.63),-1.76,side>0?0:pi)
             c.panel(0,h+1.407,3.862,4.571,1.476,0,M.facade('faculty'),.71,.25)
          }
          roofAir(b,s*6.714,3.91,h,3)
          roofAir(b,s*6.714,-4.33,h,2)
       }
    }
 }
 // Interior of the U-shaped yard seen from the east access lane.
 G.square(-57.81,-145.47,43.99,17.17,M.paving,0,.028)
 for(let z of [-151.83,-139.91])for(let x=-73;x<-41;x+=7.68){
    if(E.contact(x,z,1.083,3,E.level(x,z)))continue
    G.tree(x,z,5.27+Math.cos(x*.7)*1.215,'courtyard','green')
    a.box(x,.13,z,2.235,.231,2.26,0xc3b8a1)
    a.box(x,.251,z,1.967,.037,1.953,0x675342,0,1)
 }
 for(let z of [-149.29,-141.99])for(let x of [-68.37,-52.38])G.bench(x,z,z<-145?0:pi)
}
