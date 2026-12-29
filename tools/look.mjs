import {build} from 'esbuild'
import {start} from './browser.mjs'
import fs from 'node:fs'
const code=(await build({stdin:{contents:`
import * as T from 'three';import {makeActor} from './src/cast.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1560,1020);document.body.appendChild(r.domElement);
const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.6,2.6,1.7,-1.7,.001,50);
scene.background=new T.Color(0xf8f7ef);
cam.position.set(0,.5,12);cam.lookAt(0,0,0);
let sky=new T.HemisphereLight(0xfffaff,0xffdeb8,1.86),sun=new T.DirectionalLight(0xfff4d5,2.04),rim=new T.DirectionalLight(0xfff9da,2.45);sun.position.set(-3,6,4);rim.position.set(0,7,-4);scene.add(sky,sun,rim);
for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 let a=makeActor(i);a.root.scale.setScalar(1.48/a.height);a.root.position.set((j-1)*1.71,(1-i)*1.12-.49,0);a.root.rotation.y=[0,-Math.PI/2,Math.PI][j];scene.add(a.root)
}
cam.top=2.55;cam.bottom=-2.55;cam.left=-3.9;cam.right=3.9;cam.updateProjectionMatrix();
for(let i=0;i<9;i++){let g=scene.children[3+i];g.position.set((i%3-1)*2.36,(1-Math.floor(i/3))*1.66-.76,0)}
r.render(scene,cam);window.ready=true;`,resolveDir:process.cwd()},bundle:true,write:false})).outputFiles[0].text;
fs.mkdirSync('.work',{recursive:true});fs.writeFileSync('.work/cast.html','<style>body{margin:0}</style><body><script>'+code+'</script>');
const {page,browser,load}=await start(1560,1020);
try{await load('.work/cast.html');await page.waitForFunction(()=>window.ready);await page.screenshot({path:'.work/profile.png'})}finally{await browser.close()}
