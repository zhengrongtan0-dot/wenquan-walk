import * as T from 'three'
import {sideHeight} from './dining-plan.js'
import {clinicHeight} from './arts-plan.js'
import {terracesAt,stairLevel} from './campus-grade.js'
import {at,local,data,stair,flight,interval,nodes,bounds} from './survey-frame.js'
import terrace from './terrace.json' with {type:'json'}
import {westLocal,westFlights,onWest,westHeight} from './west-frame.js'
import {stepsAlong,smallSteps,onSteps,onSmall} from './levels.js'
const [x1,z1,x2,z2]=bounds;
export const fieldTest=(x,z)=>x>=x1&&x<=x2&&z>=z1&&z<=z2;
export const intersects=(x,z,hx,hz)=>x+hx>x1&&x-hx<x2&&z+hz>z1&&z-hz<z2;
const cell=(x,z)=>Math.floor(x*.125)*1024+Math.floor(z*.125),buckets=new Map();
function register(points,cells,measured=false){
 for(let i=0;i<cells.length;i++){
  const [ia,ib,ic]=cells[i],a=points[ia],b=points[ib],c=points[ic];
  const Bx=b[0]-a[0],Bz=b[2]-a[2],Cx=c[0]-a[0],Cz=c[2]-a[2],det=Bx*Cz-Bz*Cx;
  if(Math.abs(det)<1e-10)continue;
  let minX=Math.min(a[0],b[0],c[0]),maxX=Math.max(a[0],b[0],c[0]),minZ=Math.min(a[2],b[2],c[2]),maxZ=Math.max(a[2],b[2],c[2]);
  let face={points:[a,b,c],x:a[0],y:a[1],z:a[2],bx:Cz/det,bz:-Cx/det,cx:-Bz/det,cz:Bx/det,by:b[1]-a[1],cy:c[1]-a[1],id:measured?i+1:0};
  for(let m=Math.floor(minX*.125);m<=Math.floor(maxX*.125);m++)for(let n=Math.floor(minZ*.125);n<=Math.floor(maxZ*.125);n++){
    const k=m*1024+n;
    if(!buckets.has(k))buckets.set(k,[]);
    buckets.get(k).push(face)
  }
 }
}
register(nodes,data.tri,true);register(terrace.pos,terrace.cells);
function terrain(x,z,real=false){
 let bucket=buckets.get(cell(x,z));if(!bucket)return real?null:0;
 for(let f of bucket){
   if(real&&!f.id)return null;
   const dx=x-f.x,dz=z-f.z,b=f.bx*dx+f.bz*dz,c=f.cx*dx+f.cz*dz;
   if(b>=-.000001&&c>=-.000001&&b+c<=1.000001){
      const y=f.y+f.by*b+f.cy*c;
      return real?{id:f.id,h:y+data.zero}:y
   }
 }
 return real?null:0
}
export function measured(x,z){return (x>=107&&x<=201&&z>=-61&&z<=35)?terrain(x,z,true):null}
export function groundBase(x,z){
   if(!fieldTest(x,z))return 0;
   if(x>351&&x<359&&z> -21&&z< -5){const hall=sideHeight(x,z);if(hall!==null)return hall}
   const clinic=clinicHeight(x,z);if(clinic!==null)return clinic;
   const axial=terracesAt(x,z);if(axial)return stairLevel(axial,z);
   if(x< -427&&z< -181&&z> -400){
       const [a,b]=westLocal(x,z);
       if(a>-56.41&&a< -39.69&&b>111.98&&b<126)return 15.27;
       for(let p of westFlights)if(onWest(a,b,p))return westHeight(a,p,true)
   }
   if(onSteps(x,z))return stepsAlong(x,true);
   if(onSmall(x,z))return smallSteps(x,true);
   let [u,v]=local(x,z);
   if(Math.abs(u-stair.x)<stair.width/2+.21&&v>=stair.start-1&&v<=stair.end+1)return flight(v,true);
   return terrain(x,z)
}
// Clip a paved rectangle against each supporting triangle; re-project UVs so tessellation never cuts a hole through a road.
export function drape(a,x,y,z,w,h,co,si,hx,hz,repU,repV,offU,offV,tint,outline=null){
  const pool=new Set();
  for(let i=Math.floor(Math.max(x1,x-hx)*.125);i<=Math.floor(Math.min(x2,x+hx)*.125);i++)
   for(let j=Math.floor(Math.max(z1,z-hz)*.125);j<=Math.floor(Math.min(z2,z+hz)*.125);j++){
      let b=buckets.get(i*1024+j);if(b)for(let f of b)pool.add(f)
   }
  const project=(u,k,v)=>[u,k,v,((u-x)*co-(v-z)*si)/w+.5,.5-((v-z)*co+(u-x)*si)/h];
  function cut(pg,axis,limit,sign){
    if(!pg.length)return pg;
    let out=[],p=pg[pg.length-1],dist=(p[axis]-limit)*sign;
    for(let q of pg){
      let d=(q[axis]-limit)*sign;
      if((dist>=0)!==(d>=0)){
        let t=dist/(dist-d);out.push(p.map((v,i)=>v+t*(q[i]-v)))
      }
      if(d>=0)out.push(q);p=q;dist=d
    }
    return out
  }
  function append(poly){
    if(poly.length<3)return;
    let n=a.p.length/3;
    for(let [u,k,v,tx,ty] of poly){
      a.p.push(u,k+y,v);a.n.push(0,1,0);a.uv.push(offU+tx*repU,offV+ty*repV);a.cl.push(tint.r,tint.g,tint.b)
    }
    for(let k=1;k<poly.length-1;k++)a.i.push(n,n+k,n+k+1)
  }
  for(let f of pool){
    let pg=f.points.map(p=>project(p[0],p[1],p[2]));
    // Optional convex X,Z footprint. Cutting the same triangles at shared
    // coordinates prevents open wedges on a bend in a retaining structure.
    if(outline){
       for(let i=0;i<outline.length&&pg.length;i++){
          const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length]
          for(const p of pg)p[5]=(p[2]-b)*(c-a)-(p[0]-a)*(d-b)
          pg=cut(pg,5,0,1)
       }
       append(pg)
       continue
    }
    pg=cut(pg,3,0,1);pg=cut(pg,3,1,-1);pg=cut(pg,4,0,1);pg=cut(pg,4,1,-1);append(pg)
  }
  if(outline)return
  let outside=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>project(x+a*w*.5*co-b*h*.5*si,0,z-a*w*.5*si-b*h*.5*co));
  for(let [axis,limit,sign] of [[0,x1,1],[0,x2,-1],[2,z1,1],[2,z2,-1]]){
    append(cut(outside,axis,limit,-sign));outside=cut(outside,axis,limit,sign)
  }
}
export function addTerrain(E,M){
   const m=M.field.clone();m.vertexColors=true;
   function emit(name,verts,cells,survey){
     const g=new T.BufferGeometry(),pos=[],uv=[],color=[];
     const tones=[null,[1.14,.814,1.31],[.72,.877,.97],[1.39,.81,1.15],[1.18,.838,2.26],[.59,.64,.92],[.86,.513,1.69]];
     for(let [x,y,z,t,f] of verts){
       pos.push(x,y,z);uv.push(x/12.358,z/11.435);
       let k=survey?.908+.101*(1+y/interval):1;
       if(survey)color.push(k,.95+.048*(1+y/interval),.85);
       else if(t){
         const [r,g,b]=tones[t];
         color.push(1+(r-1)*f,1+(g-1)*f,1+(b-1)*f)
       }else{
         const v=.972+.024*Math.sin(z*.085+x*.051)+.025*Math.cos(x*.09-z*.074);
         color.push(v,v,.94*v)
       }
     }
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(cells.flat());g.computeVertexNormals();
     let mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.name=name;
     if(survey)mesh.userData={source:'CreateTin',vertices:106,originalTriangles:195,registration:'approximate',referenceHeight:data.zero};
     E.world.add(mesh);return mesh
   }
   emit('Campus_grade',terrace.pos,terrace.cells,false);
   E.surveyMesh=emit('Survey_TIN_106v_195f',nodes,data.tri,true);
   E.terrainMesh=E.world.children.find(x=>x.name==='Campus_grade');
}
export function stepsToTrack(E,M){
   const angle=Math.atan2(-data.down[0],-data.down[1]),{x,start,end,width,risers,run,landing,flights}=stair;
   const iron=0x4a514c,cream=0xffe4bb,stone=0xc9b89e;
   // X is the local cross-stair coordinate; -Z is the direction of descent.
   const pos=(u,v)=>at(x+u,v);
   function fixed(u,v,y,w,h,d,color,q=0,tilt=0){
      const [xx,zz]=pos(u,v);
      E.shape('box',xx,y-groundBase(xx,zz),zz,w,h,d,color,angle,tilt,0,q)
   }
   function step(v,depth,y,alt){
      fixed(0,v,y-.636,width+.39,1.27,depth+.018,alt?0xb39f85:stone);
      fixed(0,v,y-.038,width+.399,.076,depth+.022,alt?0xd6c5a9:cream);
      if(!alt)fixed(0,v+depth/2-.064,y+.003,width-.029,.012,.11,0x977857,1);
      for(let side of [-1,1])fixed(side*(width*.5-.05),v,y+.039,.49,.19,depth+.009,0xaaa294,1)
   }
   step(start+.5*landing*.5-.5,1+landing/2,0,true);
   fixed(0,start-.35,.025,width-.56,.024,2.36,0xd8c4aa,1);
   for(let j=0;j<flights;j++){
     let y=-j*interval/flights,v0=start+9*j+landing/2,dv=run/risers,dy=interval/flights/risers;
     for(let k=0;k<risers;k++)step(v0+(k+.5)*dv,dv,y-k*dy,false);
     const last=j===flights-1?1+landing/2:landing;
     step(v0+run+last/2,last,y-interval/flights,true);
     for(let side of [-1,1]){
       const x0=(width*.5-.081)*side;
       for(let k=0;k<=3;k++){
         const v=v0+run*k/3,[u,w]=pos(x0,v);
         const h=y-k*dy*3;
         E.shape('post',u,h+.473-groundBase(u,w),w,.052,1.172,.052,iron,0,0,0,1)
       }
       let L=Math.hypot(run,interval/flights),a=-Math.atan2(interval/flights,run);
       for(let h of [.56,1.06])fixed(x0,v0+run*.5,y-interval/flights*.5+h,.101,.097,L+.14,iron,1,a);
       E.block(...pos(x0,v0+run/2),.18,run+.02,2.84,-1.4,angle,'post')
     }
   }
   E.roads.push([...at(x,start),...at(x,end),width,'steps']);
   for(let [idx,v] of [[0,start-2.6],[1,end+2.8]]){
     for(let s of [-1,1]){
       let [u,z]=pos(5.38*s,v);const a=E.area(u,z,angle+(idx?Math.PI:0));
       a.box(0,1.17,0,1.92,2.34,.26,0x315453);a.box(0,2.42,0,2.06,.24,.456,0x805432);
       a.sign(idx?'黄文弼图书馆':'田 径 场',0,1.933,.154,1.827,.47,0,'#fff7d5','#224d47');
       a.sign('测量实习草坡',0,1.293,.154,1.826,.427,0,'#e3ffc6','#224d47');
       a.sign(idx?'↑   上行':'↓   下行',0,.704,.154,1.814,.421,0,'#ffeba9',null);
       a.block(0,0,1.915,.29,2.53,0,0,'post')
     }
   }
}
