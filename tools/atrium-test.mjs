// Exercise both pavilions, the local stair planner, portal and the two modes of entry.
import {start} from './browser.mjs'
import {hallPoint,hallSteps,stairAxis,hallEnd,upperSky} from '../src/hall-plan.js'
import {H} from '../src/campus-grade.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,load,issues}=await start(1366,768,{hasTouch:true})
const arc=side=>Array.from({length:421},(_,i)=>{
   const k=(i-40)/340,t=Math.max(0,Math.min(1,k))
   return hallPoint(side*stairAxis(t),hallSteps.start+k*(hallEnd-hallSteps.start))
})
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:67000})
 const route=await page.evaluate(({paths,origin,turn,centre,yaw})=>{
   const {E,p,directory,place,guide,stepSim,nav,warp,visited,stops}=audit
   const b=directory.find(v=>v.building===108)
   let obs=[],delta=0,traces=[]
   for(let course of paths){
     for(let dir of [1,-1]){
       if(dir===-1)course=course.slice().reverse()
       let [x,z]=course[0],y=E.level(x,z)
       const start=y
       for(let [u,v] of course){
          const [next,nextZ]=E.resolve(x,z,u-x,v-z,.456,1.72,y)
          if(Math.hypot(next-u,nextZ-v)>.032)obs.push([u,v])
          const Y=E.level(next,nextZ,y)
          delta=Math.max(delta,Math.abs(Y-y));x=next;z=nextZ;y=Y
       }
       traces.push({dir,start,y,ok:nav.check(course)})
     }
   }
   const go=[]
   for(let from of [...origin,...paths.map(q=>q[247])]){
     place(...from);guide(b.id,false,true)
     let n=0
     while(n<380&&audit.state.route){stepSim(.202);n++}
     go.push({from,n,zone:audit.state.zone,d:Math.hypot(b.tx-p.x,b.tz-p.z)})
   }
   warp(b.id);const room=[...p.toArray(),audit.state.zone]
   const inside=nav.plan(...centre,...turn)
   warp(0)
   const w=stops[53],stairs=nav.plan(p.x,p.z,w.tx,w.tz)
   guide(w.id,false,true)
   for(let i=0;i<380&&audit.state.route;i++)stepSim(.342)
   const lower=[p.x,p.z,visited.has(w.id),stairs.fixed,Math.hypot(p.x-w.tx,p.z-w.tz)]
   return {traces,obs:obs.slice(0,7),delta,go,room,lower,upper:nav.check(inside)}
 },{paths:[arc(-1),arc(1)],turn:hallPoint(0,-37.38),origin:[[35,-143.7],hallPoint(-2,-37.52),hallPoint(2,-37.52),hallPoint(.1,12)],centre:hallPoint(0,-8.48),yaw:upperSky.angle})
 console.log(JSON.stringify(route))
 fs.writeFileSync('.work/hall-check.json',JSON.stringify(route,null,2))
 assert.equal(route.obs.length,0);assert.ok(route.delta<.17&&route.traces.every(t=>t.ok))
 assert.ok(route.traces.every(t=>Math.abs(Math.max(t.start,t.y)-H.science-hallSteps.base-hallSteps.count*hallSteps.rise)<.001))
 assert.ok(route.go.every(t=>t.n>0&&t.d<.39&&t.zone.includes('玻璃顶大厅')))
 assert.ok(route.lower[2]&&route.lower[3]&&route.lower[4]<2.3&&route.upper)
 await page.keyboard.press('k')
 await page.selectOption('#vrList','82')
 for(let [w,h,tag] of [[1366,768,'wide'],[425,808,'phone']]){
   await page.setViewportSize({width:w,height:h})
   await page.waitForTimeout(462)
   const frame=await page.evaluate(()=>{
     const {p,camera,renderer,scene,weather,life,traffic}=audit
     weather.update(1,camera,camera.position)
     renderer.render(scene,camera)
     return renderer.domElement.toDataURL('image/jpeg',.966).split(',')[1]
   })
   fs.writeFileSync('.work/atrium-'+tag+'.jpg',Buffer.from(frame,'base64'))
 }
 await page.click('#vrWalk')
 assert.ok((await page.evaluate(()=>audit.state.zone)).includes('玻璃顶大厅'))
 assert.equal(issues.length,0)
}finally{await browser.close()}
