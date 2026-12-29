import {start} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,issues,load}=await start(1500,861)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.getElementById('loader').hidden)
 const hands=await page.evaluate(()=>{
   const {E,weather}=audit
   const meshes=E.world.children.filter(m=>/^campus(Hour|Minute)_/.test(m.name))
   let report=[]
   for(let minutes of [0,68,297,417.83,647,710,720,916,1241,1439]){
     weather.setOptions({minutes})
     let err=0,count=0
     for(let m of meshes)for(let i=0;i<m.count;i++){
        const a=m.instanceMatrix.array,d=Math.floor(minutes*6)/6*2*Math.PI/(m.name.includes('Hour')?720:60)
        err=Math.max(err,Math.hypot(Math.sin(d)+a[i*16+1],Math.cos(d)-a[i*16+5]));count++
     }
     report.push({minutes,err,count})
   }
   return report
 })
 assert.ok(hands.every(r=>r.count===8&&r.err<1e-6))
 await page.evaluate(()=>{audit.weather.setOptions({season:3,minutes:894,condition:0,cover:true});audit.place(0,91,0)})
 await page.keyboard.down('w')
 const result=await page.evaluate(()=>{
    const {camera,renderer,scene,p,party,E,weather}=audit
    for(let j=0;j<41;j++)audit.tick(.058)
    let prints=scene.getObjectByName('Snow tracks')
    camera.position.set(p.x,p.y+4.48,p.z+4.75)
    camera.lookAt(p.x,p.y+.12,p.z+1.441);camera.fov=63;camera.updateProjectionMatrix()
    weather.update(audit.dt,camera,p);E.cull(camera)
    renderer.render(scene,camera)
    return [renderer.domElement.toDataURL('image/jpeg',.979).split(',')[1],prints.children.map(v=>v.count),p.toArray()]
 })
 await page.keyboard.up('w')
 fs.writeFileSync('.work/snow-traces.jpg',Buffer.from(result[0],'base64'))
 console.log(hands.length*8,'clock angle checks',result.slice(1))
 assert.ok(result[1].every(n=>n>=3))
 let cleared=await page.evaluate(()=>{audit.weather.setOptions({cover:false});audit.tick(.04);return audit.scene.getObjectByName('Snow tracks').children.map(k=>k.count)})
 assert.deepEqual(cleared,[0,0,0])
 assert.deepEqual(issues,[])
}finally{await browser.close()}
