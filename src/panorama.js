import {afterClass} from './afterclass.js'
import * as T from 'three'
import {texture,pi,TAU,randomizer} from './engine.js'
import {groundBase} from './land.js'
import {plazaSteps as S,secondarySteps as N,stepsAlong,smallSteps,qixue} from './levels.js'

// Plan and elevations are inferred from multiple viewpoints. All materials and geometry are local.
export function lixing(E,M,G,x,z,w,d){
 E.groupAs('Lixing')
 const turf=E.canvasMat('立行广场铺面',()=>texture(1024,1536,(c,W,H)=>{
   const r=randomizer(18123);
   c.fillStyle='#43ab9e';c.fillRect(0,0,W,H);
   c.fillStyle='#59a763';c.fillRect(74,184,W-148,H-242);
   for(let i=0;i<24;i++){
     c.fillStyle=i%2?'#5cb66617':'#2d9b7425';c.fillRect(74+i*36.5,184,36.5,H-242)
   }
   for(let i=0;i<106000;i++){
     c.fillStyle=i%2?'#daf6b328':'#27553527';c.fillRect(r()*W,r()*H,r()*5,2)
   }
   c.lineWidth=5.5;c.strokeStyle='#ffe76c';c.strokeRect(147,455,W-294,W-294);
   c.lineWidth=2.5;c.strokeStyle='#e7f3bb';c.strokeRect(74,184,W-148,H-242)
 }));
 E.decal(x,.043,z,w-.32,d-.31,turf);
 // North stage with side wings, a stone apron and the shallow curved fabric trim.
 const z0=z-31.86,a=E.area(x,z0);
 a.box(0,.361,0,20.4,.722,5.56,0xcfa584);
 a.box(0,.75,0,20.68,.1,5.74,0xf0d6af);
 a.box(0,.806,0,20.14,.035,5.51,0xe5cbb7);
 E.floor(x,z0,20.74,5.77,.83);
 for(let i=0;i<4;i++){
    const h=.165*(i+1),t=4.44-i*.45;
    a.box(0,h*.5,t,14.54,h,.455,0xe8d5be);
    a.box(0,h-.03,t+.209,14.56,.051,.078,0xc0a38a);
    E.floor(x,z0+t,14.56,.464,h+.01)
 }
 for(let s of [-1,1]){
   a.box(s*8.86,1.146,.13,.92,.738,5.49,0xd4b798);
   a.block(s*8.86,.13,.91,5.53,1.66);
   a.box(s*9.01,3.89,-2,2.32,7.75,.86,0xe8d2af);
   for(let j=-2;j<=2;j++)a.box(s*9.06+j*.34,4.29,-1.534,.132,6.8,.16,0xb39476);
   a.box(s*9.08,7.725,-2.03,2.5,.37,1.04,0xad8161)
 }
 a.box(0,4.332,-2.09,15.87,6.946,.568,0x565656);
 a.block(0,-2.085,20.29,.968,8.36);
 const screen=E.canvasMat('广场舞台',()=>texture(1536,634,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8e201d');g.addColorStop(.57,'#c0432b');g.addColorStop(1,'#992021');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
     c.fillStyle=['#e69548','#f7c766','#c44926','#91271c'][i];
     c.beginPath();c.moveTo(0,h);for(let u=0;u<=w;u+=8)c.lineTo(u,h-102+Math.sin(u*.0044-i*.21)*63+12*i);
     c.lineTo(w,h);c.fill()
   }
   c.textAlign='center';c.fillStyle='#ffecb4';c.font='bold 156px KaiTi, Microsoft YaHei';c.fillText('立 行 广 场',w*.5,332);
   c.fillStyle='#f9cd83';c.font='36px Microsoft YaHei';c.fillText('新 疆 师 范 大 学   ·   温 泉 校 区',w*.5,426)
 }));
 a.panel(0,4.327,-1.782,15.38,6.34,0,screen);
 for(let i=0;i<60;i++){
    const u=(i-29.5)*.27,len=.35+.42*Math.cos(u*.78)**2;
    a.box(u,7.91-len*.5,-1.664,.27,len,.19,[0xbe3223,0xd6412b,0xab2420][i%3],0,1)
 }
 a.box(0,7.887,-2,16.42,.185,1.23,0xdf4633);
 for(let s of [-1,1])for(let k=0;k<6;k++){
    const u=x+23.14*s,v=z-31.6+k*11.74;
    if(!E.contact(u,v,.71,2,E.level(u,v)))whiteLamp(E,M,u,v)
 }
 E.groupAs('Sports')
}

