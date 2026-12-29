import * as T from 'three'
import {lightingAtlas} from './light-atlas.js'
import {groundBase} from './land.js'

// A coarse, local roof-height mask is shared by the surface shader and the particle simulation.
// The game can keep snow on rooftops while characters walk in dry rooms underneath.
export function roofAtlas(E){
 const n=2048,by=new Uint8Array(n*n)
 // Store heights directly. An antialiased canvas blends the roof with the
 // empty value (-28 m) along a diagonal, which lets rain through a corner.
 // Fill the interior by scanline, then cover each cell cut by a roof edge.
 function cover(pts,h){
   const val=Math.max(1,Math.min(255,Math.floor(2*(h+28))))
   const write=(z,x0,x1)=>{
      if(z<-n/2||z>=n/2)return
      let lo=Math.max(-n/2,Math.floor(x0)),hi=Math.min(n/2-1,Math.floor(x1))
      const row=(z+n/2)*n+n/2
      for(let x=lo;x<=hi;x++)by[row+x]=Math.max(by[row+x],val)
   }
   const edges=pts.map(([x,z],j)=>{
     const [u,v]=pts[(j+1)%pts.length]
     return z<=v?[x,z,u,v]:[u,v,x,z]
   })
   const start=Math.max(-n/2,Math.floor(Math.min(...edges.map(e=>e[1]))))
   const end=Math.min(n/2,Math.ceil(Math.max(...edges.map(e=>e[3]))))
   for(let z=start;z<end;z++){
      const cuts=[]
      for(const [x,a,u,b] of edges){
         if(b<=z||a>=z+1||a===b)continue
         const k=(u-x)/(b-a)
         const x0=x+(Math.max(z,a)-a)*k,x1=x+(Math.min(z+1,b)-a)*k
         // Avoid filling the neighbouring pixel at exact integer boundaries.
         write(z,Math.min(x0,x1)+1e-7,Math.max(x0,x1)-1e-7)
         if(z+.5>=a&&z+.5<b)cuts.push(x+(z+.5-a)*k)
      }
      cuts.sort((a,b)=>a-b)
      for(let i=1;i<cuts.length;i+=2)write(z,cuts[i-1],cuts[i]-1e-7)
   }
 }
 function rect(x,z,w,d,yaw,h){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    cover([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(c*u*w+s*v*d)/2,z+(c*v*d-s*u*w)/2]),h)
 }
 for(const p of E.plans){
   const h=groundBase(p.x,p.z)+(p.modelHeight??(p.name==='善思亭'?4.3:3.5))-2.2
   if(p.points?.length>=3)cover(p.points,h)
   else if(p.w&&p.d)rect(p.x,p.z,p.w,p.d,p.yaw||0,h)
 }
 rect(154,93.02,9.06,9.06,0,4.09)
 // Porticos project beyond the digitised perimeter.
 for(const p of E.entries){
   if(p.id!==79&&p.id!==7)continue
   const clinic=p.id===79,d=clinic?1.5:1.84
   rect(p.x+d*Math.sin(p.yaw),p.z+d*Math.cos(p.yaw),clinic?10.41:44.77,clinic?3.287:4.18,p.yaw,p.y+(clinic?4.08:6.61))
 }
 const mask=new T.DataTexture(by,n,n,T.RedFormat,T.UnsignedByteType);
 mask.needsUpdate=true;
 const height=(x,z)=>x< -1024||x>=1024||z< -1024||z>=1024?-28:by[(Math.floor(z)+1024)*n+Math.floor(x)+1024]*.5-28;
 return {mask,height}
}

