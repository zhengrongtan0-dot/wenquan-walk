import {outskirts} from './outskirts.js'
import * as T from 'three'
import {texture,pi,TAU,rand,randomizer,inBounds} from './engine.js'
import {insidePoly} from './buildings.js'
import {groundBase} from './land.js'
import {gap} from './parks.js'
import places from './places.json' with {type:'json'}
// The land-use diagram shows the former pond. Its present surface is an open, walkable lawn.
function lawn(E,M,G){
 const r=randomizer(638447),outline=places.lawn;
 // A narrow variation in mowing direction. Retain the continuous grass mesh beneath it.
 const turf=E.canvasMat('meadow',()=>texture(1024,1024,(c,w,h)=>{
    c.beginPath();for(let [x,z] of outline)c.lineTo((x-214)/63*w,(z+56)/65*h);
    c.closePath();c.clip();
    c.fillStyle='#92b858';c.fillRect(0,0,w,h);
    for(let j=0;j<10;j++){
       c.fillStyle=j%2?'#487e2c16':'#cfdb7914';c.fillRect(0,j*h/9,w,h/9+1)
    }
    for(let i=0;i<43280;i++){
       c.fillStyle=['#497d2626','#fbe98126','#33591b17','#d4ee9e26'][i%4];
       const x=r()*w,y=r()*h;c.fillRect(x,y,.35+r()*2.2,.54+r()*3.7)
    }
 }),{alphaTest:.45});
 turf.userData.meadow=true;
 E.decal(245.5,.012,-23.5,63,65,turf);
 // Low tufts and clover along the margins only. No retaining walls or collision volumes.
 for(let j=0;j<490;j++){
    let x=216+r()*59,z=-55+r()*63;
    if(!insidePoly(x,z,outline)||Math.abs(x-245)<19&&z>-45&&z<1&&r()>.12)continue;
    let lush=Math.abs(x-245)>23||z< -50;
    for(let i=0;i<4;i++){
       let a=r()*TAU,q=(.05+r()*.092)*(lush?1.41:1);
       E.shape('grassCone',x+.059*Math.cos(a),q*.44,z+.073*Math.sin(a),.052,q,.036,[0x9db94c,0x718e35,0x6d953e,0xa7bf5e][i],-a,.2,.35,2,'grassTips')
    }
    if(lush&&r()<.69){
      E.shape('bloom',x,.127,z,.073,.054,.074,r()>.34?0xfff4cd:0xf7bd46,r()*pi,0,0,2)
    }
 }
 for(let s of [-1,1]){
   G.bench(245+s*12.6,11.28,pi,0);
   G.lamp(245+s*15.6,12.64)
 }
 G.guidepost(224.27,14.11,'食堂旁草地','文科楼');
 for(let j=0;j<8;j++){
    G.tree(282.28,-51.4+j*8.14,7.81+r()*2.5,'spire','green');
    if(j<6)G.tree(219.57+10.49*j,-60.02,6.2+r()*2.18,'broad',j===4?'pink':'green')
 }
}
function garden(E,M,G,ground){
 const r=randomizer(3165),soil=[],color=[],idx=[];
 const H=()=>.111;
 function crop(x,z,w,d,shade){
   const n=soil.length/3;
   const c=new T.Color(shade);
   for(let [a,b] of [[x,z],[x,z+d],[x+w,z+d],[x+w,z]]){
      soil.push(a,ground(a,b)+H(a,b),b);let k=.83+r()*.19;color.push(c.r*k,c.g*k,c.b*k)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const farFromPaths=(x,z,d=3.11)=>!E.roads.some(([a,b,u,v,w])=>gap(x,z,a,b,u,v)<w/2+d);
 for(let j=0;j<32;j++){
   const x=-429+7.14*j;
   for(let k=0;k<62;k++){
      let z=250+k*2.98;
      if(!insidePoly(x,z,places.farm)||!farFromPaths(x,z,4.8)||Math.hypot(x+308,z-321)<9)continue;
      if(j<10){
         if(k%3===0){
           G.tree(x,z,4.27+r()*.91,'broad',k%4===1?'pink':'green');
           for(let i=0;i<7;i++)E.shape('ball',x+1.22*Math.sin(i),H(x,z)+2.76+r(),z+1.13*Math.cos(i),.177,.192,.17,i%4?0xf48c2e:0xe5561b,i,0,0,1)
         }
         continue
      }
      let col=[0xd8ac51,0x8abb4f,0x9aaf39,0xd7aa5c,0x7d9f46][Math.floor(j/3)%5];
      for(let dx=0;dx<3;dx++){
         crop(x-2.98+dx*2,z,2.01,3.01,col);
         const a=x-2.35+dx*2,b=z+1.47;
         E.shape('bud',a,H(a,b)+.23,b,.713,.52+r()*.22,1.451,col,.02,0,.04,1);
         if(k%2===0&&j%3===2){
            E.shape('post',a,H(a,b)+.77,b,.061,1.55,.061,0x6e8e28,0,0,0,2);
            E.shape('disk',a,H(a,b)+1.51,b,.361,.127,.361,0xffbc37,.29,1.16,0,1);
            E.shape('disk',a,H(a,b)+1.568,b+.061,.186,.13,.186,0x7b4d24,.29,1.16,0,2)
         }
      }
   }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(soil,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(idx);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));mesh.receiveShadow=true;mesh.name='Crop_terraces';mesh.userData.owner='Farm';E.world.add(mesh);
 for(let j=0;j<places.farm.length;j++){
   let [x,z]=places.farm[j],[u,v]=places.farm[(j+1)%places.farm.length],n=Math.ceil(Math.hypot(u-x,v-z)/4.1);
   for(let k=0;k<n;k++){
     let a=x+(u-x)*k/n,b=z+(v-z)*k/n,c=x+(u-x)*(k+1)/n,d=z+(v-z)*(k+1)/n;
     if(!farFromPaths(a,b,3.1)||!farFromPaths(c,d,3.11))continue;
     E.box(a,H(a,b)+.43,b,.175,1.21,.175,0x835734,0,1);
     const offset=ground((a+c)*.5,(b+d)*.5);
     for(let height of [.389,.864])E.line(a,ground(a,b)-offset+.11+height,b,c,ground(c,d)-offset+.11+height,d,.096,0xb97e4b,1)
   }
 }
 const x=-305,z=324,angle=-2.737,a=E.area(x,z,angle,H(x,z));
 a.box(0,3.481,0,7.38,1.45,.313,0x765737);a.box(0,4.291,0,8.25,.213,1.87,0x426555);
 for(let s of [-1,1]){
    const [u,v]=a.at(s*3.35,0),diff=ground(u,v)-ground(x,z);
    a.box(s*3.35,(4.13-diff)/2,0,.367,4.83-diff,.347,0x935c31);
    a.block(s*3.35,0,.392,.382,4.84-diff,0,0,'post');
    a.sign('春 晖 农 场',0,3.47,s*.178,5.21,1.07,s<0?pi:0,'#fff2bc',null,{script:true})
 }
}
function gardensAroundPlaza(E,M,G){
 const r=randomizer(3316);
 function streetLamp(x,z,angle=0){
   const a=E.area(x,z,angle),al=0xe5decf;
   a.shape('post',0,4.086,0,.101,8.17,.101,al);
   a.shape('post',0,.619,0,.186,1.229,.186,0x92998f,0,0,0,1);a.block(0,0,.35,.35,8.26,0,0,'post');
   for(let s of [-1,1]){
      a.line(0,7.527,0,s*.454,8.322,0,.063,al,0);
      a.line(s*.454,8.322,0,s*1.024,8.697,0,.067,al,0);
      a.line(s*1.024,8.697,0,s*2.21,8.892,0,.062,al,0);
      a.line(0,7.214,0,s*1.033,8.621,0,.044,al,1);
      a.box(2.124*s,8.916,0,.732,.109,.245,0xa5a29b);
      a.box(2.124*s,8.829,0,.652,.068,.198,0xfef9ee,0,0,'glow');
      for(let dir of [0,pi/2])a.panel(2.127*s,8.84,0,3.8,3.8,dir,M.lamp,1,1,false,1)
   }
 }
 for(let x of [-119,-93,-65,-37,47,78,108,137,165,218])streetLamp(x,205.51-.0128*x,pi*.26);
 for(let s of [-1,1]){
   for(let j=0;j<=9;j++)for(let k=0;k<3;k++){
     let x=s*(44.39+j*7.62)+r()*1.81,z=184.4+k*8.69-r()*2;
     let h=5.74+4.82*r();
     if(E.contact(x,z,1,2,E.level(x,z))||Math.abs(x-80)<3.42)continue;
     G.tree(x,z,h,j%4===1&&k===0?'spire':'broad','green')
   }
   for(let j=0;j<13;j++){
     let x=s*(31.4+r()*.46),z=32.5+j*13.44;
     if(E.contact(x,z,1,2,E.level(x,z))||[75,113,147].some(t=>Math.abs(t-z)<6.94))continue;
     // Leave the passage linking the two laboratory entrances open.
     // Keep the crowns beside the planted edge of the lower stair instead.
     if(j===2){x=s*22.54;z=81.81}
     G.tree(x,z,5.61+r()*.95,'broad','green')
   }
   for(let j=0;j<9;j++){
     let x=s*(s===1?40.3:32.95),z=53.9+j*14.1;
     if([69,110,149].some(t=>Math.abs(t-z)<8))continue;
     G.tree(x,z,5.91+r()*1.55,'spire','green')
   }
 }
 for(let j=0;j<6;j++){
   streetLamp(43.77,231+j*15.61,pi*.07);
   G.tree(53+j%2*2.9,229+j*15.61,7.97+r()*1.55,'broad','green')
 }
 G.square(40.21,137,14.26,103,M.walk,0,.0296);
 G.square(-35.006,131.36,5.007,97.39,M.stone,0,.0296);
 G.road(-121,198,-34,198,3.25,'path');G.road(37,198,137,198,3.25,'path');
 for(let z of [145.3,156.48,178.13])G.tree(139.4,z,7.97+r()*3.21,'broad','green')
}
export function localScenery(E,M,G,terrain){
 E.groupAs('Lawn');lawn(E,M,G);
 E.groupAs('Farm');garden(E,M,G,terrain.ground);
 E.groupAs('Avenue');gardensAroundPlaza(E,M,G);
 E.groupAs('Horizon');outskirts(E,M)
}
