import {surveySections} from './survey-sections.mjs'
import {flights,stairLevel} from '../src/campus-grade.js'
import {hallPoint,hallSteps,hallEnd,hallSurface,stairAxis,highConnections,galleryLink,galleryWidth} from '../src/hall-plan.js'
import {stairCut,clinicStep,outpatient,clinicAccess,wingPads,clinicWings,artsNumber,artsLinks,intervening} from '../src/arts-plan.js'
import {sideFlight,sideElevation,trellisPath,northCourt} from '../src/dining-plan.js'
import {smallCourts} from '../src/arts-street.js'
import {lowShelter} from '../src/timber.js'
import {plazaSteps,qixue,stepsAlong,smallSteps,secondarySteps,rearRoute} from '../src/levels.js'
import {westCourts,westFlights,westHeight,westLinks,W,lampOutline,annexShape,annex} from '../src/west-frame.js'
import {canteen,diningRise} from '../src/canteen.js'
import {flight,stair,stepAt as at} from '../src/survey-frame.js'
import {groundBase} from '../src/land.js'
import {roomDirectory} from '../src/directory.js'
import {seasons,conditions,presets,clockText,monthDay,daySamples} from '../src/climate.js'

export function lightAt(v){
 const s=v.light??0;
 const [a,b,c]=typeof s==='object'?[s.season,s.minutes,s.condition]:presets[s];
 const day=(typeof s==='object'?s.solarDay:presets[s][4])||daySamples[a];
 return {season:seasons[a],time_cn:clockText(b),sky:conditions[c],solar_md:monthDay(day)}
}

