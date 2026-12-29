import * as T from 'three'
import {texture,randomizer,TAU} from './engine.js'

// Four hand-shaped clusters per atlas. Each leaf grows along a lateral
// shoot. The fork at the base of a cluster stays inside the solid core.
function atlas(needle=false){
 const r=randomizer(needle?763007:701211)
 const map=texture(1024,1024,c=>{
   for(let i=0;i<4;i++){
     c.save()
     c.translate(i%2*512+256,Math.floor(i/2)*512+485)
     c.beginPath();c.rect(-253,-482,506,502);c.clip()
     const shade=(v,g=.99,b=.90)=>'rgb('+Math.round(v)+','+Math.round(v*g)+','+Math.round(v*b)+')'
     function stroke(x,z,u,v,w,color){
       c.lineCap='round';c.lineWidth=w;c.strokeStyle=color
       c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
     }
     function leaf(x,z,a,t,k){
       c.save();c.translate(x,z);c.rotate(a)
       const h=t*(.78+.38*r()),w=h*(i===3?.22:.31)*(.55+.65*r()),l=(r()-.5)*.34*h
       c.beginPath();c.moveTo(0,0)
       c.bezierCurveTo(-1.27*w,-h*.41,-w+l,-h*.87,l,-h)
       c.bezierCurveTo(w+l,-h*.77,w*1.41,-h*.35,0,0)
       c.fillStyle=shade(k,.99,.9+r()*.13);c.fill()
       c.fillStyle=shade(k*.82,1,1.03)
       c.beginPath();c.moveTo(0,0);c.lineTo(l,-h)
       c.bezierCurveTo(w+l,-h*.77,w*1.41,-h*.35,0,0);c.fill()
       stroke(0,0,l*.95,-h*.87,h*.029,shade(k*1.1))
       c.restore()
     }
     function shoot(x,z,a,len,d,light){
       let n=d===0?6:d===1?4:4
       for(let k=1;k<=n;k++){
          const az=a+.153*(r()-.5)+.072*Math.sin(k+i)
          let u=x+Math.sin(az)*len/n,v=z-Math.cos(az)*len/n
          stroke(x,z,u,v,[6,3,1.8][d]*(1-.51*k/n),d?shade(106):'#927751')
          if(d<2&&k<n){
             const s=(k%2===0?1:-1)*(i%2===0?1:-1)
             shoot(u,v,az+s*(.79+.37*r()-.52*k/n),Math.min(len*.62,189)*(1-.49*k/n),d+1,light+.014)
             if(d===0||r()>.72)shoot(u,v,az-s*(.7+.53*r()-.465*k/n),Math.min(len*.6,192)*(1-.55*k/n),d+1,light-.05)
          }else{
             for(const s of [-1,1]){
               const theta=az+s*(.61+.74*r()-.34*k/n),tone=(.66+.41*r())*light*(.845-.49*v/469)
               if(needle){
                 for(let j=0;j<16;j++){
                   let t=r(),xx=x+(u-x)*t,zz=z+(v-z)*t,angle=theta+r()*.81-.47,f=22+r()*32
                   stroke(xx,zz,xx+Math.sin(angle)*f,zz-Math.cos(angle)*f,2+r()*3,shade(tone*(184+88*r()),1,.98))
                 }
               }else{
                 leaf(x,z,theta,(22+r()*20)*(i===2?1.13:1),tone*267)
                 if(r()<.46)leaf(u,v,theta*.46+az*.54,19+r()*19,tone*296)
               }
             }
          }
          x=u;z=v
       }
     }
     shoot(0,0,0,357,0,.89)
     for(let s of [-1,1])shoot(2*s,-42-r()*29,.248*s,288+r()*50,0,1.08)
     c.restore()
   }
 })
 map.anisotropy=2
 return map
}

// Each spray runs from a real 3D origin to a distinct tip. Varying its
// bend, roll, radial tilt and twist gives a serrated outline from above too.
function shell(kind){
 const fir=kind==='needles',vine=kind==='tendril',spire=kind==='spire'
 const rand=randomizer(73991+kind.length*243),p=[],n=[],uv=[],c=[],index=[]
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 function fork(base,axis,width,spin,brightness,tile,tangent){
   const dir=axis.clone().normalize()
   const right=(tangent||V(dir.z,0,-dir.x)).normalize().applyAxisAngle(dir,spin)
   const normal=dir.clone().cross(right).normalize()
   const j=p.length/3,x0=(tile%2)*.5,y0=tile<2?.5:0
   for(let h=0;h<=1;h++)for(let s of [-1,1]){
     const end=base.clone().addScaledVector(axis,h).addScaledVector(right,s*width*(h?.54:.39))
     p.push(end.x,end.y,end.z)
     const bent=end.clone().addScaledVector(normal,.29)
     bent.y+=fir?.69:.41;bent.normalize()
     n.push(bent.x,bent.y,bent.z)
     uv.push(x0+.25+.246*s,y0+.005+.49*h)
     const light=brightness*(h?1.37:.84)
     c.push(light*.95,light,light*.9)
   }
   index.push(j,j+2,j+3,j,j+3,j+1)
 }
 if(fir){
   for(let t=0;t<8;t++){
     const len=1-t*.104,count=11-t
     for(let i=0;i<count;i++){
       const theta=i*TAU/count+2.399*t,a=Math.sin(theta),b=Math.cos(theta)
       const base=V(.22*a*len,-.59+.23*t+.05*rand(),.22*b*len)
       const axis=V(a*len*(.78+rand()*.29),-.316+.117*rand()+.058*t,b*len*(.78+rand()*.29))
       fork(base,axis,len*.886+.09,rand()*.78-.39,.79+.027*t+rand()*.19,(i+t)%4)
     }
   }
 }else{
   const N=vine?12:spire?129:123
   for(let i=0;i<N;i++){
     const a=i*2.39996+.33*rand(),x=Math.sin(a),z=Math.cos(a),y=2*(i+.5)/N-1
     const d=Math.sqrt(1-y*y),reach=.793+.173*rand()
     const face=V(x*d,y,z*d),tilt=rand()*2.187-1.064
     const right=V(z,0,-x).applyAxisAngle(face,tilt)
     const axis=face.clone().cross(right)
     const mid=face.clone().multiplyScalar(reach)
     const scale=vine?1.064:spire?.516:.564
     const twist=(rand()-.5)*.751
     axis.addScaledVector(face,.23+.467*rand()).normalize().multiplyScalar(scale)
     fork(mid.addScaledVector(axis,-.399),axis,scale*(1.01+rand()*.358),twist,(1.079+y*.207)*(.79+.41*rand()),i%4,right)
   }
 }
 const geo=new T.BufferGeometry()
 for(let [key,attr,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])geo.setAttribute(key,new T.Float32BufferAttribute(attr,size))
 geo.setIndex(index);geo.computeBoundingSphere()
 return geo
}
export function canopyAssets(E){
 const leafMap=atlas()
 for(let k of ['tuft','spire','needles','tendril'])E.addGeo(k,shell(k))
 for(const [name,map,seasonal] of [['shoots',leafMap,true],['holly',leafMap,false],['pine',atlas(true),false]]){
   const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.422})
   m.userData.sprouts=true;m.userData.falls=seasonal
   E.mats[name]=m
 }
}
export function branches(E,x,y,z,w,h,col,r,spire=false,seasonal=true){
 E.shape(spire?'spire':'tuft',x,y,z,w,h,w*.976,new T.Color(col).multiplyScalar(1.22),TAU*r,0,0,1,seasonal?'shoots':'holly')
}
