import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,load,issues}=await start(1440,900,{acceptDownloads:true})
try{
   const remote=[]
   page.on('request',r=>{if(/^https?:/i.test(r.url()))remote.push(r.url())})
   await page.context().setOffline(true)
   const global=Date.now()
   await load('奶蛙游新师.html');await page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:50000})
   const elapsed=Date.now()-global;
   const capture=async(file,t=120)=>{await page.waitForTimeout(t);await page.screenshot({path:'.work/prod_'+file+'.jpg',quality:96})}
   await capture('welcome',200);assert.equal(await page.evaluate(()=>typeof window.audit),'undefined')
   for(const width of [1440,1281,1280,1161,1160,1024,911]){
      await page.setViewportSize({width,height:840})
      const delta=await page.evaluate(()=>{
          const bounds=id=>document.getElementById(id).getBoundingClientRect()
          return [bounds('team').left-bounds('keybar').right,bounds('keybar').left-bounds('mini').right]
      })
      assert.ok(Math.min(...delta)>5,JSON.stringify({width,delta}))
   }
   await page.setViewportSize({width:1440,height:900})
   await page.click('#quickSky');assert.ok(await page.isVisible('#skyPanel'))
   await page.click('#quickSky');assert.ok(!await page.isVisible('#skyPanel'))
   await page.click('#quickFrames')
   await page.fill('#frameLookup','七餐')
   assert.equal(await page.locator('#frameGrid button:visible').first().getAttribute('value'),'29')
   await page.press('#frameLookup','Enter')
   assert.equal(await page.locator('#vrList').inputValue(),'29')
   await page.click('#vrWalk')
   await page.waitForFunction(()=>document.querySelector('#location').textContent.includes('二楼'))
   await capture('seventh')
   await page.keyboard.press('r')
   await page.keyboard.press('i');await capture('survey',250)
   assert.match(await page.locator('#surveyPanel').innerText(),/脚下插值/);await page.click('#surveyAerial');await capture('aerial',600)
   await page.click('#surveyStair');await capture('stair',2600)
   await page.keyboard.press('r');await page.keyboard.press('m');await capture('atlas')
   assert.equal(await page.locator('#list button').count(),54);await page.click('#zin');await capture('detail')
   await page.click('#list button:nth-child(2)');await page.click('#warp');await capture('gate',2710);
   await page.keyboard.press('p');await page.waitForTimeout(340);
   let fileEvent=page.waitForEvent('download');await page.keyboard.press('Enter')
   let photo=await fileEvent;await photo.saveAs('.work/camera.png')
   assert.equal(fs.readFileSync('.work/camera.png').toString('ascii',1,4),'PNG')
   await page.keyboard.press('p');await page.keyboard.press('r');await page.keyboard.press('j')
   await page.waitForFunction(()=>!document.getElementById('route').hidden,null,{timeout:4000});await capture('tour',1220)
   await page.keyboard.press('j');await page.keyboard.press('r');await page.keyboard.press('h');await capture('help')
   await page.keyboard.press('Escape')
   const directURL=page.url()+'#view=86'
   await page.goto('about:blank')
   await page.goto(directURL)
   await page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:60000})
   assert.equal(await page.inputValue('#vrList'),'85')
   // The wrappers have no layout box. Check the controls the visitor can use.
   assert.ok(await page.isVisible('#vrWalk')&&await page.isVisible('#vrList'))
   assert.match(await page.locator('#vrList option:checked').innerText(),/坡脚回看长梯/)
   await page.keyboard.press('Escape')
   assert.ok(await page.isHidden('#vrWalk')&&await page.isHidden('#vrList'))
   const result={directView:86,title:await page.title(),startup:elapsed,externalRequests:remote.length,photoBytes:fs.statSync('.work/camera.png').size,issues}
   console.log(JSON.stringify(result));fs.writeFileSync('.work/release.json',JSON.stringify(result,null,2));assert.deepEqual(remote,[]);assert.deepEqual(issues,[])
}finally{await browser.close()}
