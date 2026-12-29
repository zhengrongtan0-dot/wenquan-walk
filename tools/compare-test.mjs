import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
fs.mkdirSync('.work',{recursive:true})
const {load,page,issues,browser}=await start(1440,900,{acceptDownloads:true})
const filename='预览/温泉校区景色对照.html'
const screen=name=>page.screenshot({path:'.work/cmp-'+name+'.jpg',fullPage:true,quality:94})
const actual=()=>page.evaluate(()=>['l','r'].map(id=>+document.getElementById(id).value))
const loaded=()=>page.waitForFunction(()=>!document.querySelector('#save').disabled)
try{
 const outside=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))outside.push(r.url())})
 await page.context().setOffline(true);await load(filename)
 await loaded()
 await screen('wide')
 const where=page.locator('#frame')
 await where.focus()
 await page.keyboard.press('Home');assert.equal(await where.getAttribute('aria-valuenow'),'0')
 await page.keyboard.press('End');assert.equal(await where.getAttribute('aria-valuenow'),'100')
 let box=await where.boundingBox()
 await page.mouse.move(box.x+box.width*.55,box.y+box.height*.61)
 await page.mouse.down();await page.mouse.move(box.x+box.width*.33,box.y+box.height*.61);await page.mouse.up()
 assert.equal(await where.getAttribute('aria-valuenow'),'33')
 await page.click('#reset')
 await page.click('#play');await page.waitForTimeout(420);await page.click('#play')
 assert(+await where.getAttribute('aria-valuenow')>55)
 await page.click('#reset')
 for(let i=0;i<6;i++){
   await page.locator('#scenes button').nth(i).click()
   await page.locator('#pairs button').nth(i).click()
   await loaded()
   const ok=await page.evaluate(()=>Array.from(document.querySelectorAll('.frame img')).every(img=>img.complete&&img.naturalWidth===1536&&img.naturalHeight===864))
   assert(ok)
   const pair=await actual()
   await page.click('#swap');assert.deepEqual(await actual(),pair.reverse())
 }
 await page.locator('#scenes button').nth(1).click()
 await page.selectOption('#l','0');await page.selectOption('#r','14');await loaded()
 assert.deepEqual(await actual(),[0,14])
 await screen('gate')
 const [f]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
 const file='.work/cmp-save.png';await f.saveAs(file)
 const info=await sharp(file).metadata()
 assert.equal(info.width,1536);assert.equal(info.height,958)
 for(const [width,height] of [[1366,768],[1024,768],[844,390],[390,844],[320,650]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100)
   const status=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...Array.from(document.querySelectorAll('button,select,h2'),el=>el.scrollWidth-el.clientWidth)])
   await screen(width)
   assert.ok(Math.max(...status)<=1,JSON.stringify([width,status]))
 }
 const health=await page.evaluate(async()=>{
   const result=[]
   for(const b of document.querySelectorAll('#scenes button')){
     b.click()
     for(let idx=0;idx<16;idx++){
        let sel=document.querySelector('#l')
        sel.value=idx;sel.dispatchEvent(new Event('change'))
        let pic=document.querySelector('#lhs')
        await pic.decode()
        result.push(pic.naturalWidth)
     }
   }
   return result
 })
 assert.equal(health.length,96);assert(health.every(w=>w===1536))
 assert.deepEqual(issues,[]);assert.deepEqual(outside,[])
 console.log('PASS 96 bundled 1536x864 game frames, desktop and 5 additional sizes, drag, keyboard, presets, play, swap, PNG export and offline use')
}finally{await browser.close()}
