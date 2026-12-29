import {activityOutline} from '../src/hall-plan.js'
import {gardenRoute} from '../src/dining-plan.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const input=JSON.parse(fs.readFileSync('.work/second-aligned.json','utf8'))
const places=JSON.parse(fs.readFileSync('src/places.json','utf8'))
const src={
  105:['宿舍楼',10,'用地名称暂依土地利用图，轮廓参照第二份矢量。分类与作业图层有分歧'],
  106:['食堂',1,'食堂与宿舍、家属院重复面只选食堂'],
  107:['室外运动场',0,'按用地图和球场点位估放，保留两片排球场'],
  108:['大学生活动中心',0,'依据第二份矢量轮廓修订活动中心及弯道，北侧弧面参照近照和全景拟合'],
  110:['宿舍楼',23,'西区新识别的宿舍地块，楼号待核'],
  111:['宿舍楼',8,'北苑宿舍补翼，实际归属待核'],
  112:['宿舍楼',5,'北苑宿舍补翼，实际归属待核'],
  113:['宿舍楼',4,'北苑宿舍补翼，实际归属待核'],
  114:['家属院',20,'家属区南侧，比第一份矢量多一幢']
}
for(const [id,[k,j]] of Object.entries(src)){
   places.extra[id]=id==107?[[174,-227],[203,-227],[203,-185],[174,-185]]:input[k][j].map(q=>q.map(n=>+n.toFixed(2)))
}
places.extra[108]=activityOutline()
places.uses={...places.uses,110:'西区公寓',111:'北苑西侧公寓',112:'北苑东侧公寓北翼',113:'北苑东侧公寓南翼',114:'家属区南楼'}
// Split the two joined wings only in the modeled layer. The primary FID 40 remains intact.
const raw40=JSON.parse(fs.readFileSync('src/layout.json','utf8')).P[40]
places.recut={40:raw40.slice(1,9)}
places.extra[115]=[raw40[0],raw40[1],...raw40.slice(8)]
places.uses={...places.uses,9:'生科实验楼',40:'文科3号楼',108:'大学生活动中心',115:'文科2号楼'}
places.aliases={...places.aliases,4:'实训楼',9:'生物实验楼',21:'文宗楼',40:'文源楼',41:'文泽楼',102:'文津楼',103:'文溯楼',115:'文汇楼'}
// Names visible in the tour. The placement and orientation of these signs are scenic choices.
places.streetSigns=[
 ['胡杨大道',-7.09,509,0],['树人大道',32.54,219.76,1.57],['秀松路',74.89,-62.64,1.57],
 ['重远路',-222.34,-281.64,.51],['国桢路',347.77,-131.22,0]
]
places.track=[279,-177]
places.courts=[['basket',124.5,-208,66,32],['basket',132.5,-160,50,64],['basket',149.4,-112,17,32],['lixing',222,74,48,74],['volley',330.5,293,52,40],['volley',188.5,-165.8,26,26],['football',330.5,342,52,56],['badminton',342.2,398,28,50]]
places.sources=src
places.sportPoints=[]
for(let [layer,t] of [['排球场','volley'],['篮球场地','basket'],['羽毛球场','badminton']])input[layer].forEach(([[u,v]],k)=>{
   let w,d,x,z;
   if(t==='basket'){
       x=100+Math.round((u-100)/16.25)*16.25;z=-208+Math.round((v+208)/32)*32
       if(z===-112)x=149.4;
       w=16.15;d=31.73
   }else if(t==='volley'){
       if(k>=12){x=188.5;z=k===12?-172.3:-159.3;w=21.54;d=12.38}
       else{x=313.85+k%3*16.65;z=278.75+Math.floor(k/3)*9.5;w=16.5;d=9.35}
   }else{
       x=332.08+Math.round((u-332.08)/6.76)*6.76;z=381.6+Math.round((v-381.6)/16.4)*16.4;w=6.69;d=16.3
   }
   assert.ok(Math.hypot(x-u,z-v)<2.5)
   places.sportPoints.push([t,k,+x.toFixed(2),+z.toFixed(2),w,d,u,v])
})
assert.equal(new Set(places.sportPoints.map(q=>q.slice(2,4).join(':'))).size,37)
places.poi=[['喷泉',0,0,334,...input.喷泉[0][0]],['奶茶店',0,259.53,86.3,...input.奶茶店[0][0]],['奶茶店',1,-8.4,-1.3,...input.奶茶店[1][0]]]
// Subsets of ArcMap-only links. Snap endpoints to the primary network and omit duplicate centre lines.
const R=input.道路,from=(id,a,b)=>R[id].slice(a,b).map(v=>v.map(n=>+n.toFixed(2)))
places.links=[
 [75,7.55,[-418,-385],...from(75,14,24),[-375,-26],[-282,-31]],
 [75,7.21,...from(75,23,33),[-570,546],[-601,585],[-612,607],[-612,620]],
 [51,6.2,...from(51)],
 [52,5.83,...from(52),[-107,-186]],
 [53,5.8,...from(53)],
 [54,5.8,...from(54)],
 gardenRoute,
 [69,5.48,[362,430],[319,429],[296,431],[278,459]],
 [70,5.48,...from(70)],
 [73,4.81,[197.08,22.68],[192.5,115.7]],
 [85,4.67,[598,207],...from(85)],
 [9,4.67,...from(9)],
 [10,4.27,...from(10)],
 [11,4.27,...from(11)],
 [21,4.3,[677,-84],[687,-68],[669,-33],...from(21)],
 [23,3.67,[621,17],[637,24],[651,39],...from(23,4)],
 [26,3.89,...from(26)],
 [24,3.67,...from(24)],
 [25,3.81,...from(25)],
 [27,4.31,...from(27),[532,-21]],
 [84,4.3,[665,262],...from(84)],
 [18,4.45,...from(18)],
 [29,4.27,...from(29)]
]
places.footprint=input.图书馆[0].map(q=>q.map(n=>+n.toFixed(2)))
fs.writeFileSync('src/places.json','{\n'+Object.entries(places).map(([key,x])=>'  "'+key+'": '+(!Array.isArray(x)?'{\n'+Object.entries(x).map(([n,v])=>('    "'+n+'":'+JSON.stringify(v))).join(',\n')+'\n  }':key==='sportPoints'?'[\n'+x.map(v=>'    '+JSON.stringify(v)).join(',\n')+'\n  ]':JSON.stringify(x))).join(',\n')+'\n}\n')
console.log('supplementary footprints, court points:',Object.keys(places.extra).length,places.sportPoints.length)
