import assert from 'node:assert/strict'
import fs from 'node:fs'
import {start} from './browser.mjs'
const {page,load,issues,browser}=await start(1400,860)
const remote=[]
try{
 await page.context().setOffline(true)
 page.on('request',r=>{if(r.url().startsWith('http'))remote.push(r.url())})
 await load(process.argv[2]||'预览/操场与北苑校正对照.html')
 await page.evaluate(()=>Promise.all(Array.from(document.images,x=>x.decode())))
 assert.equal(await page.locator('option').count(),75)
 const audit=[]
 for(let [width,height] of [[1400,860],[1024,768],[390,843],[320,640]]){
   await page.setViewportSize({width,height})
   const result=await page.evaluate(()=>({
     wide:document.body.scrollWidth-innerWidth,overflow:Array.from(document.querySelectorAll('button,header,main,.heights>div,#pick,.stats>div,#detail,.knobs,.show')).filter(q=>q.scrollWidth>q.clientWidth+2).map(q=>[q.id||q.textContent.slice(0,11),q.scrollWidth-q.clientWidth])
   }))
   audit.push({width,...result})
   if(width===1400||width===390)await page.screenshot({path:'.work/north-'+width+'.jpg',fullPage:true,quality:90})
   assert.equal(result.wide,0)
   assert.deepEqual(result.overflow,[])
 }
 await page.setViewportSize({width:1280,height:826})
 for(let i=0;i<4;i++){
   await page.locator('#cameras button').nth(i).click()
   await page.evaluate(()=>Promise.all(Array.from(document.images,x=>x.decode())))
   assert(await page.evaluate(()=>document.images[0].src!==document.images[1].src&&Array.from(document.images).every(x=>x.naturalWidth===1592)))
 }
 await page.focus('#split')
 for(let [key,value] of [['Home','0%'],['End','100%']]){
   await page.keyboard.press(key)
   assert.equal(await page.evaluate(()=>document.getElementById('scene').style.getPropertyValue('--edge')),value)
 }
 await page.locator('#zones button').first().click()
 assert.equal(await page.locator('#campus .site').count(),75)
 for(let i of [0,1,2]){
    await page.locator('#switches button').nth(i).click()
    assert.equal(await page.locator('#campus .site').count(),75)
 }
 await page.locator('#campus [data-id="48"]').click()
 assert.match(await page.locator('#label').textContent(),/7号/)
 await page.locator('#zones button').nth(1).click()
 let reports=await page.evaluate(()=>{
   const out=[],p=document.getElementById('pick')
   for(const opt of p.options){
     p.value=opt.value;p.dispatchEvent(new Event('change'))
     const a=document.querySelector('#campus [data-id="'+opt.value+'"]')
     const b=a?.getBBox()
     if(!b||b.x<0||b.y<0||b.x+b.width>820||b.y+b.height>510||document.getElementById('schematic').innerHTML.includes('NaN'))out.push(+opt.value)
   }
   return out
 })
 assert.deepEqual(reports,[])
 await page.selectOption('#pick','109')
 assert.match(await page.locator('#basis').textContent(),/优先复核/)
 await page.click('#next');await page.click('#prev')
 assert.equal(await page.inputValue('#pick'),'109')
 assert.deepEqual(remote,[]);assert.deepEqual(issues,[])
 fs.writeFileSync('.work/north-page-test.json',JSON.stringify(audit))
 console.log('PASS',audit.length,'widths, 75 choices, 4 comparison views, three modes, no remote requests')
}finally{await browser.close()}
