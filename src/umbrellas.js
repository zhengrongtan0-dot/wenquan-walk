import * as T from 'three'
// A scalloped, ribbed umbrella in the pedestrian's local frame. The open fabric has two visible faces.
export const canopyColors=[0x347994,0xcd543c,0xb589ce,0x267564,0xffbe42,0x414875,0x923b52,0x638694]
export function canopy(){
 const p=[],rgb=[],index=[],sections=8,n=6
 for(let i=0;i<sections;i++){
   const color=i%2?.97:1.16
   for(let j=0;j<=n;j++){
     let angle=(i+j/n)*Math.PI*.25,q=Math.sin(Math.PI*j/n)
     for(let k=0;k<=5;k++){
       const r=k/5,l=p.length/3
       const d=(.013+.693*r)*(1-q*.054*r)
       p.push(Math.cos(angle)*d,.283*(1-r*r)-q*.046*r*r-.027*r,Math.sin(angle)*d)
       const m=color*(.768+.272*(1-r)+q*.097)*(j===0?.821:1)
       if(k===5)rgb.push(m*1.277,m*1.24,m*1.16)
       else rgb.push(m,m,m)
       if(j&&k)index.push(l-7,l-1,l-6,l-6,l-1,l)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const obj=new T.InstancedMesh(g,m,64)
 obj.name='Campus umbrellas'
 obj.receiveShadow=true;obj.castShadow=true;obj.frustumCulled=false;obj.count=0;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
 return obj
}

