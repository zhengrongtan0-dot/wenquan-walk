import * as T from 'three'
import {pi,randomizer,TAU} from './engine.js'

// The photograph looking NW across the lower square shows a pale irregular
// boulder on a slab. Its left shoulder and sloping face catch the red paint.
function monument(E,a){
 const mesh=new T.BufferGeometry(),pos=[],colors=[],ix=[],random=randomizer(1447)
 const n=54,m=29,gray=new T.Color()
 const rows=[[0,1.407,.902,.0],[.096,1.472,.93,-.007],[.224,1.384,.947,-.047],
             [.44,1.272,.873,-.064],[.611,1.026,.787,-.037],[.735,.742,.644,.022],
             [.86,.518,.453,.013],[.96,.261,.282,-.048],[1,0,0,-.069]]
 const rings=[]
 for(let j=0;j<=m;j++){
   const t=j/m,Y=t*2.428
   let h=1
   while(rows[h][0]<t)h++
   const p=rows[h-1],q=rows[h],b=(t-p[0])/(q[0]-p[0])
   const interp=k=>p[k]+(q[k]-p[k])*b
   for(let i=0;i<n;i++){
     const w=i/n*TAU,c=Math.cos(w),s=Math.sin(w),x=interp(1)*s,z=interp(2)*c
     const cleft=x+.87-Y*.231,f=x+.66*Y+z*.17,grain=Math.sin(f*12+Math.sin(Y*5-2*x)+z*3)
     const depth=1+.023*grain+.042*Math.sin(7*w+t*6)+.019*Math.sin(15*w+t*13)+
       .107*Math.exp(-((x-.38)**2)*14)*c-.087*Math.exp(-92*cleft*cleft)*c+(random()-.5)*.043
     const v=m===j?[-.069,2.428,-.087]:[interp(3)+depth*x,Y+.061*Math.sin(j*.135+i*.46)*Math.sin(t*pi),z*depth-.087*t]
     rings.push(v);pos.push(...v)
     const fine=Math.abs(Math.sin(12*f+2.4*grain+4*z))
     const light=.87+.19*grain+.13*Math.sin(f*5+z*9)+.12*random()+(fine<.167?.36:0)
     gray.set(0xa9a9aa).multiplyScalar((.65+t*.46)*light*(cleft*cleft<.009?.51:1))
     colors.push(gray.r,gray.g*.995,gray.b*.972)
     if(j>0){
       const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n
       ix.push(l,r,l+n)
       if(j<m)ix.push(l+n,r,r+n)
     }
   }
 }
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.setIndex(ix);mesh.computeVertexNormals()
 E.addGeo('terraceBoulder',mesh)
 a.shape('terraceBoulder',0,.476,0,1,1,1,0xffffff,0,0,0,0,'nature')
 // Trace only the visible red marks. Each end of a segment is projected onto
 // its actual stone triangle, so the pigment follows the face in side view.
 const pigment=[],tint=[]
 function point(x,y){
    const u=n-(.045+x)*n/TAU,v=(314-y)*m/192,i=Math.floor(u),j=Math.floor(v)
    const s=u-i,t=v-j,k=n*j+(i+n)%n,r=n*j+(i+1+n)%n
    return [0,1,2].map(d=>{
       const l=rings[k][d],p=rings[r][d],a=rings[k+n][d],b=rings[r+n][d]
       return (s+t<1?l+(p-l)*s+(a-l)*t:b+(a-b)*(1-s)+(p-b)*(1-t))+(d===2?.012:0)
    })
 }
 function ink(x,y){return point(.221+(190-x)*.011,y)}
 function stripe(a,b){
   const [x,y,t]=a,[u,v,w]=b,n=Math.max(2,Math.ceil(Math.hypot(u-x,v-y)*.79)),ang=Math.atan2(v-y,u-x)
   let last
   for(let j=0;j<=n;j++){
      const h=j/n,p=x+(u-x)*h,q=y+(v-y)*h,r=(t+(w-t)*h)*.49
      const edge=[-1,1].map(s=>ink(p-Math.sin(ang)*r*s,q+Math.cos(ang)*r*s))
      if(j){
        for(let v of [last[0],edge[1],edge[0],edge[1],last[0],last[1]]){
           pigment.push(...v);tint.push(.46,.025,.018)
        }
      }
      last=edge
   }
 }
 for(const stroke of [
  [[184,194,2],[194,188,3.6],[190,200,4]],[[183,201,3],[197,198,4],[183,212,3.8],[178,220,2]],
  [[188,211,4.8],[200,211,2.2]],[[178,219,3.9],[187,214,3]],[[188,233,1],[187,248,3],[180,259,3],[175,275,1.7]],
  [[176,247,2.6],[184,241,2],[180,252,2]],[[194,238,2],[193,254,3.4],[181,264,2]],
  [[188,256,2],[200,249,3]],[[184,262,3],[196,260,2.8],[188,267,1.9]],
  [[181,267,2],[180,276,2.4],[186,281,3],[198,281,2]],[[188,270,2.5],[198,268,3],[193,275,1.4]]
 ])for(let j=1;j<stroke.length;j++)stripe(stroke[j-1],stroke[j])
 const relief=new T.BufferGeometry()
 relief.setAttribute('position',new T.Float32BufferAttribute(pigment,3))
 relief.setAttribute('color',new T.Float32BufferAttribute(tint,3));relief.computeVertexNormals()
 E.addGeo('boulderPigment',relief)
 a.shape('boulderPigment',0,.476,0,1,1,1,0xffffff,0,0,0,1,'nature')
}

