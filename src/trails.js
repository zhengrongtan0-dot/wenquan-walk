// Waypoints remain in the collision solver's frame. A look target is
// [x, z, height above local ground]. Pauses are only at marked viewpoints.
import {avenueName} from './road-plan.js'
import {ridgeLane,ridgeRoute,toDining,plazaRoute,descent} from './campus-grade.js'
import {clinicLocal,clinicAccess,outpatient} from './arts-plan.js'
const highLane=ridgeLane.slice().reverse()
const toPlaza=[[0,21],[-34,16],[-68.5,16],[-87,16]]
export const leftTurn=[[-87,16],[-95.18,12.565],[-104.996,12.747]]
export const highParking=ridgeRoute.slice(2)
const labLane=[[-29.7,-98.34],[-26.32,-104.45],[-27.18,-125.27],[-27.18,-145.63],[-49.47,-145.63],[-67.18,-145.77]]
export const toCenter=[[-77.2,-98.5],[-39.2,-98.5],[-17.37,-92.02],[-2.25,-96.45],...highLane.slice(1,7)]
export const toTrack=[[-122.11,-247.5],[-126,-231.25],...descent.slice(2),[186,-239.3],[208,-246.7],[224.5,-246.7],[234.05,-240.11],[253,-223.41],[279,-204.3],[279,-177]]
export const artsStreet=[[331.31,50.765],[348.9,50.765],[361.49,50.765],[361.49,94.44],[361.49,140.18],[361.49,185.84],[361.49,208.43],[322.25,209.12],[318.41,222.18],[320.84,238.15],[319.8,265.29],[299.54,265.29],[299.54,282.82],[298.31,331.33],[298.13,382.45],[290.24,382.45]]
export const hospitalVisit=[[331.31,50.765],[349.2,50.765],[356.84,50.765],[356.83,29.93],[356.22,9.07],[359.94,-4.29],[369.27,-12.84],...clinicAccess,outpatient(12.45,26.7)]
export const sceneTrails={
 7:{name:'图书馆到田径场',caption:'两段长阶、四教、山上停车场、生科楼、活动中心、五餐长下坡',id:10,
   start:plazaRoute[0],points:[
    ['第一段长阶',plazaRoute.slice(1,3),[0,26,8],4.13],
    ['行远楼与停车平台',[[0,66.72]],[-38.6,60.83,7.35],4.23,1.22],
    ['行知楼',[[0,53.9]],[63.22,58.56,7.47],4.83,1.25],
    ['第二段长阶',[[0,46.3],[0,33.2]],[0,-1.58,8.96],4.06],
    ['图书馆前广场',[[0,21]],[0,-9,18.62],4.46,2.06],
    ['向左去四教',toPlaza.slice(1),null,6.43],
    ['四号教学楼东门',leftTurn.slice(1),[-108.095,12.805,5.15],3.94,1.42],
    ['往高处走',[...leftTurn.slice(0,-1).reverse(),...highParking.slice(1,4)],[-83.8,-54,3.51],6.49],
    ['上坡到停车场',highParking.slice(4,-1),null,5.57],
    ['高地停车场',toCenter.slice(0,2),null,6.71],
    ['沿生科楼东侧往北',labLane.slice(0,4),null,6.03],
    ['生科实验楼东门',labLane.slice(4),[-80.055,-146.165,5.78],4.89,1.76],
    ['从内院折回',labLane.slice(0,-1).reverse(),null,6.82],
    ['走向活动中心',toCenter.slice(2,4),null,6.15],
    ['大学生活动中心',highLane.slice(1,7),[21.74,-139.01,6.64],5.46,1.31],
    ['高地转弯',highLane.slice(7,13),null,5.92],
    ['俯瞰篮球场',highLane.slice(13,15),[112,-176,2.49],5.92,.8],
    ['生科楼北侧',highLane.slice(15),null,6.59],
    ['下坡往五餐',toDining.slice(5,7),null,6.24],
    ['五号餐厅',[...toDining.slice(7),toTrack[0]],[-121.9,-255,5.43],4.73,1.88],
    ['转向操场',toTrack.slice(1,2),null,5.38],
    ['五餐长下坡',toTrack.slice(2,11),null,8.45],
    ['走进田径场',toTrack.slice(11),[279,-179,1.1],6.21]
   ]},
 8:{name:'文八走到文一',caption:'沿平坦的柏油路看护坡、连廊、球场和钟楼',id:14,
   start:artsStreet[0],points:[
    ['文八门前的护坡',artsStreet.slice(1,2),[381,29.4,1.24],3.66,1.68],
    ['回望文润楼',artsStreet.slice(2,3),[326,50.78,9.64],4.25,1.67],
    ['文七 · 文溯楼',artsStreet.slice(3,4),[347.2,94.44,6.96],4.5,1.11],
    ['文六 · 文津楼',artsStreet.slice(4,5),[347.2,140.12,7.64],4.77,1.14],
    ['文五 · 文澜楼',artsStreet.slice(5,6),[317.72,186.19,9.12],5.27,1.24],
    ['穿过路口',artsStreet.slice(6,9),null,5.42],
    ['文四 · 文泽楼',artsStreet.slice(9,10),[311.3,238.13,6.9],3.85,1.32],
    ['排球场',artsStreet.slice(10,12),[322,298,2.81],4.98],
    ['文三 · 文源楼',artsStreet.slice(12,13),[289.45,282.8,6.73],4.07,1.27],
    ['文二 · 文汇楼',artsStreet.slice(13,14),[269.88,331.39,8.5],4.85,1.29],
    ['文一钟楼',[[298.26,355.35]],[282.64,369.73,21.42],4.26,1.74],
    ['文一 · 文宗楼',artsStreet.slice(14),[285.8,382.45,5.72],4.52]
   ]},
 9:{name:'文八到校医院',caption:'沿平路往北走，过街后登上护坡步梯，穿过院门到门诊',id:30,
   start:hospitalVisit[0],points:[
    ['文八门前',hospitalVisit.slice(1,3),[381,27.1,.91],4.39,1.09],
    ['沿柏油路往北',hospitalVisit.slice(3,5),null,5.27],
    ['柏油路弯道',hospitalVisit.slice(5,7),[389.82,-10.52,1.72],4.04,1.13],
    ['过街到坡脚',hospitalVisit.slice(7,10),[394,-8.5,1.65],3.92,.92],
    ['沿护坡步梯向上',hospitalVisit.slice(10,11),[404,-5,4.2],2.21,1.01],
    ['坡顶廊架',hospitalVisit.slice(11,13),[403.7,-4.91,3.8],2.45,1.23],
    ['校医院院门',hospitalVisit.slice(13,15),[415,-.5,3.23],2.39,.71],
    ['门诊入口',hospitalVisit.slice(15),[418,1.28,3.47],2.66]
   ]}
}
export function walkingScript(n){
 let tr=sceneTrails[n],path=[],stages=[]
 for(const [label,coords,focus,pace,hold] of tr.points){
    for(let i=0;i<coords.length;i++){
       const p=coords[i],prev=path.at(-1)||tr.start
       if(Math.hypot(p[0]-prev[0],p[1]-prev[1])<.014)continue
       path.push(p)
       stages.push({label,focus,pace,hold:i===coords.length-1?hold||0:0})
    }
 }
 return {name:tr.name,id:tr.id,start:tr.start,path,stages}
}