function whiteLamp(E,M,x,z){
 const a=E.area(x,z),salt=0xf2efe6;
 a.shape('post',0,3.05,0,.094,6.08,.094,salt);
 a.shape('post',0,.58,0,.24,1.15,.24,0x8e9493);
 a.shape('post',0,1.257,0,.165,.247,.165,0xbaa070);
 a.shape('post',0,5.708,0,.16,.28,.16,0xd29e5d);a.block(0,0,.42,.42,6.29,0,0,'post')
 for(let i=0;i<5;i++){
   let t=i*pi*.5,u=i===4?0:Math.cos(t)*.67,v=i===4?0:Math.sin(t)*.67,h=i===4?6.438:5.808;
   a.line(0,5.04,0,u,5.32,v,.06,salt);
   a.line(u,5.28,v,u,h-.184,v,.071,salt);a.shape('disk',u,h-.172,v,.219,.081,.219,0xc68c57);
   a.shape('ball',u,h+.113,v,.181,.301,.181,0xfff5e6,0,0,0,0,'glow');
   if(i===4)for(let dir of [0,pi/2])a.panel(0,h,0,5,5,dir,M.lamp,1,1,false,1)
 }
}

const cedar=0xae662c,amber=0xd28c3e,wood=0x894522,shadowWood=0x653521,cream=0xffdb97;
function rail(a,width,y=.15,pitch=1.49){
 let n=Math.ceil(width/pitch);
 for(let h of [.19,.828,1.01])a.box(0,y+h,0,width+.11,h===1.01?.114:.093,h===1.01?.16:.095,h===1.01?cedar:amber);
 for(let j=0;j<=n;j++){
    const x=width*(j/n-.5);
    a.box(x,y+.544,0,.167,1.17,.167,cedar);
    a.box(x,y+1.158,0,.211,.077,.211,amber,0,1);
    a.box(x,y+1.214,0,.125,.049,.125,wood,0,1);
    if(j===0)continue;
    for(let k=1;k<5;k++)a.box(x-k*width/n/5,y+.518,0,.072,.667,.073,amber,0,1);
 }
 a.block(0,0,width+.12,.166,1.19,y-.07,0,'post')
}
function pavilion(E,M,G){
 const [x,z]=qixue.pavilion,a=E.area(x,z);
 // The open part of this long platform faces downhill, beside the path, clear of the door and stairs.
 const length=23.68,wide=8.04;
 G.square(142.07,110.74,35.28,13.94,M.stone,0,.033);
 G.square(144.99,94.42,13.54,20.42,M.walk,0,.029);
 G.square(141.02,121.14,28.31,7.39,M.walk,0,.031);
 for(let xx of [134.14,141.12,148.1,155.08])E.decal(xx,.044,110.77,.306,13.96,M.trim,1,2,0,0xc29781);
 for(let zz of [105.87,112.63,119.12])E.decal(143.31,.046,zz,30.9,.312,M.trim,3,1,0,0xb48470);
 G.road(146.39,108.94,154.22,101.46,5.38,'path');
 a.box(0,-.441,0,wide,1.01,length,0x987850);
 a.box(0,.073,0,wide+.14,.167,length+.22,wood);
 for(let i=0;i<92;i++)a.box(0,.158,(i-45.5)*length/92,wide+.171,.055,length/92-.012,[0xc38344,0xca8f4c,0xbf803b,0xc88a46][i%4],0,1)
 E.floor(x,z,wide+.21,length+.25,.202);
 for(let side of [-1,1]){
    const p=a.sub(0,8.01*side);
    for(let dir of [-1,1]){
       const u=dir*3.37;
       p.box(u,3.192,0,.25,.47,8.238,cedar);
       p.box(u,3.467,0,.35,.13,8.43,amber);
       for(let i of [-1,0,1]){
          p.box(u,1.65,3.424*i,.291,3.101,.291,cedar);
          p.box(u,.362,3.424*i,.384,.44,.384,shadowWood);
          p.block(u,3.424*i,.33,.33,3.58,0,0,'post');
          for(let j of [-1,1])p.line(u,2.31,i*3.424,u,3.057,i*3.424+j*.731,.089,amber,1)
       }
    }
    for(let i=-7;i<=7;i++){
       p.box(0,3.584,i*.532,8.194,.277,.158,i%2?cedar:amber);
       for(let dir of [-1,1])p.box(dir*4.09,3.61,i*.532,.1,.181,.161,cream,0,1)
    }
    for(let i=-2;i<=2;i++)p.box(i*1.139,3.763,0,.124,.119,8.015,wood,0,1);
    p.box(2.96,.643,0,.737,.156,6.69,amber);
    p.block(2.96,0,.69,6.69,.72,0,0,'bench');
    for(let v of [-2.84,-1.46,0,1.46,2.84])p.box(2.96,.376,v,.643,.51,.24,wood);
    rail(a.sub(2.88,side*11.72),2.05);
    rail(a.sub(-2.88,side*11.72),2.05);
    rail(a.sub(-3.91,side*8.02,pi/2),7.28)
 }
 rail(a.sub(3.91,0,pi/2),23.48)
 // Truncated hipped timber roofs with a clerestory between the tiers.
 function hip(key,low,high,r,R){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([-r,low,r,r,low,r,R,high,R,-R,high,R],3));
   g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();E.addGeo(key,g);
   for(let n=0;n<4;n++){
     const b=a.sub(0,0,n*pi/2);
     b.shape(key,0,0,0,1,1,1,0xa85929);
     b.box(0,low-.059,r,r*2+.14,.222,.216,wood);
     b.box(0,low-.141,r+.06,r*2+.17,.068,.167,amber);
     for(let i=-12;i<=12;i++){
        let u=i/12;
        b.line(r*u,low+.04,r,R*u,high+.04,R,i%12?.037:.078,i%12?0xc07138:0x733819,1)
     }
   }
 }
 for(let n=0;n<4;n++){
    let b=a.sub(0,0,n*pi/2);
    b.shape('post',3.28,2.05,3.28,.208,3.84,.208,cedar);
    b.shape('disk',3.28,.39,3.28,.32,.48,.32,shadowWood,0,0,0,1);
    b.block(3.28,3.28,.48,.48,4,0,0,'post');
    b.box(0,3.883,3.28,7.54,.44,.309,wood);
    b.box(0,3.74,3.448,7.34,.065,.12,amber);
    for(let s of [-1,1])b.line(s*3.27,2.631,3.28,s*2.23,3.748,3.28,.143,cedar);
    for(let j of [-1,1])b.box(j*.828,5.225,1.968,.101,.714,.103,cedar)
    if(n!==1)b.sign('致 远 亭',0,3.68,3.584,2.46,.886,0,'#ffe7a6','#563117',{script:true})
 }
 a.box(0,4.078,0,8.945,.178,8.945,0x985029);
 for(let v of [-1.89,1.89])for(let u of [-1.89,1.89])a.box(u,5.17,v,.165,.927,.165,wood);
 a.box(0,5.521,0,5.12,.147,5.12,0x87461e);
 hip('eaveOne',4.205,5.036,4.59,2.03);hip('eaveTwo',5.625,6.38,2.66,.57);
 a.box(0,6.4,0,1.29,.125,1.29,wood);a.shape('post',0,6.57,0,.18,.312,.18,amber);
 a.block(0,0,8.22,8.22,2.99,3.68);
 E.plans.push({name:'致远亭',x,z,w:8.04,d:23.68,yaw:0,color:'#ae6e36'});
 G.guidepost(144.98,103.86,'致远亭','立行广场');
 for(let zz of [89.11,98.11]){
    G.bed(143.6,zz,5.11,4.31,[0xfeae32,0xffd45d,0xff7a4e]);
    G.tree(143.63,zz,7.79,'broad','green');
    G.bench(146.66,zz,pi*.5)
 }
 afterClass(E,M,G);
 for(let s of [-1,1]){a.shape('disk',s*2.229,3.523,0,.215,.237,.215,0xffeca7,0,0,0,0,'glow');a.panel(s*2.229,3.439,0,3.7,3.7,pi/2,M.lamp,1,1,false,1)}
}

