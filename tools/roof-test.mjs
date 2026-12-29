import fs from 'node:fs'
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
const {page,browser,issues,load}=await start(1280,720)
try {
 await load('.work/qa.html'); await page.waitForFunction(()=>window.audit&&document.getElementById('loader').hidden)
 await page.keyboard.press('h')
 const report=await page.evaluate(()=>{
   const {weather,E,camera,renderer,scene,directory,life}=audit
   const {height}=weather.roofs
   const gaps=[],wet=[],tested=[],entry=[],rooms=[]
   let storm
   scene.traverse(o=>{if(o.isInstancedMesh&&o.material.uniforms?.rainy)storm=o})
   let mat=storm.matrixWorld.clone(),v=camera.position.clone()
   for(let code of [3,5]){
     weather.setOptions({condition:code,season:code===3?1:3,minutes:720,strength:.96})
     for(let q of directory){
       let y=q.yHint??E.level(q.x,q.z);const roof=height(q.x,q.z)
       if(roof<y+2.225)gaps.push([q.tag,q.name,q.x,q.z,roof,y])
       const p=E.entries.find(v=>v.id===q.building),theta=p.yaw,c=Math.cos(theta),s=Math.sin(theta)
       let ok=0,err=0
       if(!q.dining)for(let i=-.44;i<=.44;i+=.1)for(let j=.062;j<=.943;j+=.098){
          let x=p.x+c*i*p.width-s*j*p.depth,z=p.z-s*i*p.width-c*j*p.depth;
          if(E.contact(x,z,.26,1.79,y+.049))continue
          ok++
          if(height(x,z)<y+2.112)err++
       }
       if(err)entry.push([q.tag,err,ok])
       v.set(q.x,y+1.69,q.z)
       life.weatherShot(8.18,v,weather,false)
       let leak=0
       for(let i=0;i<storm.count;i++){
          storm.getMatrixAt(i,mat)
          let [x,Y,z]=mat.elements.slice(12,15)
          if(Math.hypot(x-v.x,z-v.z)<1.23&&Math.abs(Y-v.y)<1.623)leak++
       }
       if(leak)wet.push([q.tag,q.name,leak])
       if([7,38,117].includes(q.building))rooms.push([q.name,code,roof,y,leak])
       tested.push(q.name)
     }
   }
   return {tested:tested.length,rooms,gaps,wet,entry};
 })
 console.log(JSON.stringify(report))
 fs.writeFileSync('.work/roof-report.json',JSON.stringify(report))
 assert.deepEqual(issues,[]);assert.equal(report.tested,152);assert.deepEqual(report.gaps,[]);assert.deepEqual(report.wet,[]);assert.deepEqual(report.entry,[])
}finally{await browser.close()}

