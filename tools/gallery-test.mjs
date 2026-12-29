import views from '../src/vistas.json' with {type:'json'}
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
const {page,load,browser,issues}=await start(1480,900,{hasTouch:true})
try{
 const requests=[]
 page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
 await page.context().setOffline(true)
 await load('.work/qa.html')
 page.setDefaultTimeout(9000)
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:49000})
 const photo=async key=>{await page.waitForTimeout(231);await page.screenshot({type:'jpeg',quality:92,path:'.work/frame-'+key+'.jpg'})}
 await page.keyboard.press('z')
 await page.waitForFunction(n=>document.querySelectorAll('#frameGrid img').length===n&&Array.from(document.querySelectorAll('#frameGrid img')).every(x=>x.complete&&x.naturalWidth===294),views.length)
 const items=page.locator('#frameGrid button:visible'),search=page.locator('#frameLookup')
 assert.equal(await items.count(),views.length)
 await photo('desktop')
 assert.ok(await page.locator('#frameGrid button').first().evaluate(n=>n.getBoundingClientRect().height>133))
 await page.click('#frameFilters button:nth-child(2)')
 let highs=await items.count();assert.ok(highs>=8);await photo('aerial')
 await page.click('#frameFilters button:nth-child(3)')
 assert.equal(await items.count(),8);await photo('class')
 for(let [q,v] of [['玻璃顶',82],['表盘',83],['志远亭',80],['善思亭',4],['六餐',28],['二教后门',20],['十三号楼',30],['致远亭',80],['六七餐厅',28],['13',12],['01',0],['二教测绘课堂',23],['14号楼',24],['七餐',29],['旧湖',18],['五餐',27]]){
    await search.fill(q)
    assert.equal(await page.locator('#frameGrid button[value="'+v+'"]').isVisible(),true,q)
    assert.equal(await items.first().getAttribute('value'),String(v),q)
 }
 await search.press('Enter')
 assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),27)
 await page.click('#vrGrid');await page.check('#framePin')
 await page.click('#frameGrid button[value="20"]')
 await page.waitForFunction(()=>audit.state.panoramaIndex===20)
 assert.equal(await page.evaluate(()=>audit.weather.cfg.season),1)
 await page.keyboard.press('Escape');await page.keyboard.press('o')
 assert.ok(await page.isChecked('#skyPin'))
 await page.click('#skySeasons button[data-option="0"]');await page.click('#skyWeather button[data-option="3"]')
 await page.click('#skyClose');await page.keyboard.press('k');await page.keyboard.press('k')
 assert.deepEqual(await page.evaluate(()=>[audit.weather.cfg.season,audit.weather.cfg.condition,audit.state.panoramaIndex]),[0,3,1])
 await page.setViewportSize({width:385,height:799})
 await photo('vrphone')
 await page.tap('#vrGrid')
 await photo('mobile')
 await page.tap('#frameFilters button:nth-child(4)')
 for(let [width,height] of [[320,660],[799,357],[547,321],[428,926]]){
    await page.setViewportSize({width,height})
    let rect=await page.evaluate(()=>{
       let d=document.getElementById('frames'),box=d.getBoundingClientRect(),g=document.getElementById('frameGrid')
       return [box.width,box.height,d.scrollWidth-d.clientWidth,g.clientHeight,g.scrollWidth-g.clientWidth]
    })
    assert.ok(rect[2]<3&&rect[0]<width&&rect[1]<height&&rect[3]>60&&rect[4]<3,JSON.stringify(rect))
    if(width===799)await photo('landscape')
 }
 await page.tap('#frameGrid button[value="29"]')
 await page.tap('#vrWalk')
 assert.deepEqual(await page.evaluate(()=>[audit.weather.cfg.season,audit.weather.cfg.condition,audit.state.photo]),[0,3,false])
 const y=await page.evaluate(()=>audit.p.y)
 assert.ok(Math.abs(y-(15.27+5.76+.055))<1e-4,'landing y '+y)
 await page.tap('#time');await page.tap('#skyReset');assert.equal(await page.isChecked('#skyPin'),false)
 await photo('settings')
 await page.tap('#skyClose');await page.keyboard.press('z')
 await search.fill('abcdef');assert.ok(await page.isVisible('#frameEmpty'))
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('frames').open)
 assert.deepEqual(requests,[]);assert.deepEqual(issues,[])
 console.log('PASS',highs,'elevated views, exact climate on walk-in, ranked place and numeric searches, all offline thumbnails')
}finally{await browser.close()}