export function streetZone(x,z){
 if(Math.abs(x)<19.16&&z>=33.8&&z<88.9){
    if(z>76.9)return '图书馆 · 第一段长阶'
    if(z<45.7)return '图书馆 · 第二段长阶'
    return '行远楼与行知楼 · 休息平台'
 }
 if(Math.abs(x)<40&&z>=6.4&&z<33.8)return '图书馆前广场'
 if(x> -102&&x< -48&&z> -110&&z< -85)return '生科楼前停车场'
 if(x> -119&&x< -80&&z> -87&&z< -38)return '四教到生科楼 · 上坡'
 if(x>=-134&&x<153&&z> -242&&z< -224)return '五餐到操场 · 长下坡'
 if(x>352.12&&x<358.18&&z>-19.67&&z< -6.22)return '博雅餐厅 · 东侧宽阶'
 if(x>352.17&&x<373&&z>=-36.63&&z<=-19.67)return '博雅餐厅 · 花架广场'
 if(x>353&&x<409&&z>=-83&&z< -71.2)return '北苑食堂前'
 if(x>356&&x<377&&z>=19&&z<424)return '文科楼前 · 柏油路'
 if(x>372&&x<445&&z<43&&z> -39){
    const [a,b]=clinicLocal(x,z)
    if(Math.abs(b-26.7)<2.25&&a>=-23.1&&a< -12.13)return '校医院 · 护坡步梯'
    if(a>=-12.13&&a<1.1&&b>=12&&b<42)return '校医院 · 院门'
    if(a>1.1&&a<15.5&&b>3&&b<50)return '校医院 · 前院'
 }
 return avenueName(x,z)
}
export function trailCards(E,begin){
 const by=id=>document.getElementById(id),pane=by('trailPanel'),btn=by('trailToggle')
 function show(on){
    pane.hidden=!on;btn.setAttribute('aria-expanded',String(on))
    if(on)by('trail7').focus()
 }
 by('trailClose').onclick=()=>{show(false);btn.focus()}
 btn.onclick=()=>show(pane.hidden)
 pane.onclick=e=>{if(e.target===pane)show(false)}
 for(let n of [7,8,9]){
    const {name,start,path,stages}=walkingScript(n)
    let len=0,tm=0,p=[start],r=[[0,E.level(...start)]]
    for(let i=0;i<path.length;i++){
        const [x,z]=p.at(-1),[u,v]=path[i],d=Math.hypot(x-u,z-v),k=Math.ceil(d/2.43)
        tm+=d/stages[i].pace+stages[i].hold
        for(let j=1;j<=k;j++)r.push([len+d*j/k,E.level(x+(u-x)*j/k,z+(v-z)*j/k)])
        len+=d;p.push(path[i])
    }
    const y=r.map(([s,h])=>h),min=Math.min(...y),max=Math.max(...y)
    const card=by('trail'+n)
    card.querySelector('strong').textContent=name
    card.querySelector('small').textContent=sceneTrails[n].caption
    card.querySelector('em').textContent='约 '+Math.round(len)+' 米　'+Math.floor(tm/60)+' 分 '+String(Math.floor(tm%60)).padStart(2,'0')+' 秒'
    const c=card.querySelector('canvas').getContext('2d')
    c.lineJoin='round';c.lineCap='round';c.strokeStyle='#247462';c.lineWidth=4.18;c.beginPath()
    for(let [s,h] of r)c.lineTo(6+188*s/len,36-50*(h-(max+min)/2)/Math.max(1,max-min))
    c.stroke();c.lineTo(194,70);c.lineTo(6,70);c.closePath();c.fillStyle='#43877230';c.fill()
    card.onclick=()=>{show(false);begin(n)}
 }
 return show
}
