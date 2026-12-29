import fs from 'node:fs'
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
push('图书馆广场',0,[1.71,null,75,-.027,-.237,63])
push('致远亭',44,[141.45,null,101.1,1.04,-.129,61,blossom])
push('篮球场',15,[123.77,null,-130,.103,-.053,66])
push('东门商街',16,[710,null,-137,-.136,-.071,71,indigo])
push('立行广场',45,[218,null,92,.041,-.054,68])
push('生科实验楼',9,[-76.8,null,-92.5,-.018,-.234,64])
push('博雅餐厅',27,[318.9,null,31.7,-.046,-.157,65])
push('若水溪',46,[198.32,null,112.9,-1.57,-.212,65])
push('北苑宿舍',11,[384.3,null,-189.5,-.176,-.44,74])
push('春晖山晚霞',17,[-334,63,301,.929,.094,45,1],true)
push('文科楼前',34,[237.12,null,82.81,1.407,-.194,60])
push('校医院',30,[378.8,null,3.4,2.016,-.163,61])
push('田径场',10,[320,null,-228.5,-2.185,-.101,29])
push('图书馆东侧楼梯',23,[94.91,null,-53.71,1.246,.211,67])
push('草坡与跑道',23,[126.1,52,21,.933,.579,71],true)
push('原景观湖草地',29,[245,null,-6.4,0,.127,70,gild])
push('教学楼与广场',5,[0,null,165,.85,-.169,64,4])
push('二教后门 · 下课时分',5,[128.25,null,114.33,1.105,-.218,50,6],false,{crowd:true,featured:true})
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
push('钟楼与球场',37,[303,26,400,-.203,.21,55,0],true)
push('观景路与南门',1,[0,88,415,Math.PI,.32,58,1],true)
push('温泉路高架',25,[905,112,252,-.218,.457,61],true)
push('西区球场与餐厅',51,west([-132,55,212,-26,158,14,57,1]),true)
for(let id of [2,3,4,6,7,8,12,14,18,19,20,21,22,26,28,31,32,33,35,36,38,39,40,41,42,47,48,50]){
  const lights={2:gild,3:0,4:blossom,6:0,7:4,8:indigo,12:2,14:0,18:0,19:rss,20:gild,21:blossom,22:2,26:0,28:shine,31:0,32:blossom,33:1,35:0,36:0,38:1,39:4,40:0,41:0,42:indigo,47:0,48:0,50:0}
  const pitch=({2:-.076,20:-.01,21:.018,22:-.123,28:.107,36:-.028,40:-.062,31:-.466,39:-.398,41:-.06,42:-.153})[id]??-.274;
  if(id===42)push(site[id].name,id,[249.1,null,100.61,.489,-.067,65,indigo]);
  else station(id,pitch,68,lights[id])
}
for(let b of site)if(!out.some(v=>v.stop===b.id&&!v.building))throw Error('no view for '+b.name)
fs.writeFileSync('src/vistas.json','[\n  '+out.map(v=>JSON.stringify(v)).join(',\n  ')+'\n]\n')
console.log(out.length,'stations')

