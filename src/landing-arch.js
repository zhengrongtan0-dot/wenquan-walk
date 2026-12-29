import * as T from 'three'
import {pi,texture} from './engine.js'

// Projecting stone arch and the narrower glazed opening of the three halls.
// Radii, projection and colour are shared by the vault and its vertical jambs.
const glassR=2.355,spring=14.279,sill=5.19
const courses=[
 [2.324,2.43,1.891,0x4a4439],[2.428,2.595,2.031,0xf5ca7c],
 [2.594,2.687,1.971,0x98683f],[2.686,2.891,2.115,0xf6c87b],
 [2.89,3.048,2.202,0xe5af64],[3.047,3.207,2.246,0xffda88],
 [3.206,4.087,2.112,0xae763f],[4.086,4.262,2.264,0xf8c67a],
 [4.261,4.449,2.313,0xf1bc65],[4.448,4.816,2.548,0xcc8e4d],
 [4.815,5.407,3.237,0xfbd283],[5.406,5.48,3.151,0xc8884f]
]
function vault(){
 const positions=[],colors=[],tone=new T.Color()
 const point=(r,t,z)=>[r*Math.cos(t),r*Math.sin(t),z]
 const face=(a,b,c,d,k,m=1)=>{
   const {r,g,b:blue}=tone.set(k).multiplyScalar(m)
   for(let p of [a,b,c,a,c,d]){positions.push(...p);colors.push(r,g,blue)}
 }
 function band(inner,outer,f,k,t0=0,t1=pi,N=60,b=1.667){
    const mid=(inner+outer)*.5
    for(let j=0;j<N;j++){
       const s=t0+(t1-t0)*j/N,t=t0+(t1-t0)*(j+1)/N
       const il=point(inner,s,f),ir=point(inner,t,f),ol=point(outer,s,f),or=point(outer,t,f)
       face(il,ol,or,ir,k)
       face(point(inner,s,b),il,ir,point(inner,t,b),k,mid>4.5?.58:.69)
       face(ol,point(outer,s,b),point(outer,t,b),or,k,.75)
       if(j===0&&t0>0)face(point(inner,s,b),point(outer,s,b),ol,il,k,.73)
       if(j===N-1&&t1<pi)face(ir,or,point(outer,t,b),point(inner,t,b),k,.73)
    }
 }
 for(const c of courses)band(...c)
 for(let i=0;i<21;i++){
    const a=i*pi/21,b=(i+1)*pi/21
    band(3.213,4.08,i===10?2.246:2.193,[0xe4ab5a,0xf3be70,0xeab465][i%3],a+.005,b-.005,5,2.074)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

function panes(){
 return texture(448,1088,(c,w,h)=>{
   const k=w/2
   c.fillStyle='#76553d';c.fillRect(0,0,w,h)
   c.beginPath();c.arc(k,k,k,pi,2*pi);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.clip()
   const glass=c.createLinearGradient(0,0,63,h)
   for(let [d,col] of [[0,'#456c81'],[.2,'#839fae'],[.32,'#6691ab'],[.54,'#43657b'],[.76,'#617b87'],[1,'#344651']])glass.addColorStop(d,col)
   c.fillStyle=glass;c.fillRect(0,0,w,h)
   for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      const x=i*w/4,y=k+j*(h-k)/5
      c.fillStyle=['#38515a36','#d5efff24','#43758924','#16577522'][(i*3+j)%4]
      c.fillRect(x,y,w/4,(h-k)/5)
      c.fillStyle='#172e393d';c.fillRect(x,y,w/4,24);c.fillRect(x,y,14,(h-k)/5)
      c.fillStyle='#dfeced5e';c.fillRect(x+41,y+67,66,4)
   }
   c.fillStyle='#f1fdff25';c.beginPath();c.moveTo(0,h*.68);c.lineTo(w,h*.37);c.lineTo(w,h*.51);c.lineTo(0,h*.82);c.fill()
   for(let i=0;i<=4;i++){c.fillStyle='#253941';c.fillRect(i*w/4-4,k,8,h-k)}
   for(let j=0;j<=5;j++)c.fillRect(0,k+j*(h-k)/5-5,w,10)
   c.strokeStyle='#273637';c.lineWidth=8
   for(let i=1;i<4;i++){c.beginPath();c.moveTo(k,k);c.lineTo(k+k*Math.cos(i*pi/4),k-k*Math.sin(i*pi/4));c.stroke()}
 })
}
const installed=new WeakSet()
export function landingArch(E,a){
 if(!installed.has(E)){E.addGeo('campusVault',vault());installed.add(E)}
 const h=spring-sill
 a.shape('campusVault',0,spring,0,1,1,1,0xffffff,0,0,0,0,'nature')
 a.panel(0,sill+(h+glassR)*.5,1.765,glassR*2,glassR+h,0,E.canvasMat('HallFanlight',panes))
 for(let s of [-1,1]){
    for(let [r,R,f,c] of courses){
       a.box((r+R)*s/2,sill+h/2,(f+1.667)/2,R-r,h+.002,f-1.667,c)
    }
    for(let j=0;j<13;j++)a.box(s*3.646,sill+(j+.5)*h/13,2.144,.863,h/13-.023,.09,j%3===2?0xecba70:0xf1c07a,0,1)
 }
 for(let j=-1;j<=1;j++)a.box(j*glassR/2,sill+h*.5,1.808,.073,h,.104,0x2c393a,0,1)
 for(let j=1;j<=5;j++)a.box(0,sill+h*j/5,1.819,2*glassR,.103,.092,0x313a39,0,1)
 for(let j=1;j<=3;j++)a.line(0,spring,1.801,glassR*Math.cos(j*pi/4),spring+glassR*Math.sin(j*pi/4),1.801,.044,0x2a3838,1)
}
