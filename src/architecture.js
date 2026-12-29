import {southGate} from './entrance.js'
import {headerArch,windowTrim,roofAir} from './facade-trim.js'
import * as T from 'three'
import {roomFixtures} from './interiors.js'
import {pi,TAU,rand,pick} from './engine.js'
const cream=0xf6dba9,lip=0x935338,base=0xb69982,trim=0xffeac4,recess=0x765439,iron=0x46403c,glass=0x3c5f75;
export function architecture(E,M,G){
 const {area,box,shape,sign,line,decal,block,plans,entries}=E;
 const decorate=roomFixtures(E,M);
 const mapColor={library:'#d89756',classroom:'#d69565',lecture:'#d3926b',lab:'#e1a362',dorm:'#b49e89',cafe:'#d88364',market:'#c97661',hall:'#c49264'};
 function bands(a,w,d,y,h,style='normal',front=true){
   const r=Math.max(1,Math.round(h/3.94)),n=Math.max(1,Math.round(w/3.56)),m=Math.max(1,Math.round(d/3.8));
   const mat=M.facade(style);
   if(front)a.panel(0,y+h*.5,d*.5+.012,w,h,0,mat,n/4,r/4);
   a.panel(0,y+h*.5,-d*.5-.012,w,h,pi,mat,n/4,r/4);
   for(let s of [-1,1])a.panel(s*(w*.5+.012),y+h*.5,0,d,h,s*pi*.5,mat,m/4,r/4)
 }
 function flat(a,x,z,w,d,h,style='normal',color=cream,solid=true){
   const b=a.sub(x,z);
   b.box(0,h*.5,0,w,h,d,color);
   bands(b,w,d,.87,h-1.75,style);
   b.box(0,.5,0,w+.25,1,d+.25,base);b.box(0,1.03,0,w+.38,.15,d+.38,trim,0,1);
   b.box(0,h-.58,0,w+.52,.94,d+.52,lip);
   b.box(0,h-.026,0,w+.83,.212,d+.83,trim);
   b.box(0,h+.069,0,w-.35,.22,d-.35,0x918884);
   if(solid)b.block(0,0,w+.25,d+.25,h);
 }
 function portal(a,w=8,ht=4.5){
   for(let s of [-1,1]){
     a.box(s*(w*.5+.27),ht*.49,.19,.54,ht,.44,trim);
     a.box(s*(w*.5-.04),ht*.48,0,.17,ht,.47,iron);
     a.box(s*(w*.5-1),1.84,0,1.93,3.69,.15,glass);
     a.box(s*(w*.5-1),.29,.021,1.96,.52,.18,iron);
     a.box(s*(w*.5-1.99),1.85,0,.14,3.7,.23,iron);
     a.box(s*(w*.5-1.13),1.67,.118,.038,3.12,.066,0x90b5cc,0,1)
   }
   a.box(0,3.72,0,w,.135,.28,iron);a.box(0,(ht+3.8)*.5,0,w,ht-3.8,.27,glass);
   a.box(0,ht,.03,w+.95,.23,.68,trim);
   a.block(0,0,w+.48,.64,ht-3.61,3.61)
 }
 function shell(a,name,w,d,h,style,room,x,z,yaw,y){
   const type=room===true?'hall':room;
   const rw=type==='library'?24:type==='cafe'||type==='market'?18:14;
   const rd=type==='library'?21:type==='cafe'||type==='market'?16:14;let dz=d*.50,H=4.55;
   const ew=8.7,door=ew-4;
   a.box(0,H+(h-H)*.5,0,w,h-H,d,cream);
   bands(a,w,d,H,h-H-.83,style,type!=='library');
   if(type){
     const front=a.sub(0,dz);
     for(let s of [-1,1]){
       let width=(w-rw)*.5;
       a.box(s*(w-width)*.5,H*.5,0,width,H,d,cream);
       a.block(s*(w-width)*.5,0,width,d,H);
       front.box(s*(rw+ew)*.25,H*.5,-.146,(rw-ew)*.5,H,.29,cream);
       front.block(s*(rw+door)*.25,-.10,(rw-door)*.5,.64,H);
       let g=(w-ew)*.5;
       front.panel(s*(w-g)*.5,2.61,.017,g,3.51,0,M.facade('wing'),Math.round(g/3.51)/4,.25);
       front.box(s*(w-g)*.5,.446,.021,g,.883,.26,base);
     }
     front.box(0,H*.5,-rd-(d-rd)/2,rw,H,d-rd,0xf2ddbb);
     front.block(0,-rd-(d-rd)/2,rw,d-rd,H);
     front.box(0,H-.04,-rd*.5,rw,.1,rd,0xe2d4be);
     front.box(0,.025,-rd*.5,rw,.062,rd,0xe9d2ac);
     const [fx,fz]=front.at(0,-rd*.5);
     decal(fx,y+.057,fz,rw,rd,M.indoor,rw/5,rd/5,yaw);
     portal(front,ew,H);
     decorate(front,type,rw,rd,H,name);
     let [ex,ez]=front.at(0,0);
     entries.push({name,x:ex,z:ez,y,yaw,width:rw,depth:rd,type});
     a.block(0,0,w,d,h-H,H)
   }else{
     a.box(0,H*.5,0,w,H,d,cream);bands(a,w,d,1,H-1,style);
     a.box(0,.52,0,w+.21,1.04,d+.21,base);a.block(0,0,w,d,h)
   }
   if(type){
     a.panel(0,2.66,-dz-.017,w,3.5,pi,M.facade(style),Math.round(w/3.56)/4,.25);
     for(let s of [-1,1])a.panel(s*(w*.5+.017),2.66,0,d,3.5,s*pi/2,M.facade(style),Math.round(d/3.5)/4,.25)
   }
   for(let s of [-1,1])for(let v of [-1,1]){
     a.box(s*(w*.5-.5),h*.5,v*(dz-.46),1.26,h,1.27,trim);
     a.box(s*(w*.5-.5),.49,v*(dz-.46),1.4,.97,1.36,base)
   }
   a.box(0,H+.12,0,w+.49,.35,d+.53,trim);
   a.box(0,h-.62,0,w+.47,.96,d+.48,lip);a.box(0,h-.15,0,w+.8,.23,d+.87,trim);
   a.box(0,h+.016,0,w-.48,.27,d-.48,0x99938b);
   for(let s of [-1,1]){
     a.box(s*w*.29,h+.5,-d*.23,w*.17,1.17,d*.24,0xcab89f);
     a.box(s*w*.29,h+1.17,-d*.23,w*.18,.19,d*.25,0x746d68)
   }
 }
 function arch(a,w,h){
   a.box(0,h/2+2.14,-1.17,w,h+4.22,2.34,cream);
   a.box(0,h+4.26,-1.26,w+.35,.91,2.82,lip);a.box(0,h+4.85,-1.26,w+.64,.27,3,trim);
   a.panel(0,h*.5+1.66,.038,w*.79,h,0,M.arch);headerArch(a,w,h);
   a.block(0,-1.11,w,2.6,h+4);
   const r=w*.397;
   let cy=h*.66+1.69;
   for(let s of [-1,1]){
     a.box(s*r,(cy+1.46)/2,.19,.52,cy-1.42,.48,0xffd17a);
     a.box(s*w*.48,(h+2.9)*.5,.108,.44,h+2.9,.57,trim)
   }
   for(let j=0;j<24;j++){
     let u=(j+.5)*pi/24;
     a.shape('box',r*Math.cos(u),cy+h*.331*Math.sin(u),.168,.53,pi*r/24*1.1,.515,0xffd17a,0,0,Math.atan2(h*.331*Math.cos(u),-r*Math.sin(u))-pi/2,1)
   }
   a.box(0,1.03,.1,w+.26,2.06,.71,base);
   a.box(0,1.98,.31,w+.45,.26,1.09,trim)
 }
 function flatBlock(name,x,z,w,d,h,ang=0,kind='hall'){
   let b=area(x,z,ang);
   flat(b,0,0,w,d,h,kind==='dorm'?'dorm':'normal');
   plans.push({name,x,z,w,d,yaw:ang,kind,color:mapColor[kind]});
   if(name)b.sign(name,0,h*.46,d*.5+.13,w*.44,1.61,0,'#ffedcd','#925637');
   return b
 }
 function staircase(x,z,w,d,height,n,sgn=1,start=0,rail=true){
   let a=area(x,z,sgn===1?0:pi,start);
   for(let i=0;i<n;i++){
     let h=height*(i+1)/n;
     a.box(0,h/2,-d*i/n-d/n/2,w,h,d/n+.001,0xc5b9a7);
     a.box(0,h-.027,-d*i/n-d/n/2+.026,w,.054,d/n+.045,0xeedfc6)
   }
   E.floor(x,z-sgn*d*.5,w,d,start+height/n,start+height,sgn===1?1:0);
   if(rail)for(let s of [-1,1]){
     let k=w*.5*s;
     for(let j=0;j<n;j++){
       let h=height*(j+1)/n+.66;
       a.box(k,h/2,-(j+.5)*d/n,1.01,h,d/n+.002,0xbd9f85);
       a.block(k,-(j+.5)*d/n,1.02,d/n,h)
     }
     let angle=Math.atan2(height,d);
     a.shape('box',k,.77+height*.5,-d*.5,1.25,.25,Math.hypot(height,d)+.47,trim,0,angle);
     if(w>=20)for(let k1 of [.253,.41]){
       a.line(s*w*k1,1.06,.024,s*w*k1,height+1.06,-d,.055,iron,1);
       for(let j=0;j<=n;j+=3)a.line(s*w*k1,height*j/n,-d*j/n,s*w*k1,height*j/n+1.05,-d*j/n,.034,iron,1);
       a.block(s*w*k1,-d*.5,.071,d,height+1,0,0,'post')
     }
   }
 }
 function library(){
   const H=4.14;
   let a=area(0,-17,0,H);plans.push({name:'黄文弼图书馆',x:0,z:-17,w:44,d:34,yaw:0,kind:'library',color:mapColor.library});
   shell(a,'黄文弼图书馆',44,34,47.2,'tower','library',0,-17,0,H);
   for(let s of [-1,1]){
     flat(a,33.15*s,-7,24,37,13.42,'wing');
     flat(a,44.55*s,-11.49,17.6,31,10.9,'wing');
     plans.push({name:'',x:37.5*s,z:-24,w:31,d:37,yaw:0,kind:'library',color:mapColor.library});
     a.box(s*20.36,25.42,17.42,3.83,44.27,1.77,0xead2af);
     a.box(s*18.34,25,17.5,.41,43.29,1.72,0x846448);
     a.box(s*17.92,25,17.19,.65,42.08,1.16,0x323d44);
     a.box(s*21,25,-17.23,2.14,46.35,1.35,trim);
     a.box(s*22.2,24.54,11.81,1.91,42.9,2.6,0xecd4b4);
     a.box(s*21.85,24.35,-8,2.14,42.8,2.4,trim);
     a.box(s*22.14,24,2.4,.57,43.81,1.67,glass);
     a.box(s*16,2.48,18.13,10,4.92,2.48,base);
     for(let j=0;j<2;j++){
        let x=s*(10+j*5.36);
        a.box(x,2.72,18.38,4.73,5.23,1.94,base);a.panel(x,2.41,19.375,4.58,4.91,0,M.arch);
        a.block(x,18.36,5.36,2.18,5.12)
     }
     for(let j=0;j<4;j++){
       let x=s*(6.17+j*5.39);a.box(x,2.64,19.54,1.13,5.26,1.41,0xf7dfbd);
       a.box(x,.46,19.54,1.4,.88,1.62,0xaa8b6d);a.box(x,5.06,19.54,1.49,.47,1.66,trim);
       a.block(x,19.54,1.24,1.55,5.32)
     }
     a.block(s*20,18.4,4,2.6,5.12);
     a.box(s*17.773,25.08,17.285,.855,37.62,.451,0x354650);
     a.panel(s*17.757,24.082,17.536,1.137,35.39,0,M.facade('atrium'),.25,2.25);
     a.box(s*18.38,25.94,18.148,.26,38.66,.868,0x976f4e);
     a.box(s*22.025,24.13,7.278,1.381,36.76,6.513,0xceac85);
     a.panel(s*22.75,23.45,7.33,5.83,33.84,s*pi/2,M.facade('tower'),.5,2.25);
     a.box(s*22.437,29.32,-3.376,1,32.311,1.68,0xb8997c);
     for(let j=0;j<5;j++){
       let u=23.82+j*4.62;
       a.box(s*u,6.11,11.549,.947,12.24,1.29,0xecd9bd);
       a.box(s*u,1.09,11.64,1.11,2.18,1.43,0xb69982);
       a.block(s*u,11.49,1.05,1.32,12.24);
       if(j<4)a.panel(s*(u+2.31),6.244,11.698,3.857,9.552,0,M.facade('atrium'),.25,.75)
     }
     a.box(s*33.22,12.1,11.686,24.15,1.06,1.54,0xe3cbae);
     a.box(s*33.22,13.1,11.643,24.23,.51,1.62,0x8f6356)
   }
   a.box(0,5.67,18.84,46,1.22,4.65,0xe9cba0);
   a.box(0,6.36,18.96,46.41,.29,4.83,trim);a.block(0,18.87,46.41,4.89,1.64,4.94);
   a.sign('黄 文 弼 图 书 馆',0,5.77,21.235,14.9,1.55,0,'#773c28',null,{script:true});
   a.panel(0,23.76,17.056,35.68,35.34,0,M.facade('tower'),2.25,2.25);
   windowTrim(a.sub(0,17.057),35.68,6.09,35.34,9,9,'tower',true,(x,y)=>Math.abs(x)<3.597&&y>39);
   for(let k of [-1,1]){
     roofAir(a,k*12,9.65,48.32,3);
     roofAir(a,k*31.12,-17.3,13.55,2);
     for(let row=0;row<4;row++){
        const b=a.sub(k*(6.17+5.39*row),19.54);
        for(let side of [-1,1])b.box(side*.44,2.72,.718,.091,3.547,.031,0xd3b895,0,2);
        b.box(0,4.694,0,1.22,.177,1.57,0xb28e64,0,1);
        b.box(0,1.021,0,1.326,.123,1.566,0xf2d9af,0,1);
        b.box(0,4.948,-1.64,.928,.17,.57,0xffdda1,0,1,'glow')
     }
   }
   a.box(0,44.1,17.758,36.4,.412,1.27,0x715443);
   a.box(0,43.829,17.266,35.74,.278,.856,0x2b404f);
   a.box(0,45.86,17.52,44,3.64,1.99,0xf3dcbb);
   a.box(0,47.75,0,44.85,.33,36.92,0xe7d5bb);
   a.box(0,48,0,45.31,.22,37.43,0x997650);
   a.box(0,48.13,0,44.43,.23,36.55,0xa59a8d);
   for(let side of [-1,1]){
      a.box(0,48.59,18.19*side,44.82,.74,.486,0xdec7a3);
      a.box(side*22.13,48.59,0,.511,.74,36.31,0xdec7a3);
      a.box(0,48.99,18.19*side,44.96,.135,.579,0xffdfbc);
      a.box(side*22.13,48.99,0,.582,.135,36.42,0xffdfbc);
      a.box(side*16.85,48.72,-8.9,5.39,1.32,10.26,0xc6b397);
      a.box(side*16.85,49.431,-8.9,5.67,.14,10.62,0x746f69);
      for(let j=0;j<2;j++){
        let u=side*16.85,v=-11.31+4.51*j;
        a.shape('disk',u,49.778,v,1.659,.61,1.659,0x98988b);
        a.shape('disk',u,50.097,v,1.41,.089,1.41,0x5e6c6f);
        for(let k=0;k<5;k++)a.box(u,50.17,v,2.74,.053,.087,0xb4b1aa,pi*k/5,1)
      }
   }
   // Glazed lantern with a ridgeline, metal mullions and perimeter curb.
   a.box(0,48.53,1.8,11.06,.66,26.14,0x80766b);
   for(let s of [-1,1]){
     a.shape('box',s*2.61,49.27,1.8,5.43,.176,25.62,0x3e697b,0,0,-s*.17);
     a.box(s*5.402,48.815,1.8,.295,.379,26.17,0xd7d1bf);
     for(let i=-7;i<=7;i++)a.shape('box',s*2.61,49.396,1.8+i*1.832,5.49,.171,.111,0x93b7bb,0,0,-s*.17);
     for(let i=1;i<4;i++)a.box(s*i*1.32,49.858-i*.225,1.8,.101,.105,25.68,0x86a6b4)
   }
   a.box(0,49.895,1.8,.225,.185,25.83,0xcad6cf);
   a.panel(0,42.62,17.553,36,2.94,0,M.facade('atrium'),2.5,.25);
   a.box(0,42.63,18.38,7.19,7.17,1.52,trim);
   a.panel(0,42.63,19.213,5.68,5.89,0,M.facade('atrium'),.51,.51);
   a.box(0,39.09,18.36,7.56,.34,2.21,0xefdbc3);
   // Raised podium with two stairways, long parapets and planted flanks.
   box(0,H/2,-25.5,111,H,65,base);decal(0,H+.008,-25.5,111,65,M.stone,18,11);
   block(0,-25.5,111,65,H-.209);E.floor(0,-25.5,111,65,H);
   staircase(0,22.4,42,15.44,H,24);staircase(0,-70.8,30,12.85,H,22,-1);
   for(let s of [-1,1]){
     G.lamp(s*20.17,5,true,H);G.lamp(s*23.6,22.89,true);
     G.bed(s*32.7,15.88,16,5.1,[0xf5513c,0xffa728,0xffdb55]);G.tree(s*28,11.4,10.9,'broad','gold');
     G.tree(s*39,12.19,9.7,'broad','green');
     for(let j=0;j<5;j++)G.tree(s*(57.48+j*4.01),-24,12.6+rand()*3.6,'spire',j%2===0?'gold':'green');
     for(let j=0;j<3;j++){let x=s*(22.96+j*2.77);G.tree(x,4.57,5.81+j*.46,'spire',j===1?'gold':'green',H)}
     G.bench(s*12.5,5.53,pi,H)
   }
 }
 function gate(){
    southGate(E,M,G);
    const b=area(0,349);b.box(0,.27,0,9.47,.54,2.6,0x97836d);b.shape('stone',0,1.35,0,4.71,1.4,1.04,0xddb480);
    b.block(0,0,9.61,2.6,2.41);b.sign('博学笃行   为人师表',0,1.45,1.055,6.74,1.08,0,'#a83724',null,{script:true});
    b.sign('博学笃行   为人师表',0,1.45,-1.055,6.74,1.08,pi,'#a83724',null,{script:true});
    G.bed(0,352,11,2.1,[0xe5353b,0xfb4c41,0xff993c]);
 }
 return {portal,arch,flatBlock,flat,staircase,gate,library}
}
