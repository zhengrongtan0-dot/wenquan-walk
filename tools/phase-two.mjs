import fs from 'node:fs'
import {westFootprints,westSources,W,westParapet,westRoof,westAngle,westBase,westFlights,westCourts} from '../src/west-frame.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const path='src/places.json',places=read(path);
for(let [i,p] of Object.entries(westFootprints)){
 if(i<100)places.recut[i]=p;else places.extra[i]=p;
}
Object.assign(places.uses,{2:'12号宿舍楼',3:'13号宿舍楼',13:'5号餐厅',110:'14号宿舍楼',116:'15号宿舍楼',117:'6、7号餐厅'})
Object.assign(places.aliases,{13:'五号餐厅 · 西区食堂',2:'十二号学生公寓',3:'十三号学生公寓',110:'十四号学生公寓',116:'十五号学生公寓',117:'一楼六餐 · 二楼七餐'})
places.sources[110]=['宿舍楼',23,westSources[110]]
fs.writeFileSync(path,JSON.stringify(places,null,1))
const sources={
 对应关系:{...westSources,13:'用户确认从生科楼往 9 号宿舍走，五餐在右手侧。沿用第一套面要素 B013，与第二套食堂 0 号相符。'},建模原点:W(0,0),模型旋转角_弧度:westAngle,建筑轮廓:westFootprints,规划女儿墙或檐口参考高_m:westParapet,屋面楼梯间或设备间参考高_m:westRoof,
 设计相对标高_m:westBase,大台阶建模参数:westFlights,西侧球场建模中心:westCourts.map(q=>W(...q)),说明:'建筑平面根据公示图中的分段尺寸和位置关系人工转绘。门窗、小构件、附房、内部空间、台地标高、台阶组数与尺寸为场景设计，图上建筑高度不等于竣工实测高度。保留主工程原始几何。规划图中拟建楼未作为已建成的地标纳入。',
 图件:[
  ['12、13号楼批后','https://www.wlmq.gov.cn/wlmqs/c123097/202501/0ba69bac1c3e4472beeac382bce41151.shtml'],
  ['14、15号楼合图','https://www.wlmq.gov.cn/wlmqs/c123097/202512/881d70c6af644d5294821367b7b613c8.shtml'],
  ['14号楼批后','https://www.wlmq.gov.cn/wlmqs/c123097/202510/1d723547528c4bf9aa3b81a48bc900f8.shtml'],
  ['6号食堂与附房批后','https://www.wlmq.gov.cn/wlmqs/c123097/202510/dbf05dbca281453f90ae7f0893bbb09c.shtml'],
  ['14、15号公寓附近地形','https://www.xjnu.edu.cn/info/1069/71502.htm']
 ]
}
fs.writeFileSync('地图资料/西区二期对照.json',JSON.stringify(sources,null,2))
console.log('Building polygons',Object.keys(places.extra).length,Object.values(westFootprints).map(l=>l.length))
