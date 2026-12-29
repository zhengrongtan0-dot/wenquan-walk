import photos from './gallery-data.json' with {type:'json'}
import {searchKey} from './finder.js'
const $=id=>document.getElementById(id)
const aliases={
  64:'图书馆 台阶 双阶 俯瞰',65:'图书馆 停车 休息平台 行远楼 行知楼',66:'四号教学楼 图书馆 广场',67:'生科楼 停车',68:'大学生活动中心 高地',69:'田径场 长下坡',70:'文科八号楼 校医院 护坡',71:'文科 车道',
  72:'文八 文润楼',73:'文七 文溯楼',74:'文六 文津楼',75:'文五 文澜楼',76:'文四 文泽楼',77:'文三 文源楼',78:'文二 文汇楼',79:'文一 文宗楼 钟楼',
  80:'志远亭 致远亭 图书馆坡脚 亭子 凉亭',81:'善思亭 亭子 雪景',82:'大学生活动中心 玻璃顶 奋斗吧青春',83:'钟楼 表盘',
  84:'实测 TIN 草坡 坡脚 致远亭 立行广场',85:'实测 TIN 草坡 楼梯 台阶',86:'实测 TIN 草坡 楼梯 台阶',87:'图书馆 中轴楼梯 双阶 停车平台',
  88:'路牌 文五 文澜楼 外国语学院 潭秋路南门',89:'路牌 胡杨 白桦林',90:'路牌 文四 文泽楼',91:'路牌 润莲 护坡 石笼',92:'路牌 树人 冬景',93:'路牌 四教 四号教学楼 东门',
  94:'图书馆 中轴楼梯 长阶 景观石',95:'图书馆 图书馆正面 图书馆长阶 拱门',
  1:'观景路 大门',4:'善思亭 二教后门 亭子 凉亭',6:'东门 市集',7:'立行广场 二教后门',10:'若水溪 双桥 台阶',
  15:'运动场 操场 足球场',16:'图书馆下坡 草坡 TIN 田径场',17:'草坡 TIN 田径场',18:'食堂旁草地 旧湖址',
  20:'齐学楼 二教后门 善思亭',21:'立行广场 二教后门',22:'若水溪 二教 木桥',
  23:'齐学楼 二教 GIS 实测 TIN 地理信息实验室',24:'西区 12号楼 13号楼 14号楼 15号楼',
  26:'13号宿舍楼 六餐 七餐 附房',27:'五餐 五号食堂 西区',28:'六餐 六七餐厅 西区',29:'七餐 六七餐厅 西区',
  48:'西区 两排灯的广场 两排灯广场 灯柱广场 公寓广场 灯廊广场 12、13号楼中间 12号楼和13号楼之间',
  30:'13号宿舍楼 西区',32:'小足球场',35:'西区 六餐 七餐',38:'一教',39:'三教',40:'四教',62:'西区 12号楼',63:'西区 15号楼'
}
const west=new Set([2,24,25,26,27,28,29,30,35,44,48,62,63]),inside=new Set([23,28,29,82]),nearRear=new Set([4,7,10,20,21,22,23,81])
export function viewGallery(panoramas,go,prepare){
   const panel=$('frames'),grid=$('frameGrid'),q=$('frameLookup'),filters=$('frameFilters')
   const pin=$('skyPin'),link=$('framePin')
   pin.onchange=()=>{link.checked=pin.checked}
   link.onchange=()=>{pin.checked=link.checked}
   const hillside=new Set([16,17,64,65,80,84,85,86,87,94,95])
   const groups=[['全部',()=>true],['高处俯瞰',v=>v.high],['二教周边',(_,i)=>nearRear.has(i)],['西区',(_,i)=>west.has(i)],['室内',(_,i)=>inside.has(i)],['文科楼',(_,i)=>i>=70&&i<80||i===83||[13,14,32,43,55,58,61,88,90,91].includes(i)],['草坡与长阶',(_,i)=>hillside.has(i)],['沿路牌走',(_,i)=>i>=88&&i<=93]]
   let current=-1,active=0,items=null
   const tabs=groups.map(([label],i)=>{
      const btn=document.createElement('button')
      btn.textContent=label;btn.onclick=()=>{active=i;q.value='';paint()}
      filters.append(btn);return btn
   })
   function build(){
      items=panoramas.map((view,i)=>{
         const btn=document.createElement('button'),img=new Image(),label=document.createElement('span')
         const n=String(i+1).padStart(2,'0')
         btn.value=String(i)
         img.alt='';img.src=photos[i].data;img.width=294;img.height=166;img.decoding='async'
         label.textContent=view.name
         const num=document.createElement('small')
         num.textContent=n
         btn.append(img,num,label)
         btn.setAttribute('aria-label',n+' '+view.name)
         btn.onclick=()=>{panel.close();go(i)}
         grid.append(btn)
         return {btn,main:searchKey(view.name),aka:(aliases[i]||'').split(' ').filter(Boolean).map(searchKey),num:n,id:i}
      })
   }
   function paint(center=false){
      const text=searchKey(q.value.trim());let count=0
      tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(active===i)))
      const isNumber=/^[0-9]{1,2}$/.test(text)
      for(const item of items){
         const {btn,main,aka,num,id}=item
         const rank=!text?0:isNumber?(+num===+text?0:8)
            :main===text?0:main.startsWith(text)?1:main.includes(text)?2
            :aka.includes(text)?3:aka.some(key=>key.includes(text))?4:8
         item.rank=rank
         btn.hidden=rank===8||!groups[active][1](panoramas[id],id)
         btn.setAttribute('aria-current',String(id===current))
         if(!btn.hidden)count++
      }
      // Keep the visual order, Tab and Return in sync, including 七餐, which
      // also occurs in the aliases of a nearby exterior view.
      const sorted=items.slice().sort((a,b)=>a.rank-b.rank||a.id-b.id)
      let at=grid.querySelector('button')
      for(const {btn} of sorted){
         if(at!==btn)grid.insertBefore(btn,at)
         else at=at.nextElementSibling
      }
      $('frameEmpty').hidden=count>0
      $('frameTotal').textContent=count+' 处'
      grid.scrollTop=0
      if(center&&items[current]&&!items[current].btn.hidden)items[current].btn.scrollIntoView({block:'center',behavior:'instant'})
   }
   function open(index){
      if(panel.open)return
      prepare()
      current=index;active=0;q.value=''
      if(!items)build()
      panel.showModal();filters.scrollLeft=0;paint(true)
      $('closeFrames').focus({preventScroll:true})
   }
   panel.addEventListener('keydown',e=>{
      // Keep the soft keyboard closed on touch screens. A physical number key
      // starts a lookup from any gallery button without a separate click.
      if(e.target!==q&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.isComposing&&/^[0-9]$/.test(e.key)){
         e.preventDefault();e.stopPropagation()
         q.focus({preventScroll:true});q.value=e.key;active=0;paint()
         return
      }
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();panel.close()}
   })
   q.oninput=()=>{active=0;paint()}
   q.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();grid.querySelector('button:not([hidden])')?.click()}
   }
   $('closeFrames').onclick=()=>panel.close()
   panel.addEventListener('click',e=>{
      if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
   })
   return {show:open,get active(){return panel.open},get keep(){return pin.checked}}
}
