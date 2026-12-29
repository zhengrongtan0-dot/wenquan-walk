import * as T from 'three'
import {TAU,pi,rand,randomizer,clamp,lerp,texture} from './engine.js'
import {surfaceWeather} from './atmosphere.js'
import {lawnDetail} from './lawn-detail.js'
import {climate,sunshine,periodNames} from './climate.js'
export const periods=periodNames
const skies=[
 [0x357ae0,0x91cafa,0xfff4d1,0xfffcf2,0xfff2d6,0xd6eaff,0xffdbad,0xc0dded,2.26,1.86,0,0.000915],
 [0x765baf,0xff9e68,0xffdb96,0xffd9bb,0xffbc7d,0xffd9d6,0xe7ae9c,0xf6bb98,2.16,1.39,.39,.00146],
 [0x0b183f,0x34478a,0x957f9c,0x857998,0xb7d4ff,0x9ebafa,0xd88063,0x364570,.82,.83,.95,.0020],
 [0x172640,0x485574,0x948fa1,0x7e8495,0xdddff9,0xe5f4ff,0xffdfb9,0x70768b,.73,1.13,.91,.0046],
 [0x537bba,0x96b6e2,0xffd4bb,0xafbad5,0xffd1b6,0xc2d6fc,0xe1bca6,0x99a8c7,1.18,1.29,.12,.00108],
 [0xb6c6d6,0xd5dae1,0xe5e7ea,0xe0e5ec,0xfffcf8,0xe8eef6,0xffeace,0xe2e5e8,.88,2.06,.135,.0056],
 [0x215696,0x5b9bce,0xb2cadf,0x95b1d2,0xabc7f1,0xa3c4ed,0xefd0ad,0x7da1c2,.62,1.012,.83,.00258]
]
export function skyWeather(scene,renderer,E,M){
 const surface=surfaceWeather(E,M);
 const paintLawn=lawnDetail(scene,E,M,surface);
 const dome=new T.Mesh(new T.SphereGeometry(2650,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{haze:{value:new T.Color()},cover:{value:0},wisp:{value:0},high:{value:new T.Color()},middle:{value:new T.Color()},horizon:{value:new T.Color()},cloud:{value:new T.Color()},sunDir:{value:new T.Vector3()},time:{value:0},dusk:{value:0},night:{value:0}},
    vertexShader:`varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 p;uniform vec3 haze,high,middle,horizon,cloud,sunDir;uniform float time,night,dusk,cover,wisp;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+31.73);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
    float fbm(vec2 p){float n=0.;mat2 m=mat2(1.57,1.2,-1.2,1.57);float a=.55;for(int i=0;i<6;i++){n+=noise(p)*a;p=m*p+vec2(5.21,8.77);a*=.5;}return n;}
    void main(){
      vec3 dir=normalize(p);float h=max(dir.y,0.);
      vec3 col=mix(horizon,middle,smoothstep(-.03,.23,h));col=mix(col,high,smoothstep(.03,.62,h));
      vec2 uv=dir.xz/(h+.08)*2.2+time*vec2(.005,.0005);
      uv.y*=1.+.58*dusk;
      col=mix(col,middle,.48*dusk*smoothstep(-.85,.66,dir.x));
      float f=fbm(uv),v=smoothstep(.616-.218*wisp,.788-.18*wisp,f)*smoothstep(.015,.13,h);
      float s=clamp(dot(dir,sunDir),0.,1.);
      col+=(1.-cover)*mix(vec3(.7,.4,.19),vec3(.12,.13,.22),night)*pow(s,22.);
      col=mix(col,mix(cloud*.82,cloud*1.2,smoothstep(.53,.7,f)),v*(.89-.28*dusk-.62*night));
      vec2 st=vec2(atan(dir.z,dir.x),asin(dir.y))*136.;
      float star=step(.988,hash(floor(st)))*(1.-smoothstep(.03,.22,length(fract(st)-.5)));
      col+=vec3(star*night)*(1.-v)*(1.-cover);
      col+=vec3(1.,.98,.86)*smoothstep(.99925,.99937,s)*1.6*(1.-cover)*(1.-v*.91);
      float moon=dot(dir,normalize(vec3(.37,.42,-.88)));
      col+=vec3(.812,.923,1.)*night*(1.-cover)*(smoothstep(.99928,.99934,moon)*1.76+.15*pow(max(.0,moon),394.))*(1.-v*.861);
      col=mix(col,haze, smoothstep(.26,.933,cover)*(1.-smoothstep(.056,.52,h)));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
 }));
 dome.renderOrder=-5;scene.add(dome);
 // Two fractured ridgelines, snow on the higher peaks.
 const rs=randomizer(143);
 for(let layer=0;layer<3;layer++){
   let count=540, bands=18,verts=[],colors=[],idx=[],radii=[2040,1795,1560],mount=new T.BufferGeometry();
   const ridge=[],hue=new T.Color(),snow=new T.Color(0xfcfbf4),aCol=new T.Color([0x788faa,0x758aaa,0x899a7c][layer]);
   for(let i=0;i<count;i++){
     let a=TAU*i/count;
     const height=lerp(.105,1,clamp(.16+.91*Math.cos(a+.18),0,1));
     ridge.push([416,278,127][layer]*height*(.98+.23*Math.sin(a*7+layer)+.14*Math.cos(a*15)+.069*Math.sin(a*41+layer)+.063*Math.sin(a*67)+.081*rs()))
   }
   for(let i=0;i<=count;i++){
     let a=TAU*i/count;
     for(let j=0;j<=bands;j++){
       let k=j/bands,y=-114+(ridge[i%count]+114)*k,ra=radii[layer]-120*(1-k)+27*Math.sin(a*28+layer)+16*Math.sin(82*a)+22*rs();
       const x=Math.sin(a)*ra,z=Math.cos(a)*ra;
       if(layer===2&&x>420)y*=.4;
       verts.push(x,y,z);hue.copy(aCol);
       if(layer===0&&y>292+19*rs()+16*Math.sin(46*a+3*k))hue.lerp(snow,.94);
       hue.multiplyScalar(.8+rs()*.16+.1*Math.sin(a*13));colors.push(hue.r,hue.g,hue.b);
       let l=i*(bands+1)+j;if(i<count&&j<bands)idx.push(l,l+1,l+bands+1,l+1,l+bands+2,l+bands+1)
     }
   }
   mount.setIndex(idx);mount.setAttribute('position',new T.Float32BufferAttribute(verts,3));mount.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   mount=mount.toNonIndexed();mount.computeVertexNormals();
   let mesh=new T.Mesh(mount,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   mesh.name='Tianshan_'+layer;scene.add(mesh)
 }
 const sun=new T.DirectionalLight(),fill=new T.HemisphereLight(),main=new T.DirectionalLight(0xfff8e2,.26);
 scene.add(sun,sun.target,fill,main);main.position.set(-4,3,-9);
 scene.fog=new T.FogExp2(0xc8e1e2,.00157);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=2.1;sun.shadow.bias=-.00020;sun.shadow.normalBias=.049;
 Object.assign(sun.shadow.camera,{left:-66,right:66,top:66,bottom:-66,near:2,far:350});sun.shadow.camera.updateProjectionMatrix();
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const sim=climate(),skyColors=skies.map(a=>a.slice(0,8).map(k=>new T.Color(k)));
 const current=skyColors[0].map(c=>c.clone());
 const atmosphere=surface,day=new T.Color(),offset=new T.Vector3(),last=new T.Vector3(1e4,0,0);
 const direction=new T.Vector3(),shadowFocus=new T.Vector3(),sunVec=new T.Vector3();
 let span=66,density=.001,daylight=1,glow=0,solar=sunshine(1,645),solarId=0;
 const u=dome.material.uniforms;
 const clip=t=>clamp(t,0,1);
 const ramp=(a,b,x)=>{let k=clip((x-a)/(b-a));return k*k*(3-2*k)};
 const blend=(a,b,k)=>a+(b-a)*k;
 const effects={snow:0,rain:0};
 function placeSun(vec){
   let factor=ramp(-10,-3,Math.asin(clamp(vec.y,-1,1))*180/pi);
   offset.set(.32,.46,-.838).lerp(vec,factor);
   offset.y=Math.max(.173,offset.y);offset.normalize().multiplyScalar(179);last.x=1e4
 }
 function foliage(){
   const w=atmosphere.season.value.w;
   E.season(w>.9999,w>.0001)
 }
 function paint(){
   let {minutes,season,condition:w,strength:k,cover}=sim.cfg;
   solar=sunshine(season,minutes,sim.cfg.solarDay);const {e,dir,night}=solar;
   E.timeDial?.(minutes);
   // Warm afternoon, orange horizon, blue hour and night are interpolated continuously.
   const knots=[[-13.2,2],[-5.2,6],[-.63,4],[3.48,1],[26,0]];
   let l=0;while(l<knots.length-2&&e>knots[l+1][0])l++;
   const [low,a]=knots[l],[high,b]=knots[l+1],kTime=ramp(low,high,e);
   const dawn=solar.warm,twilight=solar.twilight;
   let cloud=[0,.38,.935,1,.814,.972][w]*(.71+.29*k),rain=w===3?k:0,snow=w===5?k:0,fog=w===4?k:0;
   const storm=w===3?.289+.067*k:w===2?.109:0;
   daylight=ramp(-9,5,e);
   const weatherTone=night>.5?3:5;
   // Retain the hue of the clock even under a fully overcast sky.
   for(let i=0;i<8;i++){
      const c=current[i].copy(skyColors[a][i]).lerp(skyColors[b][i],kTime);
      day.copy(skyColors[3][i]).lerp(skyColors[5][i],daylight);
      if(w===3||w===2)day.lerp(skyColors[6][i],.213);
      if(w===4)day.copy(skyColors[3][7]).lerp(skyColors[5][7],daylight);
      c.lerp(day,cloud).multiplyScalar(1-storm);
      if(i<4&&night>.4&&w===0)c.multiplyScalar(1-night*.112)
   }
   let val=i=>blend(skies[a][i],skies[b][i],kTime);
   ['high','middle','horizon','cloud'].forEach((key,i)=>u[key].value.copy(current[i]));
   sun.color.copy(current[4]);fill.color.copy(current[5]);fill.groundColor.copy(current[6]);scene.fog.color.copy(current[7]);u.haze.value.copy(current[7]);
   sun.intensity=val(8)*(1-.796*cloud);
   fill.intensity=val(9)*(1+.148*cloud);
   main.intensity=.075+.205*daylight;
   u.dusk.value=twilight*.917;u.night.value=night;u.cover.value=cloud;u.wisp.value=w===0?.118:w===1?.723:.91;
   density=val(11)*(.951+.36*cloud)+.0175*fog+.00255*rain+.00487*snow;
   glow=Math.max(val(10),.81*(1-daylight)+.12*storm);
   for(let m of E.twilight){m.emissiveIntensity=glow*(snow>0?1.19:1.43);m.emissive.set(snow>0&&night>.7?0xc9e4ff:0xffe6ae)}
   M.lamp.opacity=clip(glow*.733);M.lamp.emissive.set(0xffd593);M.lamp.emissiveIntensity=.47;
   sunVec.set(...dir).normalize();
   u.sunDir.value.copy(sunVec);
   if(!previous)placeSun(sunVec);
   E.mats.glow.color.set(glow>.54?0xffdd8c:0xfffbee);
   atmosphere.sky.value.copy(current[1]);atmosphere.glow.value=glow;
   if(E.mats.arcGlass)E.mats.arcGlass.color.setRGB(1-.919*glow,1-.848*glow,1-.766*glow);
   atmosphere.winter.value=cover?1:snow?(.42+.583*snow):0;
   atmosphere.rain.value=rain;
   atmosphere.season.value.set(0,0,0,0).setComponent(season,1);
   effects.rain=rain;effects.snow=snow;
   if(!previous)foliage();
   solarId=sim.id>=0?sim.id:snow>.01?(night>.33?3:5):daylight<.224?2:e<1?6:e<8?1:0;
   if(document.documentElement.dataset.light!==String(solarId))document.documentElement.dataset.light=solarId
 }
 let previous=null,blendTime=1;
 function remember(duration=2.68){
   previous={colors:current.map(c=>c.clone()),density,sun:sun.intensity,fill:fill.intensity,ambient:main.intensity,
      duration,leaves:atmosphere.season.value.clone(),flake:effects.snow,vec:u.sunDir.value.clone(),l:glow,snow:atmosphere.winter.value,rain:atmosphere.rain.value,
      cloud:u.cover.value,night:u.night.value,twilight:u.dusk.value,wisp:u.wisp.value};
   blendTime=0
 }
 function smoothChange(dt){
    if(!previous)return;
    const a=previous;
    blendTime=Math.min(1,blendTime+dt/a.duration);
    const f=ramp(0,1,blendTime);
    current.forEach((c,i)=>c.lerp(a.colors[i],1-f));
    ['high','middle','horizon','cloud'].forEach((key,i)=>u[key].value.copy(current[i]));
    sun.color.copy(current[4]);fill.color.copy(current[5]);fill.groundColor.copy(current[6]);scene.fog.color.copy(current[7]);u.haze.value.copy(current[7]);
    density=blend(a.density,density,f);glow=blend(a.l,glow,f);
    sun.intensity=blend(a.sun,sun.intensity,f);fill.intensity=blend(a.fill,fill.intensity,f);main.intensity=blend(a.ambient,main.intensity,f);
    for(let m of E.twilight)m.emissiveIntensity=glow*1.43;
    M.lamp.opacity=clip(glow*.733);
    atmosphere.winter.value=blend(a.snow,atmosphere.winter.value,f);atmosphere.rain.value=blend(a.rain,atmosphere.rain.value,f);
    u.cover.value=blend(a.cloud,u.cover.value,f);u.night.value=blend(a.night,u.night.value,f);
    u.dusk.value=blend(a.twilight,u.dusk.value,f);u.wisp.value=blend(a.wisp,u.wisp.value,f);
    u.sunDir.value.lerp(a.vec,1-f).normalize();placeSun(u.sunDir.value);
    atmosphere.sky.value.copy(current[1]);atmosphere.glow.value=glow;
   if(E.mats.arcGlass)E.mats.arcGlass.color.setRGB(1-.919*glow,1-.848*glow,1-.766*glow);
    atmosphere.season.value.lerp(a.leaves,1-f);foliage();
    effects.rain=atmosphere.rain.value;effects.snow=blend(a.flake,effects.snow,f);
    if(blendTime===1)previous=null
 }
 function set(id){
   previous=null;
   if(typeof id==='object')sim.restore(id);else sim.preset(id);
   paint()
 }
 function setOptions(a,ease=false){
    if(!sim.change(a))return;
    previous=null;
    if(ease&&!reduced.matches)remember(.78);
    paint();smoothChange(0)
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function advance(dt){
   const after=sim.tick(dt);
   if(after==='cycle'&&!reduced.matches)remember();
   if(after||previous){paint();smoothChange(after==='cycle'?Math.min(dt,.08):dt)}
 }
 function nextTime(){previous=null;let name=sim.nextTime();paint();return name}
 function update(t,cam,focus){
    atmosphere.waterTime.value=t;
    paintLawn(cam);
    if(M.ripples){M.ripples.map.offset.x=-t*.072;M.ripples.map.offset.y=.019*Math.sin(t*.73);M.cascade.map.offset.y=t*.88}
    scene.fog.density=density*lerp(1,.405,clamp((cam.position.y-22)/110,0,1));
    dome.position.copy(cam.position);dome.material.uniforms.time.value=t;
    const alt=cam.position.y;
    const desired=alt>92?235:alt>46?144:alt>26?99:66;
    shadowFocus.copy(focus);
    if(alt>26){
       cam.getWorldDirection(direction);
       shadowFocus.copy(cam.position).addScaledVector(direction,Math.min(262,alt/Math.max(.38,-direction.y)));
       shadowFocus.y=6
    }
    if(span!==desired){
       span=desired;
       Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:2,far:span*3+152});
       sun.shadow.camera.updateProjectionMatrix();
       sun.shadow.normalBias=span/1300;
       last.x=1e4
    }
    if(last.distanceToSquared(shadowFocus)>49){
       last.copy(shadowFocus);
       sun.target.position.copy(shadowFocus);
       sun.position.copy(shadowFocus).addScaledVector(offset,span===66?1:(span*1.54+72)/179);
    }
 }
 set(0);return {winter:surface.winter,leafMix:surface.season.value,effects,roofs:surface.roofs,remain:sim.remain,sun,set,update,advance,nextTime,setOptions,snapshot:sim.snapshot,
    get dark(){return glow>.5},get lightLevel(){return glow},get solar(){return solar},get cfg(){return sim.cfg},get id(){return solarId}
 }
}
