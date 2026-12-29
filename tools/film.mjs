import {start} from './browser.mjs'
import {data,stepAt} from '../src/survey-frame.js'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import sharp from 'sharp'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import assert from 'node:assert/strict'
const shots=[
 ['open',4.05,'',''],
 ['gate',3.5,'从南门出发','奶蛙、奶鼠和奶蛋在校名石前集合'],
 ['walk',4.7,'走向图书馆','第一段长阶通往行远楼与行知楼之间的平台'],
 ['double',4.32,'两段长阶之间','在能停车的大平台上稍作休息'],
 ['steps',4.55,'黄文弼图书馆','走完第二段长阶，前面是开阔的馆前广场'],
 ['four',3.58,'左转去四教','从图书馆前，沿着树影向西走'],
 ['library',3.6,'一层阅览室','走进书架之间，找个座位   ·   室内示意'],
 ['arches',3.9,'齐学楼','从广场望过去，能看到三排拱窗'],
 ['class',3.25,'测绘课堂','桌上的微缩草坡，来自同学们的实习测量'],
 ['pavilion',3.94,'善思亭','出二教后门先走一段平路，亭子在左手边'],
 ['late',3.98,'下课时分','双头路灯亮了，人群从秋千旁经过'],
 ['stairs',5.8,'下行至立行广场','从亭旁直走，沿若水溪一侧下楼梯'],
 ['stream',3.65,'若水溪','从广场回望，两侧的台阶夹着水道'],
 ['square',3.11,'立行广场','穿过绿场，前面就是文科楼群'],
 ['bank',3.94,'从文八门前望去','柏油路对面是护坡，挡住了上方的校医院'],
 ['clinic',3.31,'上坡到校医院','过街登上步梯，穿过白色院门就是门诊部'],
 ['asphalt',3.79,'从文八走向文一','平坦的大路沿着护坡向前延伸'],
 ['corridor',3.36,'文澜楼','经过弧形玻璃窗，走向文一的钟楼'],
 ['clock',4.26,'钟楼上的时间','文科楼旁，分针绕过暮色'],
 ['bird',4.18,'图书馆上空','从教学区往田径场方向看'],
 ['down',5.61,'走向田径场','下楼梯时，测量实习的草坡就在右手边'],
 ['survey',4.86,'测量实习草坡','106 个测点   ·   195 个三角面   ·   高差约 12.79 米   ·   位置估放'],
 ['stand',3.4,'回望图书馆','站在跑道旁，可以看到看台后面的主楼'],
 ['track',4.41,'田径场','面朝球门，踢一脚'],
 ['northbench',4.6,'从操场望向北苑','走出跑道，沿上坡路去 7、8 号楼之间'],
 ['lawn',3.48,'食堂旁的草地','原来的景观湖已经填平'],
 ['seasons',8.12,'林荫小径的四季','看枝头开花，再看初雪落下来'],
 ['rain',3.51,'东门的阵雨','沿着遮阳篷，找一家热奶茶铺'],
 ['ridge',3.85,'生科楼前的停车场','从图书馆往上走，到达生科楼与活动中心所在的高地'],
 ['five',3.51,'五号餐厅','从生科楼走向九号宿舍楼，留意右手边'],
 ['longroad',3.16,'五餐门前的长下坡','沿着这条路走，就能到田径场'],
 ['west',4.36,'西区新楼','12 至 15 号宿舍楼，台阶与新球场'],
 ['climb',3.6,'西区大台阶','石墙旁的台阶通往西区平台'],
 ['dining',4.06,'一楼六餐','13 号楼南边，六餐和七餐同在一栋楼'],
 ['up',5.9,'上楼去七餐','沿大厅楼梯上到二楼   ·   室内示意'],
 ['seven',3.6,'二楼七餐','回头望向一楼的入口'],
 ['snowbank',4.07,'13 号楼窗外','雪中的山坡和餐厅旁的平顶附房'],
 ['farm',3.55,'春晖农场','沿着山路走进坡田'],
 ['lookout',3.92,'山上看校园','钟楼、教学楼和远处的桃李山'],
 ['lapse',5.3,'入夜','日落之后，灯光沿着中轴一盏盏亮起'],
 ['plaza',3.8,'公寓灯廊','初雪落在 12、13 号楼之间的广场上'],
 ['tracks',3.81,'三串脚印','雪地里，奶蛙、奶鼠和奶蛋各留下一行脚印'],
 ['end',4.5,'温泉校区，再见','感谢各位同学对数据的支持与补充']
];
const checkOnly=process.argv.includes('--check')
let board=checkOnly||process.argv.includes('--storyboard'),raw=process.argv.includes('--stills');
const w=board?992:1920,h=board?558:1080,fps=30,sample={width:w,height:h,fps,views:JSON.parse(fs.readFileSync('src/lookouts.json')),frame:{...data,stairTop:stepAt(-23,80),stairNext:stepAt(-23,81)},points:JSON.parse(fs.readFileSync("src/vistas.json"))};
const {page,browser,load,issues}=await start(w,h);
fs.mkdirSync('预览',{recursive:true})
const file='.work/wenquan-new.mp4'
let encoder,ended;
const timer=Date.now(),thumbs=[];
try{
 await load('.work/qa.html')
 await page.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:61000});
 await page.keyboard.press('h');await page.addScriptTag({path:'tools/film.js'});
 await page.evaluate(config=>{window.printFrame=studio(config)},sample)
 if(!board&&!raw){
   encoder=spawn(ffmpeg.path,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','16','-threads','6','-pix_fmt','yuv420p','-movflags','+faststart','-metadata','title=新疆师范大学云游览|奶蛙漫游',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
   ended=once(encoder,'exit')
 }
 let frame=0;
 for(let [id,[shot,seconds,name,small]] of shots.entries()){
   const frames=Math.round(fps*seconds),sequence=checkOnly?Array.from({length:frames},(_,i)=>i/(frames-1)):board?[.16,.54,.86]:raw?[.51]:Array.from({length:frames},(_,i)=>i/(frames-1));
   for(let [index,u] of sequence.entries()){
     let args={shot,time:(frame+(board||raw?u*frames:index))/fps,u,prev:sequence[index-1]||0,seconds,dt:1/fps,name,small,raw}
     if(checkOnly){await page.evaluate(o=>printFrame({...o,checkOnly:true}),args);continue}
     if((board||raw)&&['track','tracks','seasons'].includes(shot)){
       for(let n=Math.round(args.prev*frames);n<Math.round(u*frames)-1;n++)await page.evaluate(o=>window.printFrame(o)&&0,{...args,u:n/(frames-1),prev:(n-1)/(frames-1),time:(frame+n)/fps,checkOnly:true});
     }
     if((board||raw)&&shot==='seasons')args.prev=u-1/(frames-1)
     let buf=Buffer.from(await page.evaluate(o=>printFrame(o),args),'base64');
     if(board){
       fs.writeFileSync('.work/take_'+shot+'_'+index+'.jpg',buf);
       thumbs.push({input:await sharp(buf).resize(432,243).png().toBuffer(),left:index*432,top:id*243})
     }else if(raw){
       fs.writeFileSync('.work/still_'+shot+'.jpg',buf)
     }else if(!encoder.stdin.write(buf))await once(encoder.stdin,'drain')
   }
   frame+=frames;console.log(shot,frame,Math.round((Date.now()-timer)/1000),'s')
 }
 const checks=await page.evaluate(()=>window.checkFilm)
 fs.writeFileSync(raw?'.work/check-stills.json':board&&!checkOnly?'.work/check-board.json':'.work/check-film.json',JSON.stringify(checks,null,1));
 if(checkOnly)console.log(JSON.stringify(checks))
 if(board&&!checkOnly)await sharp({create:{width:1296,height:shots.length*243,channels:3,background:'white'}}).composite(thumbs).jpeg({quality:92}).toFile('.work/board.jpg')
 if(encoder){
   encoder.stdin.end();const [code]=await ended;assert.equal(code,0);
   fs.writeFileSync('.work/film.json',JSON.stringify({w,h,fps,frames:frame,duration:frame/fps,size:fs.statSync(file).size,shots,issues},null,2))
 }
 assert.deepEqual(issues,[])
}finally{if(encoder&&encoder.exitCode===null)encoder.stdin.end();await browser.close()}
