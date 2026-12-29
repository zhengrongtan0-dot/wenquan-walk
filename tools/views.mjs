import {start} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
const {page,browser,load,issues}=await start(1280,800)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:55000})
 let results=await page.evaluate(()=>{
   let {E,nav,p,stops}=audit,counts={points:0,triangles:0,doors:0,entries:E.entries.length,plans:E.plans.length,trees:E.trees.length},blocked=[];
   for(let m of E.world.children){
     const g=m.geometry,n=m.isInstancedMesh?m.count:1;
     if(!g)continue;counts.points+=g.attributes.position.count*n;counts.triangles+=(g.index?g.index.count:g.attributes.position.count)*n/3
   }
   const check=(x,z,r=.42)=>E.contact(x,z,r,1.54,E.level(x,z))?.b;
   for(let st of stops){
     for(let [u,v] of [[st.x,st.z],[st.tx,st.tz]])if(check(u,v))blocked.push([st.name,u,v,check(u,v)]);
   }
   for(let b of E.entries){
     let ok=true;
     for(let j=-2;j<4;j+=.1){
       let x=b.x+j*Math.sin(b.yaw),z=b.z+j*Math.cos(b.yaw);
       let hit=check(x,z);
       if(hit){blocked.push([b.name,x,z,hit]);ok=false;break}
     }
     if(ok)counts.doors++;
   }
   return {counts,blocked}
 })
 console.log(results.counts,JSON.stringify(results.blocked))
 fs.writeFileSync('.work/views.json',JSON.stringify(results,null,2))
 const thumbs=[]
 const size=await page.evaluate(()=>audit.stops.length);
 for(let i=0;i<size;i++){
   await page.evaluate(i=>{
      audit.warp(i);audit.weather.set(i===22?3:i===1||i===6?1:0);document.getElementById('toast').hidden=true;
   },i)
   await page.waitForTimeout(145)
   const buf=await page.screenshot({type:'jpeg',quality:90});fs.writeFileSync('.work/scene'+i+'.jpg',buf)
   thumbs.push({input:await sharp(buf).resize(400,250).png().toBuffer(),top:Math.floor(i/4)*250,left:i%4*400})
 }
 await sharp({create:{width:1600,height:Math.ceil(size/4)*250,channels:3,background:'#fff'}}).composite(thumbs).jpeg({quality:93}).toFile('.work/locations.jpg')
} finally {console.log('issues',issues);await browser.close()}