export function surfaceWeather(E,M){
 const ambientMap=lightingAtlas(E),glow={value:0},roofs=roofAtlas(E),winter={value:0},rain={value:0},season={value:new T.Vector4(0,1,0,0)},waterTime={value:0},sky={value:new T.Color()};
 // Contract individual bundles of foliage around their own centres while exposing the finer winter branches.
 // Match the shadow silhouette to the lit geometry throughout the change of season.
 const retreat=`
    #ifdef USE_INSTANCING
       vec2 stem=instanceMatrix[3].xz;
       float bud=fract(sin(dot(stem,vec2(4.168,9.817)))*853.631);
       transformed*=1.-smoothstep(.42*bud,.58+.42*bud,uSeason.w);
    #endif
 `;
 const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 leafDepth.customProgramCacheKey=()=>'seasonShadow01';
 leafDepth.onBeforeCompile=shader=>{
    shader.uniforms.uSeason=season;
    shader.vertexShader='uniform vec4 uSeason;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+retreat);
 };
 E.world.traverse(o=>{
   if(o.userData.deciduous&&o.castShadow)o.customDepthMaterial=leafDepth;
   const m=o.material;if(!m?.isMeshLambertMaterial||m.transparent||m.userData.climate)return;
   const grass=!!m.userData.meadow||m.map===M.field.map||m.map?.uuid===M.field.map.uuid,leaf=m.userData.falls||m.userData.vine||m===E.mats.foliage||m===E.mats.spray||m===E.mats.grassTips;
   const glass=E.twilight.includes(m);
   const asphalt=m===M.asphalt,grate=!!m.userData.grate,membrane=!!m.userData.membrane;
   const moving=m.userData.sprouts||m===E.mats.spray||m===E.mats.grassTips||m===E.mats.flowers;
   m.userData.climate=1;
   m.customProgramCacheKey=()=>[leaf?'treePaint':grass?'fieldPaint':glass?'facadeGlass':asphalt?'asphalt':grate?'grate':membrane?'roofMembrane':'permeability',moving?m.uuid:''].join('_');
   m.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{uLightField:{value:ambientMap},uNight:glow,uWinter:winter,uRain:rain,uSky:sky,uSeason:season,uTime:waterTime,uRoof:{value:roofs.mask}});
     shader.vertexShader='varying float vTop; varying vec3 vXYZ; uniform float uRain, uTime; uniform vec4 uSeason;\n'+shader.vertexShader.replace('#include <begin_vertex>',moving?`#include <begin_vertex>
       #ifdef USE_INSTANCING
         vec3 pos=(instanceMatrix*vec4(transformed,1.)).xyz;
         float direction=sin(dot(pos.xz,vec2(.643,.414))+uTime*1.77)+.4*sin(pos.y*2.61-uTime*4.57);
         float gust=direction*(.017+.04*uRain)*max(0.,position.y+.22);
         transformed.xz+=vec2(.96*gust,.31*gust);
       #endif`:'#include <begin_vertex>').replace('#include <defaultnormal_vertex>',
       '#include <defaultnormal_vertex>\n vTop=inverseTransformDirection(transformedNormal,viewMatrix).y;').replace('#include <project_vertex>',`#include <project_vertex>
       vec4 snowP=vec4(transformed,1.0);
       #ifdef USE_INSTANCING
         snowP=instanceMatrix*snowP;
       #endif
       vXYZ=(modelMatrix*snowP).xyz;`);
     if(leaf||m===E.mats.flowers)shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',retreat+'\n#include <project_vertex>');
     shader.fragmentShader=`varying float vTop; varying vec3 vXYZ; uniform float uWinter,uRain,uTime; uniform vec4 uSeason; uniform vec3 uSky;uniform sampler2D uRoof,uLightField; uniform float uNight;
       float grain(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
       float bands(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);}
       `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float wetGround=0.; float bareSoil=0.;float rim=0.;
       ${glass?`
         float cool=diffuseColor.b-diffuseColor.r;
         rim=smoothstep(.007,.042,cool)*step(.017,diffuseColor.b);
         vec3 glance=reflect(normalize(vXYZ-cameraPosition),inverseTransformDirection(normalize(vNormal),viewMatrix));
         float hazy=smoothstep(-.09,.28,glance.y);
         float silk=.44+.41*bands(glance.xy*11.3+glance.z*3.);
         vec3 coolSky=mix(vec3(.081,.142,.182),uSky,hazy*silk);
         diffuseColor.rgb=mix(diffuseColor.rgb,coolSky,rim*(.285+.146*uRain));
       `:''}
       vec2 lumZ=.5+vXYZ.xz/2048.;
       float lamp=0.;
       if(vTop>.155&&all(lessThan(abs(lumZ-.5),vec2(.5)))){
          vec4 lighting=texture2D(uLightField,lumZ);
          float ao=lighting.r*(1.-smoothstep(.322,2.14,abs(lighting.b*127.5-28.-vXYZ.y)));
          lamp=lighting.g*(1.-smoothstep(.347,3.2,abs(lighting.a*127.5-28.-vXYZ.y)))*uNight;
          diffuseColor.rgb*=1.-ao*.851;
       }
       ${leaf?`
         float luma=dot(diffuseColor.rgb,vec3(.24,.6,.16));
         float v=bands(vXYZ.xz*.076)+.11*bands(vXYZ.xz);
         vec3 spring=mix(vec3(.77,1.48,.29),vec3(2.83,1.32,1.58),smoothstep(.668,.716,v));
         vec3 summer=diffuseColor.rgb;
         if(diffuseColor.r>diffuseColor.g*1.391&&vXYZ.y>2.)summer=vec3(.461,.837,.229)*luma;
         vec3 autumn=mix(vec3(1.23,1.24,.248),vec3(3.1,1.336,.087),smoothstep(.16,.58,v));
         autumn=mix(autumn,vec3(2.51,.437,.067),smoothstep(.59,.88,v));
         diffuseColor.rgb=mix(diffuseColor.rgb,spring*(luma+.058),.85)*uSeason.x
           +summer*uSeason.y+autumn*(luma+.044)*uSeason.z+vec3(.75,.722,.387)*luma*uSeason.w;
         float dappling=.77+.276*bands(vXYZ.xy*4.+vXYZ.z*.622)+.176*bands(vXYZ.zy*10.7);
         diffuseColor.rgb*=mix(dappling,1.,smoothstep(34.,106.,distance(cameraPosition,vXYZ)));`:''} 
       ${grass?`
         diffuseColor.rgb*=uSeason.x*vec3(1.02,1.045,.898)+vec3(uSeason.y)+uSeason.z*vec3(1.125,.904,.806)+uSeason.w*vec3(1.91,.796,.641);
         float grassWave=bands(vXYZ.xz*.179);
         diffuseColor.rgb*=1.+uSeason.w*.354*(grassWave-.46);
         if(vXYZ.x < -310. && vXYZ.z<20.){
            vec2 loc=vXYZ.xz-vec2(-402.941,-366.472);
            float ux=dot(loc,vec2(.87672,.48101)),vx=dot(loc,vec2(-.48101,.87672));
            bareSoil=smoothstep(46.,66.,ux)*(1.-smoothstep(134.,184.,ux))*smoothstep(137.,155.,vx)*(1.-smoothstep(310.,354.,vx));
            bareSoil=max(bareSoil,(1.-smoothstep(157.,192.,ux))*smoothstep(29.,53.,ux)*smoothstep(180.,195.,vx+.425*(ux-48.))*(1.-smoothstep(315.,366.,vx)));
            vec3 brown=vec3(.127,.096,.077)*(.77+.305*grassWave+.066*sin(vXYZ.y*6.)+.154*bands(vXYZ.xz*1.17));
            diffuseColor.rgb=mix(diffuseColor.rgb,brown,bareSoil);
         }
         diffuseColor.rgb*=.898+.147*grassWave+.067*bands(vXYZ.xz*1.42);
       `:''} 
       if((uWinter>.006||uRain>.006)&&vTop>.16){
         float maskZ=texture2D(uRoof,.5+vXYZ.xz/2048.).r*127.5-28.;
         float openSurface=smoothstep(maskZ-.3,maskZ+.4,vXYZ.y);
         float grainZ=grain(floor(vXYZ.xz*33.));
         float openUp=smoothstep(.19,.975,vTop+grainZ*.085)*openSurface;
         float surfacePatch=bands(vXYZ.xz*.94)*.36+bands(vXYZ.xz*.248)*.5+grainZ*.14;
         float cover=openUp*uWinter;
         cover*=1.-.714*bareSoil;
         float snow=smoothstep(.009,.809,cover*(.536+surfacePatch+.15*grainZ))*min(1.,cover*1.35);
         snow=mix(snow,clamp(uWinter*(.243+.575*smoothstep(.36,.75,surfacePatch)+.209*grainZ),0.,1.)*pow(max(.01,vTop),6.4),bareSoil);
         ${asphalt?`
            // In the west service lane, crushed snow exposes two pairs of wheel marks.
            vec2 rel=vXYZ.xz-vec2(-402.941,-366.472);
            vec2 lane=vec2(dot(rel,vec2(.87672,.48101)),dot(rel,vec2(-.48101,.87672)));
            float u=lane.x-63.22+.0746*max(137.-lane.y,0.);
            float road=(1.-smoothstep(2.7,3.28,abs(u)))*smoothstep(120.,132.,lane.y)*(1.-smoothstep(164.,171.5,lane.y));
            float tire=abs(abs(abs(u+.1*sin(lane.y*.419))-1.57)-.78);
            float trace=1.-smoothstep(.12,.261,tire+grainZ*.067);
            float shaved=clamp(.157+.229*surfacePatch+.052*grainZ-.268*trace,0.,1.);
            snow*=mix(.68+.25*surfacePatch,shaved,road);
         `:grate?`
            snow*=.13+.17*grainZ;
         `:membrane?`
            float dots=bands(vXYZ.xz*1.34);
            snow*=.48+.45*smoothstep(.26,.503,dots*.376+.43*surfacePatch+.18*grainZ)+.11*grainZ;
         `:''}
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.865,.926,1.)*(.79+.14*surfacePatch+.07*grainZ),snow*.95);
         wetGround=uRain*openUp*smoothstep(.25,.85,surfacePatch)*${grass?'.076':leaf?'.12':'1.'};
         diffuseColor.rgb*=1.-openUp*uRain*.43;
       }`).replace('#include <opaque_fragment>',`
          if(wetGround>.015){
             float grazing=pow(1.-clamp(normalize(cameraPosition-vXYZ).y,0.,1.),2.);
             vec2 p=vXYZ.xz*1.32;
             float splash=fract(uTime*1.23+grain(floor(p)));
             float ring=(1.-smoothstep(.0,.027,abs(length(fract(p)-.5)-splash*.419)))*(1.-splash);
             float slick=clamp(.08+.41*grazing+.59*ring,0.,.91);
             outgoingLight=mix(outgoingLight,uSky*.94+vec3(.05),slick*wetGround);
          }
          if(lamp>.001)outgoingLight+=lamp*vec3(1.,.639,.253)*(.135+.209*diffuseColor.rgb+.099*uRain);
          ${glass?`
             float n=grain(floor(vXYZ.xz*.203)+floor(vXYZ.y*.267));
             outgoingLight-=totalEmissiveRadiance*(.116+.379*n);
             outgoingLight+=uSky*(.032+.036*uRain)*rim;
          `:''}
          #include <opaque_fragment>`)
   }
 });
 return {winter,rain,season,waterTime,sky,roofs,glow}
}
