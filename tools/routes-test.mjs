import fs from 'node:fs'
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import {W,westFlights} from '../src/west-frame.js'
import {canteen,six,seven} from '../src/canteen.js'
import {rearRoute} from '../src/levels.js'
const {page,browser,load,issues}=await start(1250,720)
const shot=async tag=>{await page.waitForTimeout(162);await page.screenshot({path:'.work/route-'+tag+'.jpg',quality:92})}
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:48000})
 let report={}
 const inspect=async()=>page.evaluate(()=>[audit.state.zone,audit.p.toArray(),audit.state.route?.id])
 await page.keyboard.press('u')
 await shot('rear')
 report.rear=await page.evaluate(()=>{
    let h=[],peaks=[],minX=9999,lastX=-1,obs=[];
    const {p,E,stepSim,nav}=audit;
    for(let k=0;k<320&&audit.state.route;k++){
       stepSim(.112);h.push([p.x,p.z,p.y])
       if(p.x<lastX-.021)obs.push('reverse')
       if(p.x>=137&&p.x<=158&&Math.abs(p.y-.055)>.09)obs.push('grade')
       if(p.x>=133&&p.x<=195&&Math.abs(p.z-108.9)>.57)obs.push('off axis')
       if(!Number.isFinite(p.y))obs.push('altitude');
       lastX=p.x
    }
    return {begin:h[0],end:h.at(-1),step:h.filter(([x])=>x>160&&x<186).length,zone:audit.state.zone,route:audit.state.route,stamp:audit.visited.has(45),obs}
 })
 await shot('finish')
 for(let [id,tag] of [[51,'six'],[52,'seven'],[51,'return'],[49,'thirteen'],[52,'walkup'],[43,'walkdown']]){
     report[tag]=await page.evaluate(({id,tag})=>{
        let {stops,E,nav,p,guide,stepSim}=audit;
        if(tag==='six')audit.warp(51);
        const b=stops[id];let trace=[],hi=-1e4,lo=1e4,maxStep=0,worst=null,stalled=0,lastHeight=p.y,errors=[];
        guide(id,false,true);
        for(let i=0;i<950&&audit.state.route;i++){
           let u=p.x,z=p.z;stepSim(.061);
           if(i%24===0)trace.push([+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),audit.state.route?.path?.length]);
           if(Math.abs(p.y-lastHeight)>maxStep)worst=[u,z,lastHeight,...p.toArray()];maxStep=Math.max(maxStep,Math.abs(p.y-lastHeight));lastHeight=p.y;hi=Math.max(hi,p.y);lo=Math.min(lo,p.y);
           if(E.contact(p.x,p.z,.37,1.431,p.y))errors.push('collision');
           if(Math.hypot(u-p.x,z-p.z)<.01)stalled++;
        }
        return {trace,end:[...p.toArray()],dist:Math.hypot(b.tx-p.x,b.tz-p.z),zone:audit.state.zone,stamp:audit.visited.has(id),hi,lo,maxStep,worst,stalled,errors}
     },{id,tag})
     await shot(tag)
 }
 report.steps=await page.evaluate(runs=>{
    const {nav,E}=audit;
    return runs.map(path=>{let base=E.level(...path[0]),prev=base,delta=0,blocked=[];
       for(let [x,z] of path){
          let y=E.level(x,z,prev);
          delta=Math.max(delta,Math.abs(y-prev));prev=y;
          let hit=E.contact(x,z,.421,1.563,y);if(hit)blocked.push([x,z,hit.b.type])
       }
       return {start:base,end:prev,delta,blocked:blocked.slice(0,4),ok:nav.check(path,base,prev)}
    })
 },westFlights.map(f=>Array.from({length:401},(_,i)=>W(f.start+f.dir*((f.step*f.count+1)*i/400-.5),f.v))))
 const wanted=[['十三号楼',49],['十四号宿舍',43],['十五号学生公寓',50],['五餐',13],['二教',5],['善思亭',44],['致远亭',53],['志远亭',53],['七餐',52]]
 await page.keyboard.press('m');
 await page.click('#stampView');
 report.search={};
 for(let [term,k] of wanted){await page.fill('#lookup',term);report.search[term]=await page.locator('#list button').allTextContents()}
 await page.click('#useView');await page.fill('#lookup','七餐');await shot('search')
 await page.click('#warp');report.sevenRef=await inspect()
 await page.keyboard.press('m');await page.fill('#lookup','六餐');await page.click('#auto')
 report.sixRef=await page.evaluate(()=>{for(let i=0;i<160&&audit.state.route;i++)audit.stepSim(.22);return [audit.state.zone,...audit.p.toArray()]})
 fs.writeFileSync('.work/routes-check.json',JSON.stringify(report,null,2));
 for(let [k,v] of Object.entries(report))console.log(k,JSON.stringify(v.trace?{d:+v.dist.toFixed(3),stamp:v.stamp,zone:v.zone,step:+v.maxStep.toFixed(4),stalled:v.stalled,errors:v.errors.length}:v).slice(0,256))
 assert(report.rear.step>36&&report.rear.end[0]>219&&report.rear.stamp&&!report.rear.route&&report.rear.obs.length===0);
 for(const v of Object.values(report).filter(v=>v.trace))assert(v.dist<2.4&&v.stamp&&v.maxStep<.381&&v.errors.length===0);
 for(let o of report.steps)assert(o.ok&&o.blocked.length===0&&o.delta<.181);
 assert(report.sevenRef[0].includes('7号餐厅')&&report.sixRef[0].includes('6号餐厅'));
 for(let [term,k] of wanted)assert(report.search[term].some(l=>l.startsWith(''+(k+1))))
 assert.deepEqual(issues,[])
}finally{await browser.close()}

