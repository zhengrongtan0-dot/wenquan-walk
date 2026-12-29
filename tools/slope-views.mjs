import fs from 'node:fs'
import sharp from 'sharp'
import {start} from './browser.mjs'
import {at,stepAt,local,stair,interval,data,nodes} from '../src/survey-frame.js'
const {page,browser,load,issues}=await start(1200,750)
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.getElementById('loader').hidden,undefined,{timeout:45000})
 let v=await page.evaluate(({nodes,points})=>{
    let {E,nav,stops,p}=audit;
    const drift=nodes.map(([x,y,z,id])=>[id,Math.abs(E.level(x,z)-.055-y)]).sort((a,b)=>b[1]-a[1])
    let steps=[],errors=[],old=0;
    for(let [j,[x,z]] of points.entries()){
        let y=E.level(x,z);if(!(j%50))steps.push(+y.toFixed(2));
        if(j&&Math.abs(y-old)>.36||E.contact(x,z,.41,1.55,y))errors.push([j,x,z,y,old])
        old=y
    }
    return {drift:drift.slice(0,4),steps,errors:errors.slice(0,5),can:nav.lineClear(...points[0],...points.at(-1)),star:stops[23],traffic:audit.traffic.count}
 },{nodes,points:Array.from({length:741},(_,j)=>stepAt(stair.x,stair.start-.5+j*.1))})
 console.log(v);fs.writeFileSync('.work/drift.json',JSON.stringify(v,null,2))
 const shots=[
   [[-23,79],[-23,152],.28],
   [[-23,151],[-23,80],-.16],
   [[-23,92],[14,122],.165],
   [[-11,98],[18,118],.093],
   [[14,115],[19.8,120.6],.114],
   [[39,141],[1,95],-.059],
   [[0,0],[0,0],0,10],
   [[0,0],[0,0],0,23]
 ]
 const images=[]
 for(let [j,[[u,v],[du,dv],p,id]] of shots.entries()){
    const [x,z]=(u===-23?stepAt:at)(u,v),[a,b]=(du===-23?stepAt:at)(du,dv);
    await page.evaluate(([x,z,a,b,id,pitch])=>{
       if(id!=null)audit.warp(id);
       else{audit.warp(0);audit.place(x,z,Math.atan2(a-x,z-b));audit.setPitch?.(pitch)}
       document.getElementById('toast').hidden=true
    },[x,z,a,b,id,p])
    await page.waitForTimeout(184)
    const img=await page.screenshot({type:'jpeg',quality:90})
    fs.writeFileSync('.work/slope'+j+'.jpg',img)
    images.push({input:await sharp(img).resize(456,285).png().toBuffer(),left:j%2*456,top:Math.floor(j/2)*285})
 }
 await sharp({create:{width:912,height:1140,channels:3,background:'#fff'}}).composite(images).jpeg({quality:91}).toFile('.work/slopeViews.jpg')
}finally{console.log(issues);await browser.close()}
