import {pi} from './engine.js'

// From the November courtyard photograph. The lamp shades are suspended from a curved fork.
export function twinLamp(E,M,x,z,yaw=0,base=0){
 const k=0x283638,a=E.area(x,z,yaw,base);
 a.shape('post',0,2.52,0,.064,5.04,.064,k);a.block(0,0,.305,.305,5.12,0,0,'post')
 for(let [v,r,h] of [[.132,.214,.26],[.37,.148,.33],[.78,.12,.61],[1.13,.145,.105],[1.24,.107,.108],[4.84,.132,.34],[5.056,.14,.087]])a.shape('disk',0,v,0,r,h,r,k,0,0,0,1);
 for(let s of [-1,1]){
   let u=.65*s;
   a.line(.025*s,4.88,0,.449*s,4.927,0,.033,k,1);
   a.line(.432*s,4.923,0,.789*s,5,0,.037,k,1);
   a.line(u,4.97,0,u,4.456,0,.022,k,1);
   a.shape('ball',u,4.487,0,.077,.157,.077,k,0,0,0,1);
   a.shape('cone',u,4.311,0,.358,.216,.358,k);
   a.shape('disk',u,4.218,0,.369,.041,.369,k,0,0,0,1);
   a.shape('ball',u,4.189,0,.282,.167,.282,0xffe5ac,0,0,0,0,'glow');
   a.shape('disk',u,4.055,0,.139,.057,.139,k,0,0,0,1);
   for(let r of [0,pi/2])a.panel(u,4.138,0,2.94,2.94,r,M.lamp,1,1,false,1)
 }
}

