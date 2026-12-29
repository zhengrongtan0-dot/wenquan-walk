// Side-specific entrances. The expected side is independent of the model
// configuration. Traverse both ways at three lateral offsets with the avatar.
import {start} from './browser.mjs'
import {nameplates,plateEnds,avenueName,signRows} from '../src/road-plan.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const historic=[
  [4,1,-73.46,75.205,0,61.3],
  [5,-1,91.005,68.975,0,61.3],
  [8,1,-152.355,27.55,-72,16],
  [9,1,-77.235,-115.475,-27.18,-145.63],
  [19,-1,77.705,399.445,31.4,356.63],
  [39,-1,97.525,301.405,38.31,270.72]
]
assert.deepEqual(signRows(),JSON.parse(fs.readFileSync('src/places.json','utf8')).streetSigns)
assert.equal(avenueName(-41,245),'树人大道')
assert.equal(avenueName(38,245),'胡杨大道')
for(const [name,,,yaw] of nameplates)assert.equal(plateEnds(yaw+Math.PI),[...plateEnds(yaw)].reverse().join(''),name)
const {page,browser,load,issues}=await start(1280,720)
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:67000})
 const result=await page.evaluate(cases=>{
   const {E,p,directory,stops,place,guide,stepSim,nav}=audit
   const rows=[],failures=[]
   for(const [id,side,ox,oz,ax,az] of cases){
      const entries=E.entries.filter(q=>q.id===id)
      const e=entries[0],b=directory.find(t=>t.building===id),s=stops.find(t=>t.where===id)
      const expected=side>0?'东':'西',a=E.area(e.x,e.z,e.yaw)
      const fail=(...data)=>failures.push([id,...data])
      const heading=Math.sin(e.yaw)
      if(entries.length!==1||heading*side<.988||e.side!==expected||!b.desc.includes('主门朝'+expected))fail('side')
      if(!E.contact(ox,oz,.384,1.61,E.level(ox,oz)))fail('old entrance still open')
      if(!nav.lineClear(b.tx,b.tz,s.tx,s.tz)||(s.tx-b.tx)*side<5.9)fail('target')
      let crossings=0,samples=0,step=0
      for(const offset of [-.87,0,.87])for(const direction of [-1,1]){
         const from=direction>0?-4.05:17.25
         let [x,z]=a.at(offset,from),y=E.level(x,z)
         let i=0
         for(;i<=300;i++){
            const [u,v]=a.at(offset,from+direction*i*.071)
            const [nx,nz]=E.resolve(x,z,u-x,v-z,.456,1.72,y),h=E.level(nx,nz,y)
            if(Math.hypot(nx-u,nz-v)>.029){fail('collision',offset,direction,i,[u,v],E.contact(u,v,.456,1.72,y)?.b.type);break}
            step=Math.max(step,Math.abs(h-y));x=nx;z=nz;y=h;samples++
         }
         if(i===301)crossings++
      }
      if(step>.22)fail('step',step)
      const routes=[]
      for(const [x,z] of [[ax,az],[0,103]]){
         place(x,z);guide(b.id,false,true)
         let n=0
         while(n<620&&audit.state.route){stepSim(.202);n++}
         const distance=Math.hypot(p.x-b.tx,p.z-b.tz)
         routes.push({from:[x,z],steps:n,zone:audit.state.zone,distance})
         if(!n||n>=620||distance>.39||!audit.state.zone.includes(e.name))fail('navigation',routes.at(-1))
      }
      rows.push({id,name:e.name,side:expected,heading:Math.atan2(Math.sin(e.yaw),-Math.cos(e.yaw))*180/Math.PI,door:[e.x,e.y,e.z],crossings,samples,step,routes})
   }
   // Extra south porch facing Tanqiu Road. This side door does not replace
   // the numbered entrance, or add a second stamp for Wenlan.
   const porch={trips:0,samples:0,maxStep:0}
   for(const offset of [-.92,0,.92])for(const reverse of [false,true]){
      const path=[[262.7+offset,207],[262.7+offset,190.48],[272.86+offset,190.48],[272.86+offset,197.81],[271.915+offset,199.82],[271.915+offset,206.11]]
      if(reverse)path.reverse()
      let [x,z]=path[0],y=E.level(x,z),ok=true
      outer: for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[c,d]=path[j],n=Math.ceil(Math.hypot(a-c,b-d)/.061)
        for(let k=1;k<=n;k++){
           const u=a+(c-a)*k/n,v=b+(d-b)*k/n
           const [nx,nz]=E.resolve(x,z,u-x,v-z,.456,1.72,y),h=E.level(nx,nz,y)
           porch.maxStep=Math.max(porch.maxStep,Math.abs(h-y))
           if(Math.hypot(nx-u,nz-v)>.024||Math.abs(h-y)>.173){
             failures.push([101,'porch',offset,reverse,[u,v],E.contact(u,v,.456,1.72,y)?.b.type])
             ok=false;break outer
           }
           x=nx;z=nz;y=h;porch.samples++
        }
      }
      if(ok)porch.trips++
   }
   if(!E.contact(274.14,203.61,.43,1.72,E.level(274.14,203.61)))failures.push([101,'missing Tanqiu signpost'])
   if(porch.maxStep<.1)failures.push([101,'no door treads'])
   return {rows,failures,porch}
 },historic)
 fs.writeFileSync('.work/door-check.json',JSON.stringify(result,null,2))
 console.log(JSON.stringify({tests:result.rows.map(b=>[b.name,b.side,b.crossings,b.routes.length]),porch:result.porch,failures:result.failures,issues}))
 assert.deepEqual(result.failures,[])
 assert.deepEqual(issues,[])
}finally{await browser.close()}
