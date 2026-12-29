import {at,local,stair,data} from './survey-frame.js'
import {groundBase,measured} from './land.js'
import {gap} from './parks.js'
import {pi,TAU,randomizer} from './engine.js'
export function photoDetails(E,M,G,A,terrain){
 const {box,line,area,shape,block,decal,sign}=E,rs=randomizer(682714);
 const dark=0x354646;
 const hill=groundBase;
 for(let i=0;i<32;i++){
    let u=-64+rs()*122,v=i%2?-132:-190;
    if(Math.abs(u-42)<18&&v===-190||u< -14&&v===-132||u>=-16&&u<=31||hill(u,v)<.06||E.roads.some(([a,b,x,z,w])=>gap(u,v,a,b,x,z)<w*.5+1.2))continue;
    G.tree(u,v,3.4+rs()*4,'broad','green')
 }
 for(let i=0;i<850;i++){
    let x=-65+rs()*119,z=-161+(17+rs()*22)*(i%2?1:-1);
    if(Math.abs(x-43)<24&&Math.abs(z+170)<12||x>-16&&x<31&&z>-203||E.roads.some(([a,b,u,v,w])=>gap(x,z,a,b,u,v)<w*.5+.58))continue;
    let y=0,h=.11+rs()*.287;
    shape('cone',x,y+h*.45,z,.087,h,.082,rs()<.5?0x74944a:0x96b948,rs()*6,.22,.16,2);
    if(i%7===0)shape('bud',x,y+h,z,.056,.045,.057,0xffe062,i,0,0,2)
 }
 // 室外球场按用地与球场点位布设，见 campus.js。
 for(let [x,z] of [[88,-183],[88,-218],[105,-169],[298,279],[359,311],[359,389],[299,390]]){

   shape('post',x,4.89,z,.101,9.79,.101,0x949690);block(x,z,.24,.24,10,0,0,'post');
   for(let s of [-1,1]){
     line(x,9.49,z,x+s*.55,10.16,z,.051,dark);
     line(x+s*.55,10.16,z,x+s*1.57,10.35,z,.051,dark);
     box(x+s*1.47,10.31,z,.583,.129,.284,dark);
     box(x+s*1.47,10.204,z,.542,.063,.219,0xfaffd8,0,1,'glow')
   }
 }

 for(let s of [-1,1]){
    const z=-160+s*33.7;
    box(93,1.14,z,23,.08,.098,0x467452);
    for(let j=0;j<7;j++)shape('post',81.5+3.833*j,.7,z,.066,1.46,.066,0x305243,0,0,0,1)
 }
 for(let [x,z] of [[-55,-272],[21,-266]])box(x,14.53,z,20,.246,15.33,0x4d8cca);
 E.groupAs('SurveyObjects');
 // Young trees planted in rows, the prism pole and two surveying setups from the field photos.
 const bank=groundBase;
 const planted=randomizer(228);
 for(let i=0;i<9;i++)for(let j=0;j<9;j++){
   let u=-9+i*8.77+planted(),v=87+j*8.78+planted();
   let [x,z]=at(u,v);
   if(!measured(x,z)||gap(u,v,-15,95,23,123)<4.5||Math.hypot(u-44,v-139)<4.25||planted()<.19)continue;
   let h=3.68+planted()*2.82;
   shape('post',x,h*.325,z,.102,h*.65,.102,0x684b3a);
   shape('post',x,.527,z,.111,1.05,.111,0xe2dbbd,0,0,0,1);
   shape('leaf',x,h*.76,z,h*.26,h*.36,h*.25,planted()<.46?0x628b39:0x84a83c);
   for(let k=0;k<4;k++){
      let d=(k+planted()*.73)*1.57,r=.48+planted()*.36,dx=r*Math.sin(d),dz=r*Math.cos(d);
      shape('bud',x+dx,h*(.62+.1*planted()),z+dz,h*.22,h*.23,h*.231,k===0?0xa3bc49:0x739744,d,0,0,1);
      line(x,h*.38,z,x+dx,h*.62,z+dz,.059,0x745b40,1)
   }
   block(x,z,.234,.234,h*.55,0,0,'tree');E.trees.push([x,z,h*.281,0x63923b])
 }
 for(let q=0;q<1680;q++){
   const [x,z]=at(-14+planted()*83,81+planted()*85);
   if(!measured(x,z))continue;
   const h=.081+planted()*.188;
   shape('cone',x,h*.39,z,.089,h,.106,planted()>.61?0x739840:0xafb464,planted()*6,.43,-.27,2);
   if(planted()<.086)shape('bud',x,h,z,.052,.043,.052,0xffea89,0,0,0,2)
 }
 for(let [x,z] of [at(19.8,120.6),at(44,139)]){
   const a=area(x,z,.74);
   for(let j=0;j<3;j++){
     let dx=Math.sin(j*TAU/3)*.73,dz=Math.cos(j*TAU/3)*.73;
     let [u,v]=a.at(dx,dz),h=bank(u,v)-bank(x,z);
     const d1=bank(...a.at(dx*.57,dz*.57))-bank(x,z),d2=bank(...a.at(dx*.845,dz*.845))-bank(x,z);
     a.line(dx,h-d1,dz,.14*dx,1.33-d1,.14*dz,.041,0xebaa28,2);a.line(dx,h-d2,dz,.69*dx,.44-d2,.69*dz,.034,dark,2)
   }
   a.shape('post',0,1.33,0,.174,.094,.174,0x263b3f,0,0,0,1);a.box(0,1.531,0,.33,.33,.28,0xd93b2a,0,1);
   a.shape('post',0,1.536,.155,.092,.212,.092,dark,0,pi/2,0,1);a.box(.037,1.82,0,.362,.055,.068,0xc74632,0,1);
   for(let s of [-1,1])a.box(s*.14,1.718,0,.05,.19,.059,0xb82d18,0,1);
   a.block(0,0,.8,.8,1.74,0,0,'post')
 }
 let [poleX,poleZ]=at(23.7,112);
 for(let j=0;j<8;j++)shape('post',poleX,.14+j*.28,poleZ,.024,.282,.024,j%2?0xd8372f:0xfff9ea,0,0,0,2);
 shape('post',poleX,2.23,poleZ,.139,.097,.139,0xe7c044,0,pi/2,0,1);
 shape('post',poleX,2.23,poleZ+.054,.083,.036,.083,0x185961,0,pi/2,0,1);

 E.groupAs('Details');
 G.road(-87,-29,-87,43,5.62,'lane');
 for(let i=0;i<11;i++){
    let z=-24+i*6;
    box(-82.4,1.84,z,.5,3.67,6.02,0xe3ca9d);box(-82.4,3.72,z,.73,.19,6,0xd2b281);
    box(-82.4,1.99,z-2.96,.69,4.12,.46,0xe5c396);block(-82.4,z,.69,6,4.16);
    for(let side of [-1,1])G.tree(-87+side*3.57,z,6.83+rs()*1.35,'broad','green');
    if(i%2)G.bench(-84.43,z+2.2,-pi/2)
 }
  // Staggered crossing stripes and stone bollards
 for(let [cx,cz,ang] of [[136,95,0],[80,212,pi/2],[38,256,0],[-41,258,0],[184,211,pi/2]]){
   let a=area(cx,cz,ang);
   for(let j=-4;j<=4;j++)a.box(.95*j,.045,0,.49,.01,5.43,0xfff9de);
   for(let i of [-1,1])for(let j of [-1,1]){
      a.shape('ball',i*6,.292,j*3.88,.347,.343,.347,0xb1a999,0,0,0,1);a.block(i*6,j*3.88,.48,.48,.66,0,0,'post')
   }
 }
 // A plaza row of narrow luminous columns and granite seats.
 function column(x,z){
   const a=area(x,z);
   a.box(0,1.85,0,.281,3.7,.281,0x4e5451);a.box(0,.344,0,.42,.684,.42,dark);
   for(let dir of [-1,1]){
     a.box(0,2.25,dir*.141,.174,2.34,.02,0xfff4cd,0,1,'glow');a.box(dir*.141,2.25,0,.02,2.34,.174,0xfff4cd,0,1,'glow');
     a.panel(0,2.28,dir*.154,2.1,7,0,M.lamp,1,1,false,1)
   }
   a.shape('cone',0,3.85,0,.457,.456,.457,0xfaf5ce,pi/4,pi,0,1,'glow');
   a.box(0,4.11,0,.653,.093,.653,0x465153);
   a.block(0,0,.389,.389,4.11,0,0,'post')
 }
 for(let x of [-25.55,25.55])for(let z of [40,61,84,125,161,205]){
    column(x,z);box(x,.28,z+2,.64,.569,2.13,0x8c877d,0,1);block(x,z+2,.64,2.13,.57,0,0,'bench')
 }

 const front=E.entries.find(b=>b.id===10);
 if(front){
    const a=area(front.x,front.z,front.yaw);
    G.square(...a.at(0,22),73,44,M.stone,front.yaw);
    for(let j=-3;j<=3;j++)for(let side of [-1,1]){
       column(...a.at(j*8.32+4.16,23+side*9));
       if(j<3&&j!==-1){
         let x=j*8.32+8.32,z=23+side*9;
         a.box(x,.39,z,1.73,.79,.86,0x936441);
         for(let k=0;k<3;k++)a.shape('bud',x-.54+k*.551,.869,z,.36,.259,.354,0x518147,0,0,0,1);
         a.block(x,z,1.74,.89,.99,0,0,'hedge')
       }
    }
 }
 for(let k=0;k<11;k++)G.bike(-218+k*1.1,-198,.213);
 G.square(-145,68,62,59);A.staircase(-145,71,34,12,3.39,18,1);A.staircase(-145,45,34,11,3.39,18,-1);
 box(-145,1.68,57.5,34,3.39,3.1,0xc0a785);block(-145,57.5,34,3.18,3.18);E.floor(-145,57.5,34,3.17,3.39);
 shape('stone',-169,1.88,67,2.35,2.62,1.92,0x817970,1.13,0,.245);block(-169,67,4.39,3.97,4.4);
 G.bed(-169,69.45,6,1.61,[0xf6e68b,0xff9938,0xe86147]);G.lamp(-162,81,true);G.lamp(-127,81,true);G.lamp(-132,47,true)
}
