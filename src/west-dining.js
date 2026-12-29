import {pi,randomizer} from './engine.js'
import {W,westAngle} from './west-frame.js'
import {canteen as S} from './canteen.js'
import {westArea,diningFacade,lowWing,metal,beige,pearl} from './west-detail.js'

const ivory=0xf8e8c9,brass=0xc7985c,iron=0x3f4543,teal=0x316960;
const food=[['抓饭','拌面','烤包子','家常小炒','酸奶','馕饼'],['米粉','汤饭','番茄鸡蛋面','奶茶','水饺','大盘鸡']];
function serving(a,b,rng){
 let shades=b?[0x843d2e,0x9d4f32,0xcc7441]:[teal,0x21645c,0x417361];
 const shade=shades[Math.floor(rng()*3)];
 for(let i=0;i<6;i++){
   let u=(i-2.5)*6.076;
   const stall=a.sub(u,0);
   stall.box(0,2.459,-1.229,6.041,4.763,.173,ivory);
   stall.box(0,1.956,-1.09,5.66,1.784,.254,0x394946);
   stall.box(0,.519,.181,5.981,.998,1.181,shade);
   stall.box(0,.986,.225,6.034,.107,1.296,0xe2dbcd);
   stall.box(0,.092,.799,5.963,.162,.091,0x625042,0,1)
   stall.box(0,3.441,-.282,6.032,1.289,2.309,shade);
   stall.box(0,2.797,.751,6.054,.085,.396,brass);
   stall.sign(food[b][i],0,3.422,.904,4.512,1.042,0,'#fff5d4',null,{script:true})
   for(let j of [-1,1]){
      stall.box(j*2.832,1.803,.192,.181,3.49,.262,brass);
      stall.box(j*2.732,3.434,.887,.045,.812,.09,0xdeb26c,0,1);
      stall.box(1.045*j,2.612,.006,1.738,.097,.436,0xffe7bf,0,1,'glow');
   }
   // Pans, dishes and price cards are small pieces of scenario decoration.
   for(let j=0;j<5;j++){
      let x=(j-2)*.879;
      stall.box(x,1.089,.278,.656,.164,.694,0x777d76,0,1);
      stall.box(x,1.179,.278,.573,.035,.598,[0xb5482c,0xea9f38,0x668537,0xf4e1b3,0x91482f][j],0,1)
      for(let k=0;k<5;k++)stall.shape('bud',x+rng()*.435-.21,1.214,.081+rng()*.39,.108,.076,.113,[0xf2bc5a,0x8cac43,0xa84229,0xf3d286][k%4],k,0,0,2)
   }
   stall.box(-2.143,1.224,.884,.893,.251,.057,pearl,0,1);
   stall.box(2.296,1.364,.485,.443,.657,.3,0x3c4747,0,1);
   stall.box(2.276,1.524,.655,.339,.223,.056,0x4a9f91,0,1);
 }
 a.block(0,-.152,36.438,2.92,5.49)
}
function diningTable(a,seat,rng){
   const ht=.793;
   a.box(0,ht,0,1.144,.088,2.411,0xdbad72,0,1);
   a.box(0,ht-.078,0,1.086,.065,2.36,metal,0,1);
   for(let j of [-1,1]){
     a.box(0,.397,j*.873,.145,.778,.198,iron,0,1);
     a.box(0,.107,j*.873,.864,.116,.218,iron,0,1);
     for(let i of [-1,1]){
       let u=j*.918,v=i*.587;
       a.box(u,.264,v,.12,.429,.183,iron,0,1);
       a.box(u,.442,v,.609,.101,.65,seat,0,1);
       a.box(u+.252*j,.682,v,.078,.522,.61,seat,0,1);
       a.box(u,.067,v,.443,.056,.456,iron,0,1)
     }
   }
   a.block(0,0,2.485,2.51,1.025,0,0,'bench');
   if(rng()<.59){
     a.box(.242,.862,.41,.519,.042,.751,0x8b4e32,0,1);
     a.shape('disk',.214,.942,.549,.178,.129,.178,0xf8ede1,0,0,0,1)
     a.shape('disk',.214,1.009,.549,.157,.041,.158,0xc87135,0,0,0,1)
     a.shape('post',.295,.997,.212,.086,.221,.086,0xf1f6e3,0,0,0,1)
     for(let i=0;i<2;i++)a.box(.112+i*.027,1.046,.561,.012,.023,.43,0x815332,.34,1)
   }else{
      a.box(0,.919,0,.229,.177,.323,0x357d6d,0,1);
      a.box(0,1.036,0,.033,.131,.174,ivory,0,1)
   }
}
function wallsAndSeats(E,M,t,floor,rng){
  const y=S.rise*floor,a=t.sub(S.axis,165.66,0,y),color=floor?0xb9592f:teal,tableColor=floor?0xe99c44:0x60a594;
  for(let s of [-1,1]){
     const wall=a.sub(20.96*s,0,-pi/2*s);
     wall.box(0,2.663,0,48.08,5.315,.223,ivory);
     wall.box(0,.752,.094,48.13,1.514,.144,color);
     serving(a.sub(s*18.91,0,-pi*.5*s),floor,rng);
     for(let j=-3;j<=3;j++){
        let v=j*5.236;
        for(let k of [7.636,12.29]){
          if(k<8&&floor&&j>1)continue;
          diningTable(a.sub(k*s,v),j%3?tableColor:0xf2c381,rng);
        }
        let x=15.594*s;
        if(j%3===0){
           a.box(x,2.719,v,.727,5.438,.79,0xf1d6a4);
           a.box(x,.753,v,.819,1.443,.891,color);
           a.block(x,v,.851,.891,5.56)
        }
     }
     let b=a.sub(0,s*23.873,s===1?pi:0);
     for(let q of [-1,1]){
        b.box(q*12.688,.616,0,16.491,1.16,.287,color);
        b.box(q*12.688,1.271,.08,16.491,.136,.205,brass);
        for(let m=0;m<5;m++){
           let u=q*(6.88+m*3.027);
           b.panel(u,2.93,.261,1.703,3.143,0,M.ribbonGlass,.25,1,false,1,0xe0ebed,(m%4)*.25);
           b.box(u,1.341,.27,1.991,.082,.435,0xecddbc,0,1);
           b.box(u,4.522,.32,1.991,.098,.425,0x785947,0,1)
        }
     }
     if(floor){
       b.box(0,.614,0,8.921,1.167,.309,color);
       b.panel(0,2.958,.232,7.99,3.176,0,M.ribbonGlass,1,1)
     }
     b.sign(floor?'七 号 餐 厅　·　2 F':'六 号 餐 厅　·　1 F',0,4.629,.297,8.622,.946,0,'#fff5d7',floor?'#993e28':'#145550');
     if(floor||s<0){
        const wall=a.sub(s*4.681,s*16.043,0);
        wall.box(0,.406,0,.861,.75,.861,metal,0,1);
        wall.block(0,0,.99,1.01,1.318,0,0,'hedge');
        for(let i=0;i<7;i++){
           let a=i*2.397;
           wall.shape('bud',.304*Math.cos(a),1.032+rng()*.195,.304*Math.sin(a),.316,.456,.299,i%2?0x4c6b39:0x668c45,a,.218,.563,1)
        }
     }
   }
   for(let z of [-21,-14,-7,0,7,14,21]){
      for(let u of [-15.5,-9.3,-4.18,0,4.18,9.3,15.5]){
         if(!floor&&u===0&&z>=-14&&z<=10)continue;
         let h=floor?5.49:5.304;
         a.box(u,h,z,2.489,.146,.855,0x877867,0,1);
         a.box(u,h-.087,z,2.304,.064,.768,0xfff2de,0,1,'glow');
      }
   }
   // Open walkways run from both doors and around the entire stairwell.
   const f=a.sub(0,floor?14.838:-17.369,floor?pi:0);
   f.box(0,4.248,0,6.16,1.034,.147,color);
   f.sign(floor?'2F　七号餐厅　↓ 六餐':'1F　六号餐厅　↑ 七餐',0,4.244,.084,6.027,.952,0,'#fff5db',floor?'#98442a':'#15594d');
   f.sign(floor?'七 号 餐 厅':'六 号 餐 厅',0,4.244,-.084,6.027,.952,pi,'#fff5db',floor?'#98442a':'#15594d');
   for(let u of [-2.56,2.56])f.box(u,5.192,0,.062,1.054,.064,iron,0,1)
}
function stair(E,M,a){
 const {start,end,rise,axis:u,half:hw,run,landing,flights,risers}=S;
 let m=(start+end)*.5,width=hw*2,step=rise/flights/risers,runStep=run/risers;
 // Four independent slab rectangles leave a real opening in the upper floor.
 const slab=(l,t,r,b)=>{
   const x=(l+r)*.5,z=(t+b)*.5,w=r-l,d=b-t;
   a.box(x,rise-.181,z,w,.344,d,ivory);
   a.panel(x,rise+.019,z,w,d,0,M.indoor,w/6,d/6,'level');
   a.block(x,z,w,d,.294,rise-.314)
 };
 slab(-39.24,141.36,3.23,start);slab(-39.24,end,3.23,189.96);
 slab(-39.24,start,u-hw,end);slab(u+hw,start,3.23,end);
 // Enclose the underside so neither the third-person camera nor a moving companion can cross a floor.
 for(let s of [-1,1]){
    let x=u+s*(hw+.021);
    a.box(x,rise/2,m,.164,rise,end-start,0xf3dbb6);
    a.block(x,m,.206,end-start+.044,rise+1.178);
    const b=a.sub(x,m,pi*.5*s);
    b.box(0,1.14,.097,end-start,2.279,.092,teal);
    b.box(0,2.294,.166,end-start,.089,.078,brass,0,1);
    b.sign('六 号 餐 厅',0,3.44,.132,6.533,1.214,0,'#236155',null,{script:true});
    b.sign('新疆师范大学',0,2.697,.143,3.816,.417,0,'#7b674a',null);
 }
 a.box(u,2.848,end-.067,width,5.629,.133,ivory);
 a.block(u,end-.027,width,.188,rise-.22);
 a.block(u,start+.026,width,.151,1.489,rise-.161);
 const guard=(b,w)=>{
    b.box(0,rise+.037,0,w,.222,.211,0xceac7a);
    for(let h of [.321,.844,1.069])b.box(0,rise+h,0,w,.066,.097,h>1?metal:brass);
    let n=Math.ceil(w/.49);
    for(let i=0;i<=n;i++)b.box((i/n-.5)*w,rise+.565,0,.051,1.091,.056,iron,0,1)
 };
 guard(a.sub(u,start),width+.104);for(let x of [u-hw,u+hw])guard(a.sub(x,m,pi/2),end-start);
 const tread=(v,d,h)=>{
    a.box(u,h*.5-.063,v,width+.011,h+.162,d+.003,0xc7ae8d);
    a.box(u,h+.02,v,width-.045,.056,d+.014,0xeadcc0,0,1);
    a.box(u,h+.046,v-d/2+.023,width-.053,.017,.048,0x93673d,0,1)
 };
 for(let i=0;i<flights;i++){
    let v=start+i*(run+landing),y=rise*i/flights;
    tread(v+landing*.25,landing*.5,y);v+=landing/2;
    for(let j=0;j<risers;j++)tread(v+runStep*(j+.5),runStep,y+j*step)
    tread(v+run+landing*.25,landing*.5,y+rise/flights)
    for(let s of [-1,1]){
       const u1=u+s*(hw-.277);
       a.line(u1,1.014+y,v-landing*.5,u1,1.014+y,v,.071,metal,0);
       a.line(u1,1.014+y,v,u1,1.014+y+rise/flights,v+run,.071,metal,0);
       a.line(u1,1.014+y+rise/flights,v+run,u1,1.014+y+rise/flights,v+run+landing*.5,.071,metal,0);
       for(let k=0;k<=risers;k+=3){
          a.box(u1,.534+y+step*k,v+k*runStep,.062,1.017,.077,brass,0,1)
       }
       for(let j=0;j<5;j++)a.box(u+s*(hw-.106),y+(j+.33)*rise/flights/5+.42,v+(j+.33)*run/5,.061,.121,.477,0xffe799,0,1,'glow')
    }
 }
}
export function diningHall(E,M,G,A,points){
 const t=westArea(E),rng=randomizer(729);
 const X=points.map(p=>p[0]),Z=points.map(p=>p[1]),left=Math.min(...X),top=Math.min(...Z),w=Math.max(...X)-left,d=Math.max(...Z)-top;
 E.plans.push({id:117,name:'6、7号餐厅',points,x:left+w/2,z:top+d/2,w,d,kind:'cafe',nFloors:2,modelHeight:15.6,derived:true,color:'#de885e',yaw:0});
 const [x,z]=S.entry;
 E.entries.push({id:117,name:'6、7号餐厅',x,z,y:S.bottom,yaw:westAngle+pi,width:16,depth:10.7,type:'cafe',dining:true,rear:W(-18,189.96)});
 diningFacade(E,M,G,A);
 t.panel(-18,.033,165.66,42.47,48.6,0,M.indoor,7.08,8.1,'level');
 stair(E,M,t);
 for(let i of [0,1])wallsAndSeats(E,M,t,i,rng);
 lowWing(E,M,G)
}
