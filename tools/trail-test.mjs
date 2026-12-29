// Exercise actual UI, pause and resume, and the same movement integration as the game.
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,issues,load}=await start(1320,806)
try{
 fs.mkdirSync('.work/paths',{recursive:true})
 const snap=name=>page.screenshot({path:'.work/paths/'+name+'.jpg',quality:94})
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:52000})
 assert.equal(await page.title(),'新疆师范大学云游览|奶蛙漫游')
 const key=k=>page.keyboard.press(k)
 const click=id=>page.locator('#'+id).click({timeout:6500})
 const route=()=>page.evaluate(()=>[audit.state.route?.scenic??0,!!audit.state.route?.auto])
 await snap('start')
 await key('m')
 await snap('map')
 await click('trailToggle')
 await snap('choices')
 await click('trail7')
 const results=[]
 for(let n of [7,8,9]){
   if(n!==7)await key(String(n))
   assert.deepEqual(await route(),[n,true])
   await page.evaluate(()=>audit.stepSim(2.46))
   await key('j')
   assert.deepEqual(await route(),[n,false])
   await key('j')
   assert.deepEqual(await route(),[n,true])
   await snap('tour'+n)
   const result=await page.evaluate(()=>{
      const {stops,p}=audit,info=audit.state.route,id=info.id,spot=stops[id]
      const start=audit.dt,labels=[],arr=[],errors=[]
      let prev=0
      for(let j=0;j<1270&&audit.state.route;j++){
         const r=audit.state.route
         if(!r?.scenic||!r.auto){errors.push('left requested walk');break}
         if(labels.at(-1)!==r.stages[0].label)labels.push(r.stages[0].label)
         const old=p.clone()
         audit.stepSim(.53)
         if(p.distanceTo(old)>5.2)errors.push(['jump',j,p.toArray()])
         if(p.distanceTo(old)<.0001&&++prev>8){errors.push(['stall',j,labels.at(-1),p.toArray()]);break}
         if(p.distanceTo(old)>.001)prev=0
         if(j%6===0)arr.push(p.y)
      }
      return {id,seconds:+(audit.dt-start).toFixed(2),labels,heights:[Math.min(...arr),Math.max(...arr)].map(h=>+h.toFixed(3)),
         error:+Math.hypot(p.x-spot.tx,p.z-spot.tz).toFixed(3),errors,finished:!audit.state.route}
   })
   console.log(n,JSON.stringify(result))
   results.push(result)
   assert.deepEqual(result.errors,[])
   assert(result.finished&&result.error<.29)
   if(n===8)assert(Math.abs(result.heights[1]-result.heights[0])<.006)
   await snap('finish'+n)
 }
 await page.setViewportSize({width:390,height:844})
 await click('place')
 await click('trailToggle')
 await snap('phone')
 await click('trail8')
 assert.deepEqual(await route(),[8,true])
 await key('Escape')
 await page.setViewportSize({width:844,height:390})
 await click('place')
 await click('trailToggle')
 await snap('landscape')
 await click('trail9')
 assert.deepEqual(await route(),[9,true])
 fs.writeFileSync('.work/paths/log.json',JSON.stringify(results,null,2))
 assert.deepEqual(issues,[])
}finally{await browser.close()}
