// Print the guide and its view index from the game's own captures.
import {start} from './browser.mjs'
import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const vr=JSON.parse(fs.readFileSync('src/vistas.json','utf8'))
const indices=Math.ceil(vr.length/16)
assert.ok(vr.length>=84&&vr.length<=99)
const pad=i=>String(i).padStart(2,'0')
const shots=new Map()
for(let key of fs.readdirSync('.work').filter(s=>/^(?:vr\d+|still_\w+|sky-controls)\.jpg$/.test(s))){
 const quality=key==='sky-controls.jpg'?97:88
 const width=key==='still_end.jpg'?1440:key.startsWith('vr')?566:818
 const image=await sharp('.work/'+key).resize({width,withoutEnlargement:true}).jpeg({quality,mozjpeg:true}).toBuffer()
 shots.set(key.slice(0,-4),image)
}
const pic=(key,alt='')=>'<img alt="'+alt+'" src="data:image/jpeg;base64,'+shots.get(key).toString('base64')+'">'
const k=text=>'<kbd>'+text+'</kbd>'
const caption=(key,label,n,body='')=>'<figure>'+pic('still_'+key,label)+'<figcaption><b>'+n+'</b>'+label+'</figcaption>'+(body?'<p>'+body+'</p>':'')+'</figure>'

