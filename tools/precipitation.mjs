import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,issues,load}=await start(1280,720)
const suffix=process.argv[2]||'after'
try{
 await load('.work/qa.html');await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden)
 await page.keyboard.press('h')
 const rows=await page.evaluate(()=>{
  let {scene,camera,weather,renderer,tick,warp,life}=audit;
  const fx=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.material?.uniforms?.rainy)fx.push(o)})
  const obj=fx[0],c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),list=[]
  c.width=1280;c.height=720
  function read(visible){
    obj.visible=visible;renderer.render(scene,camera)
    ctx.drawImage(renderer.domElement,0,0,c.width,c.height)
    return ctx.getImageData(0,0,c.width,c.height).data
  }
  for(let [id,typ] of [[0,3],[0,5],[5,3],[5,5],[16,3]]){
    warp(id);weather.setOptions({condition:typ,season:typ===3?1:3,strength:.93,minutes:780});tick(.05)
    const a=read(false),b=read(true);let n=0,below=0,peak=0,gain=0
    for(let i=0;i<a.length;i+=4){
       let d=Math.abs(b[i]-a[i])+Math.abs(b[i+1]-a[i+1])+Math.abs(b[i+2]-a[i+2])
       if(d>6){n++;if(i>a.length*.56)below++;peak=Math.max(d,peak);gain+=d}
    }
    list.push({id,typ,n,below,peak,avg:Math.round(gain/n),instances:obj.count,shot:c.toDataURL('image/jpeg',.95).split(',')[1]})
  }
  return list
 })
 for(let r of rows){
  fs.writeFileSync('.work/'+suffix+'-rain-'+r.id+'-'+r.typ+'.jpg',Buffer.from(r.shot,'base64'));delete r.shot
  console.log(JSON.stringify(r))
 }
 fs.writeFileSync('.work/'+suffix+'-rain.json',JSON.stringify(rows))
 assert.deepEqual(issues,[])
 if(suffix!=='baseline')assert.ok(rows.every(q=>q.n>450&&q.below>50))
}finally{await browser.close()}

