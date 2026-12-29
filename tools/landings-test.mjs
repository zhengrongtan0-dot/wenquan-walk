import {start} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const views=JSON.parse(fs.readFileSync('src/vistas.json','utf8'))
const {page,browser,load,issues}=await start(1040,680)
try{
  await page.context().setOffline(true)
  await load('.work/qa.html')
  await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:70000})
  await page.keyboard.press('k')
  await page.keyboard.press('Escape')
  const rows=await page.evaluate(vs=>{
    let {p,E,weather,stops}=window.audit
    const rows=[],get=id=>document.getElementById(id)
    const cfg={season:0,minutes:711,condition:4,strength:.6,cover:false,rate:0,rotate:0}
    weather.setOptions(cfg)
    for(let j=0;j<2;j++){
      get('skyPin').checked=!!j
      get('skyPin').dispatchEvent(new Event('change'))
      for(let [i,v] of vs.entries()){
        const el=get('vrList')
        el.value=String(i);el.dispatchEvent(new Event('change'))
        const panorama=(audit.state.panoramaIndex===i&&audit.state.mode===2)
        const pinned=()=>Object.keys(cfg).every(k=>weather.cfg[k]===cfg[k])
        const carry=!j||pinned()
        get('vrWalk').click()
        const b=stops[v.stop]
        const {photo,mode,onGround}=audit.state
        const x=v.high?b.x:v.xyz[0],z=v.high?b.z:v.xyz[2],h=v.high?b.yHint:v.xyz[1]-1.66
        const y=E.level(x,z,h)
        const distance=Math.hypot(x-p.x,z-p.z,y-p.y)
        const clear=!E.contact(p.x,p.z,.4,1.5,p.y)
        let exits=0
        for(let dir=0;dir<24;dir++){
           let a=dir*Math.PI/12
           const dx=p.x+.55*Math.cos(a),dz=p.z+.55*Math.sin(a),dy=E.level(dx,dz,p.y)
           if(Math.abs(dy-p.y)<.49&&!E.contact(dx,dz,.4,1.5,dy))exits++
        }
        rows.push({view:i+1,name:v.name,pin:j,ok:panorama&&clear&&carry&&pinned()&&!photo&&!mode&&onGround&&exits>0&&distance<.002,y:p.y,distance,clear,exits,carry,restored:pinned()})
      }
    }
    return rows
  },views)
  fs.writeFileSync('.work/landings.json',JSON.stringify(rows,null,2))
  const failed=rows.filter(o=>!o.ok)
  console.log('Tests',rows.length,'failed',failed.length,'first issues',JSON.stringify(failed.slice(0,3)))
  assert.equal(rows.length,views.length*2);assert.equal(failed.length,0);assert.deepEqual(issues,[])
  console.log('PASS',views.length,'views, including',views.filter(v=>v.high).length,'nearby ground locations, cleared + restored in both weather modes')
}finally{await browser.close()}
