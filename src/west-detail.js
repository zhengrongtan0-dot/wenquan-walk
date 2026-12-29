import * as T from 'three'
import {annexYard} from './annex-yard.js'
import {pi,texture,randomizer} from './engine.js'
import {W,westAngle,westNums,westRoof,westParapet,annex,annexShape} from './west-frame.js'

export const beige=0xefcd94,clay=0xb0634d,metal=0x513f37,pearl=0xffe3ae,stone=0x615452;
export const westArea=E=>E.area(...W(0,0),westAngle);
export function skin(E,M){
 if(M.cladding)return;
 // Matte square cladding tiles with recessed joints.
 M.cladding=E.canvasMat('外墙分缝',()=>texture(512,512,(c,w,h)=>{
   const r=randomizer(4307);
   c.fillStyle='#9d9182';c.fillRect(0,0,w,h);
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const col=Math.floor(238+r()*15);
      c.fillStyle='rgb('+[col,col,col]+')';c.fillRect(i*64+1,j*64+1,63,63);
      c.fillStyle='#fff';c.fillRect(i*64+1,j*64+1,63,.93);
   }
   for(let k=0;k<18841;k++){c.fillStyle=k%2?'#6c4d3319':'#ece1ba33';c.fillRect(r()*w,r()*h,1,1)}
 },true));
 const lightMap=lit=>texture(1024,512,(c,w,h)=>{
   const r=randomizer(1179);
   for(let i=0;i<4;i++){
      const x=i*w/4;
      let glass=c.createLinearGradient(x,0,x+28,h);
      glass.addColorStop(0,'#799aac');glass.addColorStop(.538,'#445e68');glass.addColorStop(.544,'#7b8987');glass.addColorStop(.935,'#284352');
      c.fillStyle=lit?'#000':glass;c.fillRect(x,0,256,h);
      if(lit)c.fillStyle=i!==1?'#deb993':'#746a54';
      else c.fillStyle=['#588094','#44647b','#374e5f','#436373'][i]+'55';
      c.fillRect(x+7,8,241,h-16);
      if(!lit){
         for(let j=0;j<6;j++){let t=r()*81+126;c.fillStyle='#d8ebff2a';c.fillRect(x+4,74+j*28,t,2.8)}
         c.fillStyle='#99bbcb4d';c.beginPath();c.moveTo(x,0);c.lineTo(x+141,0);c.lineTo(x+69,h);c.lineTo(x,h);c.fill()
      }
      for(let j of [0,249]){c.fillStyle=lit?'#000':'#3c4246';c.fillRect(x+j,0,7,h)}
      for(let j of [0,126,348,h-9]){c.fillStyle=lit?'#000':'#383732';c.fillRect(x,j,256,9)}
   }
 },true);
 M.ribbonGlass=E.canvasMat('竖窗夜灯',()=>lightMap(false),{emissiveMap:lightMap(true),emissive:0xffd493,emissiveIntensity:0});
 E.twilight.push(M.ribbonGlass)
}
export function tilePanel(a,M,x,y,z,w,h,color=beige,q=0){
 a.panel(x,y,z,w,h,0,M.cladding,w/6.26,h/6.26,false,q,color)
}
export function tallGlass(a,M,x,y,z,w,h,variant=0,double=true){
  a.box(x,y,z+.004,w+.144,h+.115,.098,metal);
  a.panel(x,y,z+.064,w,h,0,M.ribbonGlass,.25,1,false,0,0xffffff,(variant%4)*.25,0);
  a.box(x,y-h*.5,z+.108,w+.21,.086,.231,pearl,0,1);
  for(let s of [-1,1])a.box(x+s*(w*.5+.12),y,z+.11,.162,h+.296,.28,s===-1?0xd1a878:pearl,0,1);
  if(double)a.box(x,y,z+.112,.059,h,.087,0x3a4045,0,1);
  a.box(x,y+h*.474,z+.135,w+.37,.085,.31,0xe8c18e,0,1)
}

function verticalName(a,label,x,y,z,size,color='#fff1d8'){
   [...label].forEach((c,i)=>a.sign(c,x,y-i*size*1.157,z,size,size,0,color,null,{script:true,shadow:true}))
}

