import {pi,texture,randomizer} from './engine.js'
import {groundBase} from './land.js'

// Fill the gaps between the ends of the traced campus centerlines and the road context.
// Markings, street furniture and merchandise are scenic detail, not surveyed features.
function south(E,M,G,paint){
  E.groupAs('SouthGate')
  const line=(x,z,w,d,a=0,tint=0xfff6dc)=>E.decal(x,.061,z,w,d,paint,1,1,a,tint,1);
  const arrows=E.canvasMat('entry_arrows',()=>texture(256,512,(c,w,h)=>{
    c.fillStyle='#fff4df';c.beginPath()
    for(let [x,y] of [[115,501],[141,501],[141,197],[236,229],[128,12],[20,229],[115,197]])c.lineTo(x,y)
    c.closePath();c.fill()
  }),{alphaTest:.45})
  // The north kerb of Guanjing road follows the two sampled line segments at the campus entrance.
  const kerb=x=>574.41-(x+4.22)*(x< -4.22?.05933:.08023)
  for(let s of [-1,1]){
    let x=s*14.25,k=kerb(x);
    E.decal(x,.053,(k+547.7)*.5,7.331,k-546.9,M.asphalt,1.196,(k-546.9)/5.91)
    for(let t of [-1,1])line(x+t*3.44,(548+k-3.85)*.5,.108,k-551.85)
    const lane=s===1?1:-1;
    for(let z of [544.57,556.48,566.48])E.decal(x,.069,z,1.748,4.112,arrows,1,1,lane===1?0:pi)
    if(lane<0)line(x,k-1.33,6.98,.355,.071)
    // A full-width walk on the campus side of the boulevard. A shallow planted edge frames the sign at street level.
    E.decal(s*40.33,.038,571.377-s*2.91,46.83,4.81,M.walk,8,1,.069)
    E.decal(s*19.73,.041,558.8,3.46,25.26,M.walk,.586,4.21)
    E.decal(s*6.29,.054,568.15,8.85,5.19,M.walk,1.512,.866,.061)
    for(let j=0;j<7;j++){
      let cx=s*(23.33+j*6.47),z=kerb(cx)-6.76;
      if(j<5)G.tree(cx,z-1.541,5.71+(j%3)*.514,j%2?'spire':'broad','green')
      if(j%3===0)G.lamp(cx,z+.824)
      if(j%2===1)G.bench(cx,z+.905,.07)
    }
    for(let j=0;j<4;j++)G.bed(s*(25.5+6.52*j),551.42,5.34,2.18,[0xff6a58,0xfcb540,0xffcad1])
    for(let j=0;j<8;j++){
      let u=9.48*s;
      E.box(u,.071,548.54+j*2.347,.183,.105,2.317,0xccc3b3,0,1)
    }
  }
  E.decal(0,.057,569.326,8.036,10.961,M.walk,1.347,1.82,.066)
  // Paint the two linked pedestrian crossings and their paved refuge.
  E.decal(.715,.051,584.63,7.735,7.86,M.walk,1.28,1.32,.07)
  for(let i=-4;i<=4;i++){
    let v=i*.806;
    for(let d of [-6.6,6.6])E.decal(.727+(d+v)*.07,.109,584.63+d+v,5.891,.421,paint,1,1,.07,0xfff6e3,1)
  }
  E.decal(1.75,.053,598.43,7.49,6.479,M.walk,1.24,1.08,.071)
  for(let s of [-1,1])for(let j=0;j<35;j++){
    let x=s*(5.07+j*1.622),z=584.62-.06892*x;
    E.box(x,.3,z,1.646,.594,2.36,0x928071,.069,1);
    E.shape('leaf',x,.927,z,1.282,.728+(j%3)*.063,1.232,0x558246,j*.98,0,0,1)
  }
  // Interpretive curb cuts and fixtures, outside the digitised campus boundary.
  for(let s of [-1,1]){
    let x=s*5.133,z=kerb(x)-.69;
    E.shape('post',x,1.98,z,.088,3.89,.088,0x434d4c);
    let a=E.area(x,z,.07+s*pi/2);
    a.box(0,3.383,0,1.062,1.107,.132,0x224453);
    a.sign('慢 行',0,3.406,.071,1,.704,0,'#fffce2','#22548a')
    a.sign('慢 行',0,3.406,-.071,1,.704,pi,'#fffce2','#22548a')
  }
}
const dark=0x293333,gilt=0xfac578,ivory=0xf1e5c6,red=0xc34a33
function vendor(a,i,r,M){
  const tint=[0x365b4b,0x9a432c,0x225755,0x354e61][i],
        name=['砂糖橘　 苹果　 香梨','拌粉　 炒米粉　 凉皮','鲜奶茶　 热可可　 酸奶','文具　 图书　 明信片'][i]
  a.box(0,1.72,2.5,5.75,2.41,.101,tint,0,1)
  a.panel(0,1.683,2.557,5.33,1.881,0,M.facade('atrium'),.613,.196,false,1,0xcac5bb)
  a.box(0,.882,2.731,5.631,.214,.742,0xedc487,0,1)
  a.box(0,.469,2.728,5.383,.858,.598,tint,0,1)
  for(let k of [-2.788,-1.604,1.604,2.788]){
     a.box(k,1.723,2.561,.114,2.408,.139,ivory,0,1)
  }
  a.box(0,2.374,2.644,3.173,.519,.139,tint,0,1)
  a.sign(name,0,2.387,2.721,3.018,.422,0,'#fff2ca',null)
  for(let s of [-1,1]){
     a.box(s*2.021,1.678,2.728,1.082,1.214,.098,0x493f34,0,1)
     a.sign(s<0?'推荐':'上新',s*2.021,2.066,2.791,1,.34,0,'#ffdea1',null)
     for(let j=0;j<5;j++){
        a.box(s*2.181,1.816-j*.135,2.798,.526-r()*.096,.046,.032,ivory,0,2);
        a.box(s*1.769,1.816-j*.135,2.798,.096,.046,.032,gilt,0,2)
     }
     a.box(s*2.524,2.463,3.198,1.141,.082,.095,0xffc678,0,1,'glow')
     a.panel(s*2.524,2.34,3.189,2.74,2.12,0,M.lamp,1,1,false,1)
  }
  for(let k=0;k<10;k++)a.box(.609*(k-4.5),2.298,3.611,.61,.27,.081,k%2?red:ivory,0,1)
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.732
    if(i===0){
      a.box(x,1.038,2.849,.699,.176,.519,0x8c5532,0,2)
      for(let j=0;j<11;j++)a.shape('ball',x+(.162*(j%4)-.236),1.161+r()*.055,2.7+Math.floor(j/4)*.155,.093,.104,.092,[0xffa11a,0xbd3228,0x8fb747,0xb05139][k],0,0,0,2)
    }else if(i===1){
      a.shape('post',x,1.117,2.833,.252,.305,.253,0xadab9d,0,0,0,2)
      a.shape('post',x,1.298,2.833,.264,.071,.264,0xe4e1d7,0,0,0,2)
      a.box(x,1.37,2.833,.136,.11,.055,dark,0,2)
    }else if(i===2){
      for(let j=0;j<3;j++){
        let u=x+.195*(j-1)
        a.shape('post',u,1.108,2.85,.088,.26,.088,[0xc26b28,0xfee1ae,0xe2b580][j],0,0,0,2)
        a.shape('post',u,1.25,2.85,.097,.04,.097,ivory,0,0,0,2)
        a.box(u,1.335,2.85,.014,.14,.014,red,0,2)
      }
    }else{
      for(let j=0;j<5;j++)a.box(x-.193+j*.095,1.178+r()*.077,2.852,.087,.451,.269,[0x7bb2b1,ivory,red,gilt,0x519568][j],0,2)
    }
  }
  a.block(0,2.749,5.72,.771,1.26,0,0,'bench')
}


