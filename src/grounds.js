import {botanicalMeshes,treeDetail} from './botany.js'
import {bareCrown,makeTwigs,courtyardTimber} from './crowns.js'
import * as T from 'three'
import {addTerrain} from './land.js'
import {pi,TAU,rand,pick,inBounds,randomizer,texture,clamp} from './engine.js'
export function grounds(E,M){
 makeTwigs(E);botanicalMeshes(E);courtyardTimber(E);
 const {area,box,shape,line,block,panel,decal,sign,shade}=E;
 const foliage=[0x79a343,0x679243,0x548754,0x83ac4e,0x548643,0x709f55],autumn=[0xefaa31,0xeeb23d,0xf3c047,0xd87a34,0xd6b239],flowers=[0xff906c,0xfff3bc,0xff8259,0xe64155];
 const metal=0x314843;
 function square(x,z,w,d,m=M.stone,angle=0,y=.03,tile=6){
   decal(x,y,z,w,d,m,w/tile,d/tile,angle);E.squares.push([x,z,w,d,angle,m===M.wood?'#d5b187':'#efdfbf'])
 }
 function road(ax,az,bx,bz,width=9,type='lane'){
   let x=(ax+bx)/2,z=(az+bz)/2,angle=Math.atan2(bx-ax,bz-az),d=Math.hypot(ax-bx,az-bz),a=area(x,z,angle);
   E.roads.push([ax,az,bx,bz,width,type]);let lane=type==='lane',m=lane?M.asphalt:type==='wood'?M.wood:M.walk;
   let h=(lane?.013:type==='wood'?.028:.021)+E.roads.length*.000015;
   decal(x,h,z,width,d+width*.32,m,width/6,d/6,angle);
   for(let s of [-1,1]){
     let [u,v]=a.at(s*(width/2-.09),0);
     decal(u,h+.002,v,.15,d,M.trim,1,d,angle,lane?0xffe7af:0xb7b4b1)
   }
   if(lane)for(let i=-d/2+8;i<d/2-5;i+=6){
     const [u,v]=a.at(0,i);decal(u,h+.004,v,.13,2.8,M.trim,.01,.38,angle,0xffe9b6,1)
   }
 }
 function tree(x,z,h=8,style='broad',type='green',y=0,decorative=false){
   let r=rand(),col=pick(type==='gold'?autumn:type==='pink'?[0xffb7b5,0xf6c1bd,0xf4cebf,0xe88e88]:foliage),c=new T.Color(col);
   const tall=style==='spire',fir=style==='fir',w=h*(tall?.148:fir?.22:.30)*(1+r*.22);
   if(!decorative){block(x,z,h*.042,h*.042,h*.47,y,0,'tree');E.trees.push([x,z,w,col])}
   const mature=style==='courtyard'
   if(mature){
     const k=Math.floor(r*3)
     shape('grove'+k,x,y,z,h,h,h,0x534337,r*TAU,0,0,0,'nature')
     shape('winterFork'+k,x,y,z,h,h,h,0x44372e,r*TAU,0,0,2,'nature')
   }else shape('post',x,h*.255+y,z,h*.023,h*.51,h*.023,0x7e5433,0,0,0,decorative?1:0);
   if(!decorative){
     shade(x,y+.066,z,w*2.7,w*2.2);
     if(!mature)shape('post',x,y+.65,z,h*.0235,1.24,h*.0235,0xf6eed9,0,0,0,1)
   }
   if(fir){
     for(let i=0;i<3;i++)shape('cone',x,h*(.415+.17*i)+y,z,w*(1-.18*i),h*.55,w*(1-.18*i),c.clone().multiplyScalar(.62+.11*i),i);
   }else{
     let core=h*(tall?.59:.66)+y;
     let seasonal=!tall||r>.471;
     if(seasonal)bareCrown(E,x,z,h,w,y);
     if(!tall&&!decorative)treeDetail(E,x,z,h,w,core,col,r);
     shape(seasonal?'crown':'leaf',x,core,z,w*(tall?1.03:.86),h*(tall?.425:.32),w*(tall?1:.91),col,r*3);
     let n=tall?4:7;
     for(let i=0;i<n;i++){
       let a=i*2.399+r*5,rx=Math.sin(a)*w*(tall?.48:.65),rz=Math.cos(a)*w*(tall?.47:.65);
       let yy=core+(rand()-.5)*h*(tall?.43:.27),sc=w*(.46+.23*rand());
       shape(seasonal?(i%2?'twig':'crown'):(i%2?'bud':'leaf'),x+rx,yy,z+rz,sc,h*(tall?.209:.177),sc*.93,c.clone().multiplyScalar(.82+rand()*.44),a,0,0,1);
       
     }
     if(!decorative)for(let i=0;i<28;i++){
       let a=rand()*TAU,v=rand()*2-1,d=Math.sqrt(1-v*v)*w*(.82+rand()*.26),sc=w*(.146+rand()*.154);
       shape(seasonal?'twig':'bud',x+Math.sin(a)*d,core+v*h*(tall?.34:.256),z+Math.cos(a)*d,sc,sc*.9,sc,c.clone().multiplyScalar(.86+rand()*.61),a,.1,.1,2)
     }
   }
 }
 function bed(x,z,w,d,colors=flowers,y=0,hedge=false,ang=0){
   let a=area(x,z,ang,y);
   a.box(0,.16,0,w,.33,d,0xcfbba2);a.box(0,.33,0,w-.24,.15,d-.24,0x668345);
   a.block(0,0,w,d,.65,0,0,'hedge');
   let n=Math.min(360,Math.floor(w*d*1.37));
   for(let i=0;i<n;i++){
     let u=(rand()-.5)*(w-.49),v=(rand()-.5)*(d-.49);
     let h=.49+rand()*.15;
     a.shape('bud',u,h,v,.44,.28,.42,pick(foliage),i,0,0,1);
     if(!hedge){
       for(let j=0;j<2;j++){
         let color=pick(colors),r=.071+rand()*.092;
         a.shape('bloom',u+.29*rand()-.15,h+.22+rand()*.09,v+.32*rand()-.16,r,r*1.15,r,color,i,.21*Math.sin(i),.46*Math.cos(i),2)
       }
     }
   }
   if(!hedge)for(let i=0;i<Math.floor(w*d*3);i++){
     const u=(rand()-.5)*(w-.44),v=(rand()-.5)*(d-.44),h=.63+rand()*.22;
     a.shape('bloom',u,h,v,.138,.148,.14,pick(colors),i,.482,.34,3)
   }
 }
 function lamp(x,z,ornate=false,y=0){
   let a=area(x,z,0,y),h=ornate?5.85:4.7;
   a.shape('post',0,h/2,0,.077,h,.077,metal);a.shape('post',0,.46,0,.155,.92,.155,metal,0,0,0,1);
   a.shape('post',0,.15,0,.26,.29,.26,0x8e8271,0,0,0,1);
   a.shape('post',0,h-.5,0,.106,.1,.106,0xba924d,0,0,0,1);
   const globe=(u,v,k,r)=>{
     a.shape('post',u,v-.18,k,r*.6,.19,r*.6,0x815531,0,0,0,1);
     a.shape('ball',u,v,k,r,r*1.29,r,0xfff1cf,0,0,0,0,'glow');
     a.panel(u,v,k,r*13,r*13,0,M.lamp,1,1,false,1);
     a.panel(u,v,k,r*13,r*13,pi/2,M.lamp,1,1,false,1);
   };globe(0,h+.27,0,.268);
   if(ornate){
     const bronze=0x986125;
     a.shape('post',0,h*.41,0,.084,h*.77,.084,0xc1c7c3);
     a.shape('post',0,.47,0,.162,.93,.162,bronze,0,0,0,1);
     a.shape('post',0,h-.65,0,.257,1.12,.257,bronze,0,0,0,1);
     a.shape('post',0,h-.46,0,.278,.71,.278,0xffefcc,0,0,0,1,'glow');
     a.shape('post',0,h-.078,0,.314,.127,.314,bronze,0,0,0,1);
     for(let j=0;j<8;j++){
       let u=Math.cos(j*pi/4),v=Math.sin(j*pi/4);
       a.line(u*.211,h-.455,v*.211,u*.211,h-.93,v*.211,.041,bronze);
       let profile=[[.2,-.8],[.39,-.91],[.59,-.87],[.77,-.66],[.84,-.51],[.89,-.36]];
       for(let k=1;k<profile.length;k++)a.line(u*profile[k-1][0],h+profile[k-1][1],v*profile[k-1][0],u*profile[k][0],h+profile[k][1],v*profile[k][0],.027,bronze,1);
       globe(u*.89,h-.218,v*.89,.158)
     }
     if(z>46&&z<350){
       for(let j of [-1,1]){
         a.box(.448*j,3.41,0,.73,1.61,.048,0xa82f25,0,1);
         for(let dir of [-1,1]){
           a.sign('新 师',.448*j,3.61,.031*dir,.65,.33,dir===1?0:pi,'#ffedaf',null,{script:true});
           a.sign('X J N U',.448*j,3.18,.031*dir,.58,.17,dir===1?0:pi,'#ffedaf',null)
         }
       }
       a.box(0,4.24,0,1.78,.052,.063,bronze,0,1)
     }
   }
   block(x,z,.3,.3,h,y,0,'post');a.shade(0,.063,0,1.2,1.2)
 }
 function bench(x,z,ang=0,y=0){
   const a=area(x,z,ang,y);
   for(let i=0;i<4;i++)a.box(0,.48,(i-1.5)*.16,2.1,.08,.14,0xb96e39,0,1);
   for(let i=0;i<3;i++)a.box(0,.71+i*.154,-.285,2.1,.124,.07,0xc88147,0,1);
   for(let s of [-1,1]){
     a.box(s*.79,.25,0,.078,.46,.46,metal,0,1);a.box(s*.79,.64,-.29,.072,.92,.073,metal,0,1);
     a.box(s*.94,.674,0,.065,.07,.64,metal,0,1);a.box(s*.94,.57,.25,.05,.22,.05,metal,0,1)
   }
   a.block(0,0,2.1,.71,1.05,0,0,'bench');a.shade(0,.065,0,2.95,1.2)
 }
 function guidepost(x,z,s1,s2){
   let a=area(x,z);a.shape('post',0,1.6,0,.073,3.2,.073,metal);a.block(0,0,.23,.23,3,0,0,'post');
   for(let [i,text] of [s1,s2].entries()){
      let y=2.83-i*.52,u=i?.42:-.42;a.box(u,y,0,2.52,.47,.12,i?0xa65032:0x215451);
      a.sign((i?'':'←  ')+text+(i?'  →':''),u,y,.066,2.35,.42,0,'#fff4df',null);
      a.sign((i?'←  ':'')+text+(!i?'  →':''),u,y,-.066,2.35,.42,pi,'#fff4df',null)
   }
 }
 function bike(x,z,ang){
    let a=area(x,z,ang);const col=0x269ac7;
    for(let s of [-1,1]){
      a.shape('bikeRing',s*.55,.34,0,.33,.33,.33,0x273539,0,0,0,2);
      for(let j=0;j<5;j++){let dx=.31*Math.cos(j*pi/5),dy=.31*Math.sin(j*pi/5);a.line(s*.55-dx,.34-dy,0,s*.55+dx,.34+dy,0,.007,0xa6b8b2,2)}
    }
    for(let l of [[-.55,.34,-.18,.86],[-.55,.34,0,.3],[-.18,.86,0,.3],[0,.3,.43,.73],[.55,.34,.38,1.03],[-.18,.86,.43,.73]])a.line(l[0],l[1],0,l[2],l[3],0,.035,col,2);
    a.box(-.19,.92,0,.26,.084,.19,0x263c43,0,2);a.box(.37,1.045,0,.05,.06,.52,0x283837,0,2);a.shade(0,.065,0,1.95,.49)
 }
 E.addGeo('bikeRing',new T.TorusGeometry(1,.068,5,24));M.lamp.side=T.DoubleSide;
 function pitch(x,z,w,d,type){
   const soccer=type==='soccer', track=type==='track';
   const across=type==='volley',shuttle=type==='badminton';
   decal(x,track?.039:.048,z,across?d:w,across?w:d,M.sports(type),1,1,across?pi*.5:0);
   E.squares.push([x,z,w,d,0,track?'#c77862':soccer?'#83b633':shuttle?'#497ea3':type==='basket'?'#d58869':across?'#eda75d':'#56b1a5']);
   if(track)return;
   if(across||shuttle){
     const a=area(x,z,across?pi*.5:0),span=(across?d:w)*.933,height=across?2.41:1.55,deep=across?.93:.70;
     for(const s of [-1,1]){
        a.box(s*span*.5,height*.5,0,.085,height+.15,.085,0x347988);
        a.block(s*span*.5,0,.132,.132,height+.15,0,0,'post')
     }
     a.panel(0,height-deep*.5,0,span,deep,0,M.net,Math.round(span),1,false,1);
     a.box(0,height,0,span,.044,.045,0xfffefa,0,1);
     a.block(0,0,span,.08,deep+.07,height-deep,0,'wall');return
   }
   if(type==='tennis'){
     for(let s of [-1,1])box(x+s*w*.45,.61,z,.08,1.2,.08,metal);
     for(let i=0;i<13;i++)box(x,.1+.076*i,z,w*.89,.017,.025,i===12?0xfff9e8:metal,0,2);
     for(let i=0;i<100;i++)box(x+(i-50)*w*.009,.56,z,.012,.91,.021,metal,0,2);
     return
   }
   for(let s of [-1,1]){
     let a=area(x,z+s*d*(soccer?.466:.46),s===1?pi:0);
     if(soccer){
       for(let i=0;i<3;i++)a.box(0,2.51-i*.07,-i*.81,7.5,.114,.114,0xfff4ea);
       for(let j of [-1,1]){
         a.box(j*3.7,1.3,0,.11,2.5,.11,0xfff4ea);a.box(j*3.7,1.2,-1.62,.09,2.4,.09,0xfff4ea);
         a.block(j*3.7,0,.11,.11,2.6,0,0,'post');
       }
       for(let j=-18;j<=18;j++)a.box(.2*j,1.22,-1.62,.017,2.36,.017,0xe7ede4,0,2);
       for(let j=1;j<=14;j++)a.box(0,j*.162,-1.62,7.4,.019,.017,0xe7ede4,0,2)
     }else{
       a.box(0,1.63,-.62,.16,3.28,.16,0x327c71);a.box(0,3.26,.03,.14,.14,1.4,0x327c71);
       a.box(0,3.49,.77,1.83,1.13,.12,0xe2e1d8);a.box(0,3.34,.85,.72,.51,.02,0xdd6136);a.box(0,3.36,.87,.6,.4,.02,0xfef3e9);
       a.shape('bikeRing',0,3.03,1.19,.31,.31,.31,0xe34525,0,pi/2);a.block(0,-.62,.18,.18,3,0,0,'post')
     }
   }
 }
 function streets(){
   addTerrain(E,M);
   square(0,120,65,190);square(0,5,106,42);
   for(let x of [-27,-24,-10,10,24,27])decal(x,.041,116,Math.abs(x)===24?.45:1.02,183,M.trim,.6,57);
   for(let i=0;i<8;i++){
     let z=35+i*22;
     decal(0,.039,z,53,.37,M.trim,18,.2);
     for(let x of [-12,12]){decal(x,.043,z,2.52,2.52,M.trim,.52,.52,pi/4);decal(x,.044,z,1.62,1.62,M.stone,.36,.36,pi/4)}
   }
   for(let s of [-1,1]){
     for(let i=0;i<12;i++){
       let z=18+i*16;if([34,114,210,226,290].includes(z))continue;
       tree(s*23,z,6.12+rand()*1.37,i%4===2?'spire':'broad',i%5===3?'gold':'green');
       if(i%2===0)lamp(s*18.6,z+3.6,true);
       if(i%3===1)bench(s*20.1,z+4.6,-s*pi/2);
       if(i%3!==2)bed(s*22.4,z+1,4.1,11,i%2===0?[0xe8444c,0xff5367,0xec3845]:[0xffd140,0xfff7dd,0xff9033])
     }
     for(let i=0;i<5;i++){
       let z=37+i*37.9;
       bed(16*s,z,2.3,11.4,[0xf7483c,0xffda44,0xff9836]);
     }
   }
 }
 return {bed,lamp,tree,square,road,bench,guidepost,pitch,bike,streets}
}
