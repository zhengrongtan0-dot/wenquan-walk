import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {W,westAngle} from '../src/west-frame.js'
const {page,browser,issues,load}=await start(1400,788)
try{
 await load('.work/qa.html');await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden)
 await page.keyboard.press('h')
 const coords=[
  ['class',132.35,115.51,1.105,-.218],['market',709.96,-145.12,.244,-.054],
  ['west',...W(-29.9,124.25),Math.PI-westAngle,.026],['library',-.515,81.84,0,-.124]]
 let results=[]
 for(let [key,...v] of coords)for(let [label,season,condition,minutes] of [['rain',1,3,935],['snow',3,5,854],['sun',1,0,810]]){
   let [out,...info]=await page.evaluate(([x,z,yaw,pitch,season,condition,minutes])=>{
     const {weather,traffic,camera,E,scene,renderer,party,p,life}=audit,tm=4.2
     for(let b of party)b.root.visible=b.blob.visible=false
     p.set(x,E.level(x,z),z)
     camera.position.set(x,p.y+1.702,z);camera.rotation.set(-pitch,-yaw,0,'YXZ')
     camera.fov=58;camera.updateProjectionMatrix()
     weather.setOptions({season,condition,minutes,strength:.87});weather.update(tm,camera,p)
     E.cull(camera,1.33)
     traffic.update(tm,p,camera,true,false,weather.dark,weather)
     life.update(tm,.016,p,new Set(),null,true,false,weather.id,weather,camera.position,true)
     renderer.render(scene,camera)
     const frame=renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1],n=traffic.umbrellas
     traffic.update(tm,p,camera,true,true,weather.dark,weather)
     const indoors=traffic.umbrellas
     traffic.update(tm,p,camera,false,false,weather.dark,weather)
     return [frame,n,indoors,traffic.umbrellas,traffic.count]
   },[...v,season,condition,minutes])
   fs.writeFileSync('.work/people-'+key+'-'+label+'.jpg',Buffer.from(out,'base64'))
   results.push([key,label,...info])
 }
 console.log(results)
 fs.writeFileSync('.work/people-check.json',JSON.stringify(results,null,1))
 for(let [key,label,outdoors,indoors,hidden] of results){
   if(label==='rain')assert.ok(outdoors>0,'no umbrellas '+key)
   else assert.equal(outdoors,0)
   assert.equal(indoors+hidden,0)
 }
 assert.deepEqual(issues,[])
}finally{await browser.close()}