export function additions({layers,entries,plans,outline,EN,feature,csv,tag,num}){
  const basis='模型相对高。中轴下广场为零，级数与走向为场景估计。'
  const profiles=[['路线编号','走向','水平里程（m）','场景 X','场景 Z','场景相对高度（m）','说明']]
  const stairs=[];
  function axis(title,start,end,plan,elev,note,count,width){
     const N=Math.max(2*count+1,Math.ceil(Math.abs(end-start)/.112)),n=stairs.length+1;
     let points=[],d=0,last;
     for(let i=0;i<=N;i++){
        const u=start+(end-start)*i/N,[x,z]=plan(u),y=elev(u);
        points.push([...EN(x,z),y])
        if(last)d+=Math.hypot(last[0]-x,last[1]-z)
        last=[x,z]
        profiles.push([n,title,num(d),num(x),num(z),num(y),basis])
     }
     const y0=points[0][2],y1=points.at(-1)[2];
     stairs.push(feature('LineString',points,{seq:n,title,length_m:num(d),rise_m:num(y1-y0),start_y:num(y0),end_y:num(y1),n_risers:count,width_m:width,basis:note+'。'+basis}))
  }
  axis('图书馆往田径场',stair.start,stair.end,u=>at(stair.x,u),u=>flight(u,true),'落差取自独立测量网的极差',stair.risers*stair.flights,stair.width)
  for(let [i,z] of plazaSteps.axes.entries())axis('二教往立行广场 · '+(i?'右':'左')+'阶',plazaSteps.start,plazaSteps.end,u=>[u,z],u=>stepsAlong(u,true),'实地描述与航拍参考，两侧共用坡度',plazaSteps.flights*plazaSteps.risers,plazaSteps.lane)
  let t=secondarySteps
  axis('北侧小阶',t.start,t.end,u=>[u,t.z],u=>smallSteps(u,true),'连接教学区与草坪平台',t.flights*t.risers,t.width)
  for(let [i,p] of westFlights.entries())axis('西区'+(i?'东':'西')+'侧大台阶',p.start,p.end,u=>W(u,p.v),u=>westHeight(u,p,true),'参考公示图台地关系',p.count*p.risers,p.width)
  const c=canteen
  axis('一楼六餐至二楼七餐',c.start,c.end,v=>W(c.axis,v),v=>c.bottom+diningRise(v),'楼层关系由同学确认，内部布局估设',c.flights*c.risers,c.half*2)
  // Preserve the historic first seven profile numbers in the ArcGIS atlas.
  for(const [i,p] of flights.entries()){
     const label=['中轴长阶下段','中轴长阶上段','行远楼旁侧阶','行知楼旁侧阶'][i]
     axis(label,p.z,p.end,z=>[p.x,z],z=>stairLevel(p,z),'由下向上，包含中间休息平台',p.n,p.w)
  }
  const k=stairCut
  axis('润莲路至校医院',k.low-.01,k.high,u=>outpatient(u,k.v),u=>u<k.low?clinicStep(k.high)-k.rise*k.count:clinicStep(u),'护坡与院门之间的步梯',k.count,k.width)
  const b=sideFlight
  axis('博雅餐厅东侧宽阶',b.z,b.end,z=>[b.x,z],z=>sideElevation(z),'沿东侧墙面向北上行至木廊',b.count,b.width)
  const hall=hallSteps
  for(let s of [-1,1]){
      const xy=v=>hallPoint(s*stairAxis(Math.max(0,Math.min(1,(hall.start-v)/(hall.start-hallEnd)))),v)
      axis('大学生活动中心玻璃厅 · '+(s<0?'西':'东')+'梯',hall.start+.01,hallEnd,xy,v=>{
         const p=xy(v)
         return groundBase(...p)+hallSurface(...p)
      },'从一楼沿弧线至北端夹层',hall.count,hall.width)
  }
  layers['22_楼梯轴线_模型相对高']=stairs
  csv('楼梯分段剖面',profiles)
  const points=[
    ['二教后门',qixue.door],['善思亭',qixue.pavilion],['下行起点',[plazaSteps.start,plazaSteps.axes[0]]],
    ['右阶上口',[plazaSteps.start,plazaSteps.axes[1]]],['瀑布下方',[plazaSteps.end,plazaSteps.z]],
    ['通向立行广场',rearRoute.at(-1)],['西区大台阶平台',W(-47,116.43)],['六餐',canteen.down],['七餐',canteen.up,canteen.bottom+canteen.rise],
    ['餐厅附房',W(annex.u+annex.w/2,annex.v+annex.d/2)],
    ['致远亭亭面',[lowShelter.x,lowShelter.z],lowShelter.top+.027],['立行广场',[222,73]],
    ['文五南门 · 外国语学院',[262.7,194.41]],['中轴下广场景观石',[-21.39,94.63]],
    ['中轴停车平台',[0,59.5]],['馆前上广场',[0,25]],['中轴下广场',[0,104]]
  ]
  layers['23_步道参考点_估放']=points.map(([title,[x,z],y],i)=>feature('Point',EN(x,z),{seq:i+1,title,game_x:num(x),game_z:num(z),base_y:num(y??groundBase(x,z)),basis:'角色位置或景物中心，场景相对高度，平面估放。'}))
  layers['24_西区球场与附房_估放']=[
    ...westCourts.map(([u,v],i)=>outline([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>W(u+9.278*a,v+16.151*b)),{seq:i+1,title:'西区球场 '+(i+1),kind:'球场',height_m:0,basis:'参照学生公寓总平面图估放，独立于 ArcMap 球场点位'})),
    outline(annexShape,{seq:5,title:'餐厅附房',kind:'附房',height_m:annex.h,basis:'参照新餐厅公示及用户照片。暂作单层，未登记为独立教学或住宿楼。'}),
    outline(lampOutline,{seq:6,title:'公寓灯廊',kind:'广场',height_m:0,basis:'据同学确认，两排灯所在的广场位于 12、13 号宿舍楼之间。铺地范围和灯距为场景估计。'})
  ]
  layers['25_新增步道与连接线_估放']= [
    ...westLinks().map(([w,...p],i)=>feature('LineString',p.map(x=>EN(...x)),{seq:i+1,title:i===4?'公寓灯廊步道':'西区接路 '+(i+1),width_m:w,basis:'校内通行衔接，按建筑和平台估设'})),
    feature('LineString',[qixue.door,...rearRoute].map(p=>EN(...p)),{seq:7,title:'二教后门至立行广场',width_m:null,basis:'从二教后门出发，经善思亭旁，直行下阶。路线示意。'})
  ]
  const links=layers['25_新增步道与连接线_估放']
  function addWay(title,width_m,points,basis='依据场景布置的连接路线，平面与宽度均为估计'){
     links.push(feature('LineString',points.map(p=>EN(...p)),{seq:links.length+1,title,width_m,basis}))
  }
  for(const [name,w,path] of highConnections)addWay(name,w,path)
  addWay('校医院院门与护坡步梯',stairCut.width,clinicAccess)
  addWay('博雅餐厅北侧木廊',null,trellisPath)
  addWay('图书馆至活动中心的空中连廊',galleryWidth,galleryLink,'空中建筑投影，地面未设置同宽道路')
  for(const [x,z,u,v,w,kind] of intervening)addWay(kind==='wood'?'文五西侧木步道':'文科楼间步道',w,[[x,z],[u,v]])
  const rooms=roomDirectory({entries,plans})
  layers['26_楼内落点_场景设计']=rooms.map((p,i)=>{
    const e=entries.find(f=>p.building===f.id),[x,z]=[p.x,p.z];
    return feature('Point',EN(x,z),{seq:i+1,model:tag(e.id),title:p.name,room:p.type,storey:p.level||1,game_x:num(x),game_z:num(z),base_y:p.yHint??e.y,basis:'供游戏室内游览，非实际房间定位。楼层高度为相对值。'})
  })
  const patch=(x,z,w,d,kind,title)=>outline([[x-w*.5,z-d*.5],[x+w*.5,z-d*.5],[x+w*.5,z+d*.5],[x-w*.5,z+d*.5]],{kind,title,basis:'取自模型中的景物尺寸。广场局部铺装和栏杆省略，水道按示意宽度。'})
  const q=plazaSteps;
  layers['27_二教后门景物_估放']=[
    patch(142.07,110.74,35.28,13.94,'平台','二教后门平地'),patch(144.99,94.42,13.54,20.42,'平台','亭前步道'),patch(141.02,121.14,28.31,7.39,'平台','秋千旁步道'),
    patch(...qixue.pavilion,8.04,23.68,'花架','亭旁花架'),patch(...qixue.pavilion,8.66,8.66,'亭','善思亭'),
    ...q.axes.map(z=>patch((q.start+q.end)*.5,z,q.end-q.start,q.lane,'踏步','石阶')),
    patch((q.start+q.end)*.5,q.z,q.end-q.start,q.channel,'水道','台阶间的跌水'),
    ...[[60.7,79.44,185.43,188.92],[79.44,96.91,184.91,189.38],[96.91,131.98,185.01,189.07],[131.98,143.2,185.14,188.84]].map(([z1,z2,x1,x2])=>patch((x1+x2)/2,(z1+z2)/2,x2-x1,z2-z1,'水道','若水溪')),
    ...q.axes.map(z=>patch(qixue.bridge,z,6.02,5.18,'桥','木桥'))
  ]
  const sites=layers['11_场地与绿地_估放']
  sites.push(outline(northCourt,{title:'北苑食堂前场',basis:'室外桌椅与餐厅路口，边界按游戏估放'}))
  smallCourts.forEach(([x,z,w,d],i)=>sites.push(patch(x,z,w,d,'羽毛球场','文四东侧羽毛球场 '+(i+1))))
  const parts=layers['28_附楼与连廊_估放']=[]
  function wing(id,name,kind,coords){
     parts.push(outline(coords,{seq:parts.length+1,model:tag(id),title:name,kind,basis:'场景分部投影，主楼编号沿用图层 13。各分部可能相叠，不用于计算建筑面积。'}))
  }
  const rectangle=(l,r,t,b)=>[[l,t],[r,t],[r,b],[l,b]]
  for(const [id,l,r,t,b] of wingPads)wing(id,'文科'+artsNumber(id)+'号楼附翼','附翼',rectangle(l,r,t,b))
  for(const [i,part] of clinicWings.entries())wing(79,['校医院北厢','校医院北翼','校医院南厢','校医院南翼','校医院后附房'][i],'附翼',rectangle(...part).map(p=>outpatient(...p)))
  function gallery(id,name,[x,z],[u,v],w){
     const r=.5*w/Math.hypot(x-u,z-v),dx=(v-z)*r,dz=(x-u)*r
     wing(id,name,'连廊',[[x+dx,z+dz],[u+dx,v+dz],[u-dx,v-dz],[x-dx,z-dz]])
  }
  for(const [id,x,z,u,v,w] of artsLinks)gallery(id,'文科'+artsNumber(id)+'号楼连廊',[x,z],[u,v],w)
  gallery(7,'图书馆与活动中心连廊',...galleryLink,galleryWidth)
  const {cuts}=surveySections()
  const rows=[['断面编号','距梯顶水平里程（m）','至边界距离（m）','踏面相对高（m）','实测边界插值相对高（m）','踏面减边线（cm）','绝对高差（cm）']]
  layers['29_长梯接坡断面_相对高差']=cuts.map(([dist,u,y,h],i)=>{
     const seq=i+1,dz=num((h-y)*100),x=stair.x,v=stair.start+dist
     rows.push([seq,dist,u,h,y,dz,Math.abs(dz)])
     return feature('LineString',[EN(...at(x,v)),EN(...at(x+u,v))],{
        seq,dist_m:dist,length_m:u,step_y:h,edge_y:y,diff_cm:dz,abs_cm:Math.abs(dz),
        basis:'梯中心至实测边界，正值为踏面较高。约每 5 厘米取样并计入台阶两侧，含边段公共顶点。用于游戏接坡复核。'
     })
  })
  csv('长梯接坡断面',rows)
  csv('室内位置与入口',[
    ['编号','模型编号','游戏名称','内容','层','对应地面相对高（m）','角色 X','角色 Z','入口 X','入口 Z'],
    ...layers['26_楼内落点_场景设计'].map(({properties:q},i)=>[q.seq,q.model,q.title,q.room,q.storey,num(q.base_y),q.game_x,q.game_z,...rooms[i].door.map(num)])
  ])
}
