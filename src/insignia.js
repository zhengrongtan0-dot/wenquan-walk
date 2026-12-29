// Losslessly packed RGBA of the red crest and wordmark supplied for this model.
// Self-contained canvas surfaces are also available to the offline GLB exporter.
import artwork from './insignia.json' with {type:'json'}
import {texture} from './engine.js'
const parts=new Map()
function part(id){
 if(!parts.has(id)){
   const [w,h,idx,raw]=artwork[id],a=atob(idx),d=atob(raw)
   const palette=[0,0xa02529ff,0xffffffff,0x98282cff,0xfffefeff,0xfefdfdff,0xa63438ff,0x994045ff]
   const c=document.createElement('canvas');c.width=w;c.height=h
   const ctx=c.getContext('2d'),out=ctx.createImageData(w,h),v=new DataView(out.data.buffer)
   for(let j=0,t=0;j<w*h;j++){
      const key=(a.charCodeAt(j>>1)>>(j%2?0:4))&15
      if(key===15){for(let k=0;k<4;k++)out.data[j*4+k]=d.charCodeAt(t++)}
      else v.setUint32(j*4,palette[key])
   }
   ctx.putImageData(out,0,0);parts.set(id,c)
 }
 return parts.get(id)
}
export function crest(E){
 return E.canvasMat('XJNU_seal_red',()=>texture(358,358,c=>c.drawImage(part('seal'),0,0)),{alphaTest:.29})
}
export function inscription(E){
 return E.canvasMat('XJNU_gate_inlay',()=>texture(2048,210,(c,w,h)=>{
    const glyphs=part('name')
    // Retain the six individual brush forms with the much wider tracking of the gate stone.
    let slots=[[1,93],[100,194],[201,281],[288,381],[385,456],[456,531]]
    for(let [i,[a,b]] of slots.entries()){
       let wd=(b-a)*1.94
       c.drawImage(glyphs,a,0,b-a,114,98+i*(w-196)/5-wd/2,3,wd,h-12)
    }
    c.globalCompositeOperation='source-in'
    let l=c.createLinearGradient(0,2,0,h)
    for(let [t,col] of [[0,'#fffcf2'],[.53,'#fff8e5'],[.62,'#d4c3a7'],[1,'#fffaed']])l.addColorStop(t,col)
    c.fillStyle=l;c.fillRect(0,0,w,h)
    c.globalCompositeOperation='destination-over';c.shadowColor='#281e1b';c.shadowOffsetY=4;c.shadowOffsetX=3;c.shadowBlur=2
    c.drawImage(c.canvas,0,0)
 }),{alphaTest:.29})
}
export function schoolBoard(c,x,y,w,ink='#fff'){
 const h=w/2.719
 c.drawImage(part('seal'),x,y,h,h)
 let t=document.createElement('canvas');t.width=532;t.height=150
 let g=t.getContext('2d');g.drawImage(part('name'),0,0);g.drawImage(part('en'),0,117)
 g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,532,150)
 c.drawImage(t,x+h*1.176,y+h*.27,w-h*1.176,h*.435)
}