function swing(E,x,z,ang){
 const a=E.area(x,z,ang,.218),amber=0xe9a122,oak=0xc18438,metal=0x514032;
 // Twin A frames and a hanging slatted seat with two chain pairs.
 for(let s of [-1,1]){
   let u=1.342*s;
   for(let d of [-1,1]){
     a.line(u,.052,d*.877,u,2.47,0,.084,amber,0,'box');
     a.box(u,.061,.85*d,.142,.131,.183,metal,0,1);
     a.line(.96*s,2.41,0,.96*s,.72,.282*d,.014,metal);
     a.line(.974*s,2.41,.006,.974*s,.72,.285*d,.011,0xc39951,2)
   }
   a.box(u,1.15,0,.158,.104,.999,amber);
   a.box(s*.962,.702,0,.093,.427,.102,amber);
   a.box(.965*s,.803,0,.116,.066,.746,amber);
   a.box(.96*s,2.341,0,.106,.167,.106,metal,0,1);
   a.line(.937*s,.444,-.228,.936*s,1.167,-.362,.057,amber,1,'box');
   a.line(.948*s,.476,-.27,.941*s,.476,.306,.059,amber,1,'box')
 }
 a.box(0,2.457,0,3.041,.156,.162,amber);
 for(let j=0;j<5;j++){
    a.box(0,.522,.121*(j-2),2.087,.087,.111,j%2?amber:oak);
    a.box(0,.645+.123*j,-.284-.02*j,2.091,.109,.079,j%2?amber:oak)
 }
 a.block(0,0,2.846,1.768,2.513,-.2,0,'bench');a.shade(0,.038,0,3.91,1.66)
}
function table(E,x,z,ang){
 let a=E.area(x,z,ang),m=0x35352c;
 for(let u of [-.763,.763]){
    a.box(u,.433,0,.087,.818,.086,m,0,1);
    a.box(u,.275,0,.115,.075,2.016,m,0,1);
    for(let v of [-.917,.917])a.box(u,.267,v,.085,.42,.087,m,0,1)
 }
 for(let i=-2;i<=2;i++)a.box(0,.853,i*.166,2.332,.104,.151,0x8e6549,0,1);
 for(let s of [-1,1])for(let j=-1;j<2;j++)a.box(0,.483,s*.91+.134*j,2.26,.086,.123,0x92654b,0,1);
 a.block(0,0,2.27,2.16,.947,0,0,'bench');a.shade(0,.054,0,3.45,3.009)
}
function aroundTree(E,G,x,z,h=8.2){
 const a=E.area(x,z);
 G.tree(x,z,h,'courtyard','green');
 for(let k=0;k<4;k++){
    const b=a.sub(0,0,pi*.5*k);
    for(let u of [-.742,.742])b.box(u,.271,.991,.075,.467,.086,0x343932,0,1)
    b.box(0,.18,.782,1.728,.362,.168,0x999383,0,1)
    for(let j=0;j<4;j++)b.box(.062,.481,.876+j*.106,2.11,.092,.095,0xe9d2a2,0,1)
 }
 a.block(0,0,2.398,2.398,.49,0,0,'bench')
}
export function afterClass(E,M,G){
 const platform=[143.33,113,15.86,3.75];
 for(let [x,z,w,d] of [[132.58,112.97,4.97,3.74],[140.89,118.93,13.16,1.84],[149.73,118.87,2.893,1.73],[138.2,103.35,4.84,4.19],[130.39,103.4,5.74,3.56],[140.2,123.59,12.17,1.71],[155.39,124.57,4.74,6.75]]){
   E.panel(x,.052,z,w,d,0,M.field,w/5,d/5,true);
   for(let s of [-1,1]){
      E.box(x,.049,z+s*d/2,w+.156,.051,.135,0xb4b2a1,0,1)
      E.box(x+w/2*s,.049,z,.139,.051,d,0xb4b2a1,0,1)
   }
 }
 
 const [x,z,w,d]=platform;
 E.box(x,.085,z,w,.234,d,0xbdb6a5);
 E.panel(x,.207,z,w-.072,d-.068,0,M.walk,3.9,.96,'level');
 E.floor(x,z,w,d,.234);
 for(let s of [-1,1])E.box(x,.184,z+s*(d/2-.057),w,.089,.137,0xe3d9c7);
 for(let u of [139.28,143.39,147.52])swing(E,u,113,-pi*.492);
 for(let [xx,zz] of [[133.94,116.04],[140.16,104.12],[149.34,104.91],[145.69,119.4],[157.63,124.24],[137.03,86.27]]){
    twinLamp(E,M,xx,zz,pi/2)
 }
 for(let u of [139.28,143.39,147.52]){
    E.box(u,.466,110.984,1.269,.101,.283,0xd7c7ae,0,1);
    for(let q of [-.46,.46])E.box(u+q,.25,110.977,.083,.443,.14,0x4e443a,0,1);
    E.block(u,110.984,1.264,.315,.524,0,0,'bench')
 }
 for(let [u,v,h] of [[132.11,104.48,10.19],[130.67,110.97,8.84],[131.64,118.64,8.55],[136.29,121.66,7.1],[151.85,120.78,6.67],[134.18,95.23,9.45],[134.69,83.19,8.4]])aroundTree(E,G,u,v,h);
 for(let [u,v] of [[139.77,121.18],[143.46,121.18],[148.91,121.36],[132.49,127.14],[135.81,127.13],[134.08,102.8]])table(E,u,v,0);
 for(let [u,v] of [[151.75,111.74],[151.75,114.07],[137.3,124.11]]){
   const a=E.area(u,v);a.box(0,.407,0,.752,.812,.557,0x343d37,0,1);
   for(let s of [-1,1])a.box(s*.346,.829,0,.065,.306,.563,0x454c48,0,1);
   a.box(0,1.008,0,.826,.093,.633,0x252c2a,0,1);a.block(0,0,.76,.56,1.05,0,0,'bench')
 }
 G.square(139.89,126.38,24.39,4.96,M.walk,0,.032);
 G.square(135.45,95.71,6.64,22.77,M.walk,0,.039)
}
