import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const {page,browser,issues,load}=await start(1600,900,{acceptDownloads:true})
try{
 await page.context().setOffline(true);
 await load(process.argv[2]||'.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden)
 const prod=!!process.argv[2]
 if(!prod)await page.evaluate(()=>audit.weather.setOptions({condition:1,season:2,minutes:948,strength:.55,rate:0,rotate:0}))
 async function read(){return page.evaluate(()=>({size:[document.querySelector('#scene').width,document.querySelector('#scene').height],caption:document.querySelector('#time').innerText,view:document.querySelector('#vrList').value,settings:window.audit?.weather.snapshot()}))}
 async function test(i,key){
    let before=await read();
    let rect=await page.evaluate(()=>{
        const v=document.getElementById('postcard'),r=v.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);return [!!e&&v.contains(e),r.x,r.y,r.width,r.height]
    })
    assert.ok(rect[0],JSON.stringify(rect));
    let [download]=await Promise.all([page.waitForEvent('download',{timeout:18000}),key?page.keyboard.press('x'):page.click('#postcard')])
    assert.ok(download.suggestedFilename().includes('四季同框'))
    const file='.work/card'+i+'.png'
    await download.saveAs(file);
    const m=await sharp(file).metadata();
    assert.ok(m.width>=1200&&m.height>850)
    const {data}=await sharp(file).resize(424,292,{fit:'fill'}).raw().removeAlpha().toBuffer({resolveWithObject:true})
    let totals=[];
    for(let j=0;j<4;j++){
      const avg=[0,0,0]
      for(let y=0;y<110;y++)for(let x=0;x<178;x++)for(let k=0;k<3;k++)avg[k]+=data[((y+32+(j>>1)*126)*424+x+15+j%2*204)*3+k]/19580
      totals.push(avg.map(t=>Math.round(t)))
    }
    let after=await read();assert.deepEqual(after,before)
    assert.equal(new Set(totals.map(rgb=>rgb.join())).size,4)
    console.log(i,m.width,m.height,download.suggestedFilename(),totals.flat().join('/'))
 }
 await page.keyboard.press('p');await page.waitForTimeout(820);await test(0,true)
 await page.keyboard.press('Escape');await page.keyboard.press('k')
 await page.selectOption('#vrList','4')
 await page.waitForTimeout(150);await test(1)
 await page.setViewportSize({width:390,height:844})
 await page.selectOption('#vrList','20');await page.waitForTimeout(120);await test(2)
 await page.keyboard.press('Escape')
 await page.setViewportSize({width:760,height:345});await page.keyboard.press('p')
 await page.waitForTimeout(210);await test(3)
 assert.deepEqual(issues,[])
}finally{await browser.close()}

