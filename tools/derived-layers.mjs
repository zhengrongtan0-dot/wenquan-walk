import {plazaSteps,qixue,stepsAlong,smallSteps,secondarySteps,rearRoute} from '../src/levels.js'
import {westCourts,westFlights,westHeight,westLinks,W,annexShape,annex} from '../src/west-frame.js'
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
  const basis='游戏相对高度。图书馆前广场为零，级数及走向为场景设计，非实测台阶。'
  const profiles=[['路线编号','走向','水平里程（m）','场景 X','场景 Z','场景相对高度（m）','说明']]
  const stairs=[];
  function axis(title,start,end,plan,elev,note,count,width){
     const N=Math.ceil(Math.abs(end-start)/.146),n=stairs.length+1;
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
  layers['22_楼梯轴线_模型相对高']=stairs
  csv('楼梯分段剖面',profiles)
  const points=[
    ['二教后门',qixue.door],['善思亭',qixue.pavilion],['下行起点',[plazaSteps.start,plazaSteps.axes[0]]],
    ['右阶上口',[plazaSteps.start,plazaSteps.axes[1]]],['瀑布下方',[plazaSteps.end,plazaSteps.z]],
    ['通向立行广场',rearRoute.at(-1)],['西区大台阶平台',W(-47,116.43)],['六餐',canteen.down],['七餐',canteen.up,canteen.bottom+canteen.rise],
    ['餐厅附房',W(annex.u+annex.w/2,annex.v+annex.d/2)]
  ]
  layers['23_步道参考点_估放']=points.map(([title,[x,z],y],i)=>feature('Point',EN(x,z),{seq:i+1,title,game_x:num(x),game_z:num(z),base_y:num(y??groundBase(x,z)),basis:'角色位置或景物中心，场景相对高度，平面估放。'}))
  layers['24_西区球场与附房_估放']=[
    ...westCourts.map(([u,v],i)=>outline([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>W(u+9.278*a,v+16.151*b)),{seq:i+1,title:'西区球场 '+(i+1),kind:'球场',height_m:0,basis:'参照学生公寓总平面图估放，独立于 ArcMap 球场点位'})),
    outline(annexShape,{seq:5,title:'餐厅附房',kind:'附房',height_m:annex.h,basis:'参照新餐厅公示及用户照片。暂作单层，未登记为独立教学或住宿楼。'})
  ]
  layers['25_新增步道与连接线_估放']= [
    ...westLinks().map(([w,...p],i)=>feature('LineString',p.map(x=>EN(...x)),{seq:i+1,title:'西区接路 '+(i+1),width_m:w,basis:'校内通行衔接，按建筑和平台估设'})),
    feature('LineString',[qixue.door,...rearRoute].map(p=>EN(...p)),{seq:7,title:'二教后门至立行广场',width_m:null,basis:'从二教后门出发，经善思亭旁，直行下阶。路线示意。'})
  ]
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
  csv('室内位置与入口',[
    ['编号','模型编号','游戏名称','内容','层','对应地面相对高（m）','角色 X','角色 Z','入口 X','入口 Z'],
    ...layers['26_楼内落点_场景设计'].map(({properties:q},i)=>[q.seq,q.model,q.title,q.room,q.storey,num(q.base_y),q.game_x,q.game_z,...rooms[i].door.map(num)])
  ])
}

