import * as T from 'three'
import {randomizer,inBounds,TAU} from './engine.js'
import {groundBase} from './land.js'
import {worksZone,westLocal,westFlights} from './west-frame.js'
import {onSteps,onSmall} from './levels.js'
import {stepLocal as local,stair} from './survey-frame.js'

// Local grass blades and small flowers are rebuilt only when the camera crosses a tile.
// Static meadows and the surveyed triangles stay unchanged. Tile seeds also keep photos repeatable.
function exclusions(E,M){
 const cells=new Map(),key=(u,v)=>u*8192+v
 const j=n=>Math.floor(n/12)
 function insert(x,z,w,d,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const a=.5*w+.195,b=.5*d+.195,q={x,z,a,b,c,s}
    const rx=Math.abs(a*c)+Math.abs(b*s),rz=Math.abs(a*s)+Math.abs(b*c)
    for(let u=j(x-rx);u<=j(x+rx);u++)for(let v=j(z-rz);v<=j(z+rz);v++){
       let k=key(u,v)
       if(!cells.has(k))cells.set(k,[])
       cells.get(k).push(q)
    }
 }
 for(const [x,z,w,d,a,m] of E.coverRects)if(!m.userData.meadow&&m.map!==M.field.map&&w>.072&&d>.072)insert(x,z,w,d,a)
 for(const p of E.plans)if(p.w&&p.d)insert(p.x,p.z,p.w,p.d,p.yaw||0)
 for(const [x,z,w,d,a] of E.squares)insert(x,z,w,d,a||0)
 // Include the landings too. Several staircases are modelled in the terrain itself.
 function clear(x,z){
    if(x< -312&&z<15){
       const [a,b]=westLocal(x,z)
       if(worksZone(a,b)>.012)return false
       if(westFlights.some(p=>Math.abs(b-p.v)<p.width/2+.29&&(a-p.start)*p.dir>=-.83&&(a-p.end)*p.dir<.89))return false
    }
    if(x>=72&&x<=218&&z>-122&&z<63){
       let [u,v]=local(x,z);
       if(Math.abs(u-stair.x)<stair.width/2+.506&&v>stair.start-2&&v<stair.end+2)return false
    }
    if(onSteps(x,z)||onSmall(x,z))return false
    for(let a of cells.get(key(j(x),j(z)))||[]){
       let dx=x-a.x,dz=z-a.z
       if(Math.abs(dx*a.c-dz*a.s)<a.a&&Math.abs(dx*a.s+dz*a.c)<a.b)return false
    }
    return true
 }
 return clear
}
function clump(flowers){
 const p=[],rgb=[],idx=[],r=randomizer(14839)
 function add(x,y,z,a,b,c){p.push(x,y,z);rgb.push(a,b,c);return p.length/3-1}
 if(!flowers){
    for(let i=0;i<10;i++){
       let phi=i*2.3999,k=Math.cos(phi),j=Math.sin(phi),g=.153*Math.sqrt(r());
       let u=k*g,v=j*g,h=.056+r()*.117,l=.0067+.006*r(),x=l*j,z=-l*k;
       let b=.83+r()*.29,f=k*h*(.29+r()*.33),s=j*h*(.29+r()*.33)
       let a=add(u-x,-.025,v-z,.19,.336,.081)
       add(u+x,-.025,v+z,.188,.372,.095)
       add(u+x*.72+f*.21,h*.601,v+z*.72+s*.21,.597*b,.949*b,.42*b)
       add(u-x*.78+f*.21,h*.601,v-z*.78+s*.21,.721*b,.994*b,.5*b)
       add(u+f,h,v+s,1.064*b,1.278*b,.679*b)
       idx.push(a,a+1,a+2,a,a+2,a+3,a+3,a+2,a+4)
    }
 }else{
   // Stem, five cupped petals and a domed pollen centre.
   for(let j=0;j<2;j++){
      const ax=.0034*(1-j),az=.0034*j
      let b=add(-ax,-.021,-az,.061,.149,.026)
      add(ax,-.021,az,.071,.147,.019);add(.018+ax,.169,az,.168,.437,.036);add(.018-ax,.169,-az,.112,.302,.035)
      idx.push(b,b+1,b+2,b,b+2,b+3)
   }
   let c=add(.018,.172,0,1,.511,.024),cap=add(.018,.187,0,1,.738,.027)
   for(let j=0;j<6;j++){
      let a=j*TAU/6,k=Math.cos(a),r=Math.sin(a),y=.178-.015*k
      const dot=(w,d,h,m,g,b)=>add(.018+w*k-d*r,h,w*r+d*k,m,g,b)
      let p=dot(.013,-.007,.175-.007*k,1,.56,.044)
      dot(.013,.007,.175-.007*k,1,.56,.044)
      dot(.039,-.014,y,1,.943,.837)
      dot(.046,.001,y+.009,.972,1,.884)
      dot(.039,.014,y+.003,1,.905,.801)
      idx.push(c,p,p+1,p,p+1,cap,p,p+2,p+3,p,p+3,p+1,p+1,p+3,p+4)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function lawnDetail(scene,E,M,surface){
 if(!E.coverRects)return ()=>{}
 const clear=exclusions(E,M),tiles=new Map(),mist={value:17},season=surface.season
 function brush(flowers,capacity){
   const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   mat.customProgramCacheKey=()=>flowers?'lawnFlower':'lawnSpears'
   mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{uSeason:season,uTime:surface.waterTime,uRain:surface.rain,uWinter:surface.winter,uRange:mist})
      shader.vertexShader='uniform float uTime,uRain,uWinter,uRange;uniform vec4 uSeason;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 centre=instanceMatrix[3].xyz;
        float strength=(1.-smoothstep(uRange*.55,uRange,distance(centre,cameraPosition)))*(1.-uWinter);
        strength*=1.-uSeason.w;
        ${flowers?'strength*=uSeason.x+.694*uSeason.y;':''}
        float wind=sin(centre.x*.86+centre.z*.54+uTime*1.98)+.51*sin(centre.z*1.596+uTime*2.63);
        transformed.xz+=vec2(.241,.146)*wind*(.793+uRain)*max(0.,position.y)*max(0.,position.y)*6.;
        transformed*=strength;
        transformed.y-=.019*(1.-strength);`)
      shader.fragmentShader='uniform vec4 uSeason;uniform float uRain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        ${flowers?'':'diffuseColor.rgb*=uSeason.x*vec3(1.038,1.071,.831)+uSeason.y*vec3(.901,1.,1.06)+uSeason.z*vec3(1.72,.913,.731)+uSeason.w*vec3(1.496,.887,.768);'}
        diffuseColor.rgb*=1.-.227*uRain;`)
   }
   const mesh=new T.InstancedMesh(clump(flowers),mat,capacity)
   mesh.name=flowers?'Wildflowers':'Lawn blades';mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;scene.add(mesh)
   return mesh
 }
 const blades=brush(false,11950),stars=brush(true,1080)
 const dummy=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),normal=new T.Vector3()
 function tuft(u,v){
   const id=u*16384+v;
   if(tiles.has(id))return tiles.get(id)
   const list=[]
   const random=randomizer((u+3214)*198721^((v-723)*98593))
   for(let i=0;i<130;i++){
     const x=(u+random())*5,z=(v+random())*5;
     if(!clear(x,z)||!inBounds(x,z))continue
     let h=groundBase(x,z);
     if(E.contact(x,z,.191,.271,h+.034)||Math.abs(E.level(x,z)-h-.055)>.03)continue
     const mx=(groundBase(x+.093,z)-groundBase(x-.093,z))/.186;
     const mz=(groundBase(x,z+.093)-groundBase(x,z-.093))/.186
     if(mx*mx+mz*mz>.534)continue
     let wave=.5+.27*Math.sin(x*.68+z*.99)+.206*Math.sin(x*.834-z*.369);
     let s=.58+.476*wave+.31*random()
     let flowers=random()<.088&&wave>.414
     dummy.position.set(x,h+.0007,z);
     dummy.quaternion.setFromUnitVectors(up,normal.set(-mx,1,-mz).normalize())
     dummy.rotateY(random()*TAU)
     dummy.scale.set(s,s*(.61+.655*random()),s)
     dummy.updateMatrix()
     if(flowers)color.set(random()<.25?0xffbe54:0xfffdfa)
     else color.set(0x86a849).multiplyScalar(.71+.341*wave+.213*random())
     list.push([flowers,dummy.matrix.clone(),color.clone()])
   }
   tiles.set(id,list);if(tiles.size>153)tiles.delete(tiles.keys().next().value)
   return list
 }
 let lastX=Infinity,lastZ=Infinity,lastD=0
 function paint(cam){
   const {x,y,z}=cam.position,quality=E.world.userData.detail||1
   let visible=quality>.62&&y-groundBase(x,z)<21&&season.value.w<.999&&surface.winter.value<.97
   blades.visible=stars.visible=visible
   if(!visible)return
   const u=Math.floor(x*.2),v=Math.floor(z*.2),reach=quality>1?4:3
   mist.value=reach*5
   if(u===lastX&&v===lastZ&&reach===lastD)return
   lastX=u;lastZ=v;lastD=reach;blades.count=stars.count=0
   for(let a=-reach;a<=reach;a++)for(let b=-reach;b<=reach;b++){
     if(a*a+b*b>(reach+1.18)**2)continue
     for(let [flower,position,ink] of tuft(u+a,v+b)){
       let m=flower?stars:blades;
       if(m.count>=m.instanceMatrix.count)continue
       m.setMatrixAt(m.count,position)
       m.setColorAt(m.count++,ink)
     }
   }
   for(let m of [stars,blades])if(m.count){
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
   }
 }
 return paint
}
