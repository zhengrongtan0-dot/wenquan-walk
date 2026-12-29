import {start} from './browser.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,issues}=await start(960,600)
try{
 const js=(await build({stdin:{contents:`
 import * as T from 'three'
 import {makeCampus,stops} from './src/campus.js'
 import {navigation} from './src/path.js'
 import {walkingScript} from './src/trails.js'
 const {E}=makeCampus(new T.Scene())
 window.world={E,nav:navigation(E),stops,walkingScript}
 `,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})).outputFiles[0].text
 await page.addScriptTag({content:js})
 if(issues.length)throw Error(issues.join(' '))
 const result=await page.evaluate(()=>{
    const {E,nav,stops,walkingScript}=world
    const lines=[],fail=[]
    let maxJump=0
    for(let k of [7,8,9]){
       const {id,start,path,stages,name}=walkingScript(k)
       const list=[],r=(v)=>Math.round(v*1000)/1000
       let d=0,time=0
       const add=(x,z,label)=>list.push([r(d),r(x),r(z),r(E.level(x,z)-.055),label])
       add(...start,name)
       for(let i=0;i<path.length;i++){
          let [x,z]=i===0?start:path[i-1],[u,v]=path[i]
          const len=Math.hypot(x-u,z-v),n=Math.ceil(len/.21)
          let prev=E.level(x,z),mark=false
          for(let j=1;j<=n;j++){
            let a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=E.level(a,b)
            const hit=E.contact(a,b,.465,1.6,y)
            maxJump=Math.max(maxJump,Math.abs(y-prev))
            if(!mark&&(hit||Math.abs(y-prev)>.375)){
               fail.push([k,stages[i].label,[x,z],[u,v],r(a),r(b),r(y),hit?.b?.type||r(y-prev),nav.plan(x,z,u,v)?.slice(0,6)])
               mark=true
            }
            prev=y;d+=len/n
            if(j%5===0||j===n)add(a,b,stages[i].label)
          }
          if(!mark&&!nav.lineClear(x,z,u,v))fail.push([k,i,'nav',[x,z],[u,v]])
          time+=len/stages[i].pace+stages[i].hold
       }
       if(Math.hypot(path.at(-1)[0]-stops[id].tx,path.at(-1)[1]-stops[id].tz)>.25)fail.push([k,'end'])
       lines.push({k,id,name,metres:r(d),seconds:r(time),list})
    }
    return {lines,maxJump,fail}
 })
 fs.writeFileSync('.work/trail-profiles.json',JSON.stringify(result))
 console.log(JSON.stringify({paths:result.lines.map(({k,metres,seconds})=>[k,metres,seconds]),maxJump:result.maxJump,fail:result.fail}))
 assert.equal(result.fail.length,0)
}finally{await browser.close()}
