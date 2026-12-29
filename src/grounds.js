import {canopyAssets,branches} from './canopies.js'
import {botanicalMeshes,treeDetail} from './botany.js'
import {bareCrown,makeTwigs,courtyardTimber} from './crowns.js'
import * as T from 'three'
import {addTerrain} from './land.js'
import {pi,TAU,rand,pick,inBounds,randomizer,texture,clamp} from './engine.js'
export function grounds(E,M){
 makeTwigs(E);botanicalMeshes(E);canopyAssets(E);courtyardTimber(E);
 const {area,box,shape,line,block,panel,decal,sign,shade}=E;
 const foliage=[0x79a343,0x679243,0x548754,0x83ac4e,0x548643,0x709f55],autumn=[0xefaa31,0xeeb23d,0xf3c047,0xd87a34,0xd6b239],flowers=[0xff906c,0xfff3bc,0xff8259,0xe64155];
 const metal=0x314843;
 function square(x,z,w,d,m=M.stone,angle=0,y=.03,tile=6){
   decal(x,y,z,w,d,m,w/tile,d/tile,angle);E.squares.push([x,z,w,d,angle,m===M.wood?'#d5b187':'#efdfbf'])
 }
 function road(ax,az,bx,bz,width=9,type='lane'){
   let x=(ax+bx)/2,z=(az+bz)/2,angle=Math.atan2(bx-ax,bz-az),d=Math.hypot(ax-bx,az-bz),a=area(x,z,angle);
   E.roads.push([ax,az,bx,bz,width,type]);let lane=type==='lane'||type==='ridge',m=lane?M.asphalt:type==='wood'?M.wood:M.walk;
   let h=(lane?.013:type==='wood'?.028:.021)+E.roads.length*.000015;
   decal(x,h,z,width,d+width*.32,m,width/6,d/6,angle);
   for(let s of [-1,1]){
     let [u,v]=a.at(s*(width/2-.09),0);
     if(lane){
       const [p,q]=a.at(s*(width/2-.294),0)
       decal(p,h+.004,q,.137,d,M.paint,1,1,angle,0xeee9dc)
       decal(u,h+.002,v,.123,d,M.trim,.047,d/3.2,angle,0xdad0be,1)
     }else decal(u,h+.002,v,.15,d,M.trim,1,d,angle,0xb7b4b1)
   }
   if(lane&&width>=7.65&&d>5.32){
      const gap=width>=10?0:Math.min(6.5,d*.24)
      decal(x,h+.006,z,.146,d-gap,M.paint,1,1,angle,0xeac24f)
   }else if(lane&&type!=='ridge')for(let i=-d/2+8;i<d/2-5;i+=6){
     const [u,v]=a.at(0,i);decal(u,h+.004,v,.13,2.8,M.paint,1,1,angle,0xeac759,1)
   }
 }
 function tree(x,z,h=8,style='broad',type='green',y=0,decorative=false){
   if(style==='fir')type='green';
   let r=rand(),col=pick(type==='gold'?autumn:type==='pink'?[0xffb7b5,0xf6c1bd,0xf4cebf,0xe88e88]:foliage),c=new T.Color(col);
   const tall=style==='spire',fir=style==='fir',w=h*(tall?.148:fir?.22:.30)*(1+r*.22);
   if(!decorative){block(x,z,h*.042,h*.042,h*.47,y,0,'tree');E.trees.push([x,z,w,col])}
   const mature=style==='courtyard'
   if(mature){
     const k=Math.floor(r*3)
     shape('grove'+k,x,y,z,h,h,h,0x534337,r*TAU,0,0,0,'nature')
     shape('winterFork'+k,x,y,z,h,h,h,0x44372e,r*TAU,0,0,2,'nature')
   }else shape('post',x,h*.255+y-.15,z,h*.023,h*.51+.30,h*.023,0x7e5433,0,0,0,0);
   if(!decorative){
     shade(x,y+.066,z,w*2.7,w*2.2);
     if(!mature)shape('post',x,y+.65,z,h*.0235,1.24,h*.0235,0xf6eed9,0,0,0,1)
   }
   if(fir){
     for(let i=0;i<3;i++)shape('cone',x,h*(.415+.17*i)+y,z,w*(.75-.14*i),h*.55,w*(.75-.14*i),c.clone().multiplyScalar(.55+.08*i),i);
     shape('needles',x,h*.578+y,z,w,h*.44,w,c.clone().multiplyScalar(1.08),r*TAU,0,0,1,'pine')
   }else{
     let core=h*(tall?.59:.66)+y;
     let seasonal=!tall||r>.471;
     if(seasonal)bareCrown(E,x,z,h,w,y);
     if(!tall&&!decorative)treeDetail(E,x,z,h,w,core,col,r);
     const stem=E.anchored(x,z)
     branches(E,x,core,z,w*(tall?1.09:1.2),h*(tall?.437:.345),col,r,tall,seasonal)
     shape(seasonal?'crown':'leaf',x,core,z,w*(tall?.814:.827),h*(tall?.371:.283),w*(tall?.816:.851),c.clone().multiplyScalar(.746),r*3);
     let n=tall?4:7;
     for(let i=0;i<n;i++){
       let a=i*2.399+r*5,rx=Math.sin(a)*w*(tall?.48:.65),rz=Math.cos(a)*w*(tall?.47:.65);
       let yy=core+(rand()-.5)*h*(tall?.43:.27),sc=w*(.36+.167*rand());
       stem.shape(seasonal?(i%2?'twig':'crown'):(i%2?'bud':'leaf'),rx,yy,rz,sc,h*(tall?.152:.14),sc*.93,c.clone().multiplyScalar(.637+rand()*.39),a,0,0,1);
       
     }
     if(!decorative)for(let i=0;i<28;i++){
       let a=rand()*TAU,v=rand()*2-1,d=Math.sqrt(1-v*v)*w*(.82+rand()*.26),sc=w*(.146+rand()*.154);
       const tint=c.clone().multiplyScalar(.696+rand()*.384)
       if(i%3===0)stem.shape(seasonal?'twig':'bud',Math.sin(a)*d*.81,core+v*h*(tall?.34:.238),Math.cos(a)*d*.81,sc,sc*.87,sc,tint,a,.1,.1,2)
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
   const garden=ornate==='garden'
   let a=area(x,z,0,y),h=garden?2.93:ornate?5.85:4.7;
   a.shape('post',0,h/2,0,.077,h,.077,metal);a.shape('post',0,.46,0,.155,.92,.155,metal,0,0,0,1);
   a.shape('post',0,.15,0,.26,.29,.26,0x8e8271,0,0,0,1);
   a.shape('post',0,h-.5,0,.106,.1,.106,0xba924d,0,0,0,1);
   const globe=(u,v,k,r)=>{
     a.shape('post',u,v-.18,k,r*.6,.19,r*.6,0x815531,0,0,0,1);
     a.shape('ball',u,v,k,r,r*1.29,r,0xfff1cf,0,0,0,0,'glow');
     a.panel(u,v,k,r*13,r*13,0,M.lamp,1,1,false,1);
     a.panel(u,v,k,r*13,r*13,pi/2,M.lamp,1,1,false,1);
   };globe(0,h+.27,0,garden?.213:.268);
   if(garden){
     for(let i=0;i<4;i++){
       const x=.443*Math.cos(i*pi/2),z=.443*Math.sin(i*pi/2)
       a.line(0,h-.644,0,x,h-.466,z,.042,0x62472d,1)
       globe(x,h-.224,z,.204)
     }
   }else if(ornate){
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
 function bike(x,z,ang,col=0x0ca8ce,base=.044){
    // One plumb frame per bike. Both tyres touch the pavement even on a slight incline.
    const a=E.anchored(x,z,ang).sub(0,0,0,base),tyre=0x233037,light=0xd8e6e3
    for(let s of [-1,1]){
      const cx=s*.541
      a.shape('bikeRing',cx,.333,0,.317,.317,.317,tyre,0,0,0,1)
      a.shape('bikeRing',cx,.333,0,.296,.296,.296,col,0,0,0,2)
      a.line(cx,.333,-.065,cx,.333,.065,.046,light,2)
      for(let j=0;j<6;j++){
        let dx=.287*Math.cos(j*pi/6),dy=.287*Math.sin(j*pi/6)
        a.line(cx-dx,.333-dy,0,cx+dx,.333+dy,0,.006,0xabbcb8,3)
      }
      a.line(-.18,.84,s*.041,-.541,.333,s*.059,.022,col,2)
      a.line(.451,.704,s*.044,.541,.333,s*.057,.026,light,2)
      a.line(.333,1.061,s*.169,.268,1.083,s*.272,.024,tyre,2)
    }
    a.line(-.541,.333,0,.046,.285,0,.052,col)
    a.line(-.186,.887,0,.046,.285,0,.043,col)
    a.line(.045,.285,0,.447,.725,0,.056,col)
    a.line(.534,.333,0,.358,1.071,0,.034,col)
    a.line(.351,1.063,-.24,.351,1.063,.24,.024,tyre,1)
    a.box(-.201,.925,0,.289,.085,.177,tyre,0,1)
    a.box(-.357,.532,0,.249,.21,.105,0xf7f7ed,-.025,1)
    a.box(.611,.808,0,.307,.178,.332,col,0,1)
    a.box(.611,.901,0,.336,.031,.352,light,0,2)
    a.box(.611,.921,0,.307,.017,.305,0x18718e,0,2)
    a.box(.782,.84,0,.014,.058,.124,0xffe3ab,0,2)
    a.line(-.35,.317,.036,-.267,-.016,.174,.016,tyre,2)
    a.line(.037,.301,-.117,.037,.301,.12,.077,tyre,2)
    a.shade(0,.075,0,2.05,.574)
 }
 E.addGeo('bikeRing',new T.TorusGeometry(1,.068,5,24));M.lamp.side=T.DoubleSide;
 function pitch(x,z,w,d,type,horizontal=false){
   const soccer=type==='soccer', track=type==='track';
   const across=type==='volley'||type==='shuttleEast'||horizontal,shuttle=type==='badminton'||type==='shuttleEast';
   decal(x,track?.039:.048,z,across?d:w,across?w:d,M.sports(type),1,1,across?pi*.5:0);
   E.squares.push([x,z,w,d,0,track?'#c77862':soccer?'#83b633':type==='shuttleEast'?'#299b7c':shuttle?'#497ea3':type==='basket'?'#d58869':across?'#eda75d':'#56b1a5']);
   if(track)return;
   if(across&&!soccer||shuttle){
     const a=area(x,z,across?pi*.5:0),span=(across?d:w)*.933,height=shuttle?1.55:2.41,deep=shuttle?.70:.93;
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
     let a=horizontal?area(x+s*w*.466,z,-s*pi/2):area(x,z+s*d*(soccer?.466:.46),s===1?pi:0);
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
 function streets(){addTerrain(E,M)}
 return {bed,lamp,tree,square,road,bench,guidepost,pitch,bike,streets}
}
