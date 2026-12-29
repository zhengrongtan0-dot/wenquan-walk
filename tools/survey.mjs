import {start} from './browser.mjs'
import fs from 'node:fs'
const {page,browser,load,issues}=await start(1000,720)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,undefined,{timeout:35000})
 await page.keyboard.press('m')
 let data=await page.evaluate(()=>{
    let {E,nav,stops,p}=audit;
    function inside(x,z,pg){
      let c=false;for(let i=0,j=pg.length-1;i<pg.length;j=i++){
       let [a,b]=pg[i],[u,v]=pg[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c
      }
      return c
    }
    function check(x,z){
        let y=E.level(x,z);
        return [x.toFixed(1),z.toFixed(1),y.toFixed(1),E.plans.find(b=>b.points&&inside(x,z,b.points))?.id??'',E.contact(x,z,.61,1.67,y)?.b.type??'']
    }
    let spawns=[],failures=[],legs=[],transit=[],doors=[];
    for(let b of stops){
      let {x,z,tx,tz,yaw}=b,dx=Math.sin(yaw),dz=-Math.cos(yaw);
      let approach=nav.lineClear(x,z,tx,tz);
      let route=nav.plan(x,z,tx,tz);
      spawns.push([b.id,b.name,...check(x,z),...check(tx,tz),...check(x-dx*4.77,z-dz*4.77),approach?'直行':route?'绕行':'不可达']);
      if(!route)failures.push(b.name);
    }
    for(let d of E.entries){
       let u=Math.sin(d.yaw),v=Math.cos(d.yaw),{x,z}=d;
       let valid=nav.lineClear(x+u*4,z+v*4,x-u*2,z-v*2);
       doors.push([d.id??7,d.name,x.toFixed(2),z.toFixed(2),Math.round(d.yaw*57.3),valid,...check(x+u*12,z+v*12)])
    }
    for(let i of [0,25,17,1,16]){
      const a=stops[i];
      let list=i===0||i===25?stops:[stops[0],stops[25],stops[16],stops[17],stops[11],stops[12],stops[1]];
      for(let b of list){
         let t=performance.now(),path=nav.plan(a.x,a.z,b.tx,b.tz);
         let ok=path?.every((q,j)=>!j||nav.lineClear(...path[j-1],...q));
         legs.push([i,b.id,path?.length||0,Math.round(performance.now()-t),ok||false]);
         if(!ok)transit.push(legs.at(-1))
      }
    }
    return {spawns,failures,doors,legs,transit}
 })
 console.log(data.spawns.map(a=>a.join(' ')).join('\n'),data.failures,data.transit)
 fs.writeFileSync('.work/survey.json',JSON.stringify(data,null,2))
} finally {console.log(issues);await browser.close()}
