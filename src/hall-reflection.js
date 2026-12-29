import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {upperSky,hallSteps,inGlassHall} from './hall-plan.js'
import {H} from './campus-grade.js'

// Restrict a single low-resolution reflection pass to the atrium and the three
// companions. It is dormant elsewhere. The exported model keeps the floor finish.
export function installHallReflection(scene,party,renderer){
 const layer=27,base=H.science+hallSteps.base
 scene.traverse(m=>{
    if(m.userData.owner==='S108'||m.isLight)m.layers.enable(layer)
 })
 for(const actor of party)actor.root.traverse(m=>m.layers.enable(layer))
 if(!renderer.extensions.has('EXT_color_buffer_float'))return
 const {x,z,angle,span,length}=upperSky
 const mirror=new Reflector(new T.PlaneGeometry(span-.07,length),{
   textureWidth:768,textureHeight:512,multisample:0,clipBias:.0001,color:0xffffff,
   shader:{
      name:'ActivityCentreFloor',
      uniforms:{...Reflector.ReflectorShader.uniforms,enabledPass:{value:0}},
      vertexShader:`
         #include <common>
         #include <logdepthbuf_pars_vertex>
         uniform mat4 textureMatrix;
         varying vec4 vUv;
         varying vec2 localPt;
         void main(){
           vUv=textureMatrix*vec4(position,1.);
           localPt=position.xy;
           gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
           #include <logdepthbuf_vertex>
         }`,
      fragmentShader:`
         #include <common>
         #include <logdepthbuf_pars_fragment>
         uniform sampler2D tDiffuse;
         uniform float enabledPass;
         varying vec4 vUv;
         varying vec2 localPt;
         void main(){
            if(enabledPass<.01)discard;
            #include <logdepthbuf_fragment>
            vec2 uv=vUv.xy/vUv.w;
            vec2 stepSize=vec2(.00083,.00154);
            vec3 c=texture2D(tDiffuse,uv).rgb*.34;
            c+=.165*(texture2D(tDiffuse,uv+stepSize).rgb+texture2D(tDiffuse,uv-stepSize).rgb
              +texture2D(tDiffuse,uv+vec2(stepSize.x,-stepSize.y)).rgb
              +texture2D(tDiffuse,uv+vec2(-stepSize.x,stepSize.y)).rgb);
            float tiles=abs(fract(localPt.x/.91)*2.-1.);
            float amount=mix(.25,.43,smoothstep(2.,16.,vUv.w))*(1.-.5*smoothstep(.97,.999,tiles));
            gl_FragColor=vec4(c,amount);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
         }`
   }
 })
 mirror.rotation.set(-Math.PI/2,angle,0,'YXZ')
 mirror.name='Atrium reflected light'
 mirror.position.set(x,base-.007,z)
 mirror.camera.layers.set(layer)
 mirror.material.transparent=true
 mirror.material.depthWrite=false
 mirror.renderOrder=-1
 const before=mirror.onBeforeRender.bind(mirror)
 mirror.onBeforeRender=(r,s,cam)=>{
    const p=cam.position
    const enabled=p.y>base&&p.y<base+15.4&&inGlassHall(p.x,p.z)
    mirror.material.uniforms.enabledPass.value=+enabled
    if(enabled)before(r,s,cam)
 }
 scene.add(mirror)
}
