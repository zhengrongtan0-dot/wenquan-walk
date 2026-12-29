// Compare each rendered entrance with the same door in a north-up plan.
// The bearing, building outline and preferred view all come from the game.
import {start} from './browser.mjs'
import {mainDoors} from '../src/door-plan.js'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const {entries,site}=read('.work/geometry.json')
const {recut,extra}=read('src/places.json')
const shapes={...read('src/layout.json').P,...recut,...extra}
const shots=read('src/vistas.json')
const paths=[
 [4,'行远楼','第一段长阶上来，往左看。'],
 [5,'行知楼','从停车平台向右走，正对拱窗。'],
 [8,'四教 · 笃学楼','在馆前广场左转，沿步道往西走。'],
 [9,'生科实验楼','沿东侧车道向北，左转进内院。'],
 [39,'一教 · 正学楼','从胡杨大道走进两翼之间的凹廊。'],
 [19,'行政楼','从胡杨大道向东，走过门前柱廊。']
]
function plan({id,x,z,yaw}){
 const P=shapes[id],sx=P.map(t=>t[0]),sz=P.map(t=>t[1])
 const lo=Math.min(...sx),hi=Math.max(...sx),nt=Math.min(...sz),st=Math.max(...sz)
 const k=Math.min(151/(hi-lo),148/(st-nt)),xy=(u,v)=>[(u-(hi+lo)/2)*k+123,(v-(nt+st)/2)*k+105]
 const f=xy(x,z),dir=[Math.sin(yaw),Math.cos(yaw)]
 const point=t=>[f[0]+t*dir[0],f[1]+t*dir[1]]
 return '<svg width="246" height="211" viewBox="0 0 246 211" aria-label="主门位置">'+
  '<path d="M0,105H246 M123,0V211" stroke="#d8e2d9" stroke-dasharray="3,5"/>'+
  '<polygon points="'+P.map(p=>xy(...p).join(',')).join(' ')+'" fill="#c7d8cb" stroke="#37644f" stroke-width="2" stroke-linejoin="round"/>'+
  '<g transform="translate('+point(0).join(' ')+')rotate('+Math.atan2(dir[1],dir[0])*180/Math.PI+')">'+
  '<path d="M0,0H32 M22,-9L32,0L22,9" fill="none" stroke="white" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<path d="M0,0H32 M22,-9L32,0L22,9" fill="none" stroke="#c34c29" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<circle r="7.1" stroke="white" stroke-width="2.6" fill="#c34c29"/></g></svg>'
}
function row([id,label,note]){
 const b=entries.find(e=>e.id===id),stop=site.find(s=>s.target===id)
 const no=shots.findIndex(q=>q.stop===stop.id&&!q.building)
 assert(no>=0&&b.valid)
 const side=mainDoors[id].side
 assert(Math.sin(b.yaw)*(side==='东'?1:-1)>.98)
 const data=readFileSync('.work/vr'+no+'.jpg').toString('base64')
 return '<section><img src="data:image/jpeg;base64,'+data+'"><div><small>机位　'+String(no+1).padStart(2,'0')+
 '</small><h2>'+label+'</h2><b>主门朝'+side+'</b><p>'+note+'</p></div>'+plan(b)+'</section>'
}
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:#f8f6ee;color:#143e32;font-family:"Microsoft YaHei",sans-serif}main{width:1160px;margin:auto;padding:43px 48px 30px}
header,footer{display:flex;justify-content:space-between;align-items:center}header{border-bottom:3px solid #1c5140;padding:0 0 24px}
h1{font-size:45px;letter-spacing:2px;margin:6px 0}h2{font-size:32px;margin:14px 0 10px;font-weight:650}
aside{align-self:end;text-align:right;color:#4c6056;font-size:20px;line-height:1.72}strong{font-size:21px;letter-spacing:3px;font-weight:600;color:#446856}
section{display:grid;grid-template-columns:432px 312px 246px;gap:37px;align-items:center;padding:21px 0;border-bottom:1px solid #b9ccbc}
img{width:432px;height:243px}small{font-size:19px;font-weight:600;color:#1e6250;letter-spacing:1px}
b{color:#ac421e;font-size:25px}p{font-size:20px;line-height:1.58;margin:13px 0 0;color:#39594c}
svg{display:block}footer{padding-top:22px;font-size:18px;color:#486356}em{font-style:normal;font-size:24px;color:#204b3c}
</style><main><header><div><strong>新疆师范大学　温泉校区</strong><h1>六栋楼的主门</h1></div><aside><em>↑ 北　　左西　右东</em><br>橙色箭头从门内指向门外</aside></header>
${paths.map(row).join('')}
<footer><span>奶蛙漫游　 /　按 Z 输入机位编号查看楼前景色</span><span>模型示意　·　各楼比例独立</span></footer></main></html>`
const {page,browser,issues}=await start(1160,1620,{deviceScaleFactor:1.5})
try{
 await page.context().setOffline(true)
 await page.setContent(html)
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 assert.equal(await page.locator('section').count(),6)
 mkdirSync('预览',{recursive:true})
 await page.locator('main').screenshot({path:'预览/六栋楼的主门.jpg',type:'jpeg',quality:95})
 assert.deepEqual(issues,[])
}finally{await browser.close()}
