import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const file=process.argv[2]||'.work/points.json'
const list=JSON.parse(fs.readFileSync(file,'utf8'))
const {page,browser,load,issues}=await start(1248,702)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:49000})
 await page.keyboard.press('k');await page.keyboard.press('h')
 const tiles=[]
 for(let [i,v] of list.entries()){
   let [img,h,block]=await page.evaluate(([x,y,z,yaw,pitch,fov,light=0])=>{
      let {E,camera,scene,renderer,weather,life,party,survey,traffic}=audit;
      if(y===null)y=E.level(x,z)+1.68
      for(let b of party)b.root.visible=b.blob.visible=false
      camera.position.set(x,y,z)
      camera.lookAt(x+Math.sin(yaw)*Math.cos(pitch),y-Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch))
      camera.fov=fov;camera.updateProjectionMatrix()
      weather.set(light);weather.update(1,camera,camera.position);E.cull(camera,1);
      traffic.update(1,camera.position,camera,light===6,false,weather.dark,weather)
      life.update(1,.016,camera.position,new Set(),null,true,false,weather.id,weather,camera.position,true)
      renderer.render(scene,camera)
      return [renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1],y,!!E.contact(x,z,.49,1.54,E.level(x,z))]
   },v)
   let p='.work/point'+i+'.jpg';fs.writeFileSync(p,Buffer.from(img,'base64'))
   console.log(i,h,block)
   tiles.push({input:await sharp(p).resize(552,310).toBuffer(),left:i%2*554,top:Math.floor(i/2)*312})
 }
 await sharp({create:{width:1108,height:Math.ceil(tiles.length/2)*312,channels:3,background:'#21312b'}}).composite(tiles).jpeg({quality:92}).toFile('.work/points.jpg')
 assert.deepEqual(issues,[])
}finally{await browser.close()}
