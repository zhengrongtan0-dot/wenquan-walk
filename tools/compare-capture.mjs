// Draw a fixed set of frames for a browser without WebGL. No source photos.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {start} from './browser.mjs'
import {clockText,seasons,conditions} from '../src/climate.js'
const cache='.work/compare'
fs.mkdirSync(cache,{recursive:true})
const sites=[
 [0,'图书馆广场','按 R 回到图书馆。试试拖过树冠、花坛和三个小伙伴。'],
 [21,'二教后门','按 U 从二教出发。亭子在左侧，穿过秋千旁的平地，直走下台阶。'],
 [5,'致远亭','看树影怎样落到木廊上。游戏里搜“志远亭”也可以找到这里。'],
 [23,'若水溪','桥下的水道夹在两列台阶之间，往下到立行广场。'],
 [27,'13 号楼窗外','初雪时，坡脚能看到六七餐厅的附房。附房暂按一层建模。'],
 [32,'桃李山','从山上看整片教学区。按 L 可切换另外三处山上取景。']
]
const choices=[
 [0,810,0],[1,810,0],[2,810,0],[3,810,0],
 [1,366,0],[1,429,0],[1,1284,0],[1,1318,0],[1,1418,0],
 [1,810,1],[1,810,2],[1,810,3],[1,810,4],
 [3,1107,5,297],[3,1153,0,314],[3,1153,5,314]
].map(([season,minutes,condition,solarDay=0])=>({season,minutes,condition,solarDay,label:seasons[season]+' · '+clockText(minutes)+' '+conditions[condition]}))
const views=JSON.parse(fs.readFileSync('src/vistas.json','utf8'))
const {load,page,issues,browser}=await start(1536,864)
const store=[]
try{
 await page.context().setOffline(true)
 await load('.work/qa.html')
 await page.waitForFunction(()=>window.audit&&document.querySelector('#loader').hidden,null,{timeout:60000})
 await page.evaluate(()=>{const s=document.querySelector('#quality');s.value='fine';s.dispatchEvent(new Event('change'))})
 for(const [id,name,note] of sites){
   if(id===21)await page.keyboard.press('k')
   if(id)await page.selectOption('#vrList',String(id-1))
   const shots=await page.evaluate(({id,choices})=>{
     const {scene,camera,renderer,weather,p,tick,traffic}=audit
     const out=[]
     for(const c of choices){
       const {minutes,condition,season}=c
       weather.setOptions({season,condition,minutes,solarDay:c.solarDay,strength:condition===4?.71:.88,rate:0,cover:false,rotate:0})
       tick(.016)
       traffic.update(1.24,p,camera,id===21,false,weather.dark,weather)
       renderer.render(scene,camera)
       out.push({img:renderer.domElement.toDataURL('image/webp',.828).split(',')[1],xyz:camera.position.toArray(),q:camera.quaternion.toArray()})
     }
     return out
   },{id,choices})
   for(const [i,shot] of shots.entries()){
     if(id)assert.deepEqual(shot.xyz,views[id-1].xyz)
     assert.ok([...shot.xyz,...shot.q].every((n,k)=>Math.abs(n-[...shots[0].xyz,...shots[0].q][k])<.0001),name+' camera drift')
     const buf=Buffer.from(shot.img,'base64'),{width,height,format}=await sharp(buf).metadata()
     assert.equal(format,'webp')
     assert.equal(width,1536);assert.equal(height,864)
     fs.writeFileSync(cache+'/'+id+'_'+i+'.webp',buf)
   }
   console.log(name,shots.length,'frames')
   store.push({id,name,note})
 }
 assert.deepEqual(issues,[])
 fs.writeFileSync(cache+'/index.json',JSON.stringify({choices,store},null,2))
}finally{await browser.close()}