const css=String.raw`
@page{size:1123px 794px;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body,html,main,h1,h2,h3,p,figcaption,figure{margin:0;padding:0}
body{background:#faf7ed;color:#183e35;font:16px/1.56 'Microsoft YaHei','Noto Sans SC',sans-serif}
section{width:1123px;height:794px;position:relative;break-after:page;padding:29px 45px 18px;overflow:hidden}
section:last-child{break-after:auto}
header,footer,.line{display:flex;align-items:center;justify-content:space-between;gap:12px}
header,footer{font-size:14px;font-weight:600;letter-spacing:.85px}
header{color:#306b59;border-bottom:1px solid #b9cdbf;height:32px;padding-bottom:12px}
footer{color:#4c6b61;position:absolute;bottom:21px;left:45px;right:45px;letter-spacing:.2px;border-top:1px solid #c3d3c6;padding-top:12px;font-size:13.5px;font-weight:400}
a{color:#0c604a;text-decoration:underline;text-underline-offset:3px}
.links{display:flex;align-items:center;gap:19px;margin-top:15px;font-size:14px;font-weight:700}
.links a{font-weight:600;font-size:14px;color:#216855}
.links strong{font-weight:700;letter-spacing:.3px}
.dots{margin-right:9px;display:inline-grid;grid-template-columns:9px 9px;gap:2px;vertical-align:-4px}
.dots i{width:9px;height:9px;border-radius:50%;background:#fb9b98}
.dots i+i{background:#44987f}.dots i+i+i{background:#f7aa46}.dots i+i+i+i{background:#7ca4da}
.page{display:flex;align-items:center;gap:17px;text-transform:uppercase;font:700 13px/1.4 Arial;letter-spacing:1px}
.page em{background:#115846;color:#fff8e7;padding:2px 11px;border-radius:2px;font-style:normal;min-width:41px;text-align:center}
h1{color:#073e35;line-height:1.2;font-size:39px;letter-spacing:1px;font-weight:800}
h2{line-height:1.4;color:#104d40;font-size:24px;letter-spacing:.75px}
h3{font-size:19px;color:#164f43;margin-bottom:4px}
p{line-height:1.68;font-size:16px;color:#34564d}
strong{color:#0d4338}
kbd{font:700 .93em/1.3 'Segoe UI','Microsoft YaHei';display:inline-block;min-width:21px;text-align:center;border:1px solid #abc3b3;border-bottom-width:2px;border-radius:4px;padding:0 5px;margin:0 2px;background:#fffff8;color:#135b4c;vertical-align:1px;letter-spacing:.3px}
.title{height:85px;display:flex;align-items:center;justify-content:space-between}
.title span{font-size:15px;color:#3f6a5b}
figure img{width:100%;height:100%;display:block;object-fit:cover;border-radius:6px}
figcaption{font-weight:700;font-size:17.5px;margin:9px 0 4px;color:#154a3d;display:flex;align-items:center;gap:9px}
figcaption b,.point{display:inline-block;color:#faf7ed;background:#286655;font:700 14px/1.6 'Segoe UI';min-width:31px;text-align:center;letter-spacing:.4px;padding:0 5px;border-radius:3px}
.cover{display:grid;grid-template-columns:403px 1fr;min-height:361px;align-items:stretch;background:#0c473d;margin:24px 0 29px;border-radius:8px;overflow:hidden}
.cover .lead{padding:28px 28px 21px 31px}
.lead div{letter-spacing:3px;color:#ffdb76;font-weight:700;font-size:15px}
.lead h1 span{display:block;font-size:27px;letter-spacing:.6px;margin-bottom:3px}
.lead h1{font-size:47px;line-height:1.25;color:#fff0c6;margin:11px 0 10px;letter-spacing:3px}
.lead p{color:#e0efe4;font-size:16px;line-height:1.85}
.lead p+p{margin-top:12px;color:#ffedae}
.cover img{width:100%;height:100%;object-fit:cover}
.columns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px}
.columns article{border-top:3px solid #85b89a;padding-top:12px}
.columns article:nth-child(2){border-color:#f1b954}
.columns article:nth-child(3){border-color:#ec9981}
.columns h2{font-size:21px;margin:0 0 9px}
.columns p{font-size:16px;line-height:1.8}
.columns p+p{margin-top:5px}
.sky{display:grid;grid-template-columns:367px 1fr;gap:27px}
.sky>img{width:367px;height:570px;object-fit:cover;object-position:center;object-fit:contain;border-radius:7px}
.skyText{padding:0 1px}
.skyText p,.routes p{font-size:15.4px}
.skyText h3{margin-top:15px}.skyText h3:first-child{margin-top:0}
.row{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.row img{height:178px}
.mini{margin:17px 0 7px;gap:10px}
.mini img{height:123px}
.mini figcaption{font-size:15px}
.mini b{font-size:13px;background:#d4e9d7;color:#144339}
.remark{padding:10px 15px;background:#f8eabd;border-radius:4px;vertical-align:middle;color:#3d4b2a}
.routes .row{gap:20px;margin-top:9px}
.routes figcaption,.west figcaption{font-size:17px;margin:7px 0 1px}
.routes article+article{border-top:1px solid #b0c9bb;margin-top:17px;padding-top:15px}
.routes h2{font-size:20px;letter-spacing:.2px}
.routes h2 span{font-size:15px;font-weight:400;float:right;line-height:29px;color:#497367}
.routes img{height:147px}
.west{row-gap:21px;column-gap:21px}
.west p{font-size:15px;line-height:1.58}
.west img{height:172px}
.west figure{min-height:267px}
.index h1{font-size:34px}
.index .title{height:76px}
.atlas{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 16px}
.atlas figure{position:relative;min-width:0}
.atlas img{height:111px;border-radius:4px;object-position:center 52%}
.atlas b{background:#154937;font-size:13.5px}
.atlas figcaption{margin:5px 0 0;white-space:nowrap;font-size:15.5px;line-height:23px}
.atlas small{position:absolute;top:7px;right:7px;display:block;color:#174337;font-weight:700;background:#ffe495;font-size:12px;padding:0 6px;border-radius:2px}
`

