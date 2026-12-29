// Build a portable, network-free comparison from two genuine versions.
// --capture needs the local history of this repository. No GitHub traffic.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {start} from './browser.mjs'
const grades=[
 ['rim7','实测草坡下沿','看树与道路之间的草地。这里原本有一道陡壁，调整后，坡脚和道路连续相接。',[179.11,null,-24.75,1.815,-.027,57,1,636]],
 ['v86b','从坡脚回望长梯','从同一处向上看，原先突起的草埂已接入踏步侧边。每级高约 18 厘米。',[155.46,null,-68.4,-1.183,-.117,57]],
 ['v87a','长梯与实测边线','沿实测地块临梯两条边的总体走向布梯。测点与三角面在两个版本中的位置相同。',[148,52,-91,-2.884,.95,54]],
 ['rise','图书馆中轴长阶','下段和上段长阶各增至 24 级。沿中轴走到图书馆前，共上升约 7.68 米。',[-3.3,null,98.5,.048,-.244,56,1,853]],
 ['v88a','两段长阶间的平台','行远楼和行知楼之间保留一段可以停车的平地，平台在第一段长阶尽头。',[-26,17.5,94,.477,.22,58]],
 ['librarySteps','走近图书馆','从平台沿中轴向上看，蓝色玻璃窗、五个拱洞和檐口下方的红色标语逐渐清晰。',[-6.48,null,59.5,.03,-.356,51,1,941]],
 ['gardenStone','长阶左侧的景观石','从广场左侧回望，花池里的景观石与四球灯分列步道两侧。石上文字在照片中难以辨清，仅以红色痕迹表示。',[-8,null,119,-.318,-.131,30,1,1201]],
 ['tqDoor','潭秋路旁的文五南门','透过树干能看见外国语学院的弧形门楣，右侧的连廊通向楼内。沿路牌旁的步道可以进出。',[270.3,null,221,-.043,-.117,33,3,1009]],
 ['hyTrees','胡杨大道的白桦','路牌背后增加草带和白桦，石凳沿步道排布。树干下段留有冬日可见的黄带。',[37.33,null,247.48,-1.204,-.055,36,3,923]],
 ['rlStone','润莲路旁的冬藤','在文八一侧看向护坡，落叶后可以看到碎石砌面、枯藤和坡脚的石笼。',[364.41,null,54.12,2.111,.076,26,3,899]]
]
const data=[
 ...grades,
 ['lxView','文八门前的路边','沿街的柏油路保持水平。过街后先看到爬藤和石砌护坡，坡顶挡住了校医院。',[356.9,null,50.76,1.112,-.119,64]],
 ['lxStair','从坡脚看步梯','沿两侧护栏上行，在坡顶进入校医院前院。模型用 32 个踏步表达约 5.76 米的高差。',[373.249,null,-16.93,1.974,-.178,65,1,967]],
 ['lxClinic','坡上的校医院','穿过浅色门楼才到院内。两侧是低矮红砖附房，二层门诊楼退到院后。',[394.669,null,-8.728,1.974,-.158,64]],
 ['lxRoad','文科楼前柏油路','看白色过街线、薄荷绿车棚和两侧树带。车道向文八方向平缓转弯，沿程没有纵坡。',[355,23,209,-.425,.404,61]],
 ['lxSquare','从立行广场看文八','从广场望向教学楼，能看见低层门廊、楼间连桥与台地上的乒乓球桌。',[218,24,88,2.06,.421,62]],
 ['lxClock','文一到文四的球场','一侧是长护坡，另一侧是红绿相间的连续球场。球场和钟楼之间留有林荫步道。',[355,23,209,-2.86,.49,63]],
 ['lxBell','文一转角钟楼','看钟面、塔顶收边和两侧的窗列。楼前拱廊与球场一侧的步道相接。',[327,17,328,-2.337,.198,48]],
 ['lxStep','两段长阶的起点','沿中轴朝图书馆走。上完第一段长阶，先到行远楼和行知楼前的停车平台。',[0,null,103,0,-.17,65]],
 ['lxLib','图书馆前的广场','在空中看两段宽阶之间的停车平台，再看第二段台阶上方留出的馆前广场。',[-58,73,155,.36,.55,66]],
 ['bArc','图书馆与活动中心','图书馆北侧扇形裙楼向外展开。两片玻璃采光顶之间，一座封闭连桥跨过弯道。',[53,65,-161,-2.631,.45,63]],
 ['lxHub','生科楼前的高地','从图书馆向四教一侧上行，经过停车场到达生科楼和活动中心。高地另一侧通向五餐。',[-142,42,-81,1.14,.331,59]],
 ['lxTrack','五餐到田径场','沿五餐旁的长路向田径场走，一路下坡。远处跑道所在的场地更低。',[-107,30.4,-243,1.614,.267,51]],
 ['boEast','博雅餐厅东侧','顺着长墙拾级而上，转到红柱黄梁的弧形花架和两处树池旁。楼角有圆窗和竖向窄窗。',[380,17.6,-23,-1.497,.55,71]],
 ['boStand','北苑食堂门前','从博雅往北过街，入口靠近跑道一侧。拱门前有成排的小树、遮阳篷和露天桌椅。',[368,15,-37.6,.25,.395,69]]
]
const base='7dea895',root='.work/refine/',out='预览/校园改造前后对照.html'
fs.mkdirSync(root+'before',{recursive:true})
if(process.argv.includes('--capture')){
 const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
 async function replay(base,dest){
 const git=(...args)=>execFileSync('git',args,{maxBuffer:32000000})
 const path=root+'version-'+base
 const files=git('ls-tree','-r','--name-only','-z',base,'--','src','tools/build.mjs').toString().split('\0').filter(Boolean)
 for(const file of files){
    const p=path+'/'+file
    assert.match(file,/^(src\/|tools\/build\.mjs$)/)
    fs.mkdirSync(p.slice(0,p.lastIndexOf('/')),{recursive:true})
    fs.writeFileSync(p,git('show',base+':'+file))
 }
 // Use the same local renderer dependency in both builds.
 const {build}=await import('esbuild')
 const js=await build({entryPoints:[path+'/src/main.js'],bundle:true,minify:true,loader:{'.mp3':'binary'},write:false,target:['es2020'],define:{__WENQUAN_QA__:'true'},legalComments:'none'})
 fs.writeFileSync(dest,fs.readFileSync(path+'/src/page.html','utf8')
   .replace('/*STYLE*/',()=>fs.readFileSync(path+'/src/ui.css','utf8'))
   .replace('/*GAME*/',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
 }
 await replay(base,root+'before/qa.html')
 await replay('a7bd6ce','.work/rim-before.html')
 run('tools/build.mjs','--qa')
 const cams=root+'changes.json'
 fs.writeFileSync(cams,JSON.stringify(Object.fromEntries(data.map(([id,,,cam])=>[id,cam]))))
 for(const [v,group] of [['before',data.slice(grades.length)],['rimold',grades],['current',data]])run('tools/detail-shots.mjs',v,group.map(r=>r[0]).join(','),'1600',cams)
}
const images=[]
for(const [id,title,note,cam] of data){
 const urls=await Promise.all([grades.some(item=>item[0]===id)?'rimold':'before','current'].map(async v=>{
   const buf=await sharp(root+v+'/'+id+'.jpg').resize(1536,864).webp({quality:87}).toBuffer()
   return 'data:image/webp;base64,'+buf.toString('base64')
 }))
 images.push({title,note,ground:cam[1]==null,urls})
}
fs.writeFileSync(out,fs.readFileSync('tools/changes.html','utf8').replace('/*SCENES*/',()=>JSON.stringify(images)))
const {browser,issues,page,load}=await start(1440,900)
try{
 const network=[]
 page.on('request',q=>{if(/^https?:/i.test(q.url()))network.push(q.url().slice(0,99))})
 await page.context().setOffline(true)
 await load(out)
 const settle=()=>page.evaluate(async()=>Promise.all([...document.images].map(im=>im.decode())))
 await settle()
 const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
 const list=page.locator('#locations button')
 assert.equal(await list.count(),data.length)
 await page.screenshot({path:root+'split-wide.jpg',fullPage:true,quality:91})
 for(let j=0;j<data.length;j++){
   await list.nth(j).click()
   await settle()
   assert.equal(await page.locator('#title').textContent(),data[j][1])
   assert.ok(await page.evaluate(()=>document.getElementById('old').src!==document.getElementById('now').src))
   assert.ok(await fit())
 }
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.locator('#title').textContent(),data[0][1])
 for(const [w,h] of [[1440,900],[850,730],[390,844],[320,615]]){
   await page.setViewportSize({width:w,height:h})
   await list.first().click()
   await page.locator('[data-p="50"]').click()
   assert.ok(await fit())
   if(w===390)await page.screenshot({path:root+'split-phone.jpg',fullPage:true,quality:92})
   const r=await page.locator('#slider').boundingBox()
   await page.mouse.move(r.x+r.width*.5,r.y+r.height*.55)
   await page.mouse.down()
   await page.mouse.move(r.x+r.width*.73,r.y+r.height*.5,{steps:6});await page.mouse.up()
   assert.ok(Math.abs(await page.locator('#slider').inputValue()-73)<1)
   for(const n of [0,100,50]){
     await page.locator('[data-p="'+n+'"]').click()
     assert.equal((await page.locator('#slider').inputValue()),String(n))
   }
 }
 assert.deepEqual(issues,[]);assert.deepEqual(network,[])
 console.log({pairs:data.length,bytes:fs.statSync(out).size,network})
}finally{await browser.close()}