function waterMaterials(E,M){
 const r=randomizer(12833);
 M.ripples=E.canvasMat('溪面',()=>texture(512,512,(c,w,h)=>{
   c.fillStyle='#549f9b';c.fillRect(0,0,w,h);
   for(let i=0;i<1300;i++){
      let x=w*r(),z=h*r(),d=.5+r()*9,b=1+r()*3;
      c.strokeStyle=['#b3f6da66','#ceffec66','#387e7b63','#d6ffff81'][i%4];c.lineWidth=.5+r()*2;
      c.beginPath();c.moveTo(x-d,z);c.quadraticCurveTo(x,z+b,x+d,z+r());c.stroke()
   }
 },true));
 M.cascade=E.canvasMat('跌水',()=>texture(256,256,(c,w,h)=>{
   c.fillStyle='#8dd7d1';c.fillRect(0,0,w,h);
   for(let i=0;i<210;i++){
      c.fillStyle=i%3?'#f1ffff96':'#3f9c9e57';
      let x=r()*w,y=r()*h,len=7+r()*189;
      c.fillRect(x,y,r()*3,len);if(y+len>h)c.fillRect(x,0,2,y+len-h)
   }
 },true));
 M.ripples.emissive.set(0x102324);
 M.cascade.emissive.set(0x1b292c)
}

