import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const {page,browser,load,issues}=await start(1184,666)
const all=[]
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden)
 await page.keyboard.press('h')
 await page.evaluate(()=>{
    const {weather,place}=audit
    place(.4,83,0);weather.setOptions({season:2,minutes:925,condition:2,rotate:3,rate:0})
    weather.advance(44.99)
 })
 const rows=[]
 for(let [i,dt] of [.015,1.23,1.55,12.226,.74,.58,.606,.967].entries()){
   const [img,row]=await page.evaluate(dt=>{
     const {weather,scene,renderer,camera,tick,E}=audit
     weather.advance(dt);tick(.003)
     let winter=0,summer=0
     E.world.traverse(m=>{
       if(m.visible&&m.userData.dormant)winter++
       if(m.visible&&m.userData.deciduous)summer++
     })
     return [renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1],
       {leaves:weather.leafMix.toArray(),winter,summer,cfg:weather.cfg,effects:weather.effects}]
   },dt)
   rows.push(row)
   all.push({input:await sharp(Buffer.from(img,'base64')).resize(472).toBuffer(),left:(i%2)*474,top:Math.floor(i/2)*267})
 }
 await sharp({create:{width:946,height:1067,channels:3,background:'#ffffff'}}).composite(all).jpeg({quality:94}).toFile('.work/change-of-season.jpg')
 fs.writeFileSync('.work/change-of-season.json',JSON.stringify(rows))
 const rr=rows.map(x=>[x.effects.rain,x.leaves[3],x.summer,x.winter])
 console.table(rr)
 assert.ok(rr[0][0]<rr[1][0]&&rr[1][0]<rr[2][0])
 assert.ok(rr[3][1]<rr[4][1]&&rr[4][1]<rr[5][1]&&rr[5][1]<rr[6][1]&&rr[6][1]<rr[7][1])
 assert.equal(rr[7][1],1);assert.equal(rr[7][2],0)
 assert.ok(rr[5][2]&&rr[5][3])
 for(let row of rows)assert.ok(Math.abs(row.leaves.reduce((a,b)=>a+b)-1)<1e-6)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
