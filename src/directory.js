import {libraryFootprint} from './library.js'
import {hallPoint,upperSky} from './hall-plan.js'
import {isArts} from './arts-plan.js'
import places from './places.json' with {type:'json'}
import {six,seven} from './canteen.js'
import {westAngle} from './west-frame.js'
import {stops} from './campus.js'
import {insidePoly} from './buildings.js'
export const rooms={classroom:'教室',lab:'实验室',library:'阅览室',lecture:'讲堂',gallery:'展厅',hall:'大厅',dorm:'寝室样间',housing:'公共门厅',clinic:'门诊大厅',gym:'乒乓球区',cafe:'餐厅',market:'商店'};
export const groups=[['教学','#eba19c'],['办公','#ba96c9'],['住宿','#f3cf6e'],['生活','#ee9e51'],['文体','#78b5df'],['绿地','#8ec66d']];
export function useOf(id,kind){
 if(id===7||[4,5,6,8,9,37,38,39].includes(id))return 0;
 if([107,108].includes(id))return 4;
 if([13,14,15,42,49,79,106,109,117].includes(id))return 3;
 if(kind==='dorm'||kind==='housing')return 2;
 return 1
}
export const mark=id=>(id>=100?'S':'B')+String(id).padStart(3,'0');
export function roomDirectory(E){
 const items=E.entries.slice().sort((a,b)=>(a.id===7?-1:a.id)-(b.id===7?-1:b.id)),offset=stops.length;
 const data=items.map((e,i)=>{
   let b=E.plans.find(b=>b.id===e.id),s=Math.sin(e.yaw),c=Math.cos(e.yaw);
   const x=e.x-s*3.13,z=e.z-c*3.13,name=e.type==='housing'?'家属区 · '+mark(e.id):e.name;
   const alias=places.aliases[e.id],label=alias?alias+' · ':'',type=e.through?'一层走廊':rooms[e.type],source=e.side?'主门朝'+e.side+'，从'+e.street+'进楼':[2,3,110,116].includes(e.id)?'参照市规划公示与个人矢量图估放':isArts(e.id)?'结合楼群轮廓、屋面和路网校正位置':e.id===79?'柏油路转弯处过街，登护坡步梯到门诊':places.sources[e.id]?'参考第二套矢量估放':e.id>=100?'按土地利用图估放':e.id===7?'按图书馆参考点定位':'依矢量轮廓建模';
   return {id:offset+i,building:e.id,name,alias,label,plan:b,x,z,tx:x,tz:z,door:[e.x,e.z],yaw:Math.atan2(-s,c),type,tag:mark(e.id),category:useOf(e.id,e.type),
      desc:e.through?'齐学楼一层。沿走廊出后门，经过路旁木亭，再直走下楼梯到立行广场。':label+source+'。选择进楼可到一层'+type+'，或沿路线走进门。'}
 });
 const hall=data.find(v=>v.building===108)
 if(hall){
   const [x,z]=hallPoint(0,-8.481)
   Object.assign(hall,{type:'玻璃顶大厅',label:'玻璃顶大厅',alias:'玻璃顶大厅 · 奋斗吧青春 · 中庭',x,z,tx:x,tz:z,yaw:-upperSky.angle,desc:'从东门的展廊走进玻璃顶大厅，面向“奋斗吧！青春！”往前走。顺着任一侧的楼梯上二层，再从另一侧下来。'})
 }
 const i=data.findIndex(v=>v.building===117);
 if(i!==-1){
    const a=data[i];
    Object.assign(a,{name:'6号餐厅',alias:'六餐 · 第六餐厅',type:'一楼餐厅',x:six.spawn[0],z:six.spawn[1],tx:six.goal[0],tz:six.goal[1],label:'一楼六餐',level:1,dining:true,yHint:six.hint,desc:'从 13 号楼南侧进门，一楼是六餐。沿大厅中央的楼梯可以走到二楼七餐。'});
    data.push({...a,id:offset+data.length,name:'7号餐厅',alias:'七餐 · 第七餐厅',type:'二楼餐厅',level:2,x:seven.spawn[0],z:seven.spawn[1],tx:seven.goal[0],tz:seven.goal[1],label:'二楼七餐',yHint:seven.hint,yaw:piHalf-westAngle,desc:'六餐楼上的七餐。选“自动走”会从入口进楼，走完两段楼梯到达二楼。'})
 }
 return data
}
const piHalf=Math.PI/2;
export function buildingAt(items,x,z){
 if(insidePoly(x,z,libraryFootprint()))return items.find(v=>v.building===7);
 return items.find(b=>{const p=b.plan;return p.points?insidePoly(x,z,p.points):Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2})
}
