import {deck} from '../src/levels.js'
import {H} from '../src/campus-grade.js'
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,load,issues}=await start(1440,900);
try{
 await page.context().setOffline(true);await load('.work/qa.html')
 await page.waitForFunction(()=>!document.getElementById('loader').hidden?false:audit.stops.length>0,null,{timeout:50000})
 const station=async(i,j,tag)=>{
    if(await page.isVisible('#atlas'))await page.keyboard.press('Escape')
    await page.evaluate(i=>audit.warp(i),i)
    await page.keyboard.press('m')
    await page.click('#stampView')
    await page.locator('#list button').nth(j).click()
    assert.equal(await page.locator('#selected h2').innerText(),await page.evaluate(k=>audit.stops[k].name,j))
    if(await page.getAttribute('#relief','aria-pressed')==='false')await page.click('#relief')
    const txt=await page.innerText('#profileSummary')
    console.log(tag,txt)
    await page.screenshot({path:'.work/profile-'+tag+'.jpg',quality:96})
    const box=await page.locator('#profile').boundingBox()
    await page.mouse.move(box.x+box.width*.65,box.y+box.height*.55)
    const on=await page.innerText('#profileSummary');assert(on.includes('相对高程'),on)
    return txt
 }
 let report={}
 report.down=await station(0,10,'field')
 report.via=await station(5,45,'class')
 report.top=await station(43,52,'west')
 report.dining=await station(51,52,'dining')
 await page.click('#useView')
 await page.fill('#lookup','七餐')
 await page.screenshot({path:'.work/profile-inside.jpg',quality:95})
 await page.click('#stampView');await page.click('#clearFilter')
 await page.setViewportSize({width:393,height:808});report.phone=await station(10,0,'phone')
 await page.setViewportSize({width:844,height:390});report.small=await station(44,46,'wide')
 assert.match(report.top,/高 13\.0 m/);assert.match(report.dining,/高 5\.8 m/)
 assert.match(report.via,/低 13\.1 m/);assert(report.down.includes('低 '+(-deck.track).toFixed(1)+' m'))
 assert(report.phone.includes('高 '+(H.library-deck.track).toFixed(1)+' m'))
 assert.deepEqual(issues,[]);fs.writeFileSync('.work/routesProfile.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
