import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import {climate,sunshine,optionsFor} from '../src/climate.js'
import fs from 'node:fs'
for(let s=0;s<4;s++){
 let o=optionsFor(s);assert(o.every(([,v])=>v>=0&&v<1440));assert(sunshine(s,o[1][1]).e>15);assert(sunshine(s,o[4][1]).e<-6);
 for(let w=0;w<6;w++){
   let c=climate();assert(c.change({condition:w,season:s,rate:240,minutes:1439}));c.tick(1);
   assert.equal(c.cfg.minutes,3);
   for(let t of o){c.nextTime();assert.equal(c.cfg.condition,w);assert.equal(c.cfg.season,s)}
 }
}
for(const rotate of [0,1,2,3]){
 let clock=climate()
 clock.change({season:1,condition:0,rotate,rate:0});
 for(const sec of [44,1,15,30,30,60,90]){let before=clock.snapshot();let other=climate();other.restore(before);clock.tick(sec);other.tick(sec);assert.deepEqual(clock.snapshot(),other.snapshot())}
 assert.equal(clock.cfg.season,1);assert.equal(clock.cfg.condition,0)
 clock.tick(46);assert.equal(clock.cfg.season,(rotate&1)?2:1)
 assert.equal(clock.cfg.condition,(rotate&2)?1:0);assert.equal(clock.cfg.minutes,645)
}
const {page,browser,issues,load}=await start(1344,777)
const shot=async name=>{await page.waitForTimeout(245);await page.screenshot({path:'.work/sky-'+name+'.jpg',type:'jpeg',quality:94})}
const config=()=>page.evaluate(()=>audit.weather.cfg)
try{
 await page.context().setOffline(true);await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden||document.querySelector('#loading').innerText.includes('暂时'),null,{timeout:42000})
 if(issues.length)throw new Error(issues[0].slice(0,512));
 await shot('start')
 await page.click('#time')
 await shot('panel')
 const rc=await page.locator('#skyPanel').boundingBox()
 await page.screenshot({path:'.work/sky-controls.jpg',type:'jpeg',quality:98,clip:{x:rc.x-11,y:rc.y-8,width:rc.width+22,height:rc.height+19}})
 await page.selectOption('#skyCycle','3')
 const env=await page.evaluate(()=>{
   let w=audit.weather,copy=()=>({...w.cfg})
   const a=copy();w.advance(45.01);const b=copy();w.advance(3);w.advance(12);const c=copy();
   w.advance(3);return [a,b,c]
 })
 assert.deepEqual(env.map(c=>[c.season,c.condition,c.rate,c.rotate]),[[1,0,0,3],[1,1,0,3],[2,1,0,3]])
 await page.click('#skyReset');assert.equal((await config()).rotate,0)
 for(let [s,t,w] of [[0,1,0],[1,2,1],[2,3,3],[3,4,5],[3,1,5],[2,1,4],[2,1,0]]){
    await page.click('#skySeasons button[data-option="'+s+'"]')
    await page.click('#skyTimes button[data-option="'+t+'"]')
    await page.click('#skyWeather button[data-option="'+w+'"]')
    let c=await config();assert.equal(c.season,s);assert.equal(c.condition,w);assert.equal(c.minutes,optionsFor(s)[t][1]);
    await page.evaluate(()=>audit.weather.advance(1))
   await shot([s,t,w].join(''))
 }
 await page.fill('#hourSlider','1400');await page.selectOption('#skySpeed','240');
 await page.waitForFunction(()=>audit.weather.cfg.minutes>1401)
 await page.selectOption('#skySpeed','0');
 await page.check('#snowGround');assert((await config()).cover)
 await page.click('#skyClose');let old=await config();
 await page.keyboard.press('n');let c=await config();assert.equal(c.condition,1);assert.equal(c.minutes,old.minutes)
 await page.keyboard.press('y');c=await config();assert.equal(c.season,3);assert.equal(c.condition,1);
 await page.keyboard.press('t');c=await config();assert.equal(c.season,3);assert.notEqual(c.minutes,old.minutes);assert.equal(c.condition,1)
 await page.keyboard.press('k');await page.click('#shootTime');await page.click('#skyWeather button[data-option="3"]')
 await page.keyboard.press('Escape');await page.keyboard.press('Escape');assert.deepEqual(await config(),c)
 await page.setViewportSize({width:393,height:825});await page.keyboard.press('o');await shot('mobile')
 await page.click('#skyReset');await page.keyboard.press('Escape');await page.setViewportSize({width:812,height:375});await page.keyboard.press('o');await shot('mobile-wide')
 assert.equal(issues.length,0);
 const roof=await page.evaluate(()=>[audit.weather.roofs.height(0,-14),audit.weather.roofs.height(154,93),audit.weather.roofs.height(0,120)]);
 assert(roof[0]>5&&roof[1]>3&&roof[2]<0)
 console.log('PASS four seasons, six weather types, clock, settings, photography return, roofs',roof)
}finally{await browser.close()}
