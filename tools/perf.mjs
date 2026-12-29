import {start} from './browser.mjs'
import fs from 'node:fs'
const {page,browser,issues,load}=await start(1440,900)
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.getElementById('loader').hidden,null,{timeout:60000})
 let report=await page.evaluate(async()=>{
  const {renderer:r,E,camera,weather}=audit;const gl=r.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
  const list=[],wait=()=>new Promise(r=>requestAnimationFrame(r))
  for(let [id,s,w] of [[0,1,0],[5,3,5],[0,2,3],[51,1,1],[45,3,0],[27,0,0],[10,1,0],[-1,1,0]]){
    if(id>=0)audit.warp(id)
    else document.querySelector('#vrOpen').click()
    weather.setOptions({season:s,condition:w})
    audit.tick(.051)
    for(let j=0;j<10;j++)await wait();
    const times=[]
    let prev=performance.now();
    for(let j=0;j<36;j++){await wait();let n=performance.now();times.push(n-prev);prev=n}
    const avg=times.reduce((n,x)=>n+x)/times.length,p95=times.sort((a,b)=>a-b)[33]
    list.push({id,s,w,avg:+avg.toFixed(1),p95:+p95.toFixed(1),avgFPS:Math.round(1000/avg),calls:r.info.render.calls,faces:r.info.render.triangles,res:[r.domElement.width,r.domElement.height]})
  }
  const info={...r.info.memory,lights:E.lights.length,sprigs:E.meadow,objects:E.world.children.length};
  return {startup:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),list,info}
 })
 console.log(JSON.stringify({issues,report})); fs.writeFileSync(process.argv[2]||'.work/perf.json',JSON.stringify(report,null,1))
}finally{await browser.close()}