const concrete=0xebe5d6;
// Housing wings use six rows of windows. Blocks 12/13 are buff over red brick.
// The newer pair has a stepped white reveal above the two-storey red base.
export function dormSide(E,M,e,door,id,height){
   skin(E,M);
   const {length:L,a}=e,d=id>=100,short=L<21.5,main=e===door?.edge;
   const cap=height-.21,sill=7.829,skinColor=d?concrete:0xf1ce91;
   let foot=height-.58,lo=0;
   const panel=(x,w,y,h,c)=>{
      if(w<=.024||h<.03)return;
      a.box(x,y+h*.5,-.145,w,h,.286,c);
      tilePanel(a,M,x,y+h*.5,.006,w,h,c);
      a.block(x,-.094,w,.429,h,y)
   }
   if(main){
      let ofs=door.offset,left=L*.5+ofs-4.35,right=L*.5-ofs-4.35;
      panel((left-L)*.5,left,0,4.52,clay);
      panel((L-right)*.5,right,0,4.52,clay);lo=4.52
   }
   panel(0,L,lo,foot-lo,clay);
   a.box(0,foot-.054,0,L+.061,.486,.352,clay);
   // A deep reveal creates shadows independently of the painted panes.
   const reveal=short?0:L>40?d?5.11:2.51:1.83;
   const signed=d&&L>42&&(id===110?Math.cos(e.ang-westAngle)>.94:Math.cos(e.ang-westAngle)<-.94);
   let front=d&&L>40?1.714:0;
   if(signed)front=-.93;
   if(!short){
      a.box(front,(sill+foot-1.46)*.5,.108,L-2*reveal,foot-sill-1.46,.186,skinColor);
      tilePanel(a,M,front,(sill+foot-1.46)*.5,.207,L-2*reveal,foot-sill-1.46,skinColor)
   }
   if(signed)verticalName(a,id===110?'十四号学生公寓':'十五号学生公寓',L*.5-2.85,20.3,.139,1.436);
   let inner=L-1.278-(signed?4.56:0),n=short?1:Math.max(3,Math.round(inner/3.69)),step=inner/n;
   for(let j=0;j<n;j++){
     let u=(j+.5)*step-inner*.5-(signed?2.28:0),ww=short?1.941:Math.min(step*.603,2.136);
     if(short){
       a.box(0,height*.49,.056,ww+.411,height-.746,.131,0xe0b981);
       tilePanel(a,M,0,height*.49,.125,ww+.411,height-.785,0xe5bf8a)
     }
     for(let k=0;k<6;k++){
        if(main&&k===0&&Math.abs(u-door.offset)<5.4)continue;
        const v=k===0?2.441:6.426+(k-1)*3.578;
        let z=short?.139:k>=2&&Math.abs(u-front)<(L*.5-reveal)?.229:.031;
        const hh=short?1.868:d?2.17:1.896;
        a.box(u,v,z,ww+.142,hh+.142,.078,0x6a513e,0,1);
        a.panel(u,v,z+.042,ww,hh,0,M.ribbonGlass,.495,1,false,0,0xffffff,(j+2*k)%4*.25,0);
        a.box(u,v-hh*.5-.082,z+.131,ww+.271,.117,.322,d?concrete:0xddd1b5,0,1);
        a.box(u,v,z+.099,.063,hh+.087,.082,0xd5dbd5,0,1);
        if(d&&k>1&&!short){
           for(let s of [-1,1])a.box(u+s*(ww*.5+.112),v,z+.131,.188,hh+.339,.298,0xf8f3de,0,1)
        }
     }
   }
   for(let j of [-1,1])a.box(j*(L/2-.137),foot*.481,.063,.249,foot*.963,.207,0x9e513b,0,1);
   a.box(0,height-.228,-.091,L+.224,.41,.42,0xb96042);
   a.box(0,height-.039,-.113,L+.357,.094,.61,0xe2c7ad);
   a.box(0,foot-.926,.028,L+.107,.091,.178,0x9a513f,0,1);
   const base=(x,w)=>{
      if(w<=.1)return;
      a.box(x,.246,.076,w,.47,.167,stone);
      a.box(x,.496,.12,w+.017,.035,.19,0xd69c78,0,1)
   }
   if(main){let w=L/2+door.offset-4.35,v=L/2-door.offset-4.35;base((w-L)*.5,w);base((L-v)*.5,v)}
   else base(0,L);
}
export function dormRoof(E,M,id,door){
   const a=westArea(E),h=westParapet[id],s=westRoof[id],d=id>=100;
   const u0=d?-76.5:0,u1=d?-25.2:53.7,v0=id===2||id===116?0:id===3?98:101.8,dir=v0?-1:1;
   const b=E.area(...W(0,0),westAngle);
   for(let [u,v,w,len] of [[u0+10,v0+dir*26.67,8.14,5.63],[u1-9.3,v0+dir*11.66,5.25,7.34]]){
      b.box(u,(h+s)*.5-.346,v,w,s-h+.379,len,d?clay:beige);
      b.box(u,s-.134,v,w+.428,.221,len+.42,metal);
      b.box(u,s-.051,v,w+.39,.102,len+.394,0xb8ac98);
      for(let j=-2;j<=2;j++)b.box(u+(w-1.285)*j*.181,h+.983,v+len*.5+.021,.522,1.168,.103,0x4c5752,0,1)
   }
   let a1=door.a;
   a1.box(0,4.08,1.66,10.95,.34,3.56,0x9c5340);
   a1.box(0,4.283,1.62,11.235,.148,3.885,0xffe5b2);
   for(let d of [-1,1]){
      a1.box(d*4.894,2.06,2.918,.514,4.103,.616,clay);
      a1.block(d*4.894,2.918,.514,.616,4.103)
   }
   const n=westNums[id];
   a1.sign(n+'号宿舍楼',0,4.653,3.681,7.63,1.381,0,'#fff7df','#934136');
   a1.sign(String(n),5.81,2.724,.291,1.257,1.345,0,'#fff3da','#285148')
}


