import * as T from 'three'
import {texture} from './engine.js'

// Trace the sides of a high-resolution alpha stencil once. The front and back
// keep smooth font edges. Small return faces give the letters real depth in
// raking light without bundling an operating-system font or a photo.
export function raisedLetters(E,b,key,label,x,y,z,w,h,depth,col,font='"Microsoft YaHei",SimHei,sans-serif',size=.958,angle=0,q=1){
 const a=b.sub(x,z,angle,y),W=Math.round(Math.min(2048,216*w/h)),H=216
 const mat=E.canvasMat('Letter_'+key,()=>texture(W,H,(ctx,w,h)=>{
    ctx.fillStyle='white';ctx.strokeStyle='white';ctx.lineWidth=2.51;ctx.lineJoin='round'
    ctx.font='900 '+Math.round(h*size)+'px '+font;ctx.textAlign='center';ctx.textBaseline='alphabetic'
    const run=[...label],slot=w/run.length
    for(let j=0;j<run.length;j++){
      const c=run[j],m=ctx.measureText(c),Z=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5
      const pos=[c,slot*(j+.5)+Z*Math.min(1,.99*slot/(m.width||slot)),h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5,slot*.974]
      ctx.fillText(...pos);ctx.strokeText(...pos)
    }
 }),{alphaTest:.46,side:T.DoubleSide,emissive:new T.Color(.023,.021,.02)})
 for(let side of [-1,1])a.panel(0,0,side*depth/2,w,h,0,mat,1,1,false,q,col)
 const image=mat.map.image
 const canvas=document.createElement('canvas')
 const cols=canvas.width=Math.min(1380,Math.ceil(w/h*108)),rows=canvas.height=108
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0,cols,rows)
 const d=ctx.getImageData(0,0,cols,rows).data
 const solid=(i,j)=>i>=0&&i<cols&&j>=0&&j<rows&&d[(j*cols+i)*4+3]>119
 const p=[],idx=[]
 function wall(x,y,u,v){
   const i=p.length/3,X=x/cols-.5,Y=.5-y/rows,U=u/cols-.5,V=.5-v/rows
   p.push(X,Y,-.5,U,V,-.5,U,V,.5,X,Y,.5);idx.push(i,i+1,i+2,i+2,i+3,i)
 }
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(solid(i,j)){
   if(!solid(i-1,j))wall(i,j,i,j+1)
   if(!solid(i+1,j))wall(i+1,j+1,i+1,j)
   if(!solid(i,j-1))wall(i+1,j,i,j)
   if(!solid(i,j+1))wall(i,j+1,i+1,j+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
 E.addGeo('letterSide'+key,g)
 a.shape('letterSide'+key,0,0,0,w,h,depth,col,0,0,0,q)
}
