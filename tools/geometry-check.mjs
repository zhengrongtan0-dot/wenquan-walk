import {start} from './browser.mjs'
import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,issues}=await start(1024,720)
try{
 const js=(await build({stdin:{contents:`
  import * as T from 'three'
  import {makeCampus,stops} from './src/campus.js'
  import {inBounds} from './src/engine.js'
  import {navigation} from './src/path.js'
  import {lampCourt,inLampCourt,W} from './src/west-frame.js'
  import {insidePoly} from './src/buildings.js'
  const {E}=makeCampus(new T.Scene())
  window.world={E,nav:navigation(E),stops,insidePoly,inBounds,lampCourt,inLampCourt,W}
 `,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})).outputFiles[0].text
 await page.addScriptTag({content:js})
 if(issues.length)throw Error(issues.join(' '))
 const audit=await page.evaluate(full=>{
   const {E,nav,stops,insidePoly,inBounds}=window.world
   const obstacles=[],entries=[],paths=[],bad=[],failure=[],floorMismatch=[],site=[],metrics={};
   function check(x,z,r=.48,y){return !inBounds(x,z)?'boundary':E.contact(x,z,r,1.55,E.level(x,z,y))?.b.type||null}
   function entrance(b){
     const {x,z,yaw,y,width,depth}=b,at=(d,h=0)=>[x+Math.sin(yaw)*d+Math.cos(yaw)*h,z+Math.cos(yaw)*d-Math.sin(yaw)*h]
     let pair=[at(-2.1),at(4.35)],valid=nav.lineClear(...pair[0],...pair[1])
     if(!valid)bad.push([b.id,b.name,'front',pair,Array.from({length:7},(_,i)=>check(...at(i-2)))])
     let m=-Infinity;for(let j=-.48;j>=-depth+.3;j-=.42)for(let i=-width*.5+.31;i<width*.5;i+=.91)m=Math.max(m,E.level(...at(j,i))-y)
     if(m>.13)floorMismatch.push([b.id,b.name,m]);
     if(full){
       const gates=nav.plan(0,103,...at(-1));
       if(!gates||!gates.every((q,i)=>!i||nav.lineClear(...gates[i-1],...q)))bad.push([b.id,b.name,'route'])
     }
     entries.push({id:b.id||7,name:b.name,x,z,yaw,y,width,depth,type:b.type,valid})
   }
   E.entries.forEach(entrance);
   // Locate the plaza independently from the two built entrance centres.
   const {lampCourt:plaza,inLampCourt,W}=window.world
   const doors=[2,3,10].map(id=>E.entries.find(e=>e.id===id))
   const [{x:x1,z:z1},{x:x2,z:z2},ten]=doors,place=stops[22]
   if(Math.hypot(place.tx-(x1+x2)/2,place.tz-(z1+z2)/2)>.03||!inLampCourt(place.x,place.z))
     bad.push([22,'lamp court away from 12/13'])
   const bulbs=E.lights.filter(([x,z])=>inLampCourt(x,z))
   const same=(x,z,u,v)=>Math.hypot(x-u,z-v)<.04
   if(bulbs.length!==plaza.rows.length*plaza.stations.length||plaza.rows.length!==2||
      !E.squares.some(([x,z,w,d])=>same(x,z,place.tx,place.tz)&&w===plaza.w&&d===plaza.d))
     bad.push([22,'missing plaza or lamp rows'])
   for(const u of plaza.rows)for(const v of plaza.stations){
     const [x,z]=W(u,v)
     if(!bulbs.some(([a,b])=>same(x,z,a,b))||check(x,z,.05)!=='post')bad.push([22,'column',u,v])
   }
   for(const [a,b] of [[W(plaza.u,17),W(plaza.u,81)],[plaza.goal,W(...plaza.link)]]){
     if(!nav.lineClear(...a,...b)||!nav.lineClear(...b,...a))bad.push([22,'crossing',a,b])
   }
   const [tx,tz]=[ten.x+Math.sin(ten.yaw)*22,ten.z+Math.cos(ten.yaw)*22]
   if(E.squares.some(([x,z,w,d])=>same(x,z,tx,tz)&&w>60&&d>35))bad.push([22,'old slab in front of 10'])
   // The alley beside Boya has its own stepped route. A pathfinder detour
   // via the main junction must not hide a blocked stair or a floating tread.
   const garden=[[355.12,16],[355.12,-24],[355.12,-30.06],[357.03,-48.92],[356.89,-67.81],[366.8,-80],[367,-88]]
   for(let j=1;j<garden.length;j++)if(!nav.lineClear(...garden[j-1],...garden[j])||
       !nav.lineClear(...garden[j],...garden[j-1]))bad.push([42,'博雅东侧步道',j])
   for(let s of stops){
      let q=check(s.x,s.z,.48,s.yHint),v=check(s.tx,s.tz,.48,s.yHint),b=E.plans.find(b=>b.points&&(insidePoly(s.x,s.z,b.points)||insidePoly(s.tx,s.tz,b.points)));
      if((s.dining?b?.id!==117:!!b)||q||v||!nav.lineClear(s.x,s.z,s.tx,s.tz,s.yHint,s.yHint))obstacles.push([s.name,b?.id,q,v]);
      site.push({id:s.id,name:s.name,x:s.x,z:s.z,tx:s.tx,tz:s.tz,yaw:s.yaw,floor:s.level||0,height:E.level(s.tx,s.tz,s.yHint),target:s.dining?117:typeof s.where==='number'?s.where:null,type:s.type})
   }
   let start=performance.now(),ms=0,time=0;
   for(let s of (full?stops:[stops[0]]))for(let b of stops){
      let stamp=performance.now(),path=nav.plan(s.x,s.z,b.tx,b.tz,s.yHint,b.yHint),elapsed=performance.now()-stamp;ms+=elapsed;time=Math.max(time,elapsed)
      let good=nav.check(path,s.yHint,b.yHint)
      if(!good){
       let v=s.yHint;let error=[];
       for(let j=1;j<path?.length;j++){
          let [x,z]=path[j-1],[u,w]=path[j];
          let f=nav.lineClear(x,z,u,w,v);
          if(!f)error.push([x,z,u,w,v]);
          const n=1+Math.floor(Math.hypot(u-x,w-z)/.47);
          for(let k=1;k<=n;k++)v=E.level(x+(u-x)*k/n,z+(w-z)*k/n,v)
       }
       failure.push([s.id,b.id,path?.length,error])
      }paths.push([s.id,b.id,path?.length,good])
   }
   Object.assign(metrics,{ms:Math.round(ms),maxMs:Math.round(time),pathCount:paths.length,treeCount:E.trees.length,doorCount:entries.length,shapeCount:E.plans.filter(p=>p.id).length});
   return {obstacles,bad,floorMismatch,entries,site,metrics,failure,plans:E.plans.map(({points,...p})=>p),roads:E.roads}
 },process.argv.includes('--all'))
 writeFileSync('.work/geometry.json',JSON.stringify(audit,null,2));let {bad,floorMismatch,obstacles,metrics,failure}=audit;console.log(JSON.stringify({bad,floorMismatch,obstacles,metrics,failure:failure.slice(0,11)}))
 assert.equal(issues.length,0);assert.deepEqual(bad,[]);assert.deepEqual(failure,[]);assert.deepEqual(obstacles,[]);assert.equal(metrics.doorCount,75);assert.equal(metrics.shapeCount,75);assert.deepEqual(floorMismatch,[])
}finally{await browser.close()}
