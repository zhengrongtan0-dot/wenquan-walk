// Visual review of the exact scene samples written by profile-survey.mjs.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {nodes,stepLocal,stair,drops,data} from '../src/survey-frame.js'
import {groundBase as surface} from '../src/land.js'
import {start} from './browser.mjs'
import {stepAt} from '../src/survey-frame.js'
const read=name=>JSON.parse(fs.readFileSync('.work/survey-'+name+'.json','utf8'))
const record=read('profile'),cuts=read('cuts')
assert.equal(cuts.length,record.cross.reduce((n,x)=>n+x.n,0))
const peak=cuts.reduce((a,b)=>Math.abs(a[2]-a[3])>=Math.abs(b[2]-b[3])?a:b)
const max=Math.abs(peak[2]-peak[3])
assert(Math.abs(max-Math.max(...record.cross.map(x=>x.max)))<.000002)
const avg=cuts.reduce((n,t)=>n+Math.abs(t[2]-t[3]),0)/cuts.length
const round=v=>+v.toFixed(5)
const points=nodes.map(([x,y,z])=>{
 const [u,v]=stepLocal(x,z)
 return [round(u-stair.x),round(v-stair.start),round(y)]
})
for(const [v,u,y,h,row] of cuts){
 assert.equal(row.length,31)
 assert(Math.abs(surface(...stepAt(stair.x,stair.start+v))-h)<.00001)
 assert(Math.abs(surface(...stepAt(stair.x+u,stair.start+v))-y)<.00001)
}
const payload={
  points,tri:data.tri,hull:data.hull,width:stair.width,run:stair.end-stair.start,
  drops:drops.map(d=>[round(d.v-stair.start),d.landing]),cuts,peak:cuts.indexOf(peak),avg
}
const file='预览/草坡断面核对.html'
fs.writeFileSync(file,fs.readFileSync('tools/survey-sheet.html','utf8').replace('/*SURVEY*/',()=>JSON.stringify(payload)))
const {page,load,issues,browser}=await start(1440,907)
try{
 const requests=[]
 page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())})
 await page.context().setOffline(true)
 await load(file)
 const value=()=>page.locator('input').inputValue().then(Number)
 assert.equal(await value(),payload.peak)
 assert.equal(await page.locator('#mesh polygon').count(),record.faceCount)
 assert.equal(await page.locator('#mesh circle').count(),record.pointCount)
 await page.screenshot({path:'.work/survey-screen.jpg',quality:92,fullPage:true})
 for(const [w,h] of [[1440,907],[918,764],[390,844],[320,614]]){
    await page.setViewportSize({width:w,height:h})
    for(let i of [0,517,686,687,cuts.length-1]){
      if(!i)await page.locator('#first').click()
      else await page.locator('input').evaluate((input,n)=>{input.value=n;input.dispatchEvent(new Event('input'))},i)
      assert.equal(await value(),i)
      assert.equal(await page.locator('#difference').textContent(),(100*Math.abs(cuts[i][2]-cuts[i][3])).toFixed(1))
    }
    await page.locator('input').press('ArrowLeft')
    assert.equal(await value(),cuts.length-2)
    await page.locator('#peak').click()
    assert.equal(await value(),payload.peak)
    await page.locator('#chart').click({position:{x:62,y:29}})
    assert((await value())<payload.peak)
    await page.locator('#last').click()
    assert.equal(await value(),cuts.length-1)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    if(w===390)await page.screenshot({path:'.work/survey-phone.jpg',quality:91,fullPage:true})
 }
 assert.deepEqual(issues,[]);assert.deepEqual(requests,[])
 console.log({file,average:avg,max,n:cuts.length,peak:peak.slice(0,4),offline:true})
}finally{await browser.close()}
