import fs from 'node:fs'
import {deck} from '../src/levels.js'
import {groundBase as h} from '../src/land.js'
import {W} from '../src/west-frame.js'
import {optionsFor} from '../src/climate.js'
const {site}=JSON.parse(fs.readFileSync('.work/geometry.json','utf8'));
const out=[],F=(t)=>+t.toFixed(6)
function push(name,stop,[x,y,z,yaw,pitch,fov,light=0],high=false,extra={}){
 out.push({name,stop,xyz:[x,y??h(x,z)+1.735,z].map(F),yaw:F(yaw),pitch:F(pitch),fov,aspect:1.777778,light,high,...extra})
}
const custom=(season,time=1,condition=0,strength=.83,cover=false)=>({season,minutes:optionsFor(season)[time][1],condition,strength,cover,rate:0,id:-1})
const blossom=custom(0),gild=custom(2,1,0),shine=custom(1,0,1),rss=custom(2,1,3,.85),indigo=custom(1,3,1)
const ref=(a,b,c,d,e,f,g,k=0)=>[a,b,c,Math.atan2(d-a,c-e),Math.atan2(b-f,Math.hypot(a-d,c-e)),g,k]
const west=([x,z,y,u,v,k,f,s])=>{let [a,c]=W(x,z),[d,e]=W(u,v);return ref(a,y,c,d,e,k,f,s)}
const station=(i,pitch=-.227,fov=67,light=0,name=site[i].name,meta={})=>{
   let q=site[i];push(name,i,[q.x,null,q.z,q.yaw,pitch,fov,light],false,meta)
}
push('校园鸟瞰',0,[0,156,155,0,.669,67],true)
push('南门',1,[0,null,564.55,0,-.088,61])
push('11号宿舍楼',18,[-229.45,null,-258.12,.579,-.202,61],false,{building:12})
push('图书馆广场',0,[0,null,102.4,0,-.198,57])
push('善思亭',44,[141.45,null,101.1,1.04,-.129,61,blossom])
push('篮球场',15,[123.77,null,-130,.103,-.053,66])
push('东门商街',16,[710,null,-137,-.136,-.071,71,indigo])
push('立行广场',45,[218,null,92,.041,-.054,68])
push('生科实验楼',9,[-49.23,null,-145.33,-1.534,-.198,67])
push('博雅餐厅',27,[309,null,24,.45,-.124,66])
push('若水溪',46,[198.32,null,112.9,-1.57,-.27,65])
push('北苑宿舍',11,[384.3,null,-189.5,-.176,-.44,74])
push('春晖山晚霞',17,[-334,63,301,.929,.094,45,1],true)
push('文科楼前',34,[357.19,null,64.8,-1.16,-.249,57])
push('校医院',30,[394.669,null,-8.728,1.974,-.158,64])
push('田径场',10,[320,null,-228.5,-2.185,-.101,29])
push('图书馆东侧楼梯',23,[94.8,null,-53.66,1.22,.241,66])
push('草坡与跑道',23,[126.1,52,21,.933,.579,71],true)
push('原景观湖草地',29,[245,null,-6.4,0,.127,70,gild])
push('教学楼与广场',5,[0,null,165,.85,-.169,64,4])
push('二教后门 · 下课时分',5,[132.35,null,115.51,1.105,-.218,50,6],false,{crowd:true,featured:true})
push('二教东侧下行台阶',45,[159.55,null,108.9,1.601,.188,68])
push('双阶与木桥',46,[231.34,17.44,122.71,-1.337,.376,58],true)
push('二教 · 测绘课堂',5,[88.82,null,113.229,-.463,.074,58],false,{building:38})
push('新宿舍区鸟瞰',48,[-609.33,93,-364.5,2.11,.43,62],true)
push('西区大台阶',43,[-473.16,9.74,-272.18,-1.06,-.23,55])
push('13号楼窗外 · 初雪',49,west([39.17,99.3,34.48,78,196,21,36,5]),true,{featured:true})
station(13,-.202,62)
push('六餐 · 一楼',51,west([-18,145.78,16.982,-18,166,19.15,62,0]))
push('七餐 · 二楼',52,west([-18,180.07,22.75,-18,160,18.886,65,0]))
station(49,-.337,74,0,'13号宿舍楼')
push('桃李山眺望',24,[513,56,153,-1.332,.112,50,gild],true)
push('钟楼与球场',37,[354,47,430,-.553,.411,55,0],true)
push('观景路与南门',1,[0,88,415,Math.PI,.32,58,1],true)
push('温泉路高架',25,[905,112,252,-.218,.457,61],true)
push('西区球场与餐厅',51,west([-132,55,212,-26,158,14,57,1]),true)
for(let id of [2,3,4,6,7,8,12,14,18,19,20,21,22,26,28,31,32,33,35,36,38,39,40,41,42,47,48,50]){
  const lights={2:gild,3:0,4:blossom,6:0,7:4,8:indigo,12:2,14:0,18:0,19:rss,20:gild,21:blossom,22:3,26:0,28:shine,31:0,32:blossom,33:1,35:0,36:0,38:1,39:4,40:0,41:0,42:indigo,47:0,48:0,50:0}
  const pitch=({2:-.076,20:-.01,21:.018,22:-.123,28:.107,36:-.028,40:-.062,31:-.466,39:-.398,41:-.06,42:-.153})[id]??-.274;
  if(id===42)push(site[id].name,id,[249.1,null,100.61,.489,-.067,65,indigo]);
  else if(id===3)push(site[id].name,id,[31.4,null,356.63,1.542,-.224,65])
  else if(id===4)push(site[id].name,id,[38.31,null,270.72,1.55,-.184,64,blossom])
  else if(id===7)push(site[id].name,id,[-76.53,null,16.21,-1.467,-.228,65,4])
  else if(id===19)push(site[id].name,id,[25.12,null,61.2,1.508,-.207,60,gild])
  else if(id===26)push(site[id].name,id,[-8.65,null,60.61,-1.563,-.232,67])
  else if(id===35)push(site[id].name,id,[373.32,null,-58.32,.281,-.183,69])
  else if(id===14)push('文科楼群',14,[478,159,346,-.805,.582,66,0],true)
  else if(id===21)push('山坡弯道',21,[41.56,null,-183.56,1.36,.127,66,blossom])
  else station(id,pitch,68,lights[id])
}
// 65–80. Preserve the established numbers 01–64 in saved postcards and guides.
push('图书馆双阶俯瞰',0,[31,43,135,-.33,.385,56],true)
push('两段长阶间的停车平台',0,[-15.5,null,70.31,.61,-.135,69])
push('馆前广场与四教',7,[14,24,20,-1.366,.139,63,gild],true)
push('生科楼与高地停车场',9,[-101.4,31,-81.1,1.181,.335,69],true)
push('活动中心与弯道',32,[76.3,54,-170,-2.067,.544,65,blossom],true)
push('五餐到操场的下坡路',13,[-113.62,null,-231.86,1.536,.063,62])
push('文八门前看护坡',34,[330.91,null,50.76,1.163,-.095,58])
push('文科楼前柏油路',34,[364.2,null,39.13,-3.095,-.103,65])
for(const [id,n,x,z,yaw,pitch,fov] of [
  [104,8,358,44,-2.28,-.21,58],[103,7,366.4,73.11,-2.416,-.284,61],
  [102,6,364.5,155.2,-.71,-.32,63],[101,5,344.2,177.29,-1.91,-.29,56],
  [41,4,335.2,250,-1.03,-.29,56],[40,3,301.58,266.56,-2.67,-.345,64],
  [115,2,293.38,347.5,-.955,-.298,58],[21,1,299,343,-2.57,-.434,61]
]){
 const alias=['','文宗','文汇','文源','文泽','文澜','文津','文溯','文润'][n]
 push('文科'+n+'号楼 · '+alias+'楼',n===2?47:n>=5?34:14,[x,null,z,yaw,pitch,fov,0],false,{building:id})
}
// Keep 01–80 stable. Append new scenes independently from the collection order.
push('致远亭',53,[180.91,null,-68.922,-2.48,-.12,55,gild])
push('木廊初雪 · 善思亭',44,[169.42,.42,93.88,-1.483,-.192,38,custom(3,1,5,.92,true)])
push('大学生活动中心 · 玻璃顶大厅',32,[7.067,null,-154.848,.011,-.247,54],false,{building:108,portrait:[-.521,72]})
push('文一钟楼 · 表盘',14,[296.43,deck.liberal+25.77,349,-2.554,-.068,28,custom(3,1,0)],true,{building:21})
// The walkable viewpoints flank the lower seam. View 87 is an aerial overview.
push('实测草坡下沿',23,[172.8,null,-40.1,2.71,.002,55])
push('坡脚回看长梯',23,[155.46,null,-68.4,-1.183,-.117,57])
push('草坡与长梯俯瞰',23,[148,47,-94,-2.884,.884,54],true)
push('中轴长阶与停车平台',0,[21.66,18.7,108,-.382,.167,58],true)
// 89–96. Keep the original indices of all the measured views and postcards.
// Clear, dry winter light reveals the stone and bare birch trunks.
const atTime=(s,minutes)=>({...custom(s),minutes})
push('潭秋路 · 文五南门',34,[270.3,null,221,-.043,-.117,33,atTime(3,1009)],false,{building:101})
push('胡杨大道 · 白桦树下',4,[37.33,null,247.48,-1.204,-.055,36,atTime(3,923)])
push('茂林路 · 文四西侧',14,[234.7,null,245.13,1.631,-.041,19,atTime(3,941)])
push('润莲路 · 石坡与冬藤',34,[364.41,null,54.12,2.111,.076,26,atTime(3,899)])
push('树人大道 · 冬日路口',2,[-39.781,null,303.783,2.097,.077,35,atTime(3,991)])
push('秀松路 · 四教东门',7,[-86.351,null,22.783,-1.1016,.077,35,atTime(3,991)])
push('中轴广场 · 景观石',0,[-8,null,119,-.318,-.131,30,atTime(1,1201)])
push('黄文弼图书馆 · 正面',0,[-6.48,null,59.5,.03,-.356,51,atTime(1,941)])
for(let b of site)if(!out.some(v=>v.stop===b.id&&!v.building))throw Error('no view for '+b.name)
fs.writeFileSync('src/vistas.json','[\n  '+out.map(v=>JSON.stringify(v)).join(',\n  ')+'\n]\n')
console.log(out.length,'stations')