const viewLink='<a href="https://vr.om.cn/view/543119" target="_blank" rel="noopener">联网查看早期全景实拍 ↗</a>'
const section=(i,name,content,note,bottom='新疆师范大学云游览|奶蛙漫游',cl='')=>`<section id="p${i}" class="${cl}">
<header><span><b class="dots"><i></i><i></i><i></i><i></i></b>新疆师范大学　/　温泉校区</span><span class="page">${i>1?'<a href="#p1">回到目录</a>':''}${name}<em>${pad(i)} / ${5+indices}</em></span></header>
<main>${content}</main><footer><span>${note}</span><span>${bottom}</span></footer></section>`
const title=(big,small)=>`<div class="title"><h1>${big}</h1><span>${small}</span></div>`
let pages=[section(1,'开始游览',`
<div class="cover"><div class="lead"><div>温泉校区　·　四季漫游</div>
<h1><span>新疆师范大学云游览</span>奶蛙漫游</h1>
<p>从图书馆广场出发，带上奶鼠和奶蛋，去二教后门看下课的人群，再到西区吃晚饭。</p>
<p>用 Edge 或 Chrome 打开《奶蛙游新师.html》。<br>请等模型加载完毕。</p></div>${pic('still_end','图书馆前的奶鼠、奶蛙和奶蛋')}</div>
<div class="columns">
<article><h2>自己走</h2>
<p>用 ${k('WASD')} 走动，按住 ${k('Shift')} 跑，空格跳跃。拖动鼠标转向，滚轮调距离。</p>
<p>用 ${k('1')} ${k('2')} ${k('3')} 换主角，${k('C')} 切换结伴或独行，${k('G')} 挥手或跳舞。</p>
<p>在田径场靠近足球，面向球门按空格射门。</p></article>
<article><h2>让奶蛙带路</h2>
<p>按 ${k('M')} 选地点，点“自动走”或“传送”。切到“楼宇用途”还能按楼名查入口。</p>
<p>按 ${k('J')} 依次游览 54 个盖章点。用移动键接管，按 ${k('R')} 回到图书馆广场。</p>
<p>想走一段短线，按 ${k('U')} 从二教后门出发。</p></article>
<article><h2>挑一个角度</h2>
<p>按 ${k('Z')} 直接看图选景，${k('K')} 切换机位。${k('L')} 可试三个山上的角度。</p>
<p>按 ${k('V')} 切换跟随、第一人称或航拍。航拍时按 ${k('Q')} 下降，按 ${k('E')} 上升。</p>
<p>触屏用左侧摇杆移动，拖动画面转向。</p></article>
</div><nav class="links"><strong>快速翻页</strong><a href="#p2">O　环境与拍照</a><a href="#p3">两条下坡路</a><a href="#p4">西区餐厅</a><a href="#p5">精选路线</a><a href="#p6">01—16</a><a href="#p7">17—32</a><a href="#p8">33—48</a><a href="#p9">49—64</a><a href="#p10">65—80</a><a href="#p11">81—${vr.length}</a></nav>`,'按 H 查看全部按键或调整画质，按 B 开启环境声，按 F 全屏，按 Esc 返回。','非官方三维场景　·　离线版'),
section(2,'校园环境',title('在同一个地方等四季','按 '+k('O')+' 或点右上角时刻打开环境设置')+`
<div class="sky">${pic('sky-controls','校园环境面板')}<div class="skyText">
<h3>换季节，也能只换天气</h3>
<p>按 ${k('Y')} 依次切换春夏秋冬，按 ${k('N')} 切换晴朗、多云、阴天、下雨、有雾和下雪。想看雪停后的脚印，先勾选“保留积雪”，再把下雪改成晴朗。</p>
<h3>按照片的日期和时刻看校园</h3>
<p>展开“日照日期”，可输入时间、选日期，或点“初雪”和“下课”还原拍摄时刻。按 ${k('T')} 跳到下个时段。选“240 倍”，约 6 分钟看完一天。</p>
<h3>看着天空、树叶和行人一起变</h3>
<p>“自动轮换”能分别开启季节和天气，也能同时开。季节每 60 秒变一次，天气每 45 秒变一次。切到全景前勾选“全景沿用当前环境”，就能带着这场雨去别处。</p>
<div class="row mini">${caption('clock','钟楼指针','时刻')}${caption('rain','雨伞与湿路','下雨')}${caption('tracks','回头看脚印','积雪')}</div>
<p class="remark"><strong>四季同框</strong>　按 ${k('P')} 进入拍照模式，按 ${k('Enter')} 保存当前画面，按 ${k('X')} 把同一构图的春晴、夏雨、秋阳和冬雪拼成一张照片。全景里也能拍。</p>
</div></div>`,'采用北京时间，默认按四季代表日估算日照。天气由游戏模拟，离线也能调节。')];