function east(E,M,G,paint){
   E.groupAs('Market')
   const a=E.area(708.39,-158.85,.08313),r=randomizer(7573)
   for(let j=0;j<4;j++)vendor(a.sub((j-1.5)*6.2+(j<2?-3.52:3.52),-3.62),j,r,M)
   E.decal(709.36,.036,-155.33,35.11,15.44,M.stone,5.89,2.58,.084)
   E.decal(709.77,.0363,-141.21,31.14,11.23,M.walk,5.14,1.87,.147)
   E.decal(709.18,.033,-164.67,8.61,10.52,M.walk,1.42,1.71,.093)
   E.decal(694.61,.034,-134.66,15.24,5.86,M.asphalt,2.52,.91,.139)
   E.decal(712.761,.035,-126.21,7.69,11.08,M.walk,1.21,1.893,.164)
   for(let j=0;j<9;j++)E.decal(711.74+.704*(j-4),.063,-135.118-.105*(j-4),.355,5.231,paint,1,1,.145,0xf5edd5,1)
   for(let s of [-1,1]){
      const t=a.sub(s*10.321,8.261)
      t.box(0,.382,0,1.452,.081,1.313,0x796454,0,1)
      t.shape('post',0,1.451,0,.064,2.91,.064,ivory,0,0,0,1)
      t.shape('disk',0,.809,0,.942,.091,.942,0xf2ca87,0,0,0,1)
      t.shape('cone',0,2.811,0,2.13,.75,2.13,0xdc6652,0,0,0,1)
      t.shape('cone',0,2.94,0,1.537,.54,1.537,ivory,0,0,0,1)
      t.shape('cone',0,3.097,0,.741,.274,.741,0xe46d58,0,0,0,1)
      t.shape('ball',0,3.294,0,.073,.087,.073,gilt,0,0,0,1)
      t.block(0,0,1.722,1.772,.921,0,0,'bench')
      for(let j=0;j<4;j++){
        let side=t.sub(0,0,j*pi*.5),hue=j%2?0x8a6344:0xe2ab5a;
        side.box(0,.487,1.329,.561,.096,.479,hue,0,1)
        side.box(0,.817,1.567,.546,.343,.061,hue,0,1)
        for(let i of [-1,1])side.box(i*.211,.444,1.529,.04,.945,.042,dark,0,2),side.box(i*.211,.257,1.136,.04,.448,.042,dark,0,2)
        side.block(0,1.333,.606,.541,1.06,0,0,'bench')
      }
      G.lamp(...a.at(s*5.212,9.238),true)
      G.bench(...a.at(s*7.324,14.931),pi+.08313)
      G.bed(...a.at(s*12.061,14.982),4.535,1.124,[0xff8044,0xffce62,0xff9963],0,false,.08313)
   }
   // Close the two small breaks at the edge of the digitised roads and the OSM frontage lane.
   const curb=E.area(746.91,-123.4,.184)
   E.decal(768.799,.054,-127.846,66.12,8.378,M.asphalt,11.02,1.35,.206)
   E.decal(784.93,.051,-131.759,25.08,12.504,M.asphalt,4.15,2.07,.191)
   for(let s of [-1,1]){
      const b=curb.sub(0,s*5.224)
      b.box(0,1.889,0,1.38,3.786,1.38,0xd4b399)
      b.box(0,3.842,0,1.543,.201,1.543,0x965744)
      b.box(0,.4,0,1.493,.796,1.493,0x695146)
      b.block(0,0,1.512,1.512,3.95)
      b.sign('东门',-.711,2.173,0,1.071,.812,-pi/2,'#eebd72','#703d35')
      b.sign('东门',.711,2.173,0,1.071,.812,pi/2,'#eebd72','#703d35')
      G.lamp(...b.at(-4.282,s*.877))
      for(let j=0;j<8;j++){
         let z=s*(6.121+j*2.057),x=-s*.133*j;
         curb.box(x,1.462,z,.063,1.128,2.081,0x664943,0,1)
         curb.box(x,.446,z,.341,.89,2.081,0xd0b5a4)
         curb.box(x,1.034,z,.243,2.058,.269,0xa0695a,0,1)
         curb.block(x,z,.384,2.061,2.031)
      }
      for(let j=0;j<6;j++){
        const x=5.49*j-10.76,[u,v]=curb.at(x,s*8.557)
        if(!E.contact(u,v,1.37,6,groundBase(u,v)))G.tree(u,v,4.38+1.615*r(),'broad','green')
      }
   }
   for(let j=0;j<8;j++){
      let [u,v]=curb.at(-7.43+j*.946,4.891)
      if(!E.contact(u,v,.54,2,groundBase(u,v)))G.bike(u,v,-1.03)
   }
   for(let i=0;i<10;i++){
      const [x,z]=curb.at(-3.27,(i-4.5)*.711)
      E.decal(x,.069,z,3.552,.321,paint,1,1,.184,0xfff6e1,1)
   }
}
export function forecourts(E,M,G){
  const paint=E.canvasMat('road-paint',()=>texture(4,4,c=>{c.fillStyle='#ffffff';c.fillRect(0,0,4,4)}));
  south(E,M,G,paint);east(E,M,G,paint)
}

