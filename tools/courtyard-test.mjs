import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {W} from '../src/west-frame.js'
const {load,page,issues,browser}=await start(1360,765)
try{
 await page.context().setOffline(true);await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:60000})
 await page.keyboard.press('k');await page.selectOption('#vrList','20')
 const result=await page.evaluate(([a,b,drain])=>{
    const {E,nav,p,traffic,camera,weather,renderer,scene,tick}=audit
    let minima=[],info=[],shots=[]
    for(let [time,s,w,m] of [[.91,3,0,1153],[4,3,0,1190],[23,3,0,220],[6,0,3,1153],[8,3,5,1153],[118,1,1,775],[34,2,0,965]]){
        weather.setOptions({season:s,condition:w,minutes:m,cover:false})
        tick(.016)
        traffic.update(time,p,camera,true,false,weather.dark,weather)
        info.push([m,w,traffic.active,traffic.umbrellas,traffic.spare])
        renderer.render(scene,camera)
        shots.push(renderer.domElement.toDataURL('image/jpeg',.957).split(',')[1])
    }
    weather.setOptions({season:3,condition:3,minutes:1153});
    for(let t=0;t<=60;t+=.39){
       traffic.update(t,p,camera,true,false,weather.dark,weather)
       minima.push(traffic.spare)
    }
    traffic.update(1,p,camera,false,false,weather.dark,weather)
    const off=traffic.active
    const clear=nav.lineClear(...a,...b)
    const blocked=drain.filter(([x,z])=>E.contact(x,z,.31,1.56,E.level(x,z)))
    return {off,info,min:Math.min(...minima),clear,blocked,shots}
 },[W(63.22,128.4),W(63.22,166.5),Array.from({length:30},(_,i)=>W(57.14,143.6+.675*i))])
 const {shots,...status}=result
 console.log(JSON.stringify(status))
 shots.forEach((s,i)=>fs.writeFileSync('.work/court'+i+'.jpg',Buffer.from(s,'base64')))
 let c=status.info
 assert.equal(status.off,0)
 assert.ok(c[0][2]>c[1][2]+10&&c[1][2]>c[2][2]&&c[3][3]>0)
 assert.ok(status.min>=0&&c.every(x=>x[4]>=0))
 assert.ok(status.clear)
 assert.deepEqual(status.blocked,[])
 await page.keyboard.press('Escape')
 await page.keyboard.press('m')
 await page.click('#stampView')
 await page.fill('#lookup','两排灯')
 assert.equal(await page.locator('#list button').count(),1)
 assert.match(await page.locator('#list').innerText(),/公寓灯廊/)
 await page.click('#vrJump')
 assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),48)
 await page.click('#vrWalk')
 await page.keyboard.press('m')
 await page.fill('#lookup','公寓灯廊')
 await page.click('#auto')
 const stamp=await page.evaluate(()=>{
    const {p,stops,visited,stepSim}=audit,s=stops[22]
    for(let i=0;i<60&&audit.state.route;i++)stepSim(.4)
    return {finished:!audit.state.route,hit:visited.has(s.id),distance:Math.hypot(p.x-s.tx,p.z-s.tz)}
 })
 assert.ok(stamp.finished&&stamp.hit&&stamp.distance<3,JSON.stringify(stamp))
 console.log('PASS lamp court search, view 49, walk and stamp between dorms 12 and 13')
 assert.deepEqual(issues,[])
 console.log('PASS class-change crowd, all-weather capacity, drainage path and service lane')
}finally{await browser.close()}
