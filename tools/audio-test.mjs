import {start} from './browser.mjs'
import assert from 'node:assert/strict'
const {page,browser,load,issues}=await start(1056,654)
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.getElementById('loader').hidden)
 const status=()=>page.evaluate(()=>audit.sound.inspect())
 assert.equal((await status()).enabled,false)
 await page.keyboard.press('b')
 await page.waitForFunction(()=>audit.sound.inspect().channels.every(n=>n>0)&&audit.sound.inspect().state==='running')
 const r=await page.evaluate(()=>{
    const {sound,weather,E,tick,place}=audit
    const sample=(season,condition,x,z,inside=false)=>{
       weather.setOptions({season,condition,minutes:913,strength:.9})
       sound.climate(condition===3?.9:0,{x,y:1.5,z},weather,inside)
       return sound.inspect().volumes
    }
    return [sample(1,0,173,109.4),sample(1,0,65,-45),sample(1,3,71,-19),sample(1,3,71,-19,true),sample(3,5,173,109.4)]
 })
 const original=await status()
 console.log(original,r)
 assert.equal(original.channels.length,4)
 assert.ok(original.channels.every(n=>n>9&&n<11))
 assert.ok(r[0][2]>.61&&r[1][2]<.008&&r[2][1]>.38&&r[3][1]<.06&&r[4][0]===0&&r[4][3]>.16)
 await page.keyboard.press('h');await page.waitForFunction(()=>audit.sound.inspect().state==='suspended')
 await page.keyboard.press('Escape');await page.waitForFunction(()=>audit.sound.inspect().state==='running')
 await page.keyboard.press('b');assert.equal((await status()).enabled,false)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
