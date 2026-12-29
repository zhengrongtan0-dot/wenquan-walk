import * as T from 'three'
import {footsteps} from './traces.js'
import {rand,pi,TAU,pick,texture,clamp,lerp} from './engine.js'
import {stops,fieldCenter} from './campus.js'
export function shadow(scale=1){
 const mat=new T.MeshBasicMaterial({map:texture(96,96,(c,w,h)=>{
   const g=c.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,'#261811e6');g.addColorStop(.38,'#271a17b0');g.addColorStop(.7,'#271c1c4e');g.addColorStop(1,'#37251b00');
   c.fillStyle=g;c.fillRect(0,0,w,h)
 }),transparent:true,depthWrite:false,opacity:.55,polygonOffset:true,polygonOffsetUnits:-5});
 const m=new T.Mesh(new T.PlaneGeometry(scale*1.01,scale*.65),mat);m.rotation.x=-pi/2;m.renderOrder=2;return m
}
export function worldLife(scene,E,sound,notify){
 const group=new T.Group();scene.add(group);
 const particles=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({side:T.DoubleSide}),188);
 const leafData=[],tmp=new T.Object3D();
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xd8fbf9,transparent:true,opacity:.8,depthWrite:false}),396);
 spray.frustumCulled=false;group.add(spray);
 function plazaSpray(t){
   for(let i=0;i<spray.count;i++){
     const jet=i%12,theta=jet*TAU/12,v=(i*.8301+t*(.74+jet%3*.066))%1,high=i<180;
     const radius=high?1.125-.775*v+.14*v*Math.sin(i*32.12):3.67-2.54*v+.16*v*Math.sin(i);
     const a=theta+Math.cos(3*t+i)*.041,level=high?1.08+4*v*(1-v)*(2.36+.38*Math.cos(3*t+jet)):.57+.54*v+Math.sin(pi*v)*(1.25+.18*v*Math.sin(i*2.51));
     tmp.position.set(radius*Math.sin(a),level,334+radius*Math.cos(a));
     tmp.rotation.set(0,theta,0);tmp.scale.set(.034,.055+.031*Math.abs(2*v-1),.034);tmp.updateMatrix();spray.setMatrixAt(i,tmp.matrix)
   }
   spray.instanceMatrix.needsUpdate=true
 }
 particles.frustumCulled=false;group.add(particles);
 for(let i=0;i<particles.count;i++){
   leafData.push({x:rand()*50,z:rand()*50,y:rand()*14,d:rand()*.83+.51,a:rand()*TAU,r:(.042+rand()*.069)});
   particles.setColorAt(i,new T.Color(pick([0xffdb53,0xffdf86,0xffdd9f,0xffab32,0xe9a03d,0xf47e3d])))
 }
 const stars=new T.Group();group.add(stars);
 const geo=new T.Shape();
 for(let i=0;i<10;i++){
   const a=pi*.5+i*pi/5,r=i%2?.185:.346;
   if(i===0)geo.moveTo(Math.cos(a)*r,Math.sin(a)*r);else geo.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 geo.closePath();
 const gold=new T.MeshStandardMaterial({color:0xffcd38,emissive:0xff9e13,emissiveIntensity:.57,roughness:.34}),starGeo=new T.ExtrudeGeometry(geo,{depth:.076,bevelSegments:2,bevelThickness:.045,bevelSize:.037});
 const ribbon=new T.MeshBasicMaterial({color:0xffe078,transparent:true,opacity:.86});
 for(let s of stops){
   let g=new T.Group(),m=new T.Mesh(starGeo,gold),a=new T.Mesh(new T.TorusGeometry(.555,.029,6,42),ribbon);
   let ring=new T.Mesh(new T.RingGeometry(.74,.83,40),ribbon);ring.rotation.x=-pi*.5;
   a.position.y=m.position.y=1.7;
   g.add(m,a,ring);g.position.set(s.tx,E.level(s.tx,s.tz,s.yHint)+.082,s.tz);stars.add(g)
 }
 const trail=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0x00c2a2}),38);
 trail.frustumCulled=false;group.add(trail);
 let lastUpdate=-1;
 function points(t,player,route){
   if(!route){trail.count=0;return}
   if(t-lastUpdate<.066)return;
   lastUpdate=t;let x=player.x,z=player.z,i=0,p=1.02,alt=player.y;
   for(let [u,v] of route.path){
     const len=Math.hypot(u-x,v-z);
     for(;p<len&&i<38;p+=1.76){
       let a=lerp(x,u,p/len),b=lerp(z,v,p/len);
       let k=.137+.029*Math.sin(t*5-i*.56);tmp.rotation.set(0,0,0);alt=E.level(a,b,alt);tmp.position.set(a,alt+.14,b);
       tmp.scale.set(k,.063,k);tmp.updateMatrix();trail.setMatrixAt(i++,tmp.matrix)
     }
     p-=len;x=u;z=v;if(i===38)break
   }
   trail.count=i;trail.instanceMatrix.needsUpdate=true
 }
 // A real ball, with gravity, rolling resistance, post rebounds and goals at both ends.
 const ball=new T.Group(),skin=new T.Mesh(new T.SphereGeometry(.277,32,20),new T.MeshStandardMaterial({color:0xfaf7dc}));ball.add(skin);
 const vtx=new T.IcosahedronGeometry(1,0).attributes.position,seen=new Set(),n=new T.Vector3();
 for(let j=0;j<vtx.count;j++){
   n.fromBufferAttribute(vtx,j);let key=n.toArray().join();if(seen.has(key))continue;seen.add(key);
   let g=new T.Mesh(new T.CircleGeometry(.088,5),new T.MeshBasicMaterial({color:0x193d46}));
   g.position.copy(n).multiplyScalar(.261);g.lookAt(n);ball.add(g)
 }
 ball.castShadow=skin.castShadow=true;group.add(ball);
 const blob=shadow(.91);group.add(blob);
 let vel=new T.Vector3(),goals=0,resetAt=0;
 const [cx,cz]=fieldCenter,base=E.level(cx,cz)-.055;
 function reset(){ball.position.set(cx,base+.327,cz);vel.set(0,0,0);resetAt=0}
 reset();
 function kick(p,yaw){
   if(resetAt||Math.hypot(p.x-ball.position.x,p.z-ball.position.z)>2.9)return false;
   vel.set(Math.sin(yaw)*25.7,5.72,-Math.cos(yaw)*25.7);sound.play('kick');return true
 }
 function soccer(t,dt,p){
   const b=ball.position;
   if(!resetAt){
     b.addScaledVector(vel,dt);vel.y-=16.7*dt;
     if(b.y<base+.327){
        vel.y=-vel.y*.55;if(vel.y<.23)vel.y=0;b.y=base+.327
     }
     let loss=Math.exp(-(b.y<base+.34?.53:.12)*dt);
     vel.x*=loss;vel.z*=loss;
     ball.rotation.x+=vel.z*dt*3.59;ball.rotation.z-=vel.x*dt*3.59;
     if(Math.abs(b.z-cz)>47.85){
       if(Math.abs(b.x-cx)<3.66&&b.y<base+2.55){resetAt=t+1.77;goals++;notify('进球啦！  累计 '+goals+' 球','check');sound.play('stamp');vel.set(0,0,0)}
       else{b.z=cz+Math.sign(b.z-cz)*47.83;vel.z*=-.72}
     }
     if(Math.abs(b.x-cx)>31.28){b.x=cx+Math.sign(b.x-cx)*31.26;vel.x*=-.73}
   }else if(t>resetAt)reset();
   blob.position.set(b.x,base+.067,b.z);blob.material.opacity=.53/Math.max(1,b.y-base);
   return !resetAt&&Math.hypot(p.x-b.x,p.z-b.z)<2.9
 }

 // World positions are stable as the camera rotates. Near flakes soften out of focus.
 const drops=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{rainy:{value:0}},
   vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    uniform float rainy; varying vec2 v;varying float fade,blur;
    void main(){
      vec4 center=modelViewMatrix*instanceMatrix[3];
      float dist=length(center.xyz);
      float radius=length(instanceMatrix[0].xyz);
      float wind=(viewMatrix*vec4(.18,-1.,-.031,0.)).x;
      vec2 angle=normalize(vec2(wind,-.951));vec2 right=vec2(angle.y,-angle.x);
      vec2 q=position.xy;
      blur=1.-smoothstep(.47,3.78,dist);
      vec2 flake=q*radius*vec2(1.02,1.21)*(1.+blur*.91);
      vec2 streak=q.x*right*max(radius,dist*.00087)+q.y*angle*length(instanceMatrix[1].xyz);
      center.xy+=mix(flake,streak,rainy);
      v=q;fade=smoothstep(.45,1.16,dist)*(1.-smoothstep(9.,13.,dist));
      fade*=.56+.39*fract(dot(instanceMatrix[3].xz, vec2(.009,.012))+float(gl_InstanceID)*.618);
      gl_Position=projectionMatrix*center;
      #include <logdepthbuf_vertex>
    }`,
   fragmentShader:`
    #include <logdepthbuf_pars_fragment>
    uniform float rainy; varying vec2 v;varying float fade,blur;
    void main(){
      #include <logdepthbuf_fragment>
      float r=length(v);
      float alpha=(1.-smoothstep(.061,1.,r))*(.94-.57*blur);
      alpha=mix(alpha,(1.-smoothstep(.06,1.,abs(v.x)))*(.79-.41*v.y)*(1.-smoothstep(.61,1.,abs(v.y)))*.60,rainy);
      gl_FragColor=vec4(.87,.949,1.,alpha*fade);
      #include <colorspace_fragment>
    }`
 });
 const snowfall=new T.InstancedMesh(new T.PlaneGeometry(2,2),drops,5800);
 const tracks=footsteps(group,E),foot=tracks.mesh
 const seeds=Array.from({length:snowfall.count},()=>[rand()*26,rand()*12,rand()*26,rand()*1.9+.88,rand()**2*.020+.0091]);
 group.add(snowfall);snowfall.frustumCulled=false;
 function fall(t,here,rain,strength,roof){
   const loop=(n,d)=>n-Math.floor(n/d)*d;
   const n=Math.floor(seeds.length*strength*(rain?.57:1));snowfall.count=0;
   drops.uniforms.rainy.value=rain?1:0;
   for(let i=0;i<n;i++){
     const [a,b,c,f,r]=seeds[i],u=rain?1.72:.667,
          x=loop(a-here.x+t*u+(rain?0:Math.sin(c+t)*.36),26)+here.x-13,
          z=loop(c-here.z+(rain?-.21*t:Math.cos(b+t)*.357),26)+here.z-13,
          y=loop(b-here.y-t*(rain?7.67+f:f),12)+here.y-5.1;
     if(roof&&y<=roof.height(x,z))continue;
     let d=(x-here.x)**2+(z-here.z)**2+(y-here.y)**2;
     if(d<.177)continue;
     tmp.rotation.set(0,0,0);tmp.position.set(x,y,z);
     const q=r*clamp(Math.sqrt(d)*.259,.26,1);
     if(rain)tmp.scale.set(q*.347,.096+q*2,q*.347);else tmp.scale.set(q,q*1.33,q);
     tmp.updateMatrix();snowfall.setMatrixAt(snowfall.count++,tmp.matrix)
   }
   snowfall.instanceMatrix.needsUpdate=true
 }
 function update(t,dt,p,stamped,route,photo,inside,period,weather=null,eye=p,fly=false,party=null,leader=-1){
   const cfg=weather?.cfg;
   const cond=cfg?.condition??([3,5].includes(period)?5:0),s=cfg?.season??(cond===5?3:1);
   const fx=weather?.effects;
   const rain=fx?fx.rain>.003&&fx.rain>fx.snow:cond===3,ice=fx?!rain&&fx.snow>.003:cond===5;
   const night=weather?.dark??(period===2||period===3),k=fx?(rain?fx.rain:ice?fx.snow:cfg.strength):(cfg?.strength??.75);
   spray.visible=s!==3&&!ice&&!inside&&Math.hypot(eye.x,eye.z-334)<147;
   if(spray.visible)plazaSpray(t);
   snowfall.visible=ice||rain;foot.visible=!inside&&!fly&&(ice||!!cfg?.cover);
   if(snowfall.visible)fall(t,eye,rain,k,weather?.roofs)
   if(foot.visible)tracks.step(t,p,weather?.roofs,party,leader);
   else if(!ice&&!cfg?.cover)tracks.clear()
   sound.climate?.(rain?k:0,eye,weather,inside);
   const mod=(v,r)=>v-r*Math.floor(v/r);
   particles.visible=s!==3&&!rain&&!ice&&!inside&&eye.y<52;
   if(particles.visible){
     particles.count=s===2?185:s===0?132:64;
     const p=eye;
     for(let i=0;i<particles.count;i++){
       const v=leafData[i];
       let x=mod(v.x-p.x+t*.52+Math.sin(v.a+t*.73)*.72,50)+p.x-25,
         z=mod(v.z-p.z+t*.19+Math.cos(v.a+t*.58)*.89,50)+p.z-25,
         y=mod(v.y-t*v.d,14)+p.y-.02;
       tmp.position.set(x,y,z);tmp.rotation.set(t*.945+v.a,t*.83,v.a+t*1.72);
       let size=(s===2?1:s===0?.82:.51)*v.r*Math.max(0,Math.min(1,(y-p.y)*3,Math.hypot(p.x-x,p.z-z)*.55));tmp.scale.set(size,.008,size*.66);tmp.updateMatrix();particles.setMatrixAt(i,tmp.matrix)
     }
     particles.instanceMatrix.needsUpdate=true;particles.material.color.set(night?0xb5b1a3:s===0?0xffc0fb:0xffffff)
   }
   stars.visible=trail.visible=!photo;
   for(let i=0;i<stars.children.length;i++){
     let g=stars.children[i],d=g.position.distanceTo(p);
     g.visible=!stamped.has(i)&&d<(route?.id===i?55:11.1);
     if(g.visible){g.children[0].rotation.y=t*1.45+i;g.children[1].rotation.y=-t*.54;g.children[0].position.y=g.children[1].position.y=1.66+.15*Math.sin(2.6*t)}
   }
   points(t,p,route);
   return soccer(t,dt,p)
 }
 let shotVisibility=null;
 function weatherShot(t,eye,weather,restore){
   if(!shotVisibility)shotVisibility=[foot.visible,spray.visible,particles.visible,snowfall.visible];
   const {condition,season,strength}=weather.cfg
   if(restore){
      [foot.visible,spray.visible,particles.visible,snowfall.visible]=shotVisibility;shotVisibility=null
   }else{
      foot.visible=particles.visible=false;
      spray.visible=season!==3&&Math.hypot(eye.x,eye.z-334)<147;
      snowfall.visible=condition===3||condition===5
   }
   if(snowfall.visible)fall(t,eye,condition===3,strength,weather.roofs)
 }
 return {update,kick,reset,ball,weatherShot}
}
