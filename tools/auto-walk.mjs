import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,load,issues}=await start(1024,720)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,undefined,{timeout:45000})
 await page.keyboard.press('m')
 await page.screenshot({path:'.work/map2.jpg'})
 await page.click('#tour')
 const results=await page.evaluate(()=>{
   let {p,stops,visited,stepSim}=audit;
   const progress=[],stalls=[],record=()=>[Math.round(audit.dt),...p.toArray().map(Math.round),audit.state.route?.id,visited.size]
   let last=-1,still=0,stopsWithPause=0;
   for(let i=0;i<720&&audit.state.route;i++){
      if(audit.state.route.id!==last){progress.push(record());last=audit.state.route.id}
      // A sample that starts in a scheduled stop can straddle the next leg.
      const d=audit.state.travel,before=audit.state.route
      const settled=!!before.waiting
      stepSim(2.6)
      if(!settled&&audit.state.route?.waiting)stopsWithPause++
      if(!settled&&before===audit.state.route&&audit.state.travel-d<.03&&!audit.state.route.waiting){stalls.push([record(),audit.state.route.path.slice(0,2)]);still++}else still=0;
      if(still>1)break
   }
   return {stopsWithPause,finished:!audit.state.route,visited:visited.size,stops:stops.length,remaining:stops.filter(b=>!visited.has(b.id)).map(b=>b.name),progress,stalls,travel:audit.state.travel,end:record(),time:audit.dt}
 })
 console.log(JSON.stringify(results))
 fs.writeFileSync('.work/tour.json',JSON.stringify(results,null,2))
 assert.equal(results.visited,results.stops);assert.equal(results.finished,true);assert.deepEqual(results.stalls,[]);assert.deepEqual(issues,[])
}finally{await browser.close()}
