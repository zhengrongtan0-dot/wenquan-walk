import * as T from 'three'
// Two one-metre channels for soft contact under architecture and night light pools.
// Relative heights are checked in the shader to keep the light on the ground below the lanterns.
export function lightingAtlas(E){
 const n=2048,data=new Uint8Array(n*n*4);
 function dab(x,z,r,a,h,ch,w=r,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang),d=Math.ceil(Math.max(r,w)),value=Math.min(255,Math.max(0,Math.round(2*(28+h))))
   x+=1024;z+=1024
   for(let i=Math.max(0,Math.floor(z)-d);i<=Math.min(n-1,z+d);i++){
     for(let j=Math.max(0,Math.floor(x)-d);j<=Math.min(n-1,x+d);j++){
       let u=j+.5-x,v=i+.5-z
       let g=1-((u*c-v*s)/r)**2-((u*s+v*c)/w)**2
       if(g<=0)continue;
       let k=4*(i*n+j)+ch,l=Math.min(255,g*g*a*255)
       if(l>data[k]){
          data[k]=Math.round(l)
          data[k+2]=value
       }
     }
   }
 }
 for(let o of E.obstacles){
    if(o.type==='tree'||o.type==='post'||o.h-o.y<.62||o.y>72)continue;
    const major=o.type==='wall'&&o.h-o.y>2.61;
    const soft=major?3.8:1.28,strength=major?.51:.274;
    // Monitor only the border. Deep interior floors stay readable.
    for(let d of [-1,1]){
      const p=(x,z)=>dab(o.x+x*o.c+z*o.s,o.z+z*o.c-x*o.s,soft,strength,o.y,0)
      for(let x=-o.w;x<=o.w+.05;x+=soft*.42)p(x,d*o.d);
      if(o.d>1.11)for(let z=-o.d;z<o.d;z+=soft*.42)p(d*o.w,z)
    }
 }
 for(let b of E.entries){
   let u=Math.sin(b.yaw),v=Math.cos(b.yaw)
   dab(b.x+u*1.96,b.z+v*1.96,6.94,.488,b.y,1,5.43,b.yaw)
 }
 for(let [x,z,h,power] of E.lights)dab(x,z,6.22+power*2,power,h,1)
 for(let z of [102,124])for(let x=163;x<183;x+=5)dab(x,z,4.4,.36,-(x-160.6)*.26,1);
 const t=new T.DataTexture(data,n,n,T.RGBAFormat,T.UnsignedByteType)
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
