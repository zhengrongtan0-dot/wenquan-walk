import {start} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const {page,browser,load,issues}=await start(1480,924);
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:56000});
 const shot=async name=>{await page.waitForTimeout(170);await page.screenshot({path:'.work/'+name+'.jpg',quality:94})}
 await page.keyboard.press('m');await shot('stamptest');await page.click('#useView');await shot('usetest')
 assert.equal(await page.locator('#list button').count(),76)
 await page.fill('#lookup','2号教学楼');assert.equal(await page.locator('#list button').count(),1)
 await page.fill('#lookup','文汇楼');assert.match(await page.locator('#list').innerText(),/S115/)
 await page.fill('#lookup','文源楼');assert.match(await page.locator('#list').innerText(),/B040/)
 await page.fill('#lookup','生物实验楼');assert.match(await page.locator('#list').innerText(),/B009/)
 await page.click('#vrJump');assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),8)
 await page.keyboard.press('Escape');await page.keyboard.press('m');await page.click('#useView')
 await page.fill('#lookup','齐学楼');await shot('lookup')
 assert.equal(await page.locator('#list button').count(),1)
 await page.click('#warp');await page.evaluate(()=>document.querySelector('#toast').hidden=true)
 await shot('indoor-test');assert.equal(await page.evaluate(()=>audit.state.zone),'二号教学楼 · 一层走廊')
 await page.keyboard.press('m');await page.fill('#lookup','体育馆');await page.click('#warp');await page.evaluate(()=>document.querySelector('#toast').hidden=true);await shot('gym-test')
 await page.keyboard.press('m');await page.fill('#lookup','校医院');await page.click('#warp');await page.evaluate(()=>document.querySelector('#toast').hidden=true);await shot('clinic-test')
 await page.keyboard.press('r');await page.keyboard.press('m');await page.click('#useView');await page.click('#zreset');await shot('use-full')
 await page.setViewportSize({width:390,height:844});await shot('use-mobile');await page.click('#stampView');await shot('stamp-mobile');await page.click('.atlas .close')
 const errors=await page.evaluate(()=>{
    const {E,nav,stops,directory,p}=audit,bad=[];
    for(let [i,v] of directory.entries()){
       const {x,z,id,name}=v;
       audit.warp(id);audit.stepSim(.01);
       const match=v.dining?audit.state.zone===v.name+' · '+(v.level===1?'一楼':'二楼')&&Math.abs(p.y-(v.yHint+.055))<.01:audit.state.zone.includes(v.type);
       if(!match||E.contact(p.x,p.z,.43,1.55,p.y))bad.push([v.tag,name,'warp',audit.state.zone,p.y]);
       let path=nav.plan(0,103,x,z,0,v.yHint);
       if(!path||!nav.check(path,0,v.yHint))bad.push([v.tag,'route'])
    }
    return bad
 });
 fs.writeFileSync('.work/rooms.json',JSON.stringify({errors,issues},null,2));
 console.log('rooms',errors,issues);
 assert.deepEqual([errors,issues],[[],[]])
}finally{await browser.close()}
