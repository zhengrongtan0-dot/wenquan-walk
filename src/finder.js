import places from './places.json' with {type:'json'}
const number=n=>'零一二三四五六七八九'.indexOf(n);
export function searchKey(s=''){
   return String(s).normalize('NFKC').toLowerCase().replace(/第|[\s·、.，。/]/g,'')
      .replace(/志远/g,'致远').replace(/景观湖|原湖址|旧湖/g,'草地')
      .replace(/([一二三四五六七八九]?)十([一二三四五六七八九]?)/g,(_,a,b)=>String((a?number(a):1)*10+(b?number(b):0)))
      .replace(/[一二三四五六七八九]/g,n=>String(number(n))).replace(/两/g,'2')
      .replace(/([1-4])教(?!学)/g,'$1教学楼').replace(/([1-7])餐(?!厅)/g,'$1餐厅')
      .replace(/学生公寓|寝室|公寓楼?|宿舍楼?/g,'宿舍')
      .replace(/([0-9])(?:栋楼?|号楼)(?!群)/g,'$1宿舍').replace(/([0-9])号/g,'$1')
      .replace(/食堂/g,'餐厅')
}
const extra={
  22:['两排灯的广场','两排灯广场','灯柱广场','公寓广场','灯廊广场','12和13号楼之间','12、13号楼中间','12号楼和13号楼之间'],
  5:['二教','二教后门','齐学楼','地理信息实验室'],9:['生科楼','生物实验楼'],10:['操场','运动场','足球场'],
  32:['活动中心','玻璃顶大厅','奋斗吧青春'],13:['五餐','西区餐厅'],23:['TIN','实测斜坡','图书馆楼梯'],29:['景观湖','原湖址'],
  53:['志远亭','图书馆下坡','图书馆坡脚','长梯下的亭子','凉亭','木亭'],44:['善思亭','二教后门亭子','木亭','凉亭','二教亭子'],45:['二教楼梯','立行广场台阶'],46:['双桥','水景台阶'],
  51:['第六餐厅','六餐','六七餐厅','六七餐','6、7号餐厅'],52:['第七餐厅','七餐','六七餐厅','六七餐','6、7号餐厅']
};
export function matchesQuery(item,query,groups){
 if(!query)return true;
 const id=item.building??(typeof item.where==='number'?item.where:0);
 const list=[item.name,item.type,item.alias,item.tag,...(item.building?[groups[item.category][0]]:extra[item.id]||[])];
 if(id&&id!==117)list.push(places.aliases[id],places.uses[id]);
 if(id===117||item.dining)list.push('六七餐厅','六七餐','6、7号餐厅');
 if(id===38)list.push('二教','二教后门','地理信息实验室');
 if(id===9)list.push('生科楼');
 const nums=item.name.match(/^(\d+)号/);
 if(nums&&(item.type.includes('宿舍')||item.type.includes('寝室')||item.type.includes('餐厅'))){
   let q=query.match(/^(\d+)(宿舍|餐厅)/);
   if(q&&q[1]!==nums[1]&&q[1]!=='67')return false
 }
 return list.some(n=>n&&searchKey(n).includes(query))
}

