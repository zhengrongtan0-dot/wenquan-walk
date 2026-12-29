import {build} from 'esbuild'
import {start} from './browser.mjs'
import fs from 'node:fs'
const code=(await build({stdin:{contents:`
import * as T from 'three';import {makeActor} from './src/cast.js';import {makeCampus,stops} from './src/campus.js';import {skyWeather} from './src/weather.js'
const r=new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.appendChild(r.domElement);
let gl=r.getContext(),ext=gl.getExtension("WEBGL_debug_renderer_info");console.log(ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,innerWidth/innerHeight,.06,2100);
let begin=performance.now();const {E,M}=makeCampus(scene),weather=skyWeather(scene,r,E,M);console.log('build',performance.now()-begin);
let actors=[0,1,2].map(i=>makeActor(i));for(let actor of actors)scene.add(actor.root);
for(let st of stops){for(let [u,v] of [[st.x,st.z],[st.tx,st.tz]]){let a=E.contact(u,v,.48,1.65,E.level(u,v));if(a)console.log('blocked',st.name,u,v,JSON.stringify(a.b))}}
console.log('scene',E.plans.length,'interior',E.entries.length,'trees',E.trees.length,'blocks',E.obstacles.length);
window.view=([x,y,z,a,b,c,light=0,models=false,fov=48])=>{
  weather.set(light);cam.position.set(x,y,z);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(a,b,c);weather.update(2,cam,new T.Vector3(x,y,z));E.cull(cam);actors.forEach((p,i)=>{p.root.visible=models;p.root.position.set(i===0?0:i===1?-1.3:1.18,.065,i?102.83:103);p.animate(1.8,0,0)});
  let start=performance.now();r.render(scene,cam);console.log('time',performance.now()-start,r.info.render.calls,r.info.render.triangles)
};
window.view([0,1.35,107.48,0,1.592,103,0,true,58]);
window.done=true;`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text;
fs.mkdirSync('.work',{recursive:true});fs.writeFileSync('.work/study.html','<style>body{margin:0}</style><body><script>'+code+'</script>');
const {page,browser,load}=await start(1366,820);
try{await load('.work/study.html');await page.waitForFunction(()=>window.done,undefined,{timeout:16000});await page.screenshot({path:'.work/first.png'});
for(let [k,p] of Object.entries({aerial:[65,358,433,58,18,84],east:[28,2,82,62,8,51],stair:[9,2,36,0,14,0],track:[226,2,-248,102,12,-124],read:[0,6.3,-.68,0,6.3,-17],gate:[0,2,399,0,5,362],night:[0,1.35,107.48,0,1.592,103,2,true,58]})){
 await page.evaluate(p=>window.view(p),p);await page.screenshot({path:'.work/'+k+'.png'})
}}finally{await browser.close()}
