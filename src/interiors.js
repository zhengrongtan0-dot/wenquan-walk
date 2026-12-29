import {pi,pick,rand,randomizer} from './engine.js'
import * as T from 'three'
const tableWood=0xc48a58,frame=0x594537,white=0xfff0d5,teal=0x397772;
export function roomFixtures(E,M){
 const ink=0x344340;
 const shades=[0x8c4236,0x669f97,0x805636,0xc68e50,0x315579,0xd8bc8f,0xe6d2b1,0x54676e];
 const choice=randomizer(234);
 function bookcase(a,width=2.3,h=2.36){
   a.box(0,h*.5,0,width,h,.39,frame,0,1);a.block(0,0,width,.42,h);
   for(let j=0;j<6;j++){
     let y=(j+.5)*h/6;
     for(let s of [-1,1]){
       for(let x=-width*.5+.11;x<width*.5-.06;x+=.115){
         let tall=.235+choice()*.116;
         a.box(x,y-.165+tall*.5,.135*s,.104,tall,.211,shades[Math.floor(choice()*shades.length)],0,3);
         if(choice()<.47)a.box(x,y-.11,s*.246,.084,.019,.01,white,0,3)
       }
       a.box(0,y-.178,.19*s,width,.054,.23,tableWood,0,2)
     }
   }
 }
 function desk(a,width=1.78,double=false,color=tableWood,withBooks=false){
   a.box(0,.787,0,width,.085,.83,color,0,2);
   for(let i of [-1,1]){
     a.box(i*(width/2-.11),.391,0,.074,.78,.62,frame,0,2);
     if(!double&&i===-1)continue;
     for(let j of [-1,1]){
       let x=j*width*.237;
       a.box(x,.456,.76*i,.43,.112,.42,0x86573b,0,2);
       a.box(x,.72,.955*i,.45,.45,.076,teal,0,2);a.box(x,.244,.76*i,.29,.45,.26,ink,0,3);
       if(withBooks){a.box(x,.853,.15*i,.34,.065,.244,pick(shades),.16*j,2);a.box(x,.863,.15*i,.3,.05,.25,white,.16*j,2)}
     }
   }
   a.block(0,double?0:.29,width,double?1.91:1.43,1,0,0,'bench');a.shade(0,.07,0,width*1.45,double?2.47:1.81)
 }
 function screen(a,w,h,text,bg='#325b4b'){
   a.box(0,0,0,w+.21,h+.25,.155,0x8a532e,0,1);
   a.box(0,0,.083,w,h,.024,0x305048,0,1);
   a.sign(text,0,.21,.114,w*.82,h*.41,0,'#fff6d6',bg,{edge:false,script:true});
   a.sign('新疆师范大学    ·    温泉校区',0,-h*.24,.114,w*.69,h*.21,0,'#d9ebce',null)
 }
 function potted(a){
   a.shape('post',0,.33,0,.302,.57,.302,0xcf9669,0,0,0,2);
   a.shape('post',0,.58,0,.34,.11,.34,0xffe3c1,0,0,0,2);
   for(let i=0;i<7;i++)a.shape('bud',Math.sin(i*2.4)*.22,1.04+rand()*.35,Math.cos(i*2.4)*.22,.26,.65,.22,pick([0x3a8752,0x609046,0x86ab54]),i*2.4,-.58,.05,2)
 }
 function decorate(a,kind,w,d,h,label){
   // Local zero is at the entrance. The hallway extends along -Z.
   const half=w/2;let back=-d+.22;
   for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
     let x=i*w*.326,z=-d*(j+.5)/4;
     a.box(x,h-.135,z,2.43,.092,.43,0xfff0d0,0,1,'glow')
   }
   for(let s of [-1,1]){
     potted(a.sub(s*(half-.98),-1.19));
     for(let i=0;i<3;i++){
       let z=-d*(i+.56)/3;
       a.box(s*(half-.11),1.88,z,.18,2.46,2.95,0x8a6240,0,2);
       a.box(s*(half-.21),1.88,z,.07,2.24,2.71,white,0,2);
       a.sign(['博学笃行','为人师表','桃李成蹊'][i],s*(half-.255),1.87,z,2.58,.77,-s*pi/2,'#9d402b',null,{script:true})
     }
     a.box(s*(half-.06),.24,-d*.5,.12,.46,d,0x9f704f,0,1)
   }
   if(kind==='housing'){
     // Shared ground-floor lobby, with a mail wall, waiting bench and closed lift.
     a.box(0,1.61,back,3.14,3.24,.39,0x515f61,0,1);
     for(let s of [-1,1]){
        a.box(.66*s,1.48,back+.22,1.29,2.93,.07,0x9ca7ac,0,2);
        const b=a.sub(3.51*s,back+.25);
        for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
           b.box(j*.71,1.48+k*.453,0,.692,.442,.206,0x385967,0,2);
           b.box(j*.71,1.54+k*.453,.112,.513,.046,.038,0xf8e5be,0,2);
           b.box(j*.71,1.405+k*.453,.111,.191,.077,.042,0xf6f5ee,0,3)
        }
        let c=a.sub(s*4.57,-4.47,s*pi/2);
        c.box(0,.44,0,2.76,.14,.61,0xb17145,0,1);c.box(0,.71,.299,2.76,.61,.15,0xa36539,0,1);
        for(let j of [-1,1])c.box(1.12*j,.215,0,.135,.43,.5,0x514336,0,2);
        c.block(0,0,2.74,.69,1.08,0,0,'bench');
     }
     a.sign('1 F',0,3.46,back+.22,.91,.45,0,'#fff0bb','#2d5053');
     a.box(1.72,1.25,back+.18,.21,.41,.09,0x475243,0,2);
     a.box(1.72,1.33,back+.24,.09,.09,.04,0xffecac,0,2,'glow');
     a.block(0,back+.12,9.26,.51,3.32)
   }else if(kind==='clinic'){
     screen(a.sub(0,back,0,2.48),7.7,1.51,'门诊服务台','#1a7772');
     a.box(0,.57,-d+2.45,7.38,1.14,1.27,0x468884);a.box(0,1.16,-d+2.45,7.52,.107,1.36,white);
     a.block(0,-d+2.45,7.52,1.36,1.24);
     for(let s of [-1,1]){
       const b=a.sub(s*4.21,-5.6,s*pi/2);
       for(let k=-1;k<=1;k++){
          b.box(k*.94,.56,0,.911,.112,.67,0x539aa1);
          b.box(k*.94,1.06,.343,.911,.93,.145,0x539aa1);
          b.box(k*.94,.29,0,.19,.58,.41,frame)
       }
       b.block(0,0,2.95,.923,1.5,0,0,'bench');
       a.box(s*1.87,1.559,-d+2.47,1.11,.683,.104,ink);
       a.box(s*1.87,1.559,-d+2.409,.984,.56,.044,0x95b5c4);
       a.sign(s>0?'取药':'挂号',s*1.86,.656,-d+1.798,1.91,.64,0,'#f6f8de',null)
     }
   }else if(kind==='gym'){
     screen(a.sub(0,back,0,2.45),8.2,1.88,'体育馆   ·   乒乓球区','#1f6667');
     for(let s of [-1,1])for(let k=0;k<2;k++){
       let b=a.sub(s*3.14,-3.79-k*5.14,pi/2);
       b.box(0,.771,0,1.55,.11,2.75,0x32629b);b.block(0,0,1.62,2.73,1.08,0,0,'bench');
       b.box(0,.901,0,1.67,.182,.023,0x213447);
       for(let j of [-1,1]){
         b.box(j*.745,.831,0,.024,.014,2.74,white);
         b.box(0,.831,j*1.343,1.55,.014,.03,white);
         for(let i of [-1,1])b.box(j*.67,.39,i*1.27,.081,.78,.081,frame)
       }
       b.box(0,.833,0,.016,.015,2.74,white);b.box(0,.99,0,1.67,.036,.027,white);
       b.shape('ball',.23,.856,1.11,.036,.036,.036,white,0,0,0,2);
       b.shape('disk',.04,.853,.781,.139,.026,.162,0xcf553b,0,0,0,2);b.box(.04,.854,.991,.05,.038,.164,tableWood,0,2)
     }
   }else if(kind==='gallery'){
     screen(a.sub(0,back,0,2.56),7.58,2.08,'大学生社团展','#594150');
     for(let s of [-1,1])for(let i=0;i<3;i++){
       let b=a.sub(s*3.892,-3.87-3.32*i,-s*.37);
       b.box(0,.483,0,2.5,.956,1.48,white);b.block(0,0,2.51,1.52,1.82,0,0,'bench');
       b.box(0,1.013,0,2.63,.125,1.58,tableWood);
       b.shape(['stone','disk','cone'][i],0,1.7,0,.66,1.27,.623,[0xdb6944,0x95b6c1,0x5aa490][i],s*.58,.15,.27,1);
       b.sign((s>0?['天山','初夏','林间']:['春日','远山','绿洲'])[i],0,.528,.761,1.42,.428,0,'#784c33',null)
     }
   }else if(kind==='library'){
     screen(a.sub(0,back,0,2.37),8.1,2.3,'黄文弼图书馆');
     for(let s of [-1,1]){
       for(let j=0;j<4;j++)for(let k=0;k<2;k++)bookcase(a.sub(s*(half-1.7-2.39*k),-4.08-j*3.81),2.355);
       for(let j=0;j<4;j++){
         let b=a.sub(s*3.4,-3.74-j*3.91);desk(b,2.59,true,0xc69767,true);
         b.box(0,1.06,0,.047,.55,.048,ink,0,2);
         b.box(0,1.35,0,1.01,.09,.12,0x8fb986,0,2)
       }
     }
     for(let s of [-1,1]){let b=a.sub(s*2.61,-d+2.14);b.box(0,.61,0,2.74,1.18,.85,tableWood,0,2);b.sign('咨 询 台',0,.73,.448,1.56,.55);b.block(0,0,2.74,.85,1.25)}
   }else if(kind==='classroom'||kind==='lecture'||kind==='lab'){
     screen(a.sub(0,back,0,2.22),Math.min(w*.72,8),2.28,kind==='lecture'?label:kind==='lab'?'探索与发现':'今天不点名');
     const rows=Math.min(4,Math.max(1,1+Math.floor((d-6.44)/2.38)))
     for(let s of [-1,1])for(let i=0;i<rows;i++){
       let b=a.sub(s*3.22,-3.2-i*2.38);
       if(kind==='lecture'){
         b.box(0,.39,0,3.74,.71,.69,0xa54031,0,2);b.box(0,.86,.39,3.74,.74,.19,0x973a2f,0,2);
         for(let j=-2;j<=2;j++)b.box(.9*j,.76,0,.11,.13,.85,tableWood,0,2);
         b.block(0,0,3.74,.85,1.18,0,0,'bench')
       }else{
         desk(b,3.59,false,kind==='lab'?0xc5cbc3:tableWood,kind!=='lab');
         if(kind==='lab')for(let k of [-1,1]){
           b.box(k*.9,.98,0,.06,.38,.06,ink,0,2);b.box(k*.9,1.22,0,.74,.464,.065,ink,0,2);b.box(k*.9,1.22,.039,.67,.376,.019,0x4f9caf,0,2)
         }
       }
     }
     a.box(0,.65,-d+2.2,2.28,1.26,.8,tableWood,0,1);a.box(0,1.305,-d+2.2,2.42,.1,.92,frame,0,2);a.block(0,-d+2.2,2.32,.96,1.4);
     a.sign('新 疆 师 范 大 学',0,.86,-d+2.629,2.03,.477,0,'#ffecb7',null)
   }else if(kind==='cafe'||kind==='market'){
     const food=kind==='cafe'?['拌面','抓饭','烤包子','大盘鸡','酸奶']:['鲜果','热饮','甜品','花店','文具'];
     for(let j=-2;j<=2;j++){
       let b=a.sub(j*w*.184,-d+1.71);
       b.box(0,.605,0,w*.177,1.18,1.41,0x85614d,0,1);b.box(0,1.21,0,w*.183,.126,1.55,white,0,1);
       b.block(0,0,w*.18,1.5,1.3);
       b.sign(food[j+2],0,3.03,.775,w*.171,.93,0,'#fff8cf',j%2?'#b75330':'#2e776d');
       for(let k=-1;k<=1;k++){
         b.shape('post',k*.69,1.31,.14,.32,.11,.32,white,0,0,0,2);
         b.shape('bud',k*.69,1.419,.14,.261,.164,.26,pick([0x719d37,0xffb045,0xe76931]),0,0,0,2)
       }
     }
     for(let s of [-1,1])for(let i=0;i<3;i++){
       const b=a.sub(s*3.7,-3.1-i*3.19);
       if(kind==='cafe')desk(b,3.3,true,0xead7a9);
       else{
         b.box(0,.761,0,4.1,1.51,1.25,tableWood,0,1);b.block(0,0,4.1,1.25,1.61);
         for(let j=0;j<7;j++)for(let l=0;l<5;l++)b.shape('ball',j*.54-1.67,1.66,l*.23-.48,.18,.18,.18,pick([0xeb603a,0xfed046,0x97bd35]),0,0,0,3);
       }
     }
   }else if(kind==='dorm'){
     screen(a.sub(0,back,0,2.18),5.2,1.49,'我们的寝室');
     for(let s of [-1,1]){
       for(let i=0;i<2;i++){
         const b=a.sub(3.65*s,-3.14-Math.min(5.12,d-7.61)*i);
         for(let l=0;l<2;l++){b.box(0,.56+l*1.54,0,1.43,.16,2.95,tableWood,0,1);b.box(0,.735+l*1.54,0,1.39,.18,2.91,i?0xa7c0bd:0xb5cadd,0,2);b.box(0,.88+l*1.54,-.956,1.14,.174,.49,white,0,2)}
         for(let j of [-1,1])for(let k of [-1,1])b.box(j*.713,1.4,k*1.46,.084,2.8,.084,frame,0,1);
         b.block(0,0,1.49,3,2.8)
       }
       desk(a.sub(2.92*s,-d+1.45),2.36,false,tableWood,true);bookcase(a.sub(s*(half-.56),-5.21,pi/2),2.4)
     }
   }else{
     screen(a.sub(0,back,0,2.02),Math.min(8,w*.83),2.31,label);
     for(let s of [-1,1])for(let i=0;i<3;i++){
       const b=a.sub(s*(half-2.2),-3.45-3.14*i,s*pi/2);
       b.box(0,.41,0,2.6,.71,.92,teal,0,1);b.box(0,.92,.38,2.63,.73,.19,0x558779,0,1);b.block(0,0,2.6,.93,1.29,0,0,'bench')
     }
     a.box(0,.61,-d+2.3,5.35,1.22,1.25,tableWood,0,1);a.block(0,-d+2.3,5.38,1.25,1.28)
   }
 }
 return decorate
}
