// Geometry shared by the verification page and the optional orthogonal GIS layer.
// Run after geometry-check.mjs --all. Source polygons and registered layers stay intact.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sites,sourceSites} from '../src/sites.js'
import layout from '../src/layout.json' with {type:'json'}
import places from '../src/places.json' with {type:'json'}
import {alignRoads} from '../src/survey-frame.js'
import {libraryFootprint} from '../src/library.js'
import {activityOutline} from '../src/hall-plan.js'
import {roadSpan} from '../src/road-span.js'
import {deck} from '../src/levels.js'
import {groundBase} from '../src/land.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const {entries,plans}=read('.work/geometry.json'),stats=read('地图资料/楼宇取边记录.json')
const {origin,axisRight:R,axisGate:G}=read('地图资料/坐标转换.json')
const EN=([x,z])=>origin.map((v,i)=>v+x*R[i]+(z+19)*G[i])
// The 2D polar factor of a frame with negative determinant. It bisects the
// discrepancy between the two axes. Use a different origin for every block
// so the centroid stays at its surveyed-map conversion; preserve lengths.
const yaw=Math.atan2(R[1]+G[0],R[0]-G[1]),c=Math.cos(yaw),s=Math.sin(yaw)
const spin=([x,z])=>{
 const [E,N]=EN([x,z])
 return ([a,b])=>[E+c*(a-x)+s*(b-z),N+s*(a-x)-c*(b-z)]
}
const edges=p=>p.map(([x,z],i)=>[x,z,...p[(i+1)%p.length]])
const dimensions=p=>{
 let a=0,x=0,z=0
 const [a0,b0]=p[0]
 for(const [u,v,r,t] of edges(p.map(([i,j])=>[i-a0,j-b0]))){
    const cross=u*t-r*v
    a+=cross;x+=(u+r)*cross;z+=(v+t)*cross
 }
 assert(Math.abs(a)>1)
 return {area:Math.abs(a/2),center:[a0+x/(3*a),b0+z/(3*a)]}
}
const err90=p=>Math.max(...edges(p).map(([x,z,u,v],i)=>{
 const [m,n]=p[(i+2)%p.length],a=u-x,b=v-z,d=m-u,e=n-v
 return Math.asin(Math.min(1,Math.abs(a*d+b*e)/(Math.hypot(a,b)*Math.hypot(d,e))))*180/Math.PI
}))
const r=n=>+n.toFixed(4),record=[]
const flabel={manual:'矩形复核',strip:'沿边拟合',wings:'保留翼楼',angled:'保留斜边',kept:'沿用原形'}
const tag=id=>(id>=100?'S':'B')+String(id).padStart(3,'0')
for(const p of plans.filter(p=>p.id).sort((a,b)=>a.id-b.id)){
 const id=p.id,entry=entries.find(d=>d.id===id)
 const special=id===7?libraryFootprint():id===108?activityOutline():null
 const v=special??sites[id],old=special??sourceSites[id],foot=dimensions(v),orig=dimensions(old)
 const {mode='kept',edges:support=[]}=stats[id]??{}
 const rect=err90(v)<.01,changed=mode!=='kept'
 const shape=rect?(v.length===4?'矩形':'正交组合'):'特殊轮廓'
 const face=['南','东','北','西'][((Math.round(entry.yaw*2/Math.PI)%4)+4)%4]
 const nf=spin(foot.center),door=[entry.x,entry.z]
 const uv=v.map(nf),reg=v.map(EN)
 const height=groundBase(...foot.center)
 if(changed&&mode!=='angled')assert(rect,'unexpected skew '+id)
 assert(Math.hypot(...dimensions(uv).center.map((a,i)=>a-EN(foot.center)[i]))<.000001,'centroid '+id)
 assert(Math.abs(err90(uv)-err90(v))<.0001)
 const area=r(foot.area)
 record.push({id,code:tag(id),name:p.name,alias:places.aliases[id]??'',mode,method:flabel[mode],shape,changed,
    edges:support.length?support.reduce((x,y)=>x+y):null,area,priorArea:r(orig.area),
    shift:r(Math.hypot(...foot.center.map((x,i)=>x-orig.center[i]))),face,base:r(height),above:r(height-deck.track),
    dev:rect?r(err90(uv)):null,angleBefore:r(err90(old)),v,old,door,uv,reg,prior:old.map(EN),pt:nf(door)})
}
assert.equal(record.length,75)
const roads=Object.entries(alignRoads(layout.R)).map(([id,v])=>({id:+id,v,uv:v.map(EN),widths:v.slice(1).map((_,i)=>roadSpan(+id,i+1,v.length))}))
const packageData={yaw:yaw*180/Math.PI,record,roads,boundary:layout.P[1],track:places.track}
fs.writeFileSync('.work/orthogonal.json',JSON.stringify(packageData))
const headers=['模型号','楼名','别名','取边方式','当前类型','调整前顶点','调整后顶点','原模型面积_m2','新模型面积_m2','形心移动_m','识别边数_共4边','新正交角最大误差_度','入口朝向_校区轴','地面相对操场_m_估计','说明']
const rows=record.map(q=>[q.code,q.name,q.alias,q.method,q.shape,q.old.length,q.v.length,q.priorArea,q.area,q.shift,q.edges,q.dev,q.face,q.above,
  q.edges===1?'一条边有影像支持，其余依赖几何约束，优先复核':(q.changed?'校内底图配准及场景约束，非实测':'旧模型控制轮廓，未重新定边')])
fs.writeFileSync('地图资料/楼宇规整对照.csv','\ufeff'+[headers,...rows].map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
for(let changed of [true,false]){
 const a=record.filter(q=>q.changed===changed)
 console.log(changed?'Re-traced':'Preserved',a.length,Object.fromEntries(['矩形','正交组合','特殊轮廓'].map(k=>[k,a.filter(q=>q.shape===k).length])))
}
console.log('roads',roads.length,'angle',r(packageData.yaw),'highest centroid displacement',record.sort((a,b)=>b.shift-a.shift).slice(0,5).map(v=>[v.code,v.shift]))
