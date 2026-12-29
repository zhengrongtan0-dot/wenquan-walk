import {start} from './browser.mjs'
import {at,nodes,data,stair} from '../src/survey-frame.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,load,issues}=await start(1320,825)
try{
 await load('.work/qa.html');await page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:50000})
 async function shot(file,ms=400){await page.waitForTimeout(ms);await page.screenshot({path:'.work/'+file+'.jpg',quality:94})}
 await page.keyboard.press('i');await shot('inspect')
 let result={panel:await page.locator('#surveyPanel').innerText()}
 console.log(result.panel)
 assert.match(result.panel,/脚下插值/)
 await page.click('#surveyAerial');await shot('fromAbove',710);
 await page.click('#surveyStair');await shot('fromStair',2580)
 let startPos=await page.evaluate(()=>audit.p.toArray())
 await page.keyboard.down('Shift');await page.keyboard.down('w')
 await page.waitForFunction(()=>audit.p.x>164.9,null,{timeout:20000})
 await page.keyboard.up('w');await page.keyboard.up('Shift')
 result.descent=[startPos,await page.evaluate(()=>audit.p.toArray())]
 await shot('arrive')
 console.log('Stair',result.descent)
 const end=result.descent[1]
 assert(Math.abs(end[1]-startPos[1]+12.79)<.38)
 await page.evaluate(()=>audit.place(0,103,0));await page.waitForTimeout(170)
 await page.keyboard.press('i')
 await page.setViewportSize({width:390,height:844});await shot('inspectMobile');
 await page.click('#surveyFold');await shot('inspectMobilePlot')
 assert(await page.locator('#surveyPlot').isVisible())
 await page.click('#surveyPlot')
 assert.equal(await page.innerText('#surveyMode'),'选中测点')
 await page.setViewportSize({width:844,height:390});await shot('inspectLandscape')
 assert(await page.locator('#surveyPlot').isVisible())
 await page.click('#surveyFold')
 assert(!await page.locator('#surveyPlot').isVisible())
 await page.setViewportSize({width:390,height:844})
 await page.click('#surveyAerial');await shot('measureMobile')
 result.issues=issues;fs.writeFileSync('.work/inspect.json',JSON.stringify(result,null,2))
 assert.deepEqual(issues,[])
}finally{await browser.close()}
