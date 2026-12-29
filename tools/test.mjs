import {start} from './browser.mjs'
import {nodes,data} from '../src/survey-frame.js'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
execFileSync(process.execPath,['tools/build.mjs','--qa'],{stdio:'inherit',windowsHide:true})
const results={}
{
const {page,browser,load,issues}=await start(1416,916)
const key=k=>page.keyboard.press(k),state=()=>page.evaluate(()=>audit.state)
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 const loadWait=()=>page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:60000})
 await loadWait()
 assert.deepEqual([await page.title().then(s=>s.includes('奶蛙')),await page.locator('#atlas').isHidden()],[true,true])
 for(let i of [2,3,1]){await key(String(i));assert.equal((await state()).leader,i-1)}
 await key('c');assert.equal((await state()).companions,false);await key('c')
 let old=await page.evaluate(()=>audit.weather.cfg.minutes)
 for(let i=1;i<6;i++){await key('t');const v=await page.evaluate(()=>audit.weather.cfg);assert.equal(v.season,1);assert.equal(v.condition,0);assert.notEqual(v.minutes,old);old=v.minutes}
 await key('y');await key('n');assert.deepEqual(await page.evaluate(()=>[audit.weather.cfg.season,audit.weather.cfg.condition]),[2,1])
 await key('o');await page.click('#skyReset');await key('Escape');const startCfg=await page.evaluate(()=>audit.weather.cfg)
 for(let n=0;n<3;n++){await key('l');let q=await state();assert.equal(q.vista,n);assert.equal(q.mode,2);assert.ok(q.photo)}
 await key('Escape');assert.equal((await state()).mode,0);assert.deepEqual(await page.evaluate(()=>audit.weather.cfg),startCfg)
 await key('v');assert.equal((await state()).mode,1);await key('v');assert.equal((await state()).mode,2)
 const up=async k=>{await page.keyboard.down(k);let y=await page.evaluate(()=>{audit.stepSim(.59);return audit.camera.position.y});await page.keyboard.up(k);return y}
 let y0=await page.evaluate(()=>audit.camera.position.y),y1=await up('e'),y2=await up('q')
 assert.ok(y1>y0&&y1>y2);await key('v');assert.equal((await state()).mode,0)
 await key('Space');await page.waitForFunction(()=>!audit.state.onGround,null,{timeout:5500})
 await page.waitForFunction(()=>audit.state.onGround)
 await page.keyboard.down('Shift');await page.keyboard.down('w')
 try{await page.waitForFunction(()=>audit.p.z< -2,null,{timeout:60000})}
 finally{await page.keyboard.up('w');await page.keyboard.up('Shift')}
 results.readingRoom=(await state()).zone;assert.match(results.readingRoom,/阅览室/)
 await key('i')
 await page.locator('#surveyPanel').waitFor({state:'visible'})
 const table=await page.evaluate(({nodes,zero})=>{
   const select=document.querySelector('#surveySelect'),go=document.querySelector('#surveyGo')
   return nodes.map(([x,y,z,id],i)=>{
     select.value=i;select.dispatchEvent(new Event('change'));go.click()
     audit.survey.update(audit.dt,audit.p,false,false)
     const p=audit.p,label=document.querySelector('#surveyPoint').textContent
     return {id,match:label.includes('08TP '+String(id).padStart(3,'0'))&&label.includes((y+zero).toFixed(3)),distance:Math.hypot(x-p.x,z-p.z),blocked:!!audit.E.contact(p.x,p.z,.4,1.5,p.y),outside:document.querySelector('#surveyPanel').hidden,footHeight:document.querySelector('#surveyElev').textContent,z:y+zero}
   })
 },{nodes,zero:data.zero})
 results.samples={n:table.length,bad:table.filter(r=>!r.match||r.blocked||r.outside||r.distance>2.4),offset:table.filter(r=>r.distance>.01).length,maxOffset:Math.max(...table.map(r=>r.distance)),heightCheck:table.filter(r=>r.distance<.01&&Math.abs(parseFloat(r.footHeight)-r.z)<.00051).length}
 fs.writeFileSync('.work/nodes-qa.json',JSON.stringify(table,null,2))
 console.log('survey',JSON.stringify(results.samples).slice(0,330));assert.deepEqual(results.samples.bad,[])
 await page.selectOption('#surveySelect','8');await page.click('#surveyGo');
 assert.equal(await page.inputValue('#surveySelect'),'8')
 await page.click('#surveyPlot',{position:{x:92,y:28},timeout:4500})
 assert.notEqual(await page.inputValue('#surveySelect'),'8')
 await page.waitForTimeout(320)
 await page.screenshot({path:'.work/survey-pick.jpg',quality:96})
 await page.click('#surveyStair');assert.equal(await page.inputValue('#surveySelect'),'-1')
 await key('r');await key('m');await page.click('#useView')
 await page.fill('#lookup','S114');assert.equal(await page.locator('#list button').count(),1)
 await page.click('#warp');assert.match((await state()).zone,/公共门厅/)
 await key('r')
 // Check the walking surface relative to the independently measured low point.
 const grass=await page.evaluate(y=>{
   const {E,nav}=audit
   let drift=0,blocked=0,n=0
   for(let x=221;x<=269;x+=1)for(let z=-48;z<=3;z+=1){
      n++;let h=E.level(x,z);drift=Math.max(drift,Math.abs(h-y));blocked+=+!!E.contact(x,z,.45,1.6,h)
   }
   return {drift,blocked,n,cross:nav.lineClear(218,-20,272,-20)&&nav.lineClear(245,-54,245,7)}
 },data.low-data.zero+.055)
 results.lawn=grass;assert.ok(grass.drift<.001);assert.equal(grass.blocked,0);assert.equal(grass.cross,true)
 await page.evaluate(()=>{audit.warp(10);let {tx,tz}=audit.stops[10];audit.life.reset();audit.place(tx,tz+1.06,0)})
 await page.waitForFunction(()=>audit.state.canKick,null,{timeout:4000});await key('Space');
 await page.waitForFunction(()=>document.getElementById('toast').textContent.includes('进球啦'),null,{timeout:14000})
 results.goal=await page.locator('#toast').textContent()
 await page.waitForFunction(()=>audit.state.canKick,null,{timeout:12000})
 await page.evaluate(()=>{for(let s of audit.stops){audit.place(s.tx,s.tz,0,s.yHint);audit.stepSim(.23)}})
 let before=await page.evaluate(()=>audit.visited.size)
 await page.reload();await loadWait()
 results.restored=await page.evaluate(()=>audit.visited.size)
 assert.equal(before,54);assert.equal(results.restored,before)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
}
{
 const {page,browser,load,issues}=await start(412,876,{hasTouch:true,isMobile:true})
 try{
   await load('.work/qa.html');await page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:46000})
   const stick=page.locator('#stick'),r=await stick.boundingBox();assert.ok(r?.width>0)
   await page.screenshot({path:'.work/mobile-walk.jpg',quality:95})
   await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await page.mouse.down();await page.mouse.move(r.x+r.width*.5,r.y+1)
   await page.waitForFunction(()=>audit.p.z<102,null,{timeout:7000});await page.mouse.up()
   await page.tap('#mini');await page.tap('#useView');await page.fill('#lookup','食堂');await page.tap('#warp')
   results.touch=await page.evaluate(()=>audit.state.zone);assert.match(results.touch,/餐厅/)
   assert.deepEqual(issues,[])
 }finally{await browser.close()}
}
fs.writeFileSync('.work/interaction.json',JSON.stringify(results,null,2))
console.log('PASS',results)

