// The two laboratory buildings share a ceremonial front on the intermediate
// landing. All elements sit in the door's frame. Keep a clear 4.6 m opening.
import {pi} from './engine.js'
import {raisedLetters} from './raised-letters.js'
const both=[-1,1],wall=0xe2c9a4,sand=0xeec276,pale=0xf3dabc,
      cocoa=0x815347,dark=0x313a39,brass=0xc69750
function skyArch(a,c,r,y,z,length,depth,q){
 const count=40
 for(let k=0;k<count;k++){
   let th=(k+.5)*pi/count
   a.shape('box',r*Math.cos(th),y+r*Math.sin(th),z,length,r*pi/count+.027,depth,
     k%5===2&&q===1?0xe6b363:c,0,0,th,q)
 }
 for(let s of both)a.box(s*r,(y+4.62)*.5,z,length,y-4.59,depth,c,0,q)
}
export function platformDoor(E,M,door,id,h,name){
 const {a}=door
 const spring=14.279
 a.box(0,12.795,.815,13.64,16.62,1.774,wall)
 a.block(0,.818,13.715,1.74,16.697,4.445)
 a.box(0,12.418,1.712,10.778,15.522,.15,sand)
 a.panel(0,12.172,1.801,10.248,15.13,0,M.arch)
 for(let s of both){
    const x=s*6.497
    a.box(x,10.476,1.429,2.069,20.977,3.024,0xe2c19b)
    a.box(x,2.128,1.489,2.142,4.256,3.084,0x9c806e)
    a.block(x,1.423,2.145,3.131,21.294)
    a.box(x,4.256,1.382,2.356,.186,3.472,pale)
    a.box(x,11.824,2.955,.843,12.88,.111,0x5a5149)
    a.panel(x,11.816,3.021,.606,12.616,0,M.facade('atrium'),.182,.92)
    for(let k of [-1,1])a.box(x+k*.272,20.082,2.994,.132,.885,.151,cocoa,0,1)
    for(let i=0;i<5;i++)a.box(x,6.252+2.695*i,3.039,.71,.078,.118,0xbb996d,0,1)
    for(let t of [.26,.51,3.58])a.box(x,t,3.052,2.128,.042,.065,0x766052,0,2)
    a.box(s*4.669,2.259,1.323,.564,4.446,2.68,0xd4af83)
    a.block(s*4.669,1.323,.562,2.68,4.446)
    a.box(4.339*s,1.537,2.55,.094,2.815,.17,brass,0,1)
    for(let i=0;i<4;i++)a.shape('disk',s*(.75+1.355*i),4.006,2.11,.141,.046,.141,0xfff1bd,0,0,0,1,'glow')
 }
 skyArch(a,0xf2ce84,5.231,spring,2.043,.628,.817,0)
 skyArch(a,0xf4dda8,5.634,spring,2.393,.162,.358,1)
 skyArch(a,0xb67f44,4.866,spring,2.077,.127,.341,1)
 for(let x=-3;x<=3;x++){
   const u=x*1.167,H=spring+Math.sqrt(4.835**2-u*u)
   a.box(u,(H+5.09)/2,1.938,.097,H-5.09,.142,dark,0,1)
 }
 for(let i=0;i<4;i++)a.box(0,7.372+i*2.374,1.96,9.63,.138,.157,dark,0,1)
 for(let [y,w,z,depth,tone] of [[h-.596,15.686,1.063,1.101,cocoa],[h+.043,15.98,1.096,.192,pale],[h+.278,15.48,.788,.266,0xa5927f]]){
    a.box(0,y,z,w,depth,4.54,tone)
 }
 a.box(0,4.152,1.761,12.441,.252,3.896,0xe5d8c4)
 a.block(0,1.761,12.441,3.896,1.16,4.023)
 a.box(0,4.685,2.433,12.609,.91,2.721,0x92735f)
 a.box(0,5.173,2.393,12.774,.174,2.926,pale)
 a.box(0,4.266,3.796,12.64,.103,.19,cocoa,0,1)
 raisedLetters(E,a,'Landing'+id,name,0,4.711,3.852,3.98,.787,.084,0xffdf89,'KaiTi,STKaiti,"Microsoft YaHei",sans-serif')
 for(let s of both)for(let i=0;i<3;i++)a.box(s*(3.68+i*.46),4.68,3.809,.223,.512,.107,0xbf9e7e,0,1)
}
function lifeSciences(E,M,a,h){
 // The deep notch, open to the east, is at the centre of the U.
 for(let s of both){
    const x=s*6.64
    a.box(x,2.185,.696,3.673,4.349,1.409,0x73655b)
    a.box(x,2.113,1.433,3.212,3.891,.131,dark)
    a.panel(x,2.144,1.504,3.046,3.54,0,M.facade('atrium'),.5,.25)
    a.block(x,.651,3.7,1.63,4.365)
    for(let i=-1;i<=1;i++)a.box(x+i*1.016,2.171,1.549,.067,3.811,.08,dark,0,1)
    a.box(4.7*s,2.075,1.961,.568,4.16,.568,wall)
    a.block(4.7*s,1.96,.574,.574,4.16)
    for(let j=0;j<3;j++)a.box(4.7*s,.231+j*.143,1.965,.671,.103,.67,cocoa,0,1)
 }
 a.box(0,4.281,1.637,18.31,.206,3.69,0x6a695d)
 a.box(0,4.414,1.714,18.57,.096,3.781,0xd1be9b)
 a.block(0,1.637,18.35,3.73,.334,4.17)
 a.box(0,4.827,3.523,11.99,1.021,.25,0x405858)
 raisedLetters(E,a,'ShengKe','生科实验楼',0,4.826,3.708,5.64,.805,.088,0xffe9b5)
 // Restore the rows of inset windows over the dark entry, rather than
 // extending the old southern glass bay onto this short central connector.
 for(let j=-1;j<=1;j++)for(let i=0;i<4;i++){
    const top=i===3,x=j*3.106,y=top?18.396:6.401+3.86*i,w=top?1.481:1.896
    a.box(x,y,.072,w+.26,2.984,.167,0x846d55)
    a.panel(x,y,.17,w,2.685,0,M.facade('atrium'),.25,.25)
    a.box(x,y,.229,.081,2.676,.085,dark,0,1)
    a.box(x,y+.492,.227,w,.084,.106,dark,0,1)
    a.box(x,y-1.463,.194,w+.386,.153,.281,pale,0,1)
 }
}
export function academicApproach(E,M,G,door,id,h){
 const {a,edge:{ang}}=door
 if(id===9)lifeSciences(E,M,a,h)
 if(id===39){
    // The teaching hall is recessed behind both west wings. Light it at
    // the threshold, with a run of paving out to the west avenue.
    a.box(0,4.173,5.28,10.448,.233,10.71,0xe0c9ad)
    a.block(0,5.28,10.45,10.71,.281,4.043)
    a.box(0,4.529,10.558,10.751,.66,.39,0x946f57)
    a.box(0,4.897,10.557,10.966,.136,.513,pale)
    for(let s of both){
       for(let y of [5.645,9.704]){
          a.box(s*4.655,2.094,y,.712,4.151,.728,0xb19172)
          a.box(s*4.655,.434,y,.817,.86,.817,0x9d8068)
          a.block(s*4.655,y,.835,.835,4.11,0,0,'post')
       }
       for(let y of [4.62,7.39,9.42])a.shape('disk',s*2.517,4.041,y,.173,.047,.173,0xfff4cd,0,0,0,1,'glow')
    }
    raisedLetters(E,a,'ZX1','正学楼',0,4.515,10.774,2.487,.507,.058,0xffdb86)
 }
 if(id===19||id===39){
    const plaza=id===19,target=plaza?32:41.16,breadth=plaza?11.99:9.713
    G.square(...a.at(0,target/2),breadth,target+.29,M.paving,ang,.0384,5.31)
    for(let s of both)for(let [q,w] of [[.381,.23],[.406,.074]]){
       const [x,z]=a.at(s*q*breadth,target/2)
       E.decal(x,.0429,z,w,target-.144,M.trim,.31,target/5.25,ang,0xb4a39e,1)
    }
    const len=plaza?18.7:21.74
    G.square(...a.at(0,len+4),plaza?23.76:20.38,14.844,M.paving,ang,.0354)
    for(let s of both){
       const u=s*(plaza?8.263:7.686)
       G.lamp(...a.at(u,len+8.64),true)
       G.bench(...a.at(u,len+3.64),ang-s*pi/2)
       for(let k=0;k<3;k++)G.bike(...a.at(u+s*1.31,16.82+k*.862),ang+.163)
    }
    E.roads.push([...a.at(0,.36),...a.at(0,target),breadth,'path'])
 }
}
