import {pi,TAU,randomizer} from './engine.js'
// Street-level details. All decorative coordinates are local to the entrance, regardless of the traced façade angle.
export function frontage(E,M,G,door,id,kind,h,storeys) {
 const {a,offset,edge:{length:L,ang}}=door;
 if(id===9)return
 const length=L/2-Math.abs(offset),rand=randomizer(498271+id);
 const side=[-1,1],cream=0xffe8c4,brick=0x9e4d32,bronze=0x704a36,iron=0x404c51;
 function band(x,high,len,depth,shade,thick=.2){
   a.box(x,high,depth*.5,len,thick,depth,shade,0,1)
 }
 function pilaster(x,w,height=h-.56,shade=cream,d=.62){
   a.box(x,height*.5,d*.5,w,height,d,shade);
   a.box(x,.56,d*.51,w+.28,1.12,d+.3,0xaa8266,0,1);
   a.box(x,1.16,d*.51,w+.32,.14,d+.35,cream,0,1);
   a.box(x,height-.27,d*.52,w+.26,.21,d+.29,0x9f6646,0,1);
   a.box(x,height-.12,d*.52,w+.36,.18,d+.35,cream,0,1);
   a.block(x,d*.5,w+.22,d+.26,height);
 }
 function awning(x,y,z,w,shade){
    let stripes=Math.round(w/.58);
    for(let k=0;k<stripes;k++){
       let u=x+(k-(stripes-1)/2)*w/stripes,col=k%2===0?shade:0xfff0c9;
       a.shape('box',u,y,z,w/stripes+.01,.104,1.66,col,0,.305,0,1);
       a.box(u,y-.34,z+.759,w/stripes+.001,.201,.097,col,0,1)
    }
    for(let s of side)a.line(x+s*(w*.5-.13),y-.94,z-.76,x+s*(w*.5-.13),y-.303,z+.7,.047,iron,2)
 }
 function planter(x,z,len=3.17,flowers=false){
    const b=a.sub(x,z);
    b.box(0,.316,0,len,.61,1.27,0xb9a289,0,1);b.box(0,.612,0,len+.18,.146,1.41,cream,0,1);
    b.box(0,.695,0,len-.088,.074,1.13,0x5d4633,0,2);b.block(0,0,len+.13,1.4,.95,0,0,'hedge');
    const n=Math.round(len/.65);
    for(let j=0;j<n;j++){
      let u=(j-(n-1)/2)*len/n;
      b.shape('leaf',u,.86,0,.58,.46+rand()*.14,.49,j%2?0x457038:0x719343,j,0,0,1);
      if(flowers)for(let k=0;k<6;k++)b.shape('bud',u+rand()*.52-.26,1.16+rand()*.26,rand()*.56-.24,.141,.151,.153,[0xf76d45,0xffb83f,0xfff2ce,0xe4496e][k%4],0,0,0,2)
    }
    b.shade(0,.082,0,len+1.2,2.4)
 }
 function glazing(width,y1,y2,raised=.43){
    a.box(0,(y1+y2)*.5,raised/2,width+.281,y2-y1+.36,raised,0x96704f);
    a.panel(0,(y1+y2)*.5,raised+.023,width,y2-y1,0,M.facade('atrium'),Math.round(width/3)/4,Math.round((y2-y1)/3.31)/4);
    for(let s of side)pilaster(s*(width*.5+.363),.648,y2+.54,cream,raised+.32);
    band(0,y2+.298,width+1.71,raised+.78,0xa56648,.34);
    band(0,y2+.562,width+1.98,raised+.92,cream,.26)
 }
 // All entries have a connected pedestrian threshold and recessed warm downlights.
 for(let s of side){
    for(let x of [2.2,4.78])a.shape('disk',s*x,4.27,1.61,.182,.075,.182,0xffecc0,0,0,0,1,'glow');
    a.box(s*2.44,1.55,.13,.072,.91,.095,0xd4a969,0,2);
    a.box(s*5.33,1.7,1.926,.372,1.91,.035,0xd3ae81,0,2)
 }
 if(kind==='housing'){
    for(let s of side){
       pilaster(s*5.48,.64,6.31,0xc8ab8b);
       a.box(3.23*s,2.86,.42,.45,.23,.338,0xffecbf,0,1,'glow');
       a.box(3.23*s,3,.42,.514,.094,.41,iron,0,1)
    }
    a.panel(0,5.71,.25,9.8,1.57,0,M.facade('atrium'),1,.25);
    band(0,6.74,12.45,1.25,0x684d41,.25);band(0,6.98,12.62,1.48,0xf2cba5,.2);
    return
 }
 if(kind==='dorm'){
    for(let s of side){
       let at=Math.min(6.84,length-1.39);
       pilaster(s*at,1.91,h-.68,brick,.742);
       for(let k=0;k<storeys-1;k++){
          let y=6.25+k*3.39;
          a.box(at*s,y,.391,2.94,.216,1.01,0xf2c49b,0,1);
          a.box(at*s,y+.434,.716,1.21,.77,.445,0xd6cec3,0,1);
          a.shape('post',at*s+.2,y+.444,.948,.281,.102,.281,0x667682,0,pi/2,0,2);
          for(let n=0;n<4;n++)a.box(at*s+.2,y+.282+n*.116,1.005,.49,.028,.017,0xcacbbf,0,2)
       }
       if(length>13)planter(8.89*s,2.03,3.42)
    }
    if(id===48||id===11||id===10){
       let [x,z]=a.at(0,6.1);G.square(x,z,Math.min(34,L),12.32,M.walk,ang,.032);
       for(let s of side)for(let j=0;j<5;j++)G.bike(...a.at((9.48+j*.93)*s,4.95),ang+.88)
    }
    return
 }
 if(kind==='cafe'||kind==='market'){
   const shop=kind==='market';
   const shade=shop?0xbd3e25:id===42?0xc06126:0x306b60;
   for(let s of side){
      pilaster(6.23*s,.95,h-.25,0xbe774e,.87);
      const count=Math.min(3,Math.floor((L*.5-s*offset-7)/5.04));
      for(let k=0;k<count;k++){
         let u=(9.25+5.02*k)*s;
         a.box(u,2.11,.114,4.89,3.91,.24,bronze);
         a.panel(u,1.81,.259,4.61,3.09,0,M.facade('atrium'),.5,.25);
         awning(u,3.31,1.061,4.99,shop&&k===1?0x236558:shade);
         a.sign((shop?['水果铺','奶茶','文具','餐馆','书店','咖啡']:['拌面','烤包子','抓饭','酸奶','馕','凉皮'])[k+(s===1?3:0)],u,4.172,.453,4.87,1.04,0,'#ffe9ba',shop?'#913c30':'#246553')
      }
      for(let row of [0,1]){
         let u=s*(7.66+row*4.56),b=a.sub(u,5.92);
         b.shape('disk',0,.83,0,.82,.104,.82,0xc6854a,0,0,0,1);
         b.shape('post',0,1.31,0,.063,2.58,.063,0x473728,0,0,0,1);
         b.shape('cone',0,2.71,0,1.92,.87,1.92,shade,id+row,0,0,1);
         b.shape('ball',0,3.185,0,.109,.151,.109,0xe5bc67,0,0,0,1);
         for(let k=0;k<4;k++){
            let yaw=k*pi/2,seat=b.sub(Math.sin(yaw)*1.042,Math.cos(yaw)*1.042,yaw);
            seat.box(0,.26,0,.28,.51,.27,iron,0,2);
            seat.box(0,.528,0,.58,.102,.55,0xe3b570,0,1);
            seat.box(0,.754,.25,.55,.55,.085,0xc48848,0,1)
         }
         b.block(0,0,2.68,2.68,1,0,0,'bench')
      }
   }
   glazing(10.74,5.36,h-.88,.38);
   G.square(...a.at(0,4.68),31.2,9.43,M.stone,ang,.031);
   return
 }
 if(kind==='clinic'){
    glazing(8.06,5.17,h-1.22,.617);
    for(let s of side){
      a.box(7.61*s,6.62,.52,2.62,2.62,1.16,0xfcf5d9);
      a.box(7.61*s,6.62,1.12,.656,1.886,.12,0x218574);
      a.box(7.61*s,6.62,1.12,1.876,.65,.122,0x218574)
    }
    for(let s of side)planter(s*8.04,3.52,3.21);return
 }
 if(kind==='gym'){
    glazing(15.88,5.77,h-.88,1.25);
    for(let s of side)for(let j=0;j<4&&10.32+j*5.79<length-1;j++)pilaster(s*(10.32+j*5.79),.72,h-.69,0xeadabe,1.36);
    for(let j=-10;j<=10;j++){
       let t=j*pi/34;
       a.shape('box',0,h+Math.cos(t)*4.15-2.21,-14.54+18*Math.sin(t),L+.77,.42,1.861,j%2?0x538397:0x5b8194,0,.226*t)
    }
    return
 }
 const frontW=Math.min(21.37,2*length-.94);
 if(kind==='lecture'||id===105){
    a.box(0,(h+5)*.5,.73,13.61,h-4.87,1.54,0xf1d3a4);
    a.panel(0,(h+4.65)*.5,1.516,11.68,h-5.84,0,M.arch);
    band(0,h+.17,14.19,1.82,bronze,.39);band(0,h+.52,14.48,2.03,cream,.336);
    for(let s of side){
      pilaster(6.68*s,.91,h+.31,cream,1.74);
      for(let k=0;k<4;k++)pilaster((8.06+k*.845)*s,.372,h-1.46,0xd2a571,.92-k*.108);
      if(id===6)a.sign(s===1?'讲    堂':'昆    仑',s*9.39,4.6,1.043,4.22,1.18,0,'#ffe6bc','#92432b');
      planter(s*9.58,3.2,4.1,true)
    }
 }else if(id===19||id===20){
    const width=Math.min(23.6,2*length-2.1);
    for(let j=0;j<3;j++)for(let s of side){
       const u=(5.74+2.28*j)*s;
       if(Math.abs(u)>width/2)continue;
       a.shape('post',u,4.88,2.4,.51,9.72,.51,0xffebc4);
       a.box(u,.58,2.4,1.4,1.16,1.45,0xb99774);
       for(let v of [1.1,8.77,9.13])a.box(u,v,2.4,1.33,.19,1.34,0xd6b78d);
       a.block(u,2.4,1.23,1.31,9.74)
    }
    band(0,9.59,width+.67,3.53,0xeecca4,.81);band(0,10.13,width+1,3.62,brick,.29);
    band(0,10.4,width+1.41,3.82,cream,.356);
    a.panel(0,7.01,.125,width,4.58,0,M.facade('atrium'),1.84,.25);
    for(let s of side){planter(s*8.31,5.2,5.73,true);planter(s*8.31,7.69,5.73,true)}
    G.square(...a.at(0,7.12),35,14.31,M.stone,ang,.032)
 }else if(kind==='lab'||id===4){
    glazing(9.24,5.542,h-1.04,.733);
    for(let s of side){
       pilaster(s*7.42,1.31,h-.89,id===4?0xdbb47c:0xab7b59,.828);
       for(let j=0;j<3;j++)a.box(3.28*s,7.51+j*3.83,1.011,2.39,.113,.31,cream,0,1);
       planter(s*7.57,2.13,2.94,true)
    }
 }else if(kind==='classroom'){
   if([37,38,39].includes(id)){
      for(let s of side){
        let u=(id===38?7.06:6.94)*s;
        pilaster(u,1.39,h-.63,0xf2c892,1.12);
        for(let k=0;k<2;k++)a.box(u+k*.33*s,h*.51,1.17,.137,h-3.72,.2,0xffebc7,0,1)
      }
      for(let j of [5.42,9.12])band(0,j,13.85,1.54,cream,.36);
      a.panel(0,7.23,.243,12.59,3.2,0,M.facade('atrium'),1.25,.25)
   }else{
      glazing(8.91,5.41,h-1.53,.46);
      for(let s of side){
         pilaster(s*7.71,1.04,h-.29,brick,.52);
         planter(s*7.57,2.39,3.61,true)
      }
   }
   G.square(...a.at(0,4),Math.min(frontW+4.51,26),8.24,M.stone,ang,.0314)
 }
 if(kind!=='dorm'&&length>14.5)for(let s of side){
   let x=s*(kind==='hall'&&id===19?13.2:12.65),z=4.45;
   let [u,v]=a.at(x,z);
   if(E.contact(u,v,.71,2.88,E.level(u,v)))continue;
   a.box(x,1.3,z,1.47,2.53,.23,0x79523a,0,1);
   a.box(x,2.63,z,1.77,.14,.47,0x3c5956,0,1);
   a.box(x,.14,z,1.73,.279,.53,0x4b524b,0,1);
   a.sign(id===6?'讲 堂':'校园导览',x,2.18,z+.126,1.32,.503,0,'#fff1c8','#275b52');
   a.box(x,1.289,z+.129,1.26,1.29,.026,0xffedca,0,2);
   for(let j=0;j<4;j++)a.box(x-.14,1.69-j*.24,z+.146,.78-j*.06,.042,.022,0x506b5e,0,2);
   a.block(x,z,1.51,.36,2.59,0,0,'post')
 }
}
