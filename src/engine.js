import * as T from 'three'
import {hallSurface} from './hall-plan.js'
import {groundBase,intersects,drape as pave} from './land.js'
import layout from './layout.json' with {type:'json'}
import {restaurantLevel} from './canteen.js'
export const pi=Math.PI,TAU=pi*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
export function randomizer(s){return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}}
export const rand=randomizer(315502), pick=a=>a[Math.floor(rand()*a.length)];
export function texture(w,h,draw,repeat=false){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  draw(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
  return map
}
export const boundary=layout.P[1];
export function inBounds(x,z){
  let v=false;
  for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    let a=boundary[i],b=boundary[j];
    if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v
  }
  return v
}
export function createEngine(scene,exportGroups=false){
 let owner='';
 const groupAs=name=>{owner=exportGroups||name==='S108'?name:''};
 const terrain=[];
 const coverRects=exportGroups?null:[];
 const world=new T.Group();world.name='Wenquan';scene.add(world);
 const cells=new Map(),panels=new Map(),decor=[],grid=new Map(), obstacles=[],floors=[],sills=[],roads=[],plans=[],furniture=[],entries=[],squares=[],trees=[],markers=[],signs=[],views=[],textures=new Map();
 const tint=new T.Color(),temp=new T.Object3D(),vec=new T.Vector3(),up=new T.Vector3(0,1,0);
 const geo={box:new T.BoxGeometry(),post:new T.CylinderGeometry(1,1,1,10),disk:new T.CylinderGeometry(1,1,1,32),cone:new T.ConeGeometry(1,1,9),ball:new T.SphereGeometry(1,10,7),leaf:new T.IcosahedronGeometry(1,1),stone:new T.DodecahedronGeometry(1),bud:new T.IcosahedronGeometry(1,0)};
 for(let key of ['leaf','bud','stone']){
   let g=geo[key],p=g.attributes.position,colors=[];
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     const n=Math.sin(x*46.42+y*25.88+z*23.8)*.122;
     const c=key==='stone'?.86+n:.84+y*.24+n*.72;
     colors.push(c,c,c*.95);const b=1+n*.58;p.setXYZ(i,x*b,y*b,z*b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
   if(key!=='stone'){
     const n=g.attributes.normal,v=new T.Vector3()
     for(let j=0;j<p.count;j++){
       v.fromBufferAttribute(p,j).normalize()
       v.multiplyScalar(.823).addScaledVector(vec.fromBufferAttribute(n,j),.177).normalize()
       n.setXYZ(j,v.x,v.y,v.z)
     }
   }
 }
 geo.grassCone=geo.cone.clone()
 geo.grassCone.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geo.grassCone.attributes.position.count*3).fill(1),3))
 geo.crown=geo.leaf;geo.twig=geo.bud;geo.bloom=geo.bud;
 const mats={foliage:new T.MeshLambertMaterial({vertexColors:true}),solid:new T.MeshLambertMaterial(),nature:new T.MeshLambertMaterial({vertexColors:true}),glow:new T.MeshBasicMaterial({color:0xfff8db}),metal:new T.MeshStandardMaterial({metalness:.22,roughness:.43})};
 const twilight=[],lights=[];
 function addGeo(name,g){geo[name]=g}
 function shape(kind,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,quality=0,mat,quat){
   if(!Number.isFinite(x+y+z+w+h+d+ry+rx+rz))throw Error('Invalid transform '+kind+' '+[x,y,z,w,h,d]);
   if(kind==='bloom')mat='flowers';
   mat ||= ['crown','twig'].includes(kind)?'foliage':['stone','leaf','bud'].includes(kind)?'nature':'solid';
   let size=quality===0?350:quality===1?100:60;
   let key=[kind,mat,quality,Math.floor(x/size),Math.floor(z/size),owner].join('_');
   if(!cells.has(key))cells.set(key,{kind,mat,quality,ms:[],cs:[],owner});
   let a=cells.get(key);
   temp.position.set(x,y+groundBase(x,z),z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');if(quat)temp.quaternion.copy(quat);temp.updateMatrix();
   a.ms.push(...temp.matrix.elements);tint.set(c);a.cs.push(tint.r,tint.g,tint.b)
 }
 function box(x,y,z,w,h,d,c,ry=0,q=0,m){shape('box',x,y,z,w,h,d,c,ry,0,0,q,m)}
 function line(x1,y1,z1,x2,y2,z2,r,c,q=1,style='post'){
   vec.set(x2-x1,y2-y1,z2-z1);
   let h=vec.length();if(h<.00001)return;
   let quat=new T.Quaternion().setFromUnitVectors(up,vec.normalize());
   shape(style,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,h,r,c,0,0,0,q,undefined,quat)
 }
 function canvasMat(key,make,props={}){
   if(!textures.has(key)){const m=new T.MeshLambertMaterial({map:make(),...props});textures.set(key,m)}
   return textures.get(key)
 }
 function panel(x,y,z,w,h,ang,material,u=1,v=1,flat=false,q=0,color=0xffffff,offsetU=0,offsetV=0){
   const key=owner+'_'+material.uuid+'_'+q+(q>0?'_'+Math.floor(x/100)+'_'+Math.floor(z/100):'');
   if(!panels.has(key))panels.set(key,{p:[],n:[],i:[],uv:[],cl:[],material,q,owner});
   const a=panels.get(key),n=a.p.length/3,co=Math.cos(ang),si=Math.sin(ang);
   tint.set(color);
   // Drape strips and road markings on the same surface sampled by the collision solver.
   const reachX=(Math.abs(w*co)+Math.abs(h*si))*.5,reachZ=(Math.abs(h*co)+Math.abs(w*si))*.5;
   if(coverRects&&flat&&y>=-.03&&y<.453&&!material.transparent)coverRects.push([x,z,w,h,ang,material]);
   const drape=(flat===true||Array.isArray(flat))&&intersects(x,z,reachX,reachZ);
   const base=groundBase(x,z);
   if(material.userData?.lantern&&h>1.2){
      const power=clamp(w*.218,.43,1),ground=base;
      if(!lights.some(([u,v])=>Math.abs(x-u)<.32&&Math.abs(z-v)<.32))lights.push([x,z,ground,power])
   }
   if(drape){
      pave(a,x,y,z,w,h,co,si,reachX,reachZ,u,v,offsetU,offsetV,tint,Array.isArray(flat)?flat:null);
      return
   }
   for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      let dx=w*(i-.5),dy=h*(j-.5);
      a.p.push(x+dx*co-(flat?dy*si:0),base+y+(flat?0:dy),z-dx*si-(flat?dy*co:0));
      a.uv.push(u*i+offsetU,v*j+offsetV);a.cl.push(tint.r,tint.g,tint.b);
      if(flat)a.n.push(0,1,0);else a.n.push(si,0,co)
   }
   a.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 function decal(x,y,z,w,d,mat,u=1,v=1,ang=0,c=0xffffff,q=0){panel(x,y,z,w,d,ang,mat,u,v,true,q,c)}
 function sign(text,x,y,z,width,height,ang=0,ink='#fff2be',back='#1e5251',options={}){
   const {face='Microsoft YaHei',bold=800,edge=true,script=false,shadow=false}=options;
   const key=[text,ink,back,face,bold,edge,shadow].join('_');
   const mat=canvasMat(key,()=>texture(Math.min(2048,Math.max(256,Math.round(180*width/height))),180,(ctx,w,h)=>{
     if(back){ctx.fillStyle=back;ctx.fillRect(0,0,w,h);
     if(edge){ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(8,8,w-16,h-16)}}
     ctx.font=bold+' '+(back?110:142)+'px "'+(script?'KaiTi':face)+'","Microsoft YaHei",sans-serif';
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
     if(shadow){ctx.shadowColor='#321c0a';ctx.shadowOffsetY=5;ctx.shadowBlur=4}
     ctx.fillText(text,w*.5,h*.51,w*(back?.91:.96))
   }),{alphaTest:.35,emissive:new T.Color(.02,.019,.016)});
   panel(x,y,z,width,height,ang,mat);signs.push([x,z,text])
 }
 const blobMat=new T.MeshBasicMaterial({map:texture(64,64,(c,w,h)=>{
   let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(38,23,34,0.68)');g.addColorStop(.5,'rgba(28,17,35,0.37)');g.addColorStop(1,'rgba(13,25,26,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
 }),transparent:true,depthWrite:false,opacity:.63,polygonOffset:true,polygonOffsetFactor:-1});
 function shade(x,y,z,w,d,ang=0){decal(x,y,z,w,d,blobMat,1,1,ang,0xffffff,1)}
 function bind(mesh,quality=0,shadow=true){
   world.add(mesh);mesh.receiveShadow=true;mesh.castShadow=shadow;
   if(quality>0){
     if(mesh.isInstancedMesh)mesh.computeBoundingSphere();else mesh.geometry.computeBoundingSphere();
     let sphere=mesh.boundingSphere||mesh.geometry.boundingSphere;
     decor.push({mesh,quality,center:sphere.center,r:sphere.radius})
   }
 }
 function finish(){
   for(let [name,{kind,mat,ms,cs,quality,owner}] of cells){
     let mesh=new T.InstancedMesh(geo[kind],mats[mat],ms.length/16);
     mesh.instanceMatrix.array.set(ms);
     mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cs),3);
     if(mesh.material.userData.falls||['crown','twig','bloom','spray','grassTips','grassCone'].includes(kind)){mesh.userData.deciduous=true;deciduous.push(mesh)}
     if(kind.startsWith('winter')||kind.startsWith('thin')){mesh.userData.dormant=true;mesh.visible=false}
     mesh.userData.owner=owner;mesh.name=name;bind(mesh,quality,quality<3&&mat!=='glow'&&!mesh.material.userData.sprouts)
   }
   for(let [name,{p,n,i,uv,cl,material,q,owner}] of panels){
     let g=new T.BufferGeometry();for(let [a,v,d] of [['position',p,3],['normal',n,3],['color',cl,3],['uv',uv,2]])g.setAttribute(a,new T.Float32BufferAttribute(v,d));
     g.setIndex(i);material.vertexColors=true;
     let mesh=new T.Mesh(g,material);mesh.userData.owner=owner;mesh.name='Surface_'+name;
     if(material.userData.vine){mesh.userData.deciduous=true;deciduous.push(mesh)}
     bind(mesh,q,false)
   }
   cells.clear();panels.clear();
 }
 let bare=false,twigs=false;
 const deciduous=[];
 function season(leafless,dual=leafless){
   twigs=dual;
   if(bare===leafless)return;
   bare=leafless;for(let m of deciduous)m.visible=!bare
 }
 function cull(camera,quality=1){
   world.userData.detail=quality;
   for(let {mesh,center,r,quality:q} of decor)mesh.visible=(!bare||!mesh.userData.deciduous)&&(twigs||!mesh.userData.dormant)&&center.distanceToSquared(camera.position)<(r+[0,185,76,35][q]*quality)**2
 }
 const index=(x,z)=>Math.floor(x/12)*5000+Math.floor(z/12);
 function block(x,z,w,d,h=40,y=0,angle=0,type='wall'){
   y+=groundBase(x,z);
   const c=Math.cos(angle),s=Math.sin(angle),a={x,z,w:w/2,d:d/2,h:h+y,y,c,s,type},r=Math.abs(c)*w/2+Math.abs(s)*d/2+1.5,t=Math.abs(s)*w/2+Math.abs(c)*d/2+1.5;
   obstacles.push(a);
   for(let i=Math.floor((x-r)/12);i<=Math.floor((x+r)/12);i++)for(let j=Math.floor((z-t)/12);j<=Math.floor((z+t)/12);j++){
     let key=i*5000+j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(a)
   }
   return a
 }
 function floor(x,z,w,d,min,max=min,dir=0,world=false){
    floors.push({x,z,w:w/2,d:d/2,min,max,dir,world})
 }
 function level(x,z,hint){
   if(x>-.81&&x<14.72&&z> -188.5&&z< -106.74){const h=hallSurface(x,z);if(h!==null)return h+groundBase(x,z)}
   if(x< -454&&x> -540&&z< -191&&z> -269){let indoor=restaurantLevel(x,z,hint);if(indoor!=null)return indoor}
   let h=.055;
   for(let f of terrain){if(x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2)h=Math.max(h,f.sample(x,z)+.06)}
   for(let f of floors){
     let u=x-f.x,v=z-f.z;
     if(Math.abs(u)<=f.w&&Math.abs(v)<=f.d){
       let a=f.min===f.max?f.min:lerp(f.min,f.max,.5+.5*[v/f.d,-v/f.d,u/f.w,-u/f.w][f.dir]);
       h=Math.max(h,f.world?a-groundBase(x,z):a)
     }
   }
   if(x>266&&x<355&&z>44&&z<390)for(const sill of sills){
     const v=x-sill.x; if(v<0||v>sill.r)continue;
     const d=sill.r-Math.hypot(z-sill.z,v);
     if(d>=0)h=Math.max(h,.16+.11*Math.min(2,Math.floor(d/.353)))
   }
   return h+groundBase(x,z)
 }
 function contact(x,z,r=.39,h=1.55,y=.055,mode='walk'){
   let arr=grid.get(index(x,z)); if(!arr)return null;
   for(let b of arr){
     if(y>=b.h-.005||y+h<=b.y||(mode==='camera'&&['tree','post','bench','hedge'].includes(b.type)))continue;
     let dx=x-b.x,dz=z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;
     if(Math.abs(u)>=b.w+r||Math.abs(v)>=b.d+r)continue;
     let qx=u-clamp(u,-b.w,b.w),qz=v-clamp(v,-b.d,b.d);
     if(qx*qx+qz*qz>r*r)continue;
     let len=Math.hypot(qx,qz);
     if(len<.0001){
       if(b.w-Math.abs(u)<b.d-Math.abs(v)){qx=Math.sign(u||1)*(b.w-Math.abs(u)+r);qz=0}
       else{qx=0;qz=Math.sign(v||1)*(b.d-Math.abs(v)+r)}
     }else {qx*=(r-len+.001)/len;qz*=(r-len+.001)/len}
     return {b,x:qx*b.c+qz*b.s,z:qz*b.c-qx*b.s}
   }
   return null
 }
 function resolve(x,z,dx,dz,r,h,y){
   let u=x+dx,v=z+dz;
   for(let i=0;i<5;i++){
     let hit=contact(u,v,r,h,Math.max(level(u,v,y),y));
     if(!hit)break;u+=hit.x;v+=hit.z
   }
   if(!inBounds(u,v)||Math.hypot(u-x,v-z)>Math.hypot(dx,dz)+.7||level(u,v,y)>y+.38||contact(u,v,r,h,Math.max(y,level(u,v,y))))return [x,z];
   return [u,v]
 }
 function area(x,z,yaw=0,base=0,datum){
   let c=Math.cos(yaw),s=Math.sin(yaw);
   const at=(a,b)=>[x+c*a+s*b,z+c*b-s*a];
   // Anchored assemblies stay plumb over changes of grade. Ordinary props still follow the ground.
   const offset=(u,v)=>datum==null?base:base+datum-groundBase(u,v)
   function call(fn){return (a,y,b,w,h,d,color,rot=0,...args)=>{let [u,v]=at(a,b);fn(u,offset(u,v)+y,v,w,h,d,color,yaw+rot,...args)}}
   return {at,box:call(box),shape:(k,...ar)=>call((...params)=>shape(k,...params))(...ar),
      panel:(a,y,b,w,h,ang,mat,...args)=>{let [u,v]=at(a,b);if(datum!=null&&args[2]===true)args[2]='fixed';panel(u,y+offset(u,v),v,w,h,yaw+ang,mat,...args)},
      block:(a,b,w,d,h=50,y=0,rot=0,type)=>block(...at(a,b),w,d,h,y+offset(...at(a,b)),yaw+rot,type),
      sign:(label,a,y,b,w,h,rot=0,...args)=>{let [u,v]=at(a,b);sign(label,u,y+offset(u,v),v,w,h,rot+yaw,...args)},
      line:(a,y,b,aa,yy,bb,...args)=>{let [u,v]=at(a,b),[l,m]=at(aa,bb);let h=offset((u+l)*.5,(v+m)*.5);line(u,y+h,v,l,yy+h,m,...args)},
      shade:(a,y,b,w,d,rot=0)=>shade(at(a,b)[0],base+y,at(a,b)[1],w,d,yaw+rot),
      sub:(a,b,rot=0,y=0)=>area(...at(a,b),yaw+rot,y+base,datum)}
 }
 const anchored=(x,z,yaw=0,datum=groundBase(x,z))=>area(x,z,yaw,0,datum)
 return {groupAs,season,anchored,terrain,world,coverRects,area,box,line,shape,addGeo,block,floor,level,contact,resolve,panel,decal,shade,sign,canvasMat,finish,cull,mats,obstacles,sills,roads,plans,entries,squares,markers,trees,furniture,twilight,lights,views}
}
