import fs from 'node:fs'
import {sites} from '../src/sites.js'
import fitted from '../src/footprints.json' with {type:'json'}
import {libraryFootprint} from '../src/library.js'
import {activityOutline} from '../src/hall-plan.js'
import {nameplates,plateEnds} from '../src/road-plan.js'
import {westSources} from '../src/west-frame.js'
import {lightAt,additions} from './derived-layers.mjs'
import {data,nodes,stair,stepAt as at,alignRoads} from '../src/survey-frame.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const {plans,entries,site,metrics}=read('.work/geometry.json'),trans=read('地图资料/坐标转换.json')
if(metrics.doorCount!==75||metrics.shapeCount!==75||metrics.pathCount!==2916)throw Error('Rebuild geometry-check.mjs --all first')
const {Q,R}=read('src/layout.json')
const places=read('src/places.json'),looks=read('src/lookouts.json')
const source=Object.fromEntries(['xjnu','road','point'].map(k=>[k,read('地图资料/建模输入/'+k+'.json').features]))
const folder='地图资料',stage='.work/layers'
fs.mkdirSync(stage,{recursive:true})
function csv(name,rows){
 let enc=v=>'"'+String(v??'').replaceAll('"','""')+'"'
 fs.writeFileSync(folder+'/'+name+'.csv','\ufeff'+rows.map(r=>r.map(enc).join(',')).join('\r\n')+'\r\n')
}
const zoneNames={1:'校界',22:'近重叠面，场景采用 41',36:'桃山范围',43:'近重叠面，场景采用 79',78:'李山范围'}
const kinds={clinic:'门诊大厅',gym:'乒乓球区',gallery:'展厅',housing:'公共门厅',cafe:'餐厅',classroom:'教室',lab:'实验室',dorm:'寝室样间',lecture:'讲堂',library:'阅览室',hall:'大厅',market:'商铺'}
const qNames={1:'正门',2:'桃山',3:'李山',4:'图书馆',10:'田径场',11:'东门市场'}
const num=v=>+v.toFixed(4),tag=id=>(id>=100?'S':'B')+String(id).padStart(3,'0')
const EN=(x,z)=>trans.origin.map((c,i)=>c+x*trans.axisRight[i]+(z+19)*trans.axisGate[i])
const feature=(type,coordinates,properties)=>({type:'Feature',properties,geometry:{type,coordinates}})
const layers={}
for(let [k,fsrc] of Object.entries(source)){
  let layer={xjnu:'01_原图面',road:'02_原图道路',point:'03_原图参考点'}[k]
  layers[layer]=fsrc.map(f=>({...f,properties:{src_id:f.id,...f.properties,original:k,display:k==='point'?qNames[f.id]:k==='xjnu'&&f.id===40?'文科2、3号楼':k==='xjnu'?(plans.find(p=>p.id===f.id)?.name||zoneNames[f.id]):'线 '+f.id,source_note:'源文件几何，名称为游戏标注'}}))
}
const modelPlans=plans.filter(p=>p.id).sort((a,b)=>a.id-b.id)
layers['04_模型入口_估放']=modelPlans.map(p=>{
  const d=entries.find(v=>v.id===p.id)
  const face=['南','东','北','西'][((Math.round(d.yaw*2/Math.PI)%4)+4)%4]
  return feature('Point',EN(d.x,d.z),{face_cn:face,yaw_rad:num(d.yaw),src_id:p.derived?null:p.id,model:tag(p.id),name:p.name,alias:places.aliases[p.id]||'',room:kinds[d.type],height_m:p.modelHeight??null,base_y:num(d.y),game_x:num(d.x),game_z:num(d.z),basis:fitted.sites[p.id]?'规整轮廓，游戏入口及高度估设':p.derived?'补充图件估放，游戏入口估设':'矢量轮廓，游戏入口及高度估设'})
})
layers['05_游览点_估放']=site.map(b=>feature('Point',EN(b.tx,b.tz),{site_no:b.id+1,title:b.name,category:b.type,model:b.target?tag(b.target):b.id===0?'B007':'',src_id:b.target>=100?null:b.target??(b.id===0?7:null),game_x:num(b.tx),game_z:num(b.tz),basis:'游戏位置，不作实地定位'}))
const adjusted=alignRoads(R),hasChange=i=>JSON.stringify(adjusted[i])!==JSON.stringify(R[i])
layers['06_游戏道路_估放']=Object.entries(adjusted).map(([i,l])=>feature('LineString',l.map(([x,z])=>EN(x,z)),{line_id:+i,adjusted:+hasChange(i),purpose:i==='55'?'西区支路接至 25 号线，保留广场前的草地':i==='54'?'实测坡左侧的台阶与接线':hasChange(i)?[4,5,9,15,21].includes(+i)?'规整楼角后调整家属区或商业楼旁的支路':[24,25,34,35,36,37,38,39,40,41,42,43].includes(+i)?'衔接北苑台地、场边与住宅通道估线':'避让实测网或衔接分区台阶':'原图转到游戏后再反算'}))
layers['07_实测点_估放']=nodes.map(([x,y,z,id],i)=>feature('Point',[...EN(x,z),y+data.zero],{tin_id:i+5,src_id:id,label:'08TP '+String(id).padStart(3,'0'),local_x:data.p[i][0],local_y:data.p[i][1],survey_z:data.p[i][2],registered:0,basis:'Z 为实测网原值，XY 在校区图内估放'}))
layers['08_实测三角面_估放']=data.tri.map(([i,j,k],idx)=>feature('Polygon',[[i,j,k,i].map(n=>{let [x,y,z]=nodes[n];return [...EN(x,z),y+data.zero]})],{face_id:idx+1,tin_1:i+5,tin_2:j+5,tin_3:k+5,registered:0,basis:'保留原始连接，XY 为游戏位置反算'}))
layers['09_台阶中心线_估放']=[feature('LineString',[stair.start,stair.end].map(y=>EN(...at(stair.x,y))),{direction:'从图书馆向田径场为下行',basis:'走向由用户确认，级数与宽度为场景设计'})]
// All layers below are explicitly derived; no extra geometry is merged into the user's original feature classes.
const outline=(pts,props)=>feature('Polygon',[[...pts,pts[0]].map(([x,z])=>EN(x,z))],props)
const basis='按土地利用图与场景相对位置估放，非原 GDB 要素';
const sourceNote=k=>fitted.sites[k]?'原图定位，按配准卫星底图与入口约束规整，轮廓为估计':westSources[k]?westSources[k]:+k===115||+k===40?'依据全景楼名在原图 40 号联合轮廓内拆分，分界为估放':places.sources[k]?'ArcMap '+places.sources[k][0]+' FID '+places.sources[k][1]+'，'+places.sources[k][2]:basis
layers['10_补充建筑_估放']=Object.keys(places.extra).map(k=>outline(sites[k],{model:tag(+k),title:places.uses[k],alias:places.aliases[k]??'',basis:sourceNote(k)}))
const sportNames={basket:'篮球场',lixing:'立行广场',volley:'排球场',badminton:'羽毛球场',football:'小足球场'}
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
layers['11_场地与绿地_估放']=[outline(places.farm,{title:'春晖农场',basis}),outline(places.lawn,{title:'食堂旁草地',basis:'现状据用户说明为填平后的草地，范围依旧图估放'}),...places.courts.map(([t,x,z,w,h])=>outline(rect(x,z,w,h),{title:sportNames[t],basis:t==='lixing'?'据全景标注与旧场地范围估放':'据第二套矢量的场地面、点和用地图综合估放'})),outline(rect(...places.track,104,168),{title:'田径场',basis:'按室外运动场 FID 0 内侧估放跑道，原 10 号点位于看台区域'})]
layers['12_山上取景_估放']=looks.map((v,i)=>feature('Point',EN(v.xyz[0],v.xyz[2]),{photo_no:i+1,title:v.name,model_y:v.xyz[1],yaw_rad:v.yaw,pitch_rad:v.pitch,vfov_deg:v.fov,aspect:v.aspect,basis:'依据照片构图拟合的游戏镜头，站位和高度非实测'}))
layers['13_楼宇用途_推定']=modelPlans.map(p=>{
 const d=entries.find(v=>v.id===p.id)
 const use=[4,5,6,7,8,9,37,38,39].includes(p.id)?'教学科研':[107,108].includes(p.id)?'文体活动':[13,14,15,42,49,79,106,109,117].includes(p.id)?'生活服务':['dorm','housing'].includes(d.type)?'住宿':'行政办公'
 const special=p.id===7?libraryFootprint():p.id===108?activityOutline():null
 return outline(special??sites[p.id],{src_id:p.derived?null:p.id,model:tag(p.id),title:p.name,alias:places.aliases[p.id]||'',land_use:use,room:kinds[d.type],basis:special?'按三维场景拟合主楼与裙楼，实际外墙和用途仍需复核':p.derived||places.recut[p.id]||fitted.sites[p.id]?sourceNote(p.id):'原图轮廓。用途据图推定，室内为场景设计'})
})
csv('补建建筑与入口',[
 ['模型编号','暂定名称','其他称呼','场景内容','模型高度（m，估设）','场景入口 x','场景入口 z','说明'],
 ...modelPlans.filter(p=>p.derived).map(p=>{const d=entries.find(v=>v.id===p.id);return [tag(p.id),p.name,places.aliases[p.id]||'',kinds[d.type],num(p.modelHeight),num(d.x),num(d.z),sourceNote(p.id)]})
])
csv('楼宇用途与名称',[
 ['模型编号','游戏标注','其他称呼','用地大类','室内设计','几何来源','名称与用途说明'],
 ...layers['13_楼宇用途_推定'].map(f=>{let p=f.properties;return [p.model,p.title,p.alias,p.land_use,p.room,places.recut[p.src_id]||fitted.sites[p.src_id]?sourceNote(p.src_id):p.src_id?'矢量图 xjnu 第 '+p.src_id+' 号面':sourceNote(+p.model.slice(1)),p.src_id>=58&&p.src_id<=77?'家属区参照两份矢量去重':'楼号与用途由示意图、实拍和校方文字资料推定，非校方房产台账']})
])
const refFolder=folder+'/建模输入/ArcMap';
const sourceTitles={Point:'14_ArcMap原图点',LineString:'15_ArcMap原图线',Polygon:'16_ArcMap原图面'}
for(let name of Object.values(sourceTitles))layers[name]=[];
const cross=read(folder+'/第二套矢量配准.json'),dup=cross.repeated;
for(let fileName of fs.readdirSync(refFolder).filter(k=>k.endsWith('.json')).sort()){
   let layer=read(refFolder+'/'+fileName)
   if(layer.crs?.properties.name!=='urn:ogc:def:crs:ESRI::102025')throw Error('Check CRS: '+layer.name)
   for(let f of layer.features){
      let matches=dup.filter(([a,i,b,j])=>layer.name===a&&i===f.id||layer.name===b&&j===f.id)
       .map(([a,i,b,j])=>layer.name===a?b+' '+j:a+' '+i)
      layers[sourceTitles[f.geometry.type]].push({...f,id:layers[sourceTitles[f.geometry.type]].length+1,properties:{original:layer.name,src_fid:f.id,src_id:f.properties.Id??null,also_in:matches.join(' / '),basis:'第二套原图，保留重叠及重复记录。按 original 和 src_fid 区分'}})
   }
}
const actual=[
 ...places.sportPoints.map(([t,k,x,z,w,h,u,v])=>[t==='basket'?'篮球场地':sportNames[t],k,x,z,u,v,w,h]),
 ...places.poi
];
layers['17_场地与服务点_估放']=actual.map(([k,id,x,z,u,v,w,h])=>feature('Point',EN(x,z),{original:k,src_fid:id,game_x:x,game_z:z,source_x:u,source_z:v,offset_m:num(Math.hypot(u-x,v-z)),size_x:w||null,size_z:h||null,basis:'参考点作仿射拟合后，再按场馆条件排布。偏移量不是实测误差'}))
layers['18_补充道路_估放']=places.links.map(([id,w,...l],idx)=>feature('LineString',l.map(p=>EN(...p)),{seq:idx+1,src_fid:id,width_m:w,basis:'ArcMap 道路的选段，局部端点衔接或避让，宽度估设'}))
layers['19_球场单元_估放']=places.sportPoints.map(([t,k,x,z,w,d])=>outline(rect(x,z,w,d),{title:sportNames[t],src_fid:k,basis:'据点位拟合并规整成排，尺寸按场地比例设计'}))
csv('球场与服务点对照',[
 ['ArcMap 图层','FID','拟合 x','拟合 z','游戏 x','游戏 z','规整或避让距离（场景米）','场景宽度','场景长度'],
 ...actual.map(([k,id,x,z,u,v,w,h])=>[k,id,u,v,x,z,num(Math.hypot(u-x,v-z)),w??'',h??''])
])
csv('二次矢量化重复面',[
 ['图层甲','FID 甲','图层乙','FID 乙','处理'],
 ...dup.map(line=>[...line,'相同轮廓。保留原记录，场景据图层、用地和实拍只建一次'])
])
const views=read('src/vistas.json'),vrURL='https://vr.om.cn/view/543119'
layers['20_模型全景机位_估放']=views.map((v,i)=>feature('Point',EN(v.xyz[0],v.xyz[2]),{
 station_no:i+1,title:v.name,game_x:v.xyz[0],model_y:v.xyz[1],game_z:v.xyz[2],yaw_rad:v.yaw,pitch_rad:v.pitch,vfov_deg:v.fov,aspect:v.aspect,near_stop:v.stop+1,...lightAt(v),reference:vrURL,basis:'离线模型内选取的机位，未采用原站拍摄坐标或图像'
}))
layers['21_路名牌_估放']=nameplates.map(([title,x,z,a,setting,major])=>feature('Point',EN(x,z),{title,game_x:x,game_z:z,yaw_rad:a,setting,face_lr:plateEnds(a),major:Number(major),basis:title==='国桢路'?'全景名称，位置估放':/大道/.test(title)?'路名据近照，左右关系经同学确认，位置估放':'路名据近照，位置和走向根据背景参照估放'}))
csv('模型全景机位',[
 ['全景编号','取景位置','场景 x','场景 y','场景 z','水平转角（弧度）','俯角（弧度）','基准竖直视场角（度）','机位','附近打卡编号','季节','北京时间','天气','日照日期','说明'],
 ...views.map((v,i)=>[i+1,v.name,...v.xyz,v.yaw,v.pitch,v.fov,v.high?'空中':'地面',v.stop+1,...Object.values(lightAt(v)),'游戏内机位。未提取原站相片或外方位元素'])
])
additions({layers,entries,plans,outline,EN,feature,csv,tag,num})
let names=[]
for(let [k,features] of Object.entries(layers)){
 const file=k.slice(0,2)+'.json';
 fs.writeFileSync(stage+'/'+file,JSON.stringify({type:'FeatureCollection',name:k,features}))
 names.push({layer:k,file,count:features.length,dimension:['07','08','22'].includes(k.slice(0,2))?'XYZ':'XY'})
}
fs.writeFileSync(stage+'/list.json',JSON.stringify(names,null,2))
csv('要素与建模对照',[
 ['xjnu 原编号','用途或暂定楼名','模型分组','场景取舍','首层内容','模型主体高度（m，估设）','入口 x','入口 z','原面积属性（m²）'],
 ...source.xjnu.map(({id,properties})=>{
  let p=plans.find(b=>b.id===id),d=entries.find(v=>v.id===id)
  return [id,p?.name||zoneNames[id],p?tag(id):'',id===40?'文源楼 B040 和文汇楼 S115，原图联合轮廓按全景标注拆分':id===7?'以第 4 号点定位主楼并补建台基与翼楼':p?(fitted.sites[id]?sourceNote(id):westSources[id]||'沿面轮廓建模，名称及高度为游戏标注'):zoneNames[id],d?kinds[d.type]:'',p?.modelHeight!=null?num(p.modelHeight):'',d?num(d.x):'',d?num(d.z):'',properties.Shape_Area!=null?num(properties.Shape_Area):'']
 })
])
csv('游览点与入口',[
 ['游览手册编号','地点（游戏名称）','类别','对应模型编号','落点 x','落点 z','打卡 x','打卡 z','备注'],
 ...site.map(s=>[s.id+1,s.name,s.type,s.target?tag(s.target):s.id===0?'B007':'',... [s.x,s.z,s.tx,s.tz].map(num),s.id===23?'实测草坡，网内插值可通过 I 键查看':'场景局部坐标，单位米'])
])
csv('道路取舍',[
 ['road 原编号','原顶点数','建模线顶点数','游戏中有无调整','说明'],
 ...Object.entries(R).map(([i,l])=>[i,l.length,adjusted[i].length,hasChange(i)?'有':'无',i==='55'?'起点收至 25 号线交点，保留公寓灯廊步道，原线见 02 图层':i==='54'?'沿长段方向布置下行台阶，保留通往操场的接线':hasChange(i)?'避让实测网或衔接地形，原线保留在 02 图层':'沿用地理数据库拓扑，坐标在游戏内取到厘米'])
])
console.log('Layers',names.map(k=>k.count),'modified roads',Object.keys(R).filter(hasChange))
console.log('Interior types',Object.fromEntries(Object.keys(kinds).map(k=>[k,entries.filter(v=>v.type===k).length])))
