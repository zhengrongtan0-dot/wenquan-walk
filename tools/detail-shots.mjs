// Repeatable same-camera captures for the exterior survey. Uses only locally-built geometry.
import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {W as westPoint,westAngle,lampCourt} from '../src/west-frame.js'
import vistas from '../src/vistas.json' with {type:'json'}
const [version='after',numbers='all',W='1280',custom]=process.argv.slice(2)
const featured={bArc:'图书馆与活动中心',boEast:'博雅东侧的花架与台阶',boStand:'北苑食堂门前'}
const dest='.work/refine/'+version
fs.mkdirSync(dest,{recursive:true})
const shots=new Map(vistas.map(({name,xyz,yaw,pitch,fov},i)=>[String(i+1),[...xyz,yaw,pitch,fov]]))
for(const [k,v] of Object.entries({
 gate:[9.2,null,547,.69,-.352,60],name:[-3.1,null,544,.207,-.06,43],lib:[-118,34,-95,2.137,.133,45],roof:[-34,156,-26,1.56,1.33,57],
 libfront:[-18,6.8,22,.448,-.623,67],libback:[22,null,-90,-2.94,-.31,55],hub:[-36,23,207,.315,.052,53],
 mall:[0,null,387,0,-.09,53],alley:[0,null,490,0,-.09,58],promenade:[-19,null,182,.211,-.168,51],
 pl:[-12.8,null,68,.708,-.055,59],axis:[3.52,null,189,-.001,-.082,46],
 qx:[115,59,190,-.301,.683,57],rear:[145,2.1,110,-1.59,-.283,63],
 roof2:[99,122,145,-.86,1.377,54],south:[14,73,537,-.067,.422,51],dorm:[423,83,-260,.604,.52,62],
 hill:[98,13,-50,1.048,.315,63],court:[64,5,-161,1.041,.246,65],courts:[157,180,-135,0,1.441,63],
 lawn:[235,null,13,.086,-.033,59],cen:[83,null,16,-1.107,-.14,55],
 north:[-106,56,-99,1.24,.40,44],gateIn:[8,null,505,2.66,-.209,49],
 front:[0,null,109,0,-.17,47],square:[-17,null,51,.31,-.132,48],ts:[47,72,-90,-2.596,.481,55],
 lampCourt:[westPoint(75,lampCourt.v)[0],34,westPoint(75,lampCourt.v)[1],-Math.PI/2-westAngle,.34,58,1,1014,0],
 bArc:[53,65,-161,-2.631,.45,63],bOver:[-94,99,-188,1.968,.562,63],bWalk:[34,null,-93,-1.343,-.229,64],
 boEast:[380,17.6,-23,-1.497,.55,71],boStand:[368,15,-37.6,.25,.395,69],boFly:[383,25.84,-49,0,.533,67],
 ...custom?JSON.parse(fs.readFileSync(custom,'utf8')):{}
}))shots.set(k,v)
const set=numbers==='featured'?Object.keys(featured):numbers==='all'?[...shots.keys()]:numbers.split(',')
const width=Number(W), height=Math.round(width*9/16)
const {page,browser,load,issues}=await start(width,height)
try{
 await page.context().setOffline(true)
 await load(version==='north-old'?'.work/north-before.html':version==='rimold'?'.work/rim-before.html':version==='before'?'.work/refine/before/qa.html':'.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:70000})
 await page.keyboard.press('k')
 await page.evaluate(()=>{const s=document.querySelector('#quality');s.value='fine';s.dispatchEvent(new Event('change'))})
 const rec=[]
 for(const id of set){
   if(!shots.has(id))throw Error('Unknown viewpoint '+id)
   const {img,pos,stats}=await page.evaluate(([x,y,z,yaw,pitch,fov,season=1,minutes=946,condition=0])=>{
     const {E,camera,scene,renderer,weather,life,party,traffic}=audit
     if(y===null)y=E.level(x,z)+1.68
     for(const b of party)b.root.visible=b.blob.visible=false
     camera.position.set(x,y,z)
     camera.lookAt(x+Math.sin(yaw)*Math.cos(pitch),y-Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch))
     camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
     weather.setOptions({season,condition,minutes,solarDay:0,strength:.88,rate:0,cover:false,rotate:0})
     weather.update(1,camera,camera.position);E.cull(camera,1)
     traffic.update(1,camera.position,camera,false,false,weather.dark,weather)
     life.update(1,.016,camera.position,new Set(),null,true,false,weather.id,weather,camera.position,true)
     renderer.render(scene,camera)
     return {img:renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1],pos:camera.position.toArray(),stats:[renderer.info.render.calls,renderer.info.render.triangles]}
   },shots.get(id))
   let p=dest+'/'+id+'.jpg',buf=Buffer.from(img,'base64')
   const m=await sharp(buf).metadata()
   assert.equal(m.width,width)
   fs.writeFileSync(p,buf)
   if(numbers==='featured'&&version==='after')fs.copyFileSync(p,'预览/'+featured[id]+'.jpg')
   rec.push({id,pos,stats})
   if(rec.length%10===0||id===set.at(-1))console.log(version,rec.length,id,stats)
 }
 fs.writeFileSync(dest+'/last-captures.json',JSON.stringify(rec,null,1))
 assert.deepEqual(issues,[])
}finally{await browser.close()}
