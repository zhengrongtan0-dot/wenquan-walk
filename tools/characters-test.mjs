import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
fs.mkdirSync('.work',{recursive:true})
const {load,page,browser,issues}=await start(1480,935,{acceptDownloads:true})
const option=(sel,i)=>page.locator('#'+sel+' button').nth(i).click()
const capture=key=>page.screenshot({path:'.work/actors-'+key+'.jpg',quality:95,fullPage:true})
const save=async(key,h=1528)=>{
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
 const f='.work/actors-'+key+'.png'
 await dl.saveAs(f)
 const m=await sharp(f).metadata()
 assert.equal(m.width,2560);assert.equal(m.height,h)
}
const frame=async v=>{await page.fill('#cursor',String(v));await page.waitForTimeout(37)}
const network=[]
try{
 page.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())})
 await page.context().setOffline(true)
 await load('三维模型/角色三视图与动作.html')
 await page.waitForFunction(()=>document.querySelector('#message').hidden,null,{timeout:25000})
 await frame(0);await capture('start')
 let sheets=[]
 for(let i=0;i<3;i++){
    await option('people',i);await frame(0)
    assert.equal(await page.textContent('#name'),['奶蛙','奶鼠','奶蛋'][i])
    await save(i)
    for(let j=0;j<7;j++){
      await option('clips',j);await frame(j===6?408:j===3?406:503)
      const b=await page.locator('#canvas').screenshot()
      const data=await sharp(b).resize(443,185,{fit:'contain',background:'#f7f6ed'}).png().toBuffer()
      sheets.push({input:data,left:i*445,top:j*187})
    }
    await option('clips',0);await frame(0)
 }
 await sharp({create:{width:1335,height:1309,channels:3,background:'#ece6ce'}}).composite(sheets).png().toFile('.work/actor-clips.png')
 await option('viewModes',2);await frame(0);await save('heights')
 await capture('heights')
 await option('viewModes',1);const stage=page.locator('#stage')
 const pos=await stage.boundingBox(),before=await stage.screenshot()
 await page.mouse.move(pos.x+pos.width*.44,pos.y+pos.height*.52)
 await page.mouse.down();await page.mouse.move(pos.x+pos.width*.73,pos.y+pos.height*.75,{steps:16});await page.mouse.up()
 await page.mouse.wheel(0,-145);await page.waitForTimeout(125)
 assert.notDeepEqual(before,await stage.screenshot())
 await save('solo',2258)
 await page.click('#reset');await page.click('#play')
 await page.waitForTimeout(230)
 assert(+await page.inputValue('#cursor')>0)
 await page.selectOption('#speed','0.5')
 for(let [width,height] of [[1366,768],[844,390],[390,844],[320,650]]){
   await page.setViewportSize({width,height})
   await option('viewModes',0)
   await option('people',1)
   await frame(0)
   await capture(width)
   const overflow=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...Array.from(document.querySelectorAll('button'),b=>b.scrollWidth-b.clientWidth)])
   assert.ok(Math.max(...overflow)<2,[width,overflow])
 }
 assert.deepEqual(issues,[]);assert.deepEqual(network,[])
 console.log('PASS GLB viewer, 3 actors, 21 actions, 3 views, orbit, scrub, PNG, offline, 5 viewport sizes')
}finally{await browser.close()}
