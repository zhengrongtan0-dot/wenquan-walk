import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const v=JSON.parse(fs.readFileSync('src/vistas.json','utf8'))
const {page,browser,load,issues}=await start(1280,720)
const shot=(s)=>page.screenshot({path:'.work/'+s+'.jpg',quality:93})
const travelled=[]
page.on('request',r=>{if(/^https?:/.test(r.url()))travelled.push(r.url())})
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:55000})
 await shot('newHud')
 const player=()=>page.evaluate(()=>[...audit.p.toArray(),audit.state.mode,audit.state.yaw,audit.state.pitch,audit.weather.id])
 const original=await player()
 await page.click('#vrOpen')
 assert.equal(await page.getAttribute('#vrSource','href'),'https://vr.om.cn/view/543119')
 const test=[],tiles=[];
 for(let n=0;n<v.length;n++){
    if(n)await page.keyboard.press('k')
    const result=await page.evaluate(n=>{
      const {camera,renderer,scene,E,state}=audit,[x,y,z]=camera.position.toArray(),elev=E.level(x,z,y-1.68);
      renderer.render(scene,camera)
      return {img:renderer.domElement.toDataURL('image/jpeg',.925).split(',')[1],n,index:state.panoramaIndex,xyz:[x,y,z],yaw:state.yaw,pitch:state.pitch,blocked:!!E.contact(x,z,.52,1.63,elev),eye:y-elev}
    },n)
    const {img,...data}=result
    test.push(data);
    assert.equal(data.index,n);assert.deepEqual(data.xyz,v[n].xyz);assert.equal(v[n].pitch,data.pitch)
    let f='.work/vr'+n+'.jpg';fs.writeFileSync(f,Buffer.from(img,'base64'))
    tiles.push({input:await sharp(f).resize(400,225).toBuffer(),left:(n%4)*402,top:Math.floor(n/4)*227})
    if(n===1||n===4)await shot('vr-ui'+n)
 }
 fs.writeFileSync('.work/vr-qa.json',JSON.stringify(test,null,1))
 const blocked=test.filter((e,i)=>!v[i].high&&(e.eye<1.34||e.blocked)).map(t=>[t.n,v[t.n].name])
 console.log('Stations with low camera / blocked feet',blocked)
 assert.deepEqual(blocked,[],'Every pedestrian station must be clear at eye and foot level')
 await sharp({create:{width:1608,height:Math.ceil(test.length/4)*227,channels:3,background:'#112e29'}}).composite(tiles).jpeg({quality:91}).toFile('.work/vr-sheet.jpg')
 await page.click('#vrNext');assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),0)
 await page.click('#vrPrev');assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),v.length-1)
 await page.selectOption('#vrList','4')
 await page.mouse.move(613,363);await page.mouse.down();await page.mouse.move(794,315,{steps:4});await page.mouse.up()
 await page.mouse.wheel(0,-250);await page.waitForTimeout(160)
 let s=await page.evaluate(()=>audit.state)
 assert.notEqual(s.yaw,v[4].yaw);assert.ok(s.vrScale<1)
 await page.click('#vrReset');assert.equal(await page.evaluate(()=>audit.state.yaw),v[4].yaw)
 await page.keyboard.press('l');assert.equal(await page.evaluate(()=>audit.state.vista),0)
 assert.equal(await page.locator('#vrbar').isVisible(),false)
 await page.keyboard.press('k');await page.keyboard.press('Escape');assert.deepEqual(await player(),original)
 await page.setViewportSize({width:375,height:812});await shot('newPhone')
 await page.click('#vrOpen');await page.selectOption('#vrList','1');await shot('vr-phone')
 await page.click('#vrWalk')
 assert.equal(await page.evaluate(()=>audit.state.photo),false)
 assert.equal((await player())[2],v[1].xyz[2])
 await page.keyboard.press('k')
 await page.click('#vrExit')
 assert.equal(await page.evaluate(()=>audit.state.panoramaIndex),-1)
 assert.deepEqual(test.filter((item,i)=>item.eye<1.34||(!v[i].high&&item.blocked)),[])
 assert.deepEqual(issues,[]);assert.deepEqual(travelled,[])
 console.log('PASS: '+v.length+' panorama views, mouse drag and zoom, reset, mobile, photo, return, walk, no requests')
}finally{await browser.close()}
