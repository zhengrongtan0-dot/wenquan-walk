// Thin coursing, honed stone, weathered render and brickwork shared by the different campus facades.
import {randomizer,texture} from './engine.js'
const mix=(a,b,t)=>Math.min(255,Math.max(0,Math.round(a+(b-a)*t)))
export function veneer(E,kind='ashlar'){
 const brick=kind==='brick',rough=kind==='rubble',flute=kind==='fluted',mortar=rough?4:brick?2:1.65
 return E.canvasMat('Facing_'+kind,()=>texture(768,768,(c,w,h)=>{
   const r=randomizer(brick?21010:20783),rows=rough?8:brick?24:flute?3:6,cols=rough?7:brick?9:flute?45:4
   const dx=w/cols,dy=h/rows
   c.fillStyle=brick?'#e7dfda':rough?'#e4dfd6':'#9f988e';c.fillRect(0,0,w,h)
   const tone=(n,b=2)=>'rgb('+n+','+(n-1)+','+(n-b)+')'
   for(let j=0;j<rows;j++){
     let offset=rough||brick?(j%2)*dx*.5:0
     for(let i=0;i<cols+(offset?1:0);i++){
       let v=(brick?207:rough?187:flute?226:238)+r()*(brick?44:rough?53:flute?23:15),x=i*dx-offset,y=j*dy
       c.fillStyle=tone(v,1+r()*5)
       if(rough){
         c.beginPath()
         for(let [u,k] of [[0,0],[1,0],[1,1],[0,1]])c.lineTo(x+dx*u+(1-u*2)*(2+r()*5),y+dy*k+(1-k*2)*(2+r()*5))
         c.closePath();c.fill()
         for(let t=0;t<11;t++){c.fillStyle=t%2?'#fff6e326':'#352c2926';c.fillRect(x+dx*(.1+r()*.66),y+dy*(.1+r()*.69),r()*dx*.29,r()*dy*.19)}
       }else{
         c.fillRect(x+mortar,y+mortar,dx-mortar,dy-mortar)
         c.fillStyle='#fffdee98';c.fillRect(x+mortar,y+mortar,dx-mortar,1.3)
         c.fillStyle='#3e352023';c.fillRect(x+mortar,y+mortar,flute?4.8:1.7,dy-mortar)
         if(flute){c.fillStyle='#fffaffb3';c.fillRect(x+dx-3,y+mortar,2,dy-mortar)}
       }
     }
   }
   let img=c.getImageData(0,0,w,h),p=img.data
   for(let i=0;i<p.length;i+=4){
     let f=(r()-.52)*(rough?47:brick?33:17)+(r()>.996?-43:0)
     for(let k=0;k<3;k++)p[i+k]=mix(p[i+k],p[i+k]+f,1)
   }
   c.putImageData(img,0,0)
 },true))
}
export function dressed(E,a,x,y,z,w,h,tint,kind='ashlar',q=1,rot=0){
 const [u,v]=kind==='brick'?[2.45,1.98]:kind==='rubble'?[3.22,2.85]:kind==='fluted'?[3.42,3.39]:[3.72,3.24]
 a.panel(x,y,z,w,h,rot,veneer(E,kind),w/u,h/v,false,q,tint)
}
