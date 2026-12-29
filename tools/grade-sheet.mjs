// Run after profile-survey and changes --capture. Use only the two rendered editions.
import fs from 'node:fs'
import {start} from './browser.mjs'
import assert from 'node:assert/strict'
const record=JSON.parse(fs.readFileSync('.work/survey-profile.json','utf8'))
const n=record.cross.reduce((s,q)=>s+q.n,0)
const high=(100*Math.max(...record.cross.map(q=>q.max))).toFixed(1)
const exterior=(100*Math.max(...record.outward.slice(2,8))).toFixed(1)
const cases=[
 ['rim7','致远亭旁的草坡','沿坡脚一侧的实测边界向外 1 米，最大高差约 '+exterior+' 厘米。'],
 ['v86b','从坡脚回望长梯','长梯顺着实测边界两端的连线布置。'+n.toLocaleString('en-US')+' 个横断面中，踏面与边界最多相差 '+high+' 厘米。'],
 ['rise','图书馆中轴长阶','两段长阶各从 18 级增至 24 级，总高差由 5.76 米增至 7.68 米。中间保留停车平台。']
]
const root='.work/refine/'
function photo(id,old){
 const dir=old?'rimold':fs.existsSync(root+'current/'+id+'.jpg')?'current':'after'
 return '<figure><img src="data:image/jpeg;base64,'+fs.readFileSync(root+dir+'/'+id+'.jpg').toString('base64')+'"><b>'+(old?'调整前':'调整后')+'</b></figure>'
}
const html=`<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><style>
*{box-sizing:border-box;margin:0}body{font:23px/1.5 "Microsoft YaHei",sans-serif;color:#10483e;background:#f6f5ee}
main{width:1600px;padding:46px 52px 40px}header,h2,footer{display:flex;align-items:center}
header,footer{justify-content:space-between}
h1{font-size:58px;letter-spacing:2px;line-height:1.2}h2{font-size:31px;gap:22px;margin:34px 0 14px}
h2 span,small{font-size:22px;font-weight:500;color:#506863;letter-spacing:.3px}
header>div{text-align:right;font-size:24px}header small{display:block;font-size:20px}
i{font:700 24px Arial;color:#b87828}section{display:flex;gap:16px}
figure{width:740px;position:relative;overflow:hidden;border-radius:10px}
img{width:100%;display:block;aspect-ratio:16/9}
b{position:absolute;top:15px;left:15px;border-radius:6px;background:#172e32db;color:#fff;letter-spacing:2px;font-size:20px;padding:5px 16px}figure+figure b{background:#075b47f0}
footer{margin-top:31px;padding-top:18px;font-size:19px;border-top:1px solid #b6cac2;color:#405e53}footer strong{font-weight:600;color:#115643}
</style><main><header><h1>草坡与长阶</h1><div>新疆师范大学  ·  温泉校区<small>奶蛙漫游　/　同机位对照</small></div></header>
${cases.map(([id,name,text],i)=>'<h2><i>0'+(i+1)+'</i>'+name+'<span>'+text+'</span></h2><section>'+photo(id,true)+photo(id,false)+'</section>').join('')}
<footer><div>两列均为游戏实景。草坡保留 106 个实测点和 195 个三角面，周边高程和踏步数为模型估算。</div><strong>按 Z 选 85–88 查看</strong></footer></main></html>`
const {page,browser,issues}=await start(1600,1880)
try{
 await page.context().setOffline(true)
 await page.setContent(html)
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 assert.equal(await page.locator('img').count(),6)
 assert.ok(await page.evaluate(()=>[...document.querySelectorAll('h2')].every(t=>t.clientHeight<60)))
 fs.mkdirSync('预览',{recursive:true})
 await page.locator('main').screenshot({path:'预览/草坡与长阶.jpg',type:'jpeg',quality:95})
 assert.deepEqual(issues,[])
}finally{await browser.close()}
