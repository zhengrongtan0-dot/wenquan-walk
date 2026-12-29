import * as T from 'three'
import {randomizer,TAU} from './engine.js'
import {groundBase} from './land.js'

// Small articulated foliage grouped in shared meshes. The far model keeps the simpler, dense crown.
function surface(){
 const p=[],index=[],c=[]
 function dot(x,y,z,r,g=r,b=r){p.push(x,y,z);c.push(r,g,b);return p.length/3-1}
 function quad(a,b,d,e){index.push(a,b,d,a,d,e)}
 function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere()
    return geo
 }
 return {dot,quad,finish,index}
}
function blossom(){
 const {dot,quad,finish,index}=surface(),steps=7
 let root=dot(0,-.4,0,.58,.38,.33),k=dot(0,.419,0,1.74,1.39,.219);
 for(let i=0;i<steps;i++){
   const a=TAU*i/steps;
   let v=(s,t,h,b)=>dot(s*Math.cos(a)-t*Math.sin(a),h,s*Math.sin(a)+t*Math.cos(a),b,b,b*.96)
   let m=v(.229,0,.161,.98),l=v(.615,-.39,.32,1.07),r=v(.625,.39,.29,.88)
   let tip1=v(.995,-.19,.465+.187*Math.sin(a*2),1.32),tip2=v(.955,.22,.547+.169*Math.sin(a*2),1.284);
   const mid=v(.694,.015,.116,1.053)
   quad(m,l,tip1,mid);quad(m,mid,tip2,r);index.push(mid,tip1,tip2,root,l,m,root,m,r)
   let q=dot(.357*Math.cos(a-.4),.236,.357*Math.sin(a-.4),1.91,1.24,.223)
   let b=a-.4+TAU/steps
   index.push(k,q,dot(.357*Math.cos(b),.236,.357*Math.sin(b),2,1.523,.234))
 }
 return finish()
}
function sprays(){
 const {dot,quad,finish}=surface(),r=randomizer(94822)
 // Each rosette contains leaf pairs on a shared, bent axis.
 for(let i=0;i<124;i++){
   let a=i*2.399,b=2*(i+.5)/124-1,d=Math.sqrt(1-b*b)*(.93+.26*r()),
    x=Math.cos(a)*d,z=Math.sin(a)*d,y=b*(.873+.177*r());
   const shade=Math.max(.58,(.99+.26*b)*(.83+.36*r()))
   for(let j=0;j<5;j++){
     let c=a+j*2.399+r()*.25,t=.051+r()*.058,dx=Math.cos(c)*t,dz=Math.sin(c)*t,dy=t*(r()-.585)*1.1
     let x1=x+(j-2)*.014*Math.cos(a),z1=z+(j-2)*.014*Math.sin(a),y1=y+(j-2)*.022
     let v=shade*(.915+.582*r())
     let A=dot(x1,y1,z1,v*.62),B=dot(x1+.54*dx-.39*dz,y1+.51*dy+t*.256,z1+.54*dz+.39*dx,v*1.29)
     let C=dot(x1+dx,y1+dy,z1+dz,v*1.15),D=dot(x1+.52*dx+.41*dz,y1+.54*dy+t*.167,z1+.52*dz-.41*dx,v)
     quad(A,B,C,D)
   }
 }
 return finish()
}
function blades(){
 const {dot,finish,index}=surface(),r=randomizer(44293);
 for(let i=0;i<32;i++){
   let a=2.39996*i,b=Math.sqrt(r())*.61,x=b*Math.cos(a),z=b*Math.sin(a);
   let h=.411+.625*r(),dx=.019*Math.cos(a),dz=.019*Math.sin(a)
   let root=dot(x-dx,-.06,z-dz,.41,.56,.45)
   dot(x+dx,-.06,z+dz,.41,.56,.45)
   dot(x+dz*5+dx*.46,h*.63,z-dx*5+dz*.46,.96,1,.86)
   dot(x+dz*5-dx*.46,h*.63,z-dx*5-dz*.46,.78,.88,.72)
   dot(x+dz*14,h,z-dx*14,1.41,1.32,.91)
   index.push(root,root+1,root+2,root,root+2,root+3,root+3,root+2,root+4)
 }
 return finish()
}
export function botanicalMeshes(E){
 E.addGeo('bloom',blossom());E.addGeo('spray',sprays());E.addGeo('grassTips',blades())
 const mat=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 E.mats.flowers=mat();E.mats.spray=mat();E.mats.grassTips=mat()
}
export function treeDetail(E,x,z,h,w,core,col,r){
 // Randomness is local so a change in styling never reshuffles tree sites or paths.
 E.shape('spray',x,core,z,w*1.071,h*.318,w*1.038,new T.Color(col).multiplyScalar(1.17),r*6.28,0,0,3,'spray')
}
// Decorative grasses only. Clumps share the physical ground interpolation and never become obstacles.
export function meadow(E,places){
 const rng=randomizer(538400),tones=[0x8fae55,0x819f43,0x7c9a40,0xa9bb5e,0x618d52]
 E.groupAs('Lawn')
 function inside(x,z,p){let v=false;for(let j=0,k=p.length-1;j<p.length;k=j++){
  const [a,b]=p[j],[s,t]=p[k];if((b>z)!==(t>z)&&x<(s-a)*(z-b)/(t-b)+a)v=!v
 }return v}
 let clusters=0
 for(let [n,ux,uz,rx,rz,p] of [[452,245,-21,31,35,places.lawn],[486,149,-20,48,36,null],[467,433,146,54,84,null],[272,-287,375,48,76,null],[173,146,91,19,14,null]]){
   for(let j=0;j<n;j++){
     const x=ux+rx*(rng()*2-1),z=uz+rz*(rng()*2-1),level=groundBase(x,z)
     if(p&&!inside(x,z,p))continue
     if(E.contact(x,z,.37,.58,level+.051)||Math.abs(E.level(x,z)-level-.055)>.027)continue
     if(E.roads.some(([a,b,u,v,w])=>{
        let k=Math.min(1,Math.max(0,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2||1)))
        return (a+k*(u-a)-x)**2+(b+k*(v-b)-z)**2<(w*.61+.5)**2
     }))continue
     if(!p&&E.squares.some(([a,b,w,d,ang])=>{
       let c=Math.cos(ang),s=Math.sin(ang)
       return Math.abs(c*(x-a)-s*(z-b))<w/2+.61&&Math.abs(s*(x-a)+c*(z-b))<d/2+.61
     }))continue
     if(x>=118&&x<197&&z>25&&z<161)continue
     let color=tones[Math.floor(rng()*5)],w=.31+.658*rng(),h=(.088+rng()*.146)*(p?.871:1)
     E.shape('grassTips',x,-.01,z,w,h,w,color,j*1.47,0,0,2,'grassTips')
     clusters++
   }
 }
 return clusters
}
