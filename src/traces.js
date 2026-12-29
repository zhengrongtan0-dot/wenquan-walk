import * as T from 'three'
import {pi,texture} from './engine.js'
import {groundBase} from './land.js'

// The profile dimensions follow the modelling sheets in cast.js. Positive local Y points toward the toes.
// Use independent tracks so changing the leader never stretches a footprint from one avatar to another.
const gait=[
  {w:.319,h:.47,offset:.158,stride:.647,yaw:.401},
  {w:.288,h:.338,offset:.177,stride:.548,yaw:.137},
  {w:.137,h:.19,offset:.096,stride:.312,yaw:.105}
]
function print(id){
 return texture(128,128,c=>{
   const ellipse=(x,y,rx,ry,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,pi*2);c.fill()}
   c.save()
   for(let [x,y,col] of [[-.6,4,'#fcffffd9'],[1,0,'#627893bf'],[0,5,'#99aec492']]){
     c.save();c.translate(x,y);c.fillStyle=col
     if(id===0){
        ellipse(64,76,34,34)
        for(let j=-1;j<=1;j++)ellipse(64+j*29,43+Math.abs(j)*7,14,26,j*.219)
     }else if(id===1){
        ellipse(64,65,41,45)
     }else{
        ellipse(64,64,38,46)
        for(let j=-1;j<=1;j++)ellipse(64+j*23,35+Math.abs(j)*4,14,18,j*.106)
     }
     c.restore()
   }
   c.restore()
 })
}
export function footsteps(group,E){
 const mesh=new T.Group(),capacity=80;
 group.add(mesh)
 mesh.name='Snow tracks'
 const n=new T.Vector3(),fwd=n.clone(),right=n.clone(),pose=new T.Matrix4(),size=new T.Vector3()
 const age={value:0}
 const rows=gait.map((q,id)=>{
    const m=new T.MeshBasicMaterial({map:print(id),transparent:true,depthWrite:false,opacity:.76,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide})
    const plane=new T.PlaneGeometry(1,1)
    const created=new T.InstancedBufferAttribute(new Float32Array(capacity),1)
    plane.setAttribute('created',created)
    m.customProgramCacheKey=()=>'softSnowSteps'
    m.onBeforeCompile=shader=>{
       shader.uniforms.gameTime=age
       shader.vertexShader='attribute float created; uniform float gameTime; varying float lifetime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lifetime=1.-smoothstep(13.,29.,gameTime-created);')
       shader.fragmentShader='varying float lifetime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=lifetime;\n#include <opaque_fragment>')
    }
    const marks=new T.InstancedMesh(plane,m,capacity)
    marks.count=0;marks.frustumCulled=false;marks.renderOrder=1;marks.name=['Frog steps','Mouse steps','Egg steps'][id]
    mesh.add(marks)
    return {marks,idx:0,x:NaN,z:NaN,created}
 })
 function clear(){
   for(let r of rows){r.marks.count=0;r.idx=0;r.x=NaN;r.z=NaN}
 }
 function place(t,id,p,roof){
   const r=rows[id],q=gait[id],x=p.x,z=p.z,h=E.level(x,z,p.y);
   const dx=x-r.x,dz=z-r.z,d=Math.hypot(dx,dz);
   if(!(d<3)||Math.abs(p.y-h)>.089||roof&&roof.height(x,z)>h+.1){r.x=x;r.z=z;return}
   if(d<q.stride)return
   const a=Math.atan2(dx,dz),side=(r.idx%2===0?1:-1),b=a+side*q.yaw;
   const u=x+side*q.offset*Math.cos(a),v=z-side*q.offset*Math.sin(a)
   r.x=x;r.z=z;
   const ground=groundBase(u,v),at=E.level(u,v,h);
   if(Math.abs(at-h)>.27||roof&&roof.height(u,v)>at+.1)return
   // In the TIN patch these tangents follow the original triangles. Don't bridge a change of step.
   const hx=E.level(u+.074,v,h)-E.level(u-.074,v,h),hz=E.level(u,v+.074,h)-E.level(u,v-.074,h)
   n.set(Math.abs(hx)<.12?-hx:0,.148,Math.abs(hz)<.12?-hz:0).normalize();
   fwd.set(Math.sin(b),0,Math.cos(b));right.crossVectors(fwd,n).normalize();fwd.crossVectors(n,right)
   pose.makeBasis(right,fwd,n).scale(size.set(q.w,q.h,1))
   pose.setPosition(u,at+(at-ground<.065?.002:.017),v)
   const i=r.idx++%capacity
   r.marks.setMatrixAt(i,pose)
   r.marks.count=Math.min(r.idx,capacity)
   r.created.setX(i,t);r.created.needsUpdate=true;r.marks.instanceMatrix.needsUpdate=true
 }
 function step(t,p,roof,party,leader){
   age.value=t
   if(!party){place(t,0,p,roof);return}
   for(let b of party){
     if(b.id===leader)place(t,b.id,p,roof)
     else if(b.root.visible)place(t,b.id,b.root.position,roof)
     else rows[b.id].x=NaN
   }
 }
 return {mesh,clear,step}
}
