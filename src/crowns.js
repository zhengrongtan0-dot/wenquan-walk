import * as T from 'three'
import {randomizer,TAU} from './engine.js'

// A trunk, primary forks and finer branches. The two finer levels are drawn only
// when foliage is absent and the camera is close enough for the silhouette to matter.
export function makeTwigs(E){
 const rng=randomizer(88101);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 for(let k=0;k<3;k++){
    const parts=[{v:[],i:[]},{v:[],i:[]},{v:[],i:[]}];
    function stroke(p,q,b,t,depth){
       const {v,i}=parts[depth],n=v.length/3;
       let f=q.clone().sub(p).normalize(),u=f.clone().cross(V(1,0,0)).normalize(),w=f.clone().cross(u).normalize();
       let sides=depth===0?6:depth===1?4:3;
       for(let j=0;j<sides;j++){
          let angle=TAU*j/sides,d=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle));
          v.push(...p.clone().addScaledVector(d,b).toArray(),...q.clone().addScaledVector(d,t).toArray());
          let a=n+2*j,c=n+2*((j+1)%sides);i.push(a,c,a+1,a+1,c,c+1)
       }
    }
    function branch(start,angle,lean,h,w,depth){
       const levels=[0,1,1,2,2],end=start.clone();
       let t=angle;
       for(let j=0;j<3;j++){
          const cur=end.clone();
          t+=rng()*.48-.24;
          end.add(V(Math.cos(t)*lean,h*(.75+.51*rng()),Math.sin(t)*lean).multiplyScalar(.333));
          stroke(cur,end,w*(1-j*.222),w*(.793-j*.223),levels[depth]);
          if(j>0&&depth<4&&(depth<3||rng()>.32)){
             branch(end,t+(j===1?1:-1)*(.55+.94*rng()),(.446+rng()*.4)*lean+.008,h*(.41+rng()*.255),w*.49,depth+1)
          }
       }
       if(depth<2)branch(end,t+.16,.5*lean,h*.491,w*.442,depth+1)
    }
    const n=8+k;
    for(let j=0;j<n;j++){
       let start=.276+.17*rng(),z=j/n,a=j*2.39+.314*rng();
       branch(V(0,start,0),a,.216*(.68+.32*rng())*(1-.674*z),.249+.103*z-.072*rng(),.0136-.0041*z,0)
    }
    branch(V(0,.385,0),1.26,.036,.324,.015,0);
    for(let [i,{v, i:index}] of parts.entries()){
       let geom=new T.BufferGeometry();
       geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(index);geom.computeVertexNormals();geom.computeBoundingSphere();
       E.addGeo(['bough','winter','thin'][i]+k,geom)
    }
 }
}
export function bareCrown(E,x,z,h,w,base=0){
 let rr=randomizer(Math.floor(x*771+z*483+4)),k=Math.floor(rr()*3),ang=rr()*TAU;
 let a=E.area(x,z,0,base),r=w*3.17;
 for(let [key,q] of [['bough',1],['winter',1],['thin',2]])a.shape(key+k,0,0,0,r,h,r,key==='bough'?0x71513c:0x5d473b,ang,0,0,q)
}

// Mature trees with wrap-around seats at the back entrance. Sweep a tapering,
// ridged cross-section along each limb, with a wider collar at the base of forks.
export function courtyardTimber(E) {
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 for(let index=0;index<3;index++){
    const rr=randomizer(1310+index*884),rng=k=>(2*rr()-1)*k;
    const chunks=[{p:[],i:[],c:[]},{p:[],i:[],c:[]}]
    const point=(ax,h,az)=>vec(ax,h,az)
    function sweep(path,radii,n,kind=0,shade=1) {
       let {p,i,c}=chunks[kind],base=p.length/3
       let seed=rr()*TAU,around=Array.from({length:n},()=>rr())
       let w=vec(0,0,1)
       for(let j=0;j<path.length;j++) {
          const center=path[j],main=n>13
          const axis=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize()
          if(Math.abs(axis.dot(w))>.989)w=vec(1,0,0)
          let u=axis.clone().cross(w).normalize()
          w=u.clone().cross(axis).normalize()
          for(let k=0;k<n;k++){
             let a=k/n*TAU+seed+.043*Math.sin(j*.47)
             let ribs=Math.sin(7*a+.85*Math.sin(j*.82))*.5+.5
             let bark=.776+.227*around[k]+.17*ribs+.069*rr()
             const radius=radii[j]*(.965+.059*around[k]+(main?(.064+(j<4?(4-j)*.081:0))*ribs:.021*rr()))
             p.push(...center.clone().addScaledVector(u,Math.cos(a)*radius).addScaledVector(w,Math.sin(a)*radius).toArray())
             let v=shade*bark*(j<2?.88:1)
             c.push(v,v*.982,v*.948)
             if(j){
                const a=base+(j-1)*n+k,b=base+(j-1)*n+(k+1)%n
                i.push(a,a+n,b,b,a+n,b+n)
             }
          }
       }
       let back=base+(path.length-1)*n
       for(let k=1;k<n-1;k++)i.push(back,back+k+1,back+k)
    }
    const center=y=>point(.0045*Math.sin(y*10.2),y,.004*Math.sin(y*16.7))
    const ys=[-.014,.017,.032,.049,.08,.1,.124,.155,.187,.221,.245,.278,.304,.333,.362,.396,.438,.475,.524,.571]
    const radii=[.037,.033,.03,.027,.026,.025,.0247,.0245,.024,.023,.0234,.0243,.024,.022,.0214,.019,.014,.011,.008,.003]
    sweep(ys.map(center),radii,48)
    for(let j=0;j<8;j++) {
       const a=rr()*.39+TAU*j/8
       const root=(r,y,off=0)=>vec(Math.cos(a+off)*r,y,Math.sin(a+off)*r)
       sweep([root(.056,.006),root(.04,.016,-.081),root(.029,.029),root(.018,.054,.116)], [.003,.007,.009,.005],7)
    }
    function fork(p,az,length,tilt,rad,depth) {
       let path=[p.clone()],q=p.clone()
       for(let j=0;j<5;j++){
          let phase=az+rng(.16),a=tilt+rng(.13)
          q.add(vec(Math.cos(phase)*Math.sin(a),Math.cos(a),Math.sin(phase)*Math.sin(a)).multiplyScalar(length*.198))
          path.push(q.clone());tilt=Math.max(.24,tilt-.045)
       }
       sweep(path,[1.23,1,.842,.704,.451,.264].map(f=>rad*f),depth===0?9:depth===1?6:4,depth>1?1:0,.96-.046*depth)
       if(depth===4)return
       for(let j of [2,4,5]){
          if(depth===3&&j===2&&rr()<.44)continue
          const hand=j===2?-1:j===4?1:0
          fork(path[j],az+hand*(.377+rr()*.924)+rng(.26),length*(.43+rr()*.273),Math.max(.21,tilt+rng(.58)+.13),rad*(j===5?.417:.535),depth+1)
       }
    }
    for(let n=0;n<8;n++){
       let angle=n*2.399+rng(.23),y=.228+.022*n+rr()*.011
       fork(center(y),angle,.18+rr()*.097,n<4?1.091:.704,n<4?.012:.0091,0)
    }
    for(let j=0;j<chunks.length;j++){
       const {p,i,c}=chunks[j],g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(p,3))
       g.setAttribute('color',new T.Float32BufferAttribute(c,3))
       g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere()
       E.addGeo((j?'winterFork':'grove')+index,g)
    }
 }
}

