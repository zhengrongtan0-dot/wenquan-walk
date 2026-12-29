import * as T from 'three'
import {texture,randomizer,pi} from './engine.js'
import {H} from './campus-grade.js'
import {dressed} from './stonework.js'
import {roofAir} from './facade-trim.js'
// A 17-vertex footprint in the second student map includes the curved library wings.
// The pro map preserves a separate four-corner tower trace. Keep both sources intact.
export function fanOutline(){
 let a=[[22,-5.96],[44.52,-5.96],[44.52,-19.8],[53.1,-22.05],[63.5,-25.7],[71.73,-30.64],[73.02,-35.9],[72.41,-44.61]]
 const curve=(x0,z0,x1,z1,n)=>{
    const [x,z]=a.at(-1)
    for(let j=1;j<=n;j++){
       const t=j/n,p=1-t
       a.push([p*p*x+2*p*t*x0+t*t*x1,p*p*z+2*p*t*z0+t*t*z1])
    }
 }
 curve(52.24,-63.96,27.42,-71.41,10)
 a.push([27.42,-81.76],[-18.24,-81.76],[-18.24,-70.91])
 curve(-43.17,-63.07,-62.76,-43.69,10)
 a.push([-64.86,-36.31],[-63.12,-29.55],[-55.21,-24.6],[-44.52,-19.7],[-44.52,-5.96],[-22,-5.96],[-22,-32.14],[22,-32.14])
 return a
}
// Join the podium and tower for building selection and GIS without covering the plaza.
export function libraryFootprint(){
 return [...fanOutline().slice(0,-2),[-22,0],[22,0]]
}
function cap(E,M,p,h,colour,name){
 const contour=p.map(([x,z])=>new T.Vector2(x,-z))
 const shape=new T.Shape(contour),g=new T.ShapeGeometry(shape)
 let uv=g.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/5)
 g.rotateX(-pi/2);g.translate(0,H.library+h,0)
 let m=M.trim.clone();m.color.set(colour);m.side=T.DoubleSide
 let top=new T.Mesh(g,m)
 top.castShadow=true;top.receiveShadow=true
 top.name=name;top.userData.owner='B007';E.world.add(top)
}
export function fanLibrary(E,M,G){
 const poly=fanOutline(),a=E.anchored(0,0,0,H.library),top=13.47,lintel=0xe8d5b8
 cap(E,M,poly,top,0xa8b4bd,'GIS_7_fan_roof')
 const r=randomizer(9023)
 // Piers and close-set attic lights follow the individual chords of the arc.
 for(let i=0;i<poly.length-3;i++){
    const [x,z]=poly[i],[u,v]=poly[i+1]
    let len=Math.hypot(u-x,v-z),ang=Math.atan2(z-v,u-x)
    let w=a.sub((x+u)/2,(z+v)/2,ang)
    const isFront=i===0||i===poly.length-4, n=Math.max(1,Math.round(len/4.14))
    w.box(0,top/2-2.32,-.24,len+.14,top+4.64,.49,0xe1ceb4)
    w.block(0,-.246,len+.15,.672,top+5.31,-4.7)
    if(isFront)continue
    w.box(0,-.616,-.033,len+.14,4.91,.502,0x998476)
    dressed(E,w,0,-.536,.224,len,4.6,0xb69982,'ashlar',1)
    dressed(E,w,0,7.53,.019,len,11.45,0xf6e2c4,'ashlar',0)
    w.box(0,1.704,.11,len+.15,.255,.46,0xd3bfa8)
    for(let [y,h,depth,c] of [[1.881,.096,.532,lintel],[9.58,.16,.426,0x816253],[9.792,.28,.674,lintel],[10.033,.21,.489,0xc1a790],[12.83,.284,.616,0xb29a87],[13.154,.387,.528,0xe4c9a3],[13.506,.372,.448,0xa87763],[13.792,.247,.663,lintel]]){
       w.box(0,y,.045,len+.149,h,depth,c)
    }
    for(let j=0;j<n;j++){
      const d=len/n,q=(j+.5)*d-len*.5,ww=d*.636
      w.box(q,5.752,.042,ww+.31,7.687,.126,0x927765)
      w.box(q,5.763,.104,ww+.163,7.573,.089,0xb29b86)
      for(let h of [3.828,7.666]){
         w.panel(q,h,.161,ww,3.127,0,M.facade('atrium'),.25,.25,false,0,0xb7c7cb,.25*Math.floor(r()*4),j*.25)
         w.box(q,h-1.486,.197,ww+.12,.144,.201,0x766153,0,1)
         for(let p of [-.251,0,.251])w.box(q+ww*p,h,.196,.047,3.086,.09,0x423e38,0,2)
         w.box(q,h+.412,.199,ww,.069,.086,0x423e38,0,1)
      }
      for(let h of [2.088,5.73,9.384]){
         w.box(q,h,.159,ww+.101,h===5.73?.607:.366,.121,0x805848)
         dressed(E,w,q,h,.224,ww,h===5.73?.592:.358,0x976f62,'fluted',1)
      }
      w.box(q-d/2,5.698,.116,.49,7.644,.355,0xe8d4b6)
      for(let t of [-1,1]){
         w.box(q+t*(ww*.5+.131),5.699,.139,.162,7.668,.225,0xe9d9c1,0,1)
         const off=q+t*d*.25
         w.box(off,11.422,.094,d*.329,2.249,.145,0x97806c)
         w.panel(off,11.434,.176,d*.283,2.078,0,M.facade('atrium'),.25,.25,false,0,0xcbd7d4,j*.25,i*.25)
         w.box(off,10.375,.179,d*.342,.114,.298,lintel,0,1)
      }
      if(i%2===0||j%2===0){
         w.box(q,.812,.232,ww*.7,.655,.138,0x594e48)
         for(let b=-2;b<=2;b++)w.box(q,.81+b*.118,.308,ww*.71,.032,.055,0x9f988a,0,2)
      }
    }
    if(i%4===1){
       w.shape('post',-len*.5+.07,6.271,.38,.073,12.667,.073,0x907a6b,0,0,0,1)
       for(let y=1.9;y<12;y+=2.06)w.shape('post',-len*.5+.07,y,.38,.094,.079,.094,0xc7b69e,0,0,0,2)
    }
    // Charcoal waterproofing with seams radiating from the roof lantern.
    if(z<-39&&Math.abs(x-4)>19){
       for(let k=0;k<n;k++){
          const s=k/n,b=x+(u-x)*s,c=z+(v-z)*s
          a.line(4+.285*(b-4),top+.052,-28+(c+28)*.316,b,top+.052,c,.056,0x958f85,0,'box')
       }
    }
 }
 // Solid backing prevents the camera cutting through a curved wall.
 for(let [x,z,w,d] of [[-32,-23,20,33],[33.24,-23,22.36,33],[4.39,-55.66,44.57,44.69],[-30.5,-44,20,33],[38.1,-44,25.72,29],[-50,-40,19,22],[58.05,-39,17.74,15.92]])a.block(x,z,w,d,top)
 E.plans.push({name:'',x:4,z:-44,w:137,d:76,points:poly,yaw:0,kind:'library',color:'#cfaa84'})
 // Recessed atrium behind the main tower. Roof clerestory with transverse north-light ribs.
 let rafter=a.sub(4.31,-55.64)
 rafter.box(0,13.825,0,43.92,.698,41.42,0xbaa898)
 for(let s of [-1,1]){
   rafter.box(s*21.42,14.281,0,.58,.517,41.83,0xf1dcba)
   rafter.box(0,14.281,s*20.46,42.44,.519,.54,0xf1dcba)
   for(let k=0;k<4;k++){
     const x=s*6.2,z=-13.45+9*k
     rafter.shape('box',x,15.43,z,12.561,.151,8.72,k%2?0x427087:0x486c80,0,0,-s*.178)
     for(let j=0;j<4;j++)rafter.shape('box',x,15.535,z-4.45+2.235*j,12.66,.082,.122,0xc0d0c7,0,0,-s*.178)
   }
   for(let j=1;j<=5;j++)rafter.box(s*2.49*j,16.726-j*.448,0,.112,.128,36.15,0x9db2b0)
   roofAir(rafter,16.65*s,9,14.2,3)
   roofAir(rafter,16.65*s,-9,14.2,3)
   for(let j=0;j<4;j++)roofAir(a,4+s*(32+j*5.78),-34.2-j*1.764,top,2)
 }
 rafter.box(0,16.613,0,.32,.251,36.22,0xedebd3)
 for(let s of [-1,1]){
    const w=s>0?22.5:22.49
    let b=a.sub(s*33.23,-5.96)
    b.box(0,13.57,-.32,w+.09,.371,.78,lintel)
    b.box(0,13.776,-.32,w+.31,.127,.91,0x9f7b67)
    b.box(0,6.56,.124,w-.07,12.88,.284,0xcdb697)
    for(let j=0;j<5;j++){
       const p=s*(j-2)*4.527
       b.panel(p,6.225,.293,3.96,10.316,0,M.facade('atrium'),.25,.75,false,0,0xa7babe,.25*j,.25)
    }
 }
}
// Long axis of the tower's skylight is parallel to the front facade.
export function libraryLantern(E,M,a){
 const glass=a.sub(0,1.83,pi/2)
 glass.box(0,48.536,0,10.826,.638,30.11,0x827769)
 for(let s of [-1,1]){
   glass.shape('box',s*2.612,49.296,0,5.411,.18,29.853,0x37697b,0,0,-s*.184)
   glass.box(s*5.361,48.891,0,.25,.407,30.173,0xe1d4bb)
   for(let i=-6;i<=6;i++)glass.shape('box',s*2.613,49.433,i*2.475,5.478,.163,.131,0xafbbbb,0,0,-s*.184)
   for(let i=1;i<4;i++)glass.box(s*1.316*i,49.931-.244*i,0,.109,.115,29.846,0x76a4ac)
 }
 glass.box(0,49.934,0,.241,.173,29.945,0xc1d0cc)
 for(let s of [-1,1]){
    let b=a.sub(s*20.36,18.314)
    dressed(E,b,0,25.43,0,3.803,44.23,0xf3ddbd,'ashlar',0)
    b.box(-1.82*s,25.502,.063,.16,43.62,.197,0xcdb598)
    b.box(1.86*s,25.488,.082,.192,43.67,.244,0xf0dcba)
 }
 dressed(E,a,0,45.86,18.523,44.064,3.624,0xf6e1bf,'ashlar',0)
}