function grandSteps(E,M,G){
 const rng=randomizer(5299);
 const block=(x,y,z,w,h,d,col,q=0)=>E.box(x,y-groundBase(x,z),z,w,h,d,col,0,q);
 function buildRuns(p,lanes,narrow=false){
    const {start,end,z,risers,flights,landing,drop,run}=p;
    const dy=drop/(flights*risers),dx=run/risers,width=narrow?p.width:p.lane;
    const h=drop/flights;
    for(let lane of lanes){
      function tread(x,len,y,pad=false){
        let color=pad?0xb3adb0:0xa1a4a8,col=pad?0xd4d2c9:0xc0c3c4;
        block(x,y-.433,lane,len+.004,.866,width+.02,color);
        block(x,y+.002,lane,len+.01,.056,width+.023,col);
        if(!pad)block(x+len*.5-.069,y+.035,lane,.048,.013,width-.19,0x66686b,1);
        for(let dir of [-1,1]){
          const zz=lane+dir*(width*.5-.087);
          block(x,y+.057,zz,len+.009,.189,.177,0x9a9997,1)
        }
        if(pad){
          for(let j of [-.37,-.25,-.125,0,.125,.25,.37])block(x,y+.032,lane+j*width,len-.01,.005,.018,0xaba8a3,1)
        }
      }
      tread(start+landing*.25-.31,landing*.5+.62,0,true);
      for(let k=0;k<flights;k++){
        let x=start+k*(run+landing)+landing/2;
        for(let i=0;i<risers;i++)tread(x+dx*(i+.5),dx,-h*k-i*dy);
        const len=k===flights-1?landing/2+.68:landing;
        tread(x+run+len/2,len,-h*(k+1),true)
      }
      E.roads.push([start-.54,lane,end+.69,lane,width,'steps'])
    }
    const half=narrow?p.width/2:p.edge;
    for(let side of [-1,1]){
       const v=z+side*(half+.254),num=narrow?51:42;
       for(let i=0;i<num;i++){
          const len=(end-start)/num,x=start+len*(i+.5);
          const y=(narrow?smallSteps:stepsAlong)(x);
          block(x,y-.104,v,len+.021,.73,.56,0x9e9992);
          block(x,y+.238,v,len+.024,.116,.565,0xdddad0);
          E.block(x,v,len+.017,.49,1.14,y-groundBase(x,v)-.56,0,'hedge');
          if(!narrow){
             let zz=v+side*.827;
             E.shape('bud',x,.268,zz,len*.958,.594,.787,i%2?0x689b39:0x56852b,i,0,.036,1);
             for(let k=0;k<3;k++)E.shape('bud',x+rng()*.37,.583+rng()*.217,zz+rng()*.48-.24,.258,.215,.379,k===2?0x7fa43c:0x609232,i,0,0,2)
          }
       }
    }
 }
 buildRuns(S,S.axes);buildRuns(N,[N.z],true);
 const {start,end,z,risers,flights,landing,drop,run,channel}=S;
 const dx=run/risers,h=drop/flights,y0=.139;
 const wet=(x,y,z,w,d)=>E.panel(x,y-groundBase(x,z),z,w,d,0,M.ripples,w/3.1,d/3.1,'level');
 function pool(left,right,base,fall){
   const w=right-left,mid=left+w/2;
   block(mid,base-.459,z,w+.002,.918,channel-.342,0x406465);
   wet(mid,base+.012,z,w+.012,channel-.324);
   if(fall){
     E.panel(right+.012,base-fall/2-groundBase(right+.012,z),z,channel-.38,fall+.039,pi*.5,M.cascade,1,fall*1.38);
     for(let j=0;j<14;j++){
       let u=right+.04+rng()*.12,v=z-.966+j*.147;
       E.shape('ball',u,base-fall+.01-groundBase(u,v),v,.18,.033+rng()*.07,.16,j%2?0xc8e8dd:0xe3f6eb,j,0,0,1)
     }
   }
 }
 let prev=start-1.17;
 for(let k=0;k<flights;k++){
   const x=start+k*(run+landing)+landing/2;
   for(let [i,n] of [[0,3],[3,4],[7,3]]){
      const t=x+dx*(i+n);
      pool(prev,t,y0-k*h-i*h/risers,h*n/risers);prev=t;
   }
 }
 pool(prev,185.3,-drop+y0,0);
 // Short masonry caps on both sides of the channel, with inset bollard lamps.
 for(let s of [-1,1]){
   const v=z+s*(channel/2-.061);
   let p0=start-1.219;
   for(let j=0;j<flights;j++){
     let x=start+j*(run+landing)+landing/2;
     const section=(a,b,y)=>{
       block((a+b)*.5,y-.192,v,b-a+.013,1.45,.368,0x5c6261);
       block((a+b)*.5,y+.546,v,b-a+.026,.105,.428,0x878785)
     };
     section(p0,x,-j*h+.031);
     for(let i=0;i<risers;i+=2)section(x+i*dx,x+(i+2)*dx,-j*h-i*h/risers);
     p0=x+run;
     const u=x-.37,y=-j*h;
     block(u,y+.835,v,.252,.505,.259,0x384241);
     block(u,y+1.039,v,.223,.128,.223,0xf3dc9e);
     block(u,y+1.128,v,.284,.073,.284,0x384241)
   }
   block((p0+end)*.5,-drop-.238,v,end-p0+.034,1.487,.372,0x545757);
   block((p0+end)*.5,-drop+.514,v,end-p0+.039,.101,.412,0x83877f)
 }
 const rock=0x816953;
 for(let [xx,zz,w,h,d] of [[159.981,112.67,.779,.991,.534],[160.49,113.51,.517,.513,.383],[159.72,113.17,.406,.622,.371]]){
   E.shape('stone',xx,.44,zz,w,h,d,rock,xx,.37,.13)
 }
 E.box(start-1.136,.13,z,.279,.324,channel+.08,0x808174);
 E.block(start-.52,z,1.23,channel+.29,1.68,-.35,0,'hedge');
 // Ray and movement queries use local heights. Do not rely on a single flat collider for the sloping channel.
 for(let i=0;i<flights*4;i++){
   const w=(end-start)/(flights*4);
   E.block(start+(i+.5)*w,z,w+.03,channel+.29,2.22,-.71,0,'hedge')
 }
 E.squares.push([(start+end)/2,z,end-start,channel,0,'#6aafb5']);
 // The shallow runnel turns along the foot of the hill, with two crossings aligned with the steps.
 for(let [z1,z2,x1,x2] of [[60.7,79.44,185.43,188.92],[79.44,96.91,184.91,189.38],[96.91,131.98,185.01,189.07],[131.98,143.2,185.14,188.84]]){
    const u=(x1+x2)*.5,v=(z1+z2)*.5,d=z2-z1,w=x2-x1,b=-drop+.11;
    block(u,b-.32,v,w,.629,d,0x485b58);wet(u,b+.006,v,w-.02,d);
    E.squares.push([u,v,w,d,0,'#64adb9']);
    for(let s of [-1,1])for(let j=0;j<d;j+=.84){
       let z=z1+j;
       if(Math.abs(z-S.z)<6.83)continue;
       block(u+s*w*.48,b-.05,z,.33,.491,.87,0x817e77);
       if(rng()<.53)E.shape('stone',u+s*(w*.41),.18,z,.334+rng()*.57,.22+rng()*.37,.5+rng()*.49,j%2?0x827773:0xa49d93,j,.3,.7,1)
    }
 }
 for(let [z1,z2] of [[60.77,106.23],[111.62,114.2],[119.56,143.1]])E.block(187,(z1+z2)/2,4.25,z2-z1,1.58,-.54,0,'hedge');
 for(let lane of S.axes){
    const w=6.02,d=5.18,u=187.26,y=-drop+.267;
    block(u,y-.18,lane,w,.322,d,wood);
    for(let i=0;i<23;i++)block(u+w*(i-11)/23,y,lane,w/23-.009,.104,d+.105,i%2?0xbb7638:0xc98741,1);
    for(let side of [-1,1]){
       rail(E.area(u,lane+side*(d/2-.13)),5.91,.297,1.32)
    }
    E.floor(u,lane,w+.012,d,.337);
    E.roads.push([u-w/2,lane,u+w/2,lane,d,'wood']);
    G.road(190.08,lane,197.07,lane,d,'path');
 }
 for(let j=0;j<63;j++){
    const zz=61.18+rng()*81.65;if(Math.abs(zz-S.z)<8.5)continue;
    const xx=185.53+rng()*2.52;
    E.shape('stone',xx,.164,zz,.23+rng()*.44,.126+rng()*.471,.288+rng()*.394,[0x9c8a75,0x958472,0xafac9c][j%3],j,.22,.21,1)
 }
 for(let zz of [59.29,143.41])E.box(187,.146,zz,4.29,.482,.38,0x8c8b7e);
 G.square(193.63,107.84,7.53,82.68,M.walk,0,.039);
 for(let v of [71.7,94.94,127.58]){
    whiteLamp(E,M,191.29,v);
    G.bench(191.87,v+2.62,pi/2)
 }
 G.guidepost(191.17,104.4,'若水溪','齐学楼')
}