export function lowWing(E,M,G){
 E.groupAs('WestAnnex');skin(E,M);
 const {u,v,w,d,h}=annex,x=u+w/2,z=v+d/2,[cx,cz]=W(x,z),a=E.area(cx,cz,westAngle);
 E.plans.push({name:'餐厅旁附房',points:annexShape,x:cx,z:cz,w,d,nFloors:1,yaw:westAngle,modelHeight:h,color:'#e4c38c'});
 a.box(0,2.702,0,w,5.72,d,beige);
 a.block(0,0,w,d,h);
 a.box(0,5.641,0,w+.157,.54,d+.149,0x8b8376);
 a.box(0,5.964,0,w-.146,.12,d-.137,0xa6a69c);
 const membrane=E.canvasMat('附楼屋顶卷材',()=>texture(256,512,(g,W,H)=>{
    const noise=randomizer(4491);
    g.fillStyle='#6f716e';g.fillRect(0,0,W,H);
    for(let j=0;j<4;j++){
       g.fillStyle='rgba(255,252,224,'+noise()*.065+')';g.fillRect(j*64,0,64,H);
       g.fillStyle='#434741';g.fillRect(j*64,0,2,H);
       g.fillRect(j*64,j*67,64,2)
    }
    for(let i=0;i<4961;i++){g.fillStyle=i%3?'#31241419':'#fbfaff24';g.fillRect(noise()*256,noise()*512,1,1+noise()*23)}
 },true))
 membrane.userData.membrane=true;
 a.panel(0,6.031,0,w-.55,d-.55,0,membrane,w/4,d/8,'level',0,0xf4f4f4);
 for(let j=0;j<4;j++){
   let L=j%2?d:w,c=a.sub(0,0,j*pi/2).sub(0,(j%2?w:d)*.5);
   c.box(0,5.917,0,L+.017,1.004,.262,beige);
   c.box(0,5.916,.117,L+.225,.922,.216,metal);
   c.box(0,h-.054,.065,L+.377,.099,.45,0xefebda);
   const n=j%2?9:11,pitch=(L-1.694)/n;
   tilePanel(c,M,0,2.761,.015,L,5.458,0xeec786)
   for(let k=0;k<n;k++){
      const x=(k-(n-1)*.5)*pitch,door=(j===2&&k===4)||(j===3&&k===1);
      let w=door?2.046:1.295;
      c.box(x,2.114,.034,w,4.136,.085,0x464849);
      c.box(x,4.36,.065,w,.323,.059,0xd9d5c3,0,1);
      c.box(x,2.844,.118,w+.079,.082,.128,metal,0,1);
      if(!door)c.panel(x,3.566,.103,w-.039,1.307,0,M.ribbonGlass,.25,.455,false,1,0x96abb0,.25*(k%4),.206);
      else{
         c.box(x,4.619,.702,3.939,.397,1.547,metal);
         c.box(x,4.82,.689,3.886,.067,1.484,pearl);
         c.box(x,1.901,.102,w-.139,3.817,.145,0x292b2c);
         for(let m of [-1,1])c.box(x+m*.104,1.36,.193,.041,.819,.138,0xbba786,0,1);
         c.box(x,.046,.825,w+.95,.098,1.602,0x9b724f)
      }
   }
 }
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    let x=(j-1.5)*6.338,z=(i-1)*7.302;
    a.shape('post',x,6.266,z,.063,.519,.063,0x605953,0,0,0,1);
    a.shape('post',x,6.128,z,.189,.218,.189,0x817365,0,0,0,1);
    a.shape('disk',x,6.537,z,.112,.05,.112,0xe3dccc,0,0,0,1)
 }
 const t=westArea(E);
 t.box(21.011,5.503,159.834,6.281,.276,3.47,metal);
 t.box(21.011,5.631,159.834,6.383,.12,3.66,0xe9d1a9);
 for(let u1 of [18.23,23.847])for(let v1 of [158.45,161.25]){
    t.box(u1,2.701,v1,.215,5.423,.241,metal);
    t.block(u1,v1,.251,.258,5.4)
 }
 annexYard(E,M,t);
 G.square(...W(38.64,141.42),30.02,4.376,M.walk,westAngle,.037);
 G.square(...W(20.67,158.27),6.65,29.15,M.walk,westAngle,.029);
}
export function diningFacade(E,M,G,A){
   skin(E,M);
   const t=westArea(E),h=12.6;
   const u=-18,v=165.66,L=42.47,D=48.6;
   // Main shared dining hall. The openings at the north and south ends face each other.
   for(let s of [-1,1]){
      const a=t.sub(u,v+s*D/2,s===-1?pi:0);
      const gap=8.7,w=(L-gap)*.5;
      for(let b of [-1,1]){
         const x=b*(w+gap)*.5;
         a.box(x,6.069,-.173,w,12.199,.348,beige);
         tilePanel(a,M,x,6.271,.012,w,12.44);
         a.block(x,-.131,w,.436,h);
         a.block(3.342*b,0,2.01,.363,4.171);
         for(let j=0;j<5;j++){
            let uu=b*(6.87+j*3.064);
            for(let i=0;i<2;i++)tallGlass(a,M,uu,(i?8.74:2.757),0,1.409,i?4.63:4.096,i+j,false);
            a.box(uu,5.779,.078,1.418,1.867,.079,0x574d45,0,1)
         }
         a.box(x,.222,.117,w,.416,.201,stone);
      }
      a.box(0,8.35,-.176,gap+.018,7.958,.365,beige);tilePanel(a,M,0,8.555,.05,gap,7.751);
      a.block(0,-.081,gap,.413,8.08,4.46);
      a.box(0,5.363,1.504,17.356,.395,3.587,beige);
      a.box(0,5.559,1.503,17.405,.18,3.631,pearl);
      a.box(0,5.224,3.23,17.46,.847,.286,metal);
      for(let j=-41;j<=41;j++)a.box(j*.207,5.214,3.385,.056,.827,.085,0x7d6256,0,1);
      A.portal(a,8.7,4.61);
      for(let j=-1;j<=1;j++)tallGlass(a,M,j*2.861,8.7,.047,1.89,4.349,3-j);
      a.sign('第六餐厅   ·   第七餐厅',0,5.241,3.461,10.27,1.023,0,'#ffedb8','#573d30');
      a.sign('一层  六餐　　二层  七餐',6.262,2.227,.292,3.165,.684,0,'#fff3d4','#32544e');
      a.box(0,h-.359,-.076,L+.29,.689,.369,beige);
      a.box(0,h-.059,-.118,L+.431,.142,.538,0x836a58);
      G.square(...a.at(0,4.98),20.18,10.15,M.stone,westAngle,.034)
   }
   t.box(u,12.01,v,L,.522,D,0xe2d9cb);
   t.box(u,12.285,v,L-.392,.071,D-.391,0xb8aa99);
   t.block(u,v,L,D,.512,11.76)
   // Two strips of service space follow the stepped perimeter in the plan.
   for(let s of [-1,1]){
      let edge=s<0?-39.24:3.23;
      t.box(edge,6.131,v,.38,12.267,D,beige);
      t.block(edge,v,.416,D,h);
      t.box(edge,h-.327,v,.376,.634,D,beige);
      t.box(edge,h-.054,v,.631,.123,D+.181,metal);
      for(let z of [143.34,187.855])tallGlass(t.sub(edge,z,s*pi/2),M,0,6.45,.207,2.31,9.53,2);
   }
   for(let [left,right,front,back,H] of [[-47.5,-39.24,145.4,185.75,11.7],[3.23,11.87,145.4,185.75,11.7],[11.87,17.96,145.4,169.2,11.3]]){
      let x=(left+right)*.5,z=(front+back)*.5,w=right-left,d=back-front;
      t.box(x,H*.5-.12,z,w,H+.186,d,beige);
      t.block(x,z,w,d,H);
      t.box(x,H-.065,z,w+.34,.15,d+.21,metal);
      t.box(x,H+.015,z,w-.491,.112,d-.465,0xd0c4b4);
      let s=left<0?-1:1;
      for(let [u0,v0,ang,L0] of [[x,front,pi,w],[x,back,0,w],[s<0?left:right,z,s*pi/2,d]]){
         const a=t.sub(u0,v0,ang),n=Math.floor(L0/3.041);
         tilePanel(a,M,0,H/2,.009,L0,H-.18);
         for(let j=0;j<n;j++)for(let b=0;b<=1;b++)tallGlass(a,M,((j+.5)/n-.5)*L0,2.623+b*5.633,.018,1.294,3.975,b+j,false)
         a.box(0,5.35,.206,L0+.432,.74,.416,metal);
         for(let j=0;j<L0/.272;j++)a.box(.272*j-L0/2,5.363,.444,.065,.756,.08,0x7e624a,0,1)
      }
   }
   for(let k=0;k<2;k++){
      const z=k?183.949:147.403,x=-.426;
      const a=t.sub(x,z,k?0:pi);
      a.box(0,13.77,0,6.497,3.584,11.614,beige);
      a.box(0,15.526,0,6.781,.146,11.914,metal);
      a.box(0,7.69,6.098,6.495,15.441,.517,beige);
      tilePanel(a,M,0,7.719,6.365,6.488,15.373);
      verticalName(a,'学生食堂',0,13.341,6.399,1.608,'#982e2d');
      a.block(0,6.229,6.498,.388,15.581)
   }
   // Vertical screen on the front corner. The rising line on the blades suggests a mountain range.
   for(let i=0;i<29;i++){
      let x=3.348+i*.43,h=.86+.67*Math.sin(i*.27)+.322*Math.cos(i*.62);
      t.box(x,8.41,144.968,.079,5.583,.871,0xeae0cf,0,1);
      t.box(x,6.17+h,144.482,.081,.665,.206,metal,0,1)
   }
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      let x=-34.6+i*4.614,z=149.271+j*15.013;
      t.box(x,12.648,z,1.456,.582,1.164,0x9d9386,0,1);
      t.box(x,12.947,z,1.58,.118,1.24,0x675f58,0,1)
   }
}