pages.push(section(3,'步行路线',title('两条下坡路','在 '+k('M')+' 地图上选目的地，点“地势”看步行剖面')+`
<div class="routes">
<article><h2>从二教后门到立行广场 <span>模型步行剖面　约 214 m　/　下降约 13.1 m</span></h2>
<div class="row">${caption('late','19:13，走出二教后门','21')}${caption('pavilion','善思亭在路旁','05')}${caption('stairs','直走下台阶','22')}</div>
<p>按 ${k('U')} 让奶蛙带路。出门看左边的双层亭顶，再看另一侧的秋千。沿步道直行，下楼梯后到立行广场。想从空中看双阶、木桥和若水溪，按 ${k('Z')} 搜索“23”。“81”看致远亭，“85”到“87”看草坡和长梯。</p>
</article>
<article><h2>从图书馆广场到田径场 <span>模型步行剖面　约 421 m　/　下降约 12.8 m</span></h2>
<div class="row">${caption('down','从图书馆一侧下行','17')}${caption('survey','右手边的实测草坡','I')}${caption('track','走到跑道旁','16')}</div>
<p>按 ${k('R')} 回图书馆广场，在地图选田径场，点“自动走”。按 ${k('I')} 查看草坡上的 106 个测点和 195 个三角面。脚下数值由所在三角面插值得到，走出实测范围后会停止读数。</p>
</article></div>`,'图中数字为选景编号。实测坡面按下行方向估放，其他地形、台阶和路线长度均为模型估计。'))
pages.push(section(4,'西区生活',title('从五餐到七餐','按 '+k('M')+' 搜“十四号宿舍”可到楼前，按 '+k('Z')+' 搜“27”看初雪')+`
<div class="row west">
${caption('five','去九号楼路上的五餐','28','从生科楼往 9 号宿舍楼走，五号餐厅就在右手边。秋天能在门前看到橙红色的树冠。')}
${caption('west','从空中看西区','25','从高处辨认 12 至 15 号宿舍楼、餐厅和球场。点“到附近”，再打开地图选择想去的楼。')}
${caption('snowbank','13 号楼窗外','27','18:27，坡地落雪，近处是餐厅附楼的平屋面。附楼暂按一层建模，主楼有两层餐厅。')}
${caption('dining','六餐在一楼','29','13 号楼南边是六餐和七餐共用的楼。先选“六餐”，点“到这里”，在一楼转一圈。')}
${caption('up','从一楼走楼梯','M','在地图选七号餐厅，点“自动走”。楼梯接到二楼，沿途可以随时用移动键接管。')}
${caption('seven','从七餐回望','30','上到二楼后回头，可以看到挑空的楼梯口。也能直接用 30 号机位进入二楼。')}
</div>`,'西区新楼综合规划公示、个人矢量图和校园实拍复原。室内陈设及楼梯位置为示意。'))
const frame=(n,label,note)=>'<figure>'+pic('vr'+(n-1),label)+'<figcaption><b>'+pad(n)+'</b>'+label+'</figcaption><p>'+note+'</p></figure>'
pages.push(section(5,'精选路线',title('爬长阶，走平路','按 '+k('M')+' 点“精选路线”，或按 '+k('7')+' '+k('8')+' '+k('9')+' 直接出发')+`
<div class="row west">
${frame(65,'先上第一段长阶','按 '+k('7')+' 从中轴出发，走到行远楼与行知楼之间能停车的大平台。再上第二段到馆前广场。模型两段各 24 级。')}
${frame(67,'面朝图书馆向左走','左转去四教东门。上坡穿过停车场，从生科楼东侧走进内院，再折回活动中心。沿途可按 '+k('J')+' 停下来看风景。')}
${frame(70,'五餐前的长下坡','从高地往下走，经过五餐和宿舍区，再顺长坡走到田径场。全程约 1.46 公里，自动走约 4 分 07 秒。')}
${frame(71,'站在文八门前','按 '+k('8')+' 从文润楼门前出发。对面是分层的护坡，校医院在坡顶后面，从门口看不见。')}
${frame(72,'文八走到文一','沿平坦的柏油路，经过连廊和球场，走到文一钟楼。全程约 429 米。按 '+k('Z')+' 搜 73 至 80 可逐栋看楼。')}
${frame(15,'上坡到校医院','按 '+k('9')+' 从文八重新出发，在弯道过街，沿护坡步梯走到院门。全程约 143 米，高差为估计。')}
</div>`,'角标为机位编号。精选路线途中按 J 暂停或继续，用 WASD 或摇杆接管。距离与用时按模型估算。'))
for(let part=0;part<indices;part++){
 const first=1+part*16,last=Math.min(vr.length,first+15)
 const cells=vr.slice(first-1,last).map(({name,high},i)=>`<figure>${pic('vr'+(first+i-1),name)}${high?'<small>高处</small>':''}<figcaption><b>${pad(first+i)}</b>${name}</figcaption></figure>`).join('')
 pages.push(section(6+part,'机位索引',title('看图选景　'+pad(first)+' — '+pad(last),'按 '+k('Z')+' 搜索两位编号或地点名，选中图片后拖动环视')+'<div class="atlas">'+cells+'</div>'+(part===5&&vr.length<=88?`<div class="row west" style="margin-top:22px">${frame(83,'走进玻璃顶大厅','按 M 切换到楼宇用途，搜“活动中心”。沿东侧展廊走进中庭，两侧弧形楼梯通往同一座平台。')}${frame(81,'图书馆长梯下的致远亭','沿着长梯往下走，在坡脚左转。木亭旁有两棵树和成排的蓝色单车。二教后门的双层木亭是善思亭。')}</div>`:''),
 '黄标为高处机位，点“到附近”落地。其他机位点“到这里”即可行走。按 Esc 退出全景。',part===indices-1?viewLink:'画面来自游戏内三维场景','index'))
}
const html=`<!DOCTYPE html><html lang="zh-CN"><meta charset="UTF-8"><title>新疆师范大学云游览|奶蛙漫游 · 游览手册</title><style>${css}</style><body>${pages.join('')}</body></html>`
const {browser,page,issues}=await start(1123,794)
try{
  await page.emulateMedia({media:'print'})
  await page.setContent(html,{waitUntil:'load'})
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
  const result=await page.evaluate(()=>[...document.querySelectorAll('section')].map(s=>{
    const main=s.querySelector('main'),gap=s.querySelector('footer').getBoundingClientRect().top-main.getBoundingClientRect().bottom
    return {clearance:Math.round(gap),oversize:[...s.querySelectorAll('main,figure,p,figcaption,article,footer,h1,h2,h3')].filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1).map(q=>q.textContent.slice(0,32))}
  }))
  console.log('Proof',result)
  fs.mkdirSync('.work',{recursive:true})
  fs.writeFileSync('.work/guide.html',html)
  const pdf=await page.pdf({printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
  assert.deepEqual(issues,[]);assert.equal(result.length,5+indices)
  assert.ok(result.every(p=>p.clearance>=5&&p.oversize.length===0))
  fs.mkdirSync('文档',{recursive:true})
  fs.writeFileSync('文档/游览手册.pdf',pdf)
  console.log('Guide',pdf.length,'bytes')
}finally{await browser.close()}
