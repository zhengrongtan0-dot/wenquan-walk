import {start} from './browser.mjs'
import {stepAt as at,stair,surveyRuns} from '../src/survey-frame.js'
import {W,westFlights} from '../src/west-frame.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,load,browser,issues}=await start(1280,720)
const locations=[
 [245,-23.5,'old lake',4.9],[245,-34,'meadow',3],[149,-20,'TIN',9],
 [279,-177,'pitch',15],[279,-146,'track',15],[0,81,'paved',6],
 [140,108,'rear door',1.2],[710,-150,'market',4.4]
]
for(let {first,last} of surveyRuns)locations.push([...at(stair.x,(first+last)/2),'downhill',3.95])
for(let p of westFlights)for(let i=0;i<p.count;i++)locations.push([...W(p.start+(i+.52)*p.step*p.dir,p.v),'west',3.41])
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.getElementById('loader').hidden)
 await page.keyboard.press('h')
 const checks=await page.evaluate(points=>{
   const {camera,E,renderer,scene,weather,party}=audit
   const fields=['Lawn blades','Wildflowers'].map(k=>scene.getObjectByName(k))
   const measure=(x,z,h,r)=>{
      const sum=[0,0]
      camera.position.set(x,h+1.3,z)
      camera.lookAt(x,h,z-4)
      E.cull(camera);weather.update(11,camera,camera.position)
      fields.forEach((m,j)=>{
         if(!m.visible)return
         const a=m.instanceMatrix.array
         for(let k=0;k<m.count;k++){
           let b=16*k;
           if((a[b+12]-x)**2+(a[b+14]-z)**2<r*r)sum[j]++
         }
      })
      return sum
   }
   weather.setOptions({season:0,minutes:801})
   const list=points.map(([x,z,region,r])=>[region,...measure(x,z,E.level(x,z),r)])
   weather.setOptions({season:3})
   list.push(['winter',...measure(245,-25,E.level(245,-25),13)])
   return list
 },locations)
 console.log(checks)
 assert.ok(checks[0][1]>110&&checks[0][2]>3&&checks[1][1]>45&&checks[2][1]>210)
 for(let item of checks.slice(3))assert.equal(item[1]+item[2],0,item.toString())
 assert.deepEqual(issues,[])
}finally{await browser.close()}
