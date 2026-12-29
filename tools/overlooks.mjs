import {start} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const {page,browser,load,issues}=await start(1200,900)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:50000})
 let orig=await page.evaluate(()=>[audit.state.yaw,audit.state.pitch,audit.weather.id,...audit.p.toArray()])
 for(let n=1;n<=3;n++){
   if(n===3)await page.setViewportSize({width:1200,height:1600})
   await page.keyboard.press('l')
   await page.waitForTimeout(250)
   assert.equal(await page.evaluate(()=>audit.state.vista),n-1)
   const base64=await page.evaluate(()=>{
      let {renderer,scene,camera}=audit;renderer.render(scene,camera)
      return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1]
   })
   fs.writeFileSync('.work/overlook'+n+'.jpg',Buffer.from(base64,'base64'))
 }
 await page.setViewportSize({width:1520,height:855})
 await page.click('#panorama');await page.waitForTimeout(250)
 await page.screenshot({path:'.work/panorama.jpg'})
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150)
 await page.screenshot({path:'.work/panorama_phone.jpg'})
 await page.click('#finish');await page.waitForTimeout(370)
 assert.deepEqual(await page.evaluate(()=>[audit.state.yaw,audit.state.pitch,audit.weather.id,...audit.p.toArray()]),orig)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