function easternBank(E,M,G){
 const mural=E.canvasMat('葵花木廊',()=>texture(1536,188,(c,w,h)=>{
    const r=randomizer(4584),g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#72c4d7');g.addColorStop(1,'#2984a5');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<35;i++){
       let x=51*i+r()*16,y=60+r()*82,R=12+r()*17;
       c.save();c.translate(x,y);c.fillStyle='#46894b';c.fillRect(-2,0,5,h-y);
       c.beginPath();c.ellipse(14,42,19,9,-.51,0,TAU);c.fill();
       for(let j=0;j<12;j++){
         c.rotate(TAU/12);c.fillStyle=j%2?'#ffe171':'#ffbd28';
         c.beginPath();c.ellipse(0,R*.69,R*.19,R*.51,0,0,TAU);c.fill()
       }
       c.fillStyle='#985122';c.beginPath();c.arc(0,0,R*.449,0,TAU);c.fill();c.restore()
    }
 }));
 // The easterly edge of the timber deck, seen across the two flights from the square.
 const {pavilion:[x,z]}=qixue;
 const base=E.area(x+4.4,z,pi/2);
 base.box(0,-1.024,0,23.986,2.297,.995,0x877560);
 base.box(0,.129,.011,24.31,.133,1.11,0xd5b584);
 base.panel(0,-.788,.507,23.689,1.54,0,mural);
 base.block(0,.04,23.87,1.03,2.911,-2.3,0,'bench')
 const rng=randomizer(1843);
 for(let i=0;i<13;i++){
    let z0=46.16+i*8.243;
    if(z0>102&&z0<126)continue;
    for(let k=0;k<6;k++){
       let xx=144.83+7.23*k,zz=z0+rng()*2.158;
       if(k<3&&zz>=78&&zz<=125||k>5||xx>184||Math.abs(zz-112.9)<11)continue;
       let ht=3.863+rng()*1.4;
       G.tree(xx,zz,ht,i%5===0?'spire':'broad',(i+k)%13===3?'gold':'green');
       const g=groundBase(xx,zz);
       for(let j=0;j<3;j++){
         let a=j*TAU/3+.273,u=xx+Math.cos(a)*.697,v=zz+Math.sin(a)*.697;
         let central=groundBase((u+xx)*.5,(v+zz)*.5);
         E.line(u,groundBase(u,v)-central-.02,v,xx,g-central+1.52,zz,.036,0x8a6c44,1)
       }
    }
 }
 // A low retaining wall supports the flower panel while the lawn slopes down toward the north crossing.
 for(let j=0;j<22;j++){
    const v=81.66+j*1.062;
    E.shape('bud',159.37,.414,v,.597,.55,.843,j%2?0x659035:0x789d42,j,0,0,1)
 }
 for(let zz of [50.18,67.41,84.89,101.6,123.6,141.16]){
    for(let k of [0,1])G.tree(181.81+k*.95,zz+2.15*k,5.83+rng()*1.53,'spire','green')
 }
 G.road(134.19,121.93,133.66,168.23,4.71,'path');
 G.road(134.04,165.84,161.03,167.74,4.79,'path');
}
function plaza(E,M,G){
 const hatching=E.canvasMat('广场路面',()=>texture(2048,512,(c,w,h)=>{
   const r=randomizer(111);
   c.fillStyle='#98908a';c.fillRect(0,0,w,h);
   for(let i=0;i<73000;i++){c.fillStyle=i%2?'#eeeeee28':'#36353629';c.fillRect(r()*w,r()*h,2+r()*4,3)}
   c.fillStyle='#8c8782';for(let j=0;j<h;j+=64)c.fillRect(0,j,w,1.5);
   for(let j=0;j<w;j+=64)c.fillRect(j,0,1.5,h);
   c.strokeStyle='#ffd358';c.lineWidth=6;c.beginPath();
   for(let i=-h;i<w+h;i+=117){c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i+h,0);c.lineTo(i,h)}
   c.stroke();
   for(let u of [w*.25,w*.75]){c.fillStyle='#99928a';c.fillRect(u-184,83,368,346);c.strokeRect(u-184,83,368,346)}
   c.strokeRect(5,5,w-10,h-10)
 }));
 E.decal(0,.048,30.16,38.4,9.61,hatching);
 for(let s of [-1,1]){
   E.decal(0,.046,30.16+s*5.248,46,.66,M.trim,15,1,0,0x8c7e73);
   for(let i=0;i<7;i++)E.decal(0,.048,46.75+21.63*i+.62*s,47,.44,M.trim,13.5,.54,0,0xb5987e);
   E.decal(s*15.06,.047,126.7,.41,174,M.trim,.24,24,0,0xbd9076)
 }
}

export function panoramaDetails(E,M,G){
 E.groupAs('Zhiyuan');pavilion(E,M,G);
 E.groupAs('Ruoshui');waterMaterials(E,M);grandSteps(E,M,G);easternBank(E,M,G)
 E.groupAs('Avenue');plaza(E,M,G)
}
