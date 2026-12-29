import * as T from 'three'
import {pi,TAU,randomizer,texture} from './engine.js'
import {upperSky,hallSteps,hallEnd,stairAxis} from './hall-plan.js'
import {raisedLetters} from './raised-letters.js'
import {H} from './campus-grade.js'
import {dressed} from './stonework.js'

const two=[-1,1],glass=0x183a46,edge=0x22404a,shadow=0x444546,steel=0xa7b8bd,light=0xe2e7e1,limestone=0xddd3c6,clay=0xac9583
const segment=upperSky.length/17,half=upperSky.span*.5,far=upperSky.length*.5
const beam=(b,x,y,u,v,z,d,t,col,q=1,material)=>{
 const theta=Math.atan2(v-y,u-x)
 b.shape('box',(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.022,t,d,col,0,0,theta,q,material)
}
function skyVault(E,a){
 const {y,span,rise,length}=upperSky,R=(half*half+rise*rise)/(2*rise),sweep=Math.asin(half/R)
 const samples=16,base=y+rise-R
 const at=(k,dr=0)=>[Math.sin((k*2/samples-1)*sweep)*(R-dr),base+Math.cos((k*2/samples-1)*sweep)*(R-dr)]
 // An inward-facing layer below the exterior glazing lets the colour of the
 // translucent canopy change with the time of day without opening a hole to snow.
 E.mats.arcGlass=new T.MeshBasicMaterial({color:0xf9fcff})
 for(let j=0;j<samples;j++){
    const p=at(j,.105),q=at(j+1,.105)
    const k=Math.min(j,samples-j-1)
    beam(a,...p,...q,0,length,.037,[0xffeca3,0xffe7bd,0xfff2d7,0xeefaff,0xc6e3ef,0xbadaed,0xc6e3f1,0xc5e4f5][k],1,'arcGlass')
    if(j){
      const [X,Y]=at(j,.179)
      a.box(X,Y,0,.077,.126,length+.012,edge,0,1)
      a.box(X,Y-.07,0,.039,.027,length+.02,steel,0,2)
    }
    for(let i=0;i<=54;i++){
      const major=i%6===0,v=(i/54-.5)*length
      const d=major?.28:.163
      beam(a,...at(j,d),...at(j+1,d),v,major?.37:.088,major?.362:.068,major?0x526067:0x2e4c55,1)
      if(major)beam(a,...at(j,.461),...at(j+1,.461),v,.389,.045,0x33454a,2)
    }
 }
 for(const side of two){
   const b=a.sub(0,side*(far-.139),side>0?pi:0)
   b.box(0,y+.053,0,span,.174,.139,edge,0,1)
   for(let i=0;i<28;i++){
     const u=half*((i+.5)/14-1)
     const dy=rise-R+Math.sqrt(R*R-u*u)
     b.box(u,y+dy/2,.027,half/14+.015,dy+.04,.053,0xdaf3fc,0,1,'arcGlass')
   }
   for(let i=0;i<16;i++){
     const u=(i/16-.5)*sweep*2,v=((i+1)/16-.5)*sweep*2
     const polar=(angle,k)=>[Math.sin(angle)*R*k,y+(Math.cos(angle)*R+rise-R)*k]
     beam(b,...polar(u,.702),...polar(v,.702),.157,.164,.198,0x53616a)
     if(i%2===0)beam(b,0,y,...polar(u,.995),.129,.102,.082,edge)
   }
   a.box(side*5.77,13.562,0,.711,.471,length,limestone,0,1)
   a.box(side*5.554,13.188,0,.356,.168,length,0x9e9185,0,1)
   a.box(side*5.376,13.284,0,.112,.093,length,0xffdfa7,0,1,'glow')
 }
}
function archAsset(E){
 const r=randomizer(4176)
 return E.canvasMat('活动中心 · 窗内反光',()=>texture(408,736,(c,w,h)=>{
    const R=w/2
    c.beginPath();c.arc(R,R,R,pi,TAU);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.clip()
    const g=c.createLinearGradient(0,0,w,h)
    for(let [t,col] of [[0,'#27373e'],[.22,'#20636d'],[.43,'#2b7880'],[.45,'#30737e'],[.49,'#285360'],[1,'#112b34']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
       const x=r()*w,y=r()*h,L=(.5+r())*250
       c.fillStyle=i%2?'#bde8ed0c':'#d6f4f30a'
       c.beginPath();c.moveTo(x,y);c.lineTo(x+46,y);c.lineTo(x-24,y+L);c.lineTo(x-71,y+L);c.fill()
    }
    c.fillStyle='#263034';c.fillRect(0,R-5,w,10)
    for(let x=0;x<w;x+=w/4)c.fillRect(x-3,R,6,h)
    c.fillRect(0,444,w,9)
    c.lineWidth=6;c.strokeStyle=c.fillStyle
    for(let i=1;i<6;i++){
       c.beginPath();c.moveTo(R,R);c.lineTo(R-R*Math.cos(i*pi/6),R-R*Math.sin(i*pi/6));c.stroke()
    }
    c.beginPath();c.arc(R,R,68,pi,TAU);c.stroke()
 }),{alphaTest:.49,emissive:new T.Color(.002,.018,.021)})
}
function bay(E,b,pane,odd){
 const R=1.53,cy=9.469
 b.panel(0,8.221,.066,3.06,5.556,0,pane,1,1,false,1)
 for(let s of two){
   b.box(s*(R+.082),7.458,.127,.184,4.136,.32,0x66635e,0,1)
   b.box(s*(R+.126),7.458,.278,.086,4.136,.101,0xb7aa96,0,1)
   b.box(s*R,7.456,.288,.106,4.119,.086,edge,0,1)
 }
 for(let i=0;i<18;i++){
   const pt=(t,D)=>[Math.cos(t*pi/18)*D,cy+Math.sin(t*pi/18)*D]
   beam(b,...pt(i,R+.084),...pt(i+1,R+.084),.142,.315,.225,0x817b71)
   beam(b,...pt(i,R+.134),...pt(i+1,R+.134),.302,.119,.079,limestone,2)
   beam(b,...pt(i,R),...pt(i+1,R),.286,.086,.069,edge,1)
 }
 for(let u of [-.767,0,.767])b.box(u,7.479,.122,.044,4.017,.076,edge,0,1)
 for(let y of [7.262,cy])b.box(0,y,.119,3.18,.058,.071,edge,0,1)
 b.box(0,5.47,.182,3.23,.147,.399,clay,0,1)
 b.box(0,5.553,.266,3.169,.041,.321,light,0,1)
 // A balustrade fronts each upper window, matching the vertical grey fins below the sill.
 for(let k=-6;k<=6;k++)b.box(k*.216,4.924,.267,.098,.831,.175,0x879399,0,1)
 b.box(0,5.306,.347,3.176,.067,.14,steel,0,1)
 b.box(0,4.429,.116,segment,.296,.375,limestone,0,1)
 b.box(0,4.211,.071,segment,.116,.299,0x877869,0,1)
 if(odd)b.box(0,5.386,.188,2.974,.014,.152,light,0,1,'glow')
}
function sideDoor(E,b,open,poster){
 if(!open){
    b.box(0,2.045,-1.298,segment+.09,4.418,.179,0x988978,0,1)
    b.block(0,-1.296,segment,.214,4.418)
    b.box(0,1.727,-1.129,2.383,3.444,.227,0x574b42,0,1)
    for(const s of two){
       b.box(.568*s,1.702,-.992,1.084,3.296,.107,0x3c302e,0,1)
       b.box(.568*s,1.995,-.928,.867,2.466,.054,glass,0,1)
       b.box(.16*s,1.45,-.837,.045,.527,.06,steel,0,2)
    }
    b.box(0,3.781,-1.148,1.449,.253,.116,0x273f4a,0,1)
 }
 b.box(0,4.18,-.593,segment,.157,1.632,0xc9bdb0,0,1)
 b.box(0,4.081,-.669,1.31,.058,.212,0xfcefd0,0,1,'glow')
 const p=b.sub(-segment*.5,0)
 p.box(0,2.19,-.3,.902,4.39,1.136,0xccbbaa,0,1)
 p.block(0,-.3,.912,1.145,4.431)
 p.box(0,.358,-.281,.94,.66,1.196,0x594f48,0,1)
 p.box(0,.79,-.281,.942,.13,1.188,0x837263,0,1)
 for(let j=-2;j<=2;j++)p.box(j*.114,.966,.299,.048,.322,.062,steel,0,2)
 dressed(E,p,0,2.742,.278,.917,3.244,limestone)
 p.panel(0,2.291,.301,.684,1.962,0,poster,1,1,false,1)
 p.box(0,3.724,.32,.115,.506,.111,edge,0,1)
 for(let j=-1;j<=1;j++)p.box(0,3.723+j*.116,.389,.076,.072,.03,light,0,2,'glow')
}

function theme(E,a){
   const sign=E.canvasMat('活动中心 · 主题墙',()=>texture(896,412,(ctx,w,h)=>{
      let g=ctx.createLinearGradient(0,0,0,h),r=randomizer(35119)
      g.addColorStop(0,'#91dfe0');g.addColorStop(1,'#35a2b4');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
      for(let i=0;i<7;i++){
        ctx.fillStyle=['#8aceb8','#c3e3bf','#a7dcde','#bfcda0','#f3cf58','#e4b957','#7fbabc'][i]
        ctx.beginPath();ctx.moveTo(0,h)
        for(let j=0;j<=w;j+=8)ctx.lineTo(j,256+21*i+31*Math.sin(j*.007-2+i*.3)+18*Math.sin(j*.012+i*.5)-r()*9)
        ctx.lineTo(w,h);ctx.fill()
      }
      ctx.font='bold 121px KaiTi,STKaiti,serif';ctx.fillStyle='#17383c';ctx.textAlign='center'
      ctx.fillText('我们的新时代',w/2,199,w*.871)
   }))
   const b=a.sub(0,hallEnd+.293)
   b.box(0,2.291,-.325,5.09,4.527,.49,0x444840,0,1)
   b.block(0,-.151,5.011,.375,4.51,-.04)
   for(let s of two){
      b.box(.784*s,1.439,.004,1.541,2.911,.24,0x211f21,0,1)
      b.box(.768*s,1.779,.138,1.256,1.97,.029,0x1e3941,0,1)
      b.box(.204*s,1.456,.189,.054,.633,.074,steel,0,2)
      b.box(1.869*s,1.947,.003,.615,3.369,.185,0x49a4bd,0,1)
      for(let j=0;j<6;j++)b.box(1.882*s,.528+j*.116,.128,.527-j*.069,.061,.058,0x5ab0b7,j*.07,2)
      for(let k=0;k<2;k++)b.box((.245+.498*k)*s,2.22+k*.24,.257,.167,1.3+k*.213,.049,0x8d2521,0,1)
   }
   b.panel(0,3.526,.157,3.126,1.439,0,sign,1,1,false,1)
   b.box(0,4.371,.19,6.188,.443,.766,0xd8d2c7,0,1)
   for(let i=0;i<16;i++){
      const pos=k=>[2.64*Math.cos(k*pi/16),2.041+2.161*Math.sin(k*pi/16)]
      beam(b,...pos(i),...pos(i+1),.623,.482,.233,light,1)
   }
   const front=a.sub(0,hallSteps.start+.643)
   let white=0xfffdf5
   for(let [label,u,w] of [['奋斗吧！',-.869,2.106],['青春！',1.037,1.536]]){
      front.box(u,.177,0,w+.052,.207,.458,0xe8ebed,0,1)
      raisedLetters(E,front,'Youth'+(u>0?'R':'L'),label,u,.629,0,w,.74,.132,white)
   }
   front.block(0,0,3.966,.486,1.088,.007,0,'bench')
}
function staircase(E,a){
 const {start,count,rise,run,width,base}=hallSteps
 const top=base+count*rise,len=far+hallEnd
 a.box(0,top/2-.018,hallEnd-len/2,12.144,top+.036,len,0x978b7f,0,1)
 a.box(0,top-.036,hallEnd-len/2,12.2,.072,len,0xc6ae95,0,1)
 const r=randomizer(25183)
 for(let s of two){
   for(let i=0;i<count;i++){
      const u=stairAxis((i+.5)/count)*s,v=start-(i+.5)*run,Y=base+(i+1)*rise
      const t=s*stairAxis(i/count),l=s*stairAxis((i+1)/count)
      a.box(u,(Y-.054)/2,v,width+.071,Y-.054,run+.009,0x907259,0,1)
      a.box(u,Y-.037,v,width+.092,.069,run+.021,0xbd9c77,0,1)
      a.box(u,Y-.014,v+run*.5-.016,width+.095,.045,.038,0xe0c4a1,0,1)
      for(let side of two){
        const edge=side*(width/2+.02),U=u+edge,ang=Math.atan2(t-l,run)
        a.block(U,v,.104,run+.037,Y+1.059,-.164,ang,'wall')
        if(i%2===0)a.line(U,Y-.105,v,U,Y+.934,v,.039,0x394944,1)
        for(const h of [.406,.92,1.011]){
           a.line(l+edge,Y+h+.086,v-run/2,t+edge,Y+h-.086,v+run/2,h>1?.064:.032,h>1?steel:0x275442,1)
        }
        if(s*side<0)for(let k=0;k<5;k++){
           const pos=r()
           a.shape('leaf',U-s*.041,Y+.954+pos*.218-.124,v+run*(r()-.5),.068,.093,.057,k%2?0x39673b:0x67a44a,k,0,0,2)
        }
      }
   }
 }
 // The middle of the landing overlooks the two curved flights.
 const W=stairAxis(1)-width/2
 a.block(0,hallEnd+.024,2*W,.102,top+1.089,-.072)
 for(let s of two)a.block(s*5.40,hallEnd,2.134,.105,top+1.054,-.052)
 for(let k=-7;k<=7;k++){
   let u=k*W/7,v=hallEnd+.114+.188*Math.cos(k*pi/14)
   a.line(u,top,v,u,top+1.022,v,.029,steel,1)
   if(k<7)for(let y of [.23,.923,1.043])a.line(u,top+y,v,u+W/7,top+y,hallEnd+.114+.188*Math.cos((k+1)*pi/14),.039,edge,1)
 }
 for(let s of two){
   const b=a.sub(s*5.932,-22.12,s<0?pi/2:-pi/2)
   b.shape('disk',0,4.731,0,1.625,1.225,1.625,limestone,0,0,0,1)
   b.shape('disk',0,4.081,0,1.642,.087,1.642,clay,0,0,0,1)
   for(let i=0;i<16;i++){
      const at=k=>[1.614*Math.cos(k*pi/16),1.614*Math.sin(k*pi/16)]
      const [x,z]=at(i),[u,v]=at(i+1)
      b.line(x,4.18,z,x,5.28,z,.011,0xb6a393,2)
      b.line(x,5.31,z,x,6.157,z,.027,steel,1)
      for(let y of [5.52,5.918,6.142])b.line(x,y,z,u,y,v,.043,edge,1)
   }
 }
 theme(E,a)
}

function floorFinish(E){
 return E.canvasMat('活动中心 · 地砖',()=>texture(768,768,(c,w,h)=>{
   let r=randomizer(18954)
   c.fillStyle='#97735e';c.fillRect(0,0,w,h)
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
     let k=(r()-.5)*11
     c.fillStyle='rgb('+(177+k)+','+(140+k)+','+(107+k)+')'
     c.fillRect(i*128+1.6,j*128+1.6,126.4,126.4)
   }
   for(let j=0;j<900;j++){
     c.strokeStyle=j%2?'#654a3310':'#fff0d522'
     c.lineWidth=.33+r()*.91
     const y=r()*h
     c.beginPath();c.moveTo(0,y)
     for(let x=1;x<w;x+=9)c.lineTo(x,y+1.89*Math.sin(x/34+y*.06)+r())
     c.stroke()
   }
 },true))
}
function information(E,hue){
 return E.canvasMat('活动中心 · 海报'+hue,()=>texture(264,748,(c,w,h)=>{
    const red=['#a42721','#c94b2e','#9a292e','#ba4731'][hue]
    c.fillStyle=red;c.fillRect(0,0,w,h)
    c.fillStyle='#ffeecb';c.font='bold 46px "Microsoft YaHei",sans-serif';c.textAlign='center'
    c.fillText(['毕业季','校园阅读','青春影像','社团展演'][hue],132,98,239)
    c.fillRect(36,131,192,2)
    c.fillStyle='#ffe8c9';c.fillRect(22,378,220,329)
    for(let k=0;k<38;k++){
       const x=(k*81)%287,y=391+(k*31)%280
       c.fillStyle=[red,'#d6b080','#246e80','#f1ab54'][k%4];c.beginPath();c.arc(x,y,12+k%6*4,0,TAU);c.fill()
    }
    c.fillStyle='#e9ba92'
    for(let j=0;j<6;j++)c.fillRect(51,186+21*j,j===5?81:162,4)
 }))
}
export function activityInterior(E,M,door){
 const {x,z,angle,length,span}=upperSky
 const a=E.anchored(x,z,angle,H.science)
 const veneer=floorFinish(E),upper=archAsset(E)
 const lobby=door.a
 // The existing east entrance meets the third section of the inner arcade.
 lobby.panel(0,.063,-6.856,13.94,13.734,0,veneer,2.61,2.5,true,1)
 lobby.box(0,4.476,-6.877,14.181,.17,13.778,limestone,0,1)
 lobby.block(0,-6.887,14.17,13.776,.241,4.347)
 for(const s of two){
    lobby.box(6.921*s,2.26,-6.854,.25,4.55,13.81,limestone,0,1)
    lobby.block(6.921*s,-6.854,.27,13.86,4.555)
    for(let j=0;j<4;j++){
       const b=lobby.sub(6.776*s,-2.12-2.992*j,-s*pi/2)
       b.panel(0,2.154,.023,.953,2.753,0,information(E,j),1,1,false,1)
       b.box(0,3.865,.29,.105,.088,.643,shadow,0,1)
       b.box(0,3.785,.614,.801,.106,.114,0xffde9f,0,1,'glow')
    }
    lobby.box(4.269*s,2.112,-12.943,5.438,4.226,.27,limestone,0,1)
    lobby.block(4.269*s,-12.943,5.438,.27,4.272)
    lobby.box(4.269*s,.334,-12.762,5.438,.609,.126,clay,0,1)
 }
 for(let v of [-1.964,-5.952,-9.94])lobby.box(0,4.336,v,3.141,.104,.441,0xffe2b1,0,1,'glow')
 lobby.sign('活动中心    ·    中庭',0,3.736,-12.684,3.14,.489,0,'#efebdc','#27474d')
 a.panel(0,.069,0,span+3.49,length,0,veneer,2.799,length/5.46,true,1)
 for(let s of two){
    a.box(s*5.063,.061,0,.128,.027,length,0x664f43,0,1)
    const b=a.sub(s*half,0,-s*pi/2)
    b.box(0,8.942,-.284,length,9.341,.568,limestone,0,1)
    b.block(0,-.264,length,.509,9.431,4.123)
    dressed(E,b,0,8.96,.019,length,9.368,0xe7e1d9)
    for(let i=-8;i<=8;i++){
       const p=b.sub(i*segment,0)
       bay(E,p,upper,i%2===0)
       sideDoor(E,p,s===1&&i===1,information(E,(i+9)%4))
    }
    const d=a.sub(0,s*(far+.022),s>0?pi:0)
    d.box(0,6.793,-.244,15.72,13.63,.477,limestone,0,1)
    d.block(0,-.17,15.72,.537,13.64)
    dressed(E,d,0,6.871,.015,15.59,13.678,limestone)
    d.box(0,7.23,.166,11.46,5.315,.213,0x645e54,0,1)
    for(let j of two)bay(E,d.sub(j*4.015,.308),upper,true)
    d.box(0,7.442,.319,4.632,4.991,.195,0x203338,0,1)
    d.box(0,9.133,.417,4.159,1.513,.224,0x182733,0,1)
    for(let u of [-1.51,-.851,0,.85,1.51])d.box(u,6.473,.426,.059,3.45,.162,0x54727a,0,1)
    if(s>0){
       d.box(0,2.241,.116,6.931,4.42,.191,0x416370,0,1)
       d.sign('大 学 生 活 动 中 心',0,3.515,.231,5.452,.648,0,'#fbefd8',null)
       for(let j=-2;j<=2;j++)d.panel(j*1.149,1.73,.239,.925,2.204,0,information(E,(j+3)%4),1,1,false,1)
    }
 }
 skyVault(E,a)
 staircase(E,a)
}