export const stoneGarden={x:-21.39,z:94.63,w:6.86,d:4.08}
export function lowerSquare(E,M){
 const {x,z,w,d}=stoneGarden
 const a=E.anchored(x,z),r=randomizer(84239)
 a.box(0,.096,0,w,.142,d,0xc3b8a5)
 a.box(0,.171,0,w-.19,.061,d-.19,0x646039)
 a.block(0,0,w,d,.59,0,0,'hedge')
 a.block(0,0,3.69,2.36,2.89)
 for(let s of [1,-1]){
   for(let j=-3;j<=3;j++)a.box(j*w/7,.143,s*(d-.123)/2,w/7-.012,.138,.136,0xd6cebe,0,1)
   for(let j=-1;j<=1;j++)a.box(s*(w-.134)/2,.143,j*(d-.25)/3,.134,.138,(d-.25)/3-.014,0xd6cebe,0,1)
 }
 a.box(0,.32,0,3.67,.263,2.358,0x989a96)
 a.box(0,.455,0,3.692,.062,2.374,0xc5c4be)
 for(let k=-1;k<=1;k+=2)a.box(.615*k,.315,1.18,.014,.259,.025,0x59574b,0,2)
 monument(E,a.sub(.014,0,.186))
 a.shade(0,.05,0,w*1.41,d*1.61)
 // Low shrubs stay inside the edging and leave the sightline clear.
 for(let j=0;j<227;j++){
   const u=(w-.68)*(r()-.5),v=(d-.637)*(r()-.5)
   if(Math.abs(u)<1.94&&Math.abs(v)<1.32)continue
   const high=Math.abs(u)>2.15,h=.176+r()*(high?.264:.115)
   const c=high&&Math.cos(u*2+v*1.25)>.58?0xb1ba42:[0x546d2f,0x566c34,0x70833d,0x456535][j%4]
   a.shape('bud',u,.188+h*.45,v,.258,h,.262,c,r()*pi,0,0,1)
   if(j%3||v<.7)continue
   for(let m=0;m<4;m++){
     const dx=(r()-.5)*.37,dz=(r()-.5)*.37
     a.shape('bloom',u+dx,.218+1.36*h+r()*.06,v+dz,.061,.049,.069,j%2?0xffb430:0xffdd65,0,0,0,2)
   }
 }
 // Square light columns at the ends of the long planting strips.
 for(let s of [-1,1])for(let j=0;j<6;j++){
   const u=s*21.653,v=98.477+j*21
   const b=E.anchored(u,v)
   b.box(0,1.792,0,.195,3.49,.197,0x889999)
   b.box(0,.194,0,.286,.304,.282,0x757e7d,0,1)
   b.box(0,3.554,0,.224,.094,.225,0x475558)
   for(let k=0;k<4;k++){
      const o=b.sub(0,0,k*pi/2)
      o.box(0,2.733,.096,.124,1.473,.016,0xfff4cc,0,1,'glow')
   }
   for(let k of [0,1])b.panel(0,2.761,0,1.99,4.49,k*pi/2,M.lamp,1,1,false,1)
   b.block(0,0,.218,.218,3.58,0,0,'post')
 }
}
