import * as T from 'three'
import {clamp,lerp,randomizer,pi,TAU} from './engine.js'
import {insidePoly} from './buildings.js'
import {groundBase} from './land.js'
import layout from './layout.json' with {type:'json'}
import places from './places.json' with {type:'json'}
export function gap(x,z,ax,az,bx,bz){
  let dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-ax-t*dx,z-az-t*dz)
}
export function parks(E,M,G){
 const rnd=randomizer(54481);
 const ground=groundBase;
 function ribbon(pts,w,mat,offset,h,step=.96){
   let uv=[],positions=[],index=[],cols=Math.ceil(w/.546);
   for(let i=0;i<pts.length;i++){
     let [x,z]=pts[i],before=pts[Math.max(0,i-1)],after=pts[Math.min(i+1,pts.length-1)];
     let angle=Math.atan2(after[1]-before[1],after[0]-before[0]);
     for(let j=0;j<=cols;j++){
       let delta=(j/cols-.5)*w+offset;
       const u=x-Math.sin(angle)*delta,v=z+Math.cos(angle)*delta;
       positions.push(u,ground(u,v)+h,v);uv.push(i*step/5,j/cols);
       if(i<pts.length-1&&j<cols){let n=i*(cols+1)+j;index.push(n,n+1,n+cols+1,n+cols+1,n+1,n+cols+2)}
     }
   }
   let g=new T.BufferGeometry();g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   let mesh=new T.Mesh(g,mat);mesh.name='Park_road';mesh.receiveShadow=true;E.world.add(mesh)
 }
 const white=new T.MeshLambertMaterial({color:0xfff6e6}),asphalt=M.asphalt.clone();asphalt.vertexColors=false;
 const deck=M.wood.clone();deck.vertexColors=false;
 function path(ctrl,w,wood=false){
   let line=new T.CatmullRomCurve3(ctrl.map(([x,z])=>new T.Vector3(x,0,z))),n=Math.ceil(line.getLength()/.84);
   let pts=line.getSpacedPoints(n).map(p=>[p.x,p.z]);
   ribbon(pts,w,wood?deck:asphalt,0,.079);
   for(let s of [-1,1])ribbon(pts,.116,white,(w*.5-.26)*s,.114);
   for(let j=0;j<n;j+=8){
      E.roads.push([...pts[j],...pts[Math.min(n,j+8)],w,wood?'wood':'lane']);
      if(!wood)ribbon(pts.slice(j,j+5),.132,white,0,.115)
   }
 }
 path([[-108,-98],[-85,-102],[-58,-105],[-43,-111],[-30,-124],[-26,-145],[-25,-174],[-21,-195],[-13,-205],[4,-212],[23,-206],[35,-193],[39,-158],[43,-123],[56,-106],[73,-99],[98,-95]],8.54);
 path([[-104,321],[-137,308],[-164,235],[-232,227],[-277,268],[-322,295],[-365,289],[-415,311],[-454,281],[-438,209],[-383,156],[-253,160],[-183,89]],6.23,true);
 path([[-365,289],[-345,345],[-388,426],[-474,459],[-542,374],[-572,291],[-507,136],[-378,35],[-304,-23]],5.6,true);
 path([[379,335],[425,312],[480,267],[491,193],[467,142],[489,62],[492,42],[496,-8],[517,-52]],5.4,true);
 path([[492,42],[522,104],[553,232],[537,354],[501,419],[441,418],[373,390]],5.16,true);
 for(let [x,z] of [[-366,288],[479,265],[-431,208]]){
   const a=E.area(x,z);
   for(let s of [-1,1])for(let r of [-1,1]){
     let k=ground(x+s*3,z+r*3)-ground(x,z);
     a.shape('post',s*3,(4-k)*.5,r*3,.173,4-k,.173,0x9b412e);
     a.block(s*3,r*3,.36,.36,4-k,0,0,'post')
   }
   a.box(0,4.04,0,7.02,.31,7.02,0x9b3f2a);a.shape('cone',0,5.13,0,6.05,2.37,6.05,0x35524e,pi/4);
   a.shape('post',0,6.48,0,.12,.74,.12,0xa25431)
 }
 for(let j=0;j<520;j++){
    let x=-567+rnd()*505,z=12+rnd()*531;
    if(j%3===0){x=387+rnd()*168;z=32+rnd()*421}
    if(insidePoly(x,z,places.farm)||ground(x,z)<.18||x>0&&!insidePoly(x,z,layout.P[78])||x<0&&!insidePoly(x,z,layout.P[36])||E.roads.some(([a,b,u,v,w])=>gap(x,z,a,b,u,v)<w*.5+4.1))continue;
    G.tree(x,z,4.68+rnd()*7.12,j%3===1?'fir':j%7===1?'spire':'broad',j%7===2?'pink':j%5===0?'gold':'green')
 }
 return {ground}
}
