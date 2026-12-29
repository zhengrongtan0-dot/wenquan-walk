import {start} from './browser.mjs'
import {writeFileSync} from 'node:fs'
const {page,browser,load,issues}=await start()
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,undefined,{timeout:55000})
 const snap=async id=>page.screenshot({path:'.work/'+id+'.jpg',quality:93})
 await snap('start')
 await page.keyboard.press('m');await snap('atlas')
 let r=await page.evaluate(()=>{
    let {p,stops,E,nav}=audit,report={routes:[],doors:[]};
    for(let b of stops){let t0=performance.now();let route=nav.plan(p.x,p.z,b.tx,b.tz);report.routes.push([b.name,route?.length||0,Math.round(performance.now()-t0),route?.every((q,i)=>i===0||nav.lineClear(...route[i-1],...q))])}
    for(let b of E.entries){
       let [x,z]=[b.x+Math.sin(b.yaw)*4,b.z+Math.cos(b.yaw)*4],okay=nav.lineClear(x,z,b.x-Math.sin(b.yaw)*2,b.z-Math.cos(b.yaw)*2);if(!okay)report.doors.push([b.name,x,z])
    }
    return report
 })
 console.log(JSON.stringify(r));writeFileSync('.work/check.json',JSON.stringify(r,null,2))
 await page.keyboard.press('Escape');await page.keyboard.press('h');await snap('help');await page.keyboard.press('Escape')
 await page.keyboard.press('t');await page.waitForTimeout(560);await snap('sunset')
 await page.keyboard.press('t');await page.waitForTimeout(350);await snap('evening');await page.keyboard.press('t')
 await page.keyboard.down('Shift');await page.keyboard.down('w');await page.waitForTimeout(2500);await snap('run');
 await page.waitForFunction(()=>audit.p.z< -3,undefined,{timeout:17000}).catch(()=>console.log('timeout path'));
 await page.keyboard.up('w');await page.keyboard.up('Shift')
 console.log(await page.evaluate(()=>[audit.p.toArray(),audit.state,document.querySelector('#location').innerText]))
 await snap('inside');await page.keyboard.press('r');await page.waitForTimeout(1100);await page.setViewportSize({width:390,height:844});await page.waitForTimeout(1000);await snap('touch');
 await page.keyboard.press('m');await snap('touchAtlas')
}finally{console.log('issues',issues);await browser.close()}
