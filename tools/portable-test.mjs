// Exercise just the unzipped HTML. This browser doesn't grant extra file access.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const systemBinary=process.env.BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>fs.existsSync(p))
const browser=await chromium.launch({executablePath:systemBinary,headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
const url=pathToFileURL(process.argv[2]||'奶蛙游新师.html').href
try{
 const page=await browser.newPage({viewport:{width:1480,height:860},offline:true,acceptDownloads:true})
 const unexpected=[],errors=[],start=Date.now()
 page.on('request',req=>{let path=req.url();if(path!==url&&!/^(blob|data):/i.test(path))unexpected.push(path.slice(0,180))})
 page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.goto(url)
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:60000})
 const loaded=Date.now()-start
 assert.equal(await page.evaluate(()=>typeof window.audit),'undefined')
 await page.keyboard.press('b')
 await page.keyboard.press('o')
 await page.click('#skySeasons button[data-option="3"]')
 await page.click('#skyWeather button[data-option="5"]')
 await page.check('#skyPin')
 await page.check('#snowGround')
 await page.locator('#hourSlider').evaluate(r=>{r.value='1153';r.dispatchEvent(new Event('input'))})
 assert.equal(await page.textContent('#skyNow'),'19:13')
 assert.match(await page.textContent('#skySeasonLabel'),/冬季.*下雪/)
 await page.click('#skyClose')
 await page.keyboard.press('z')
 const q=page.locator('#frameLookup')
 await q.fill('二教后门');await q.press('Enter')
 assert.equal(await page.inputValue('#vrList'),'20')
 await page.click('#vrGrid');await q.fill('七餐');await q.press('Enter')
 assert.equal(await page.inputValue('#vrList'),'29')
 await page.click('#vrWalk')
 await page.waitForFunction(()=>document.querySelector('#location').innerText.includes('二楼'))
 assert.match(await page.textContent('#time'),/冬.*19:13/)
 await page.keyboard.press('p')
 let photo=page.waitForEvent('download')
 await page.keyboard.press('x')
 let postcard=await photo
 await postcard.saveAs('.work/offline-card.png')
 assert.ok(fs.statSync('.work/offline-card.png').size>200000)
 await page.keyboard.press('Escape')
 await page.keyboard.press('u')
 await page.waitForFunction(()=>!document.querySelector('#route').hidden)
 const report={loaded,scene:await page.title(),views:await page.locator('#vrList option').count(),files:unexpected,errors,frame:await page.evaluate(()=>!!document.querySelector('#scene').getContext('webgl2')),season:await page.textContent('#time')}
 console.log(JSON.stringify(report))
 assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);assert.ok(report.frame&&report.views===JSON.parse(fs.readFileSync('src/vistas.json','utf8')).length)
 fs.writeFileSync('.work/portable-check.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
