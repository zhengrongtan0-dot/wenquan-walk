import {eastGardens} from './east-scene.js'
import {roadSpan} from './road-span.js'
import {artsCampus} from './arts.js'
import {axialCourt} from './axial-court.js'
import {six,seven} from './canteen.js'
import {westCampus} from './west-campus.js'
import {westClear,lampCourt} from './west-frame.js'
import {fieldSide} from './field-side.js'
import {westStand} from './stand.js'
import * as T from 'three'
import {createEngine,pi,TAU,rand,pick,inBounds,randomizer} from './engine.js'
import {buildMaterials} from './materials.js'
import {grounds} from './grounds.js'
import {architecture} from './architecture.js'
import {avenuePlanting} from './avenues.js'
import {panoramaDetails,lixing} from './panorama.js'
import {photoDetails} from './details.js'
import {parks,gap} from './parks.js'
import {vectorBlocks,insidePoly} from './buildings.js'
import {alignRoads,at,stair} from './survey-frame.js'
import {stepsToTrack,measured,groundBase} from './land.js'
import {detailsFromPlan} from './references.js'
import {meadow} from './botany.js'
import {localScenery} from './scenery.js'
import layout from './layout.json' with {type:'json'}
import places from './places.json' with {type:'json'}
const {P,Q}=layout, R=alignRoads(layout.R);
// A building number as the second value anchors the stop to the accessible door of that footprint.
// Explicit four-coordinate stops store a spawn and a stamp, in local meters from layout.json.
export const stops=[
 ['黄文弼图书馆',[0,103,0,21],'上第一段长阶，到行远楼和行知楼之间的停车平台。再上第二段，穿过馆前广场就是正门。','阅览室'],
 ['南门',[0,551,0,536.4],'面向图书馆，左边是树人大道，右边是胡杨大道。','校门'],
 ['校训石',[0,370,0,356],'“博学笃行，为人师表”。沿石板路前往图书馆。','花园'],
 ['行政楼',19,'沿胡杨大道到行政楼西门，穿过柱廊走进大厅。','大厅'],
 ['一号教学楼',39,'从胡杨大道一侧的凹廊走进正学楼西门，看看讲台上今天写了什么。','教室'],
 ['二号教学楼',38,'沿齐学楼一层走廊穿到后门，出门左侧就是善思亭。','教室'],
 ['三号教学楼',37,'治学楼与齐学楼隔着广场相望，回头拍一张。','教室'],
 ['四号教学楼',8,'面朝图书馆左转，穿过广场，正对笃学楼东门。进门找一间安静的教室。','教室'],
 ['昆仑讲堂',6,'走进讲堂，在红色座椅之间穿行。','讲堂'],
 ['生科实验楼',9,'从活动中心一侧穿过内院，走进生科实验楼东门。','实验室'],
 ['田径场',[places.track[0],places.track[1]+21,...places.track],'下到跑道，向东能看见高处的北苑。走到足球旁，面朝球门按空格射门。','踢球'],
 ['7号宿舍楼',48,'从运动场上坡到北苑，沿两栋宿舍之间的路去 7 号楼。','宿舍'],
 ['北苑商业街',49,'沿街走一走，也可以进小店里转转。','商店'],
 ['5号餐厅',13,'从生科楼往 9 号宿舍走，右手边是五餐。进门看看拌面和抓饭窗口。','食堂'],
 ['文科楼群',21,'穿过楼群和连廊，在球场边停一停。','教室'],
 ['篮球场',[123.77,-129,123.77,-159],'从体育馆旁穿过球场，沿路灯走上坡道。','球场'],
 ['东门市场',[710,-137,...Q[11]],'在东门附近看看黄昏亮起的店招。','商店'],
 ['春晖山步道',[-335,295,...Q[2]],'从春晖农场附近的小亭往回看，校园的中轴就在山下。','观景'],
 ['9号宿舍楼',11,'从公寓楼下找到通往教学区的小路。','宿舍'],
 ['行知楼',5,'从长阶中间的停车平台往东，走进行知楼西门。','实验室'],
 ['林荫小径',[-87,-28,-87,10],'在树荫下的长椅旁，看阳光穿过树叶。','林荫道'],
 ['山坡弯道',[39.6,-186,21,-206],'沿弯道走过活动中心，回头看球场和远山。','观景'],
 ['公寓灯廊',[...lampCourt.spawn,...lampCourt.goal],'从 13 号楼朝 12 号楼走，穿过广场上的两排灯。按 O 选冬夜和下雪，回头看看脚印。','广场'],
 ['测量实习草坡',[...at(-4.5,100),...at(17,118)],'从图书馆一侧下楼，右边是实测草坡。按 I 看三角网和高程。','实习点'],
 ['桃李山步道',[491,73,...Q[3]],'沿桃李山步道上行，在高处俯瞰家属区、钟楼和文科楼群。','观景'],
 ['家属区环路',[621,305,660,331],'沿环路穿过家属区，远处是山坡与成排的公寓。','漫步'],
 ['行远楼',4,'第一段长阶上来后向左转，行远楼东门就朝着平台。','实验室'],
 ['博雅餐厅',42,'沿东墙的宽台阶走上小广场，红柱黄格廊架就在右手边。','食堂'],
 ['春晖农场',[-317,301,-308,321],'沿山腰木栈道走到农田，看看坡上的果树和种植行。','农场'],
 ['食堂旁草地',[245,-6.4,245,-23.5],'穿过食堂旁边的草地，从树荫下望向田径场。','草地'],
 ['校医院',79,'沿文科楼前的柏油路往北走，过街后爬上护坡步梯，穿过院门到门诊。','门诊'],
 ['体育馆',107,'从跑道旁的道路走进体育馆，里面有一排乒乓球桌。','体育馆'],
 ['大学生活动中心',108,'经过高处的停车场，从东门进活动中心。沿玻璃拱顶下的长廊走到双楼梯，找一找“奋斗吧！青春！”。','玻璃顶大厅'],
 ['学术交流中心',105,'穿过北苑食堂旁边的路，走到交流中心的大拱窗下。','大厅'],
 ['文科8号楼',104,'文润楼门前是平坦的柏油路。校医院在路对面的护坡上方。','讲堂'],
 ['北苑食堂',106,'沿田径场过来，从圆窗塔楼旁的树荫走向大拱门。','食堂'],
 ['排球场',[322,257,322,296],'从网边绕到另一侧，抬头看看文科楼群。','球场'],
 ['小足球场',[319.4,327.81,330.5,328.18],'钟楼旁两片小足球场并排，走到北侧球场的中圈合影。','球场'],
 ['文育楼',20,'从文科楼群南边的门廊进楼，看看大厅。','大厅'],
 ['东门商业楼',109,'东门附近的小铺和餐饮窗口，到了晚上灯会亮。','商店'],
 ['羽毛球场',[318.5,390.1,342,390.1],'从文科楼群出发，找一片靠山的羽毛球场。','球场'],
 ['广场喷泉',[0,314,0,325.8],'在环形喷泉边歇一会儿，转身看向图书馆。','喷泉'],
 ['奶茶小铺',[256.16,99.5,256.16,88.52],'文科楼旁边的小铺，沿路再往北就是草地和食堂。','奶茶'],
 ['14号宿舍楼',110,'上大台阶可以走到六餐和七餐，回头能看见白色窗框和砖红色端墙。','宿舍'],
 ['善思亭',[154,103.37,154,93.02],'从二教后门出来，木亭就在平地左手边。往前直走，再下楼梯到立行广场。','小亭'],
 ['立行广场',[222,99,222,73],'到广场中央看看北侧的舞台，再回望齐学楼的拱窗。','广场'],
 ['若水溪',[202.42,112.9,192.13,112.9],'从桥边抬头，可以看到跌水两旁的楼梯和坡顶的木廊。','木桥'],
 ['文科2号楼',115,'走进文汇楼，从门廊回望文科楼群。','教室'],
 ['12号宿舍楼',2,'穿过两排灯之间的广场，对面就是 13 号宿舍楼。','宿舍'],
 ['13号宿舍楼',3,'楼南面是六餐和七餐。按 K 打开全景，选择 13 号楼窗外看雪。','宿舍'],
 ['15号宿舍楼',116,'沿红白相间的外墙，穿过两栋宿舍间的小院。','宿舍'],
 ['6号餐厅',[...six.spawn,...six.goal],'一楼是六餐。沿中央楼梯上楼就到七餐，两边都有就餐区。','一楼餐厅'],
 ['7号餐厅',[...seven.spawn,...seven.goal],'二楼是七餐。走到米粉和汤饭窗口，转身可以沿楼梯回到六餐。','二楼餐厅'],
 ['致远亭',[175,-66.13,173.56,-59.41],'从图书馆沿长梯下到坡脚，往左走。两棵树之间就是木亭，旁边停着蓝色单车。','小亭']
].map(([name,where,desc,type],id)=>({name,where,desc,type,id}));
export const fieldCenter=places.track;
function locate(E){
 for(let b of stops){
   let valid=(x,z,r=.51)=>inBounds(x,z)&&!E.contact(x,z,r,1.64,E.level(x,z))&&!E.plans.some(h=>h.points&&insidePoly(x,z,h.points));
   if(Array.isArray(b.where)){[b.x,b.z,b.tx,b.tz]=b.where}
   else{
     let door=E.entries.find(en=>en.id===b.where);
     if(!door)throw Error('缺少入口 '+b.where);
     const {x,z,yaw}=door;
     b.tx=x+Math.sin(yaw)*3.1;b.tz=z+Math.cos(yaw)*3.1;
     let options=b.id===7?[24,22,18,15,12]:b.id===19?[14,11]:[8,26,6].includes(b.id)?[15,13,11,10]:[23,19,17,14,11,9,7,5];if(b.id===30)options=[11.74,10.2,8.54];if(b.id===31)options=[8.24,7.89];if(b.id===39)options=[7.5,6.5,5];
     let len=options.find(v=>{
       for(let t=3;t<v+5.8;t+=.5)if(!valid(x+Math.sin(yaw)*t,z+Math.cos(yaw)*t,.62))return false;return true
     })||8;
     b.x=x+Math.sin(yaw)*len;b.z=z+Math.cos(yaw)*len
   }
   b.yaw=Math.atan2(b.tx-b.x,b.z-b.tz);
   if(b.id===51||b.id===52){
       b.dining=true;b.level=b.id===51?1:2;b.yHint=b.id===51?six.hint:seven.hint
   }
 }
}
function courts(E,G,Mats){
 const {area,shape,box,block,sign}=E;
 let [cx,cz]=fieldCenter;
 // The tiled service strip links the gym, west stand and outdoor courts.
 G.square(cx-80.8,cz,57.7,167.8,Mats.stone,0,.018);
 G.square(cx,cz,104,168);G.pitch(cx,cz,101,164,'track');G.pitch(cx,cz,63,103,'soccer');
 for(let s of [-1,1])for(let j=0;j<4;j++){
    if(s<0&&(j===1||j===2))continue;
    let z=cz-66+j*44+(s>0&&j===0?8.8:0),x=cx+s*52;
    block(x,z,.39,.39,22,0,0,'post');
    shape('post',x,11,z,.18,22,.18,0x676769);
    box(x,22,z,.34,2.45,5.3,0x474447);
    for(let i=0;i<6;i++)box(x-s*.22,22+(i%2)*1.21-.66,z-1.71+Math.floor(i/2)*1.73,.06,1.03,1.57,0xffffe5,0,1,'glow')
 }
 westStand(E,Mats,G,cx,cz);
 fieldSide(E,Mats,G,R,cx,cz);
 for(let [type,x,z,w,d] of places.courts){
   G.square(x,z,w,d,undefined,0,.03117);
   if(type==='football')for(let side of [-1,1])G.pitch(x,z+side*13.82,49.1,26.64,'soccer',true);
   if(type==='lixing')lixing(E,Mats,G,x,z,w,d)
 }
 for(let [type,id,x,z,w,d] of places.sportPoints)G.pitch(x,z,w,d,type);
}
function approach(E,G,M){
 const {box,line,shape,sign,decal,block,area}=E;
 G.streets();
 for(let s of [-1,1]){
    for(let j=0;j<10;j++){
       let z=230+15*j;
       G.bed(s*18.5,z,6,12.6,j%2?[0xdd4937,0xf35e2c,0xffb23e]:[0xf4c55a,0xfff2b5,0xfe9a44]);
       if(j%2===0)G.lamp(s*13.1,z,true);G.tree(s*26,z,8.25+rand()*2,j%3?'broad':'spire',j%3?'green':'gold')
    }
    for(let i=0;i<8;i++){
       let z=433+i*12;G.tree(s*24,z,8+rand()*3,'broad',i%2?'pink':'green');
       if(i%3===0)G.lamp(s*10,z,true)
    }
    G.lamp(11*s,382,true);G.lamp(11*s,408,true);
    for(let j=0;j<6;j++)G.tree(s*(7+j*4),385+Math.sin(j*.68)*5.31,6.4+rand()*2.2,'broad','pink')
 }
 G.square(0,297,65,155,M.stone);
 G.square(0,444,8.4,158,M.walk);G.square(0,531,101,34,M.stone);
 for(let x of [-9,9])decal(x,.04,286,.59,134,M.trim,.45,26);
 for(let j=0;j<6;j++)G.bed(47+j*5.4,409.4,4.1,9.23,[0x7751b9,0x9969bd,0xc79af7]);
 G.guidepost(-12.5,132,'三号教学楼','二号教学楼');G.guidepost(28.21,30.8,'四号教学楼','昆仑讲堂');
 G.guidepost(15,218,'春晖山','行政楼');G.guidepost(132.08,98.26,'教学区','文科楼');
 G.guidepost(175,-80,'田径场','北苑');G.guidepost(-38,-78,'公寓区','运动场');
 for(let i=0;i<9;i++)G.bike(33,118+i*.83,pi*.31);
 for(let i=0;i<6;i++)G.bike(80+i*.83,-43,.11);

}
import {forecourts} from './forecourts.js'
export function makeCampus(scene,exportGroups=false){
 const E=createEngine(scene,exportGroups),M=buildMaterials(E),G=grounds(E,M),A=architecture(E,M,G);
 const {area,box,shape,line,sign,block,decal}=E;
 E.groupAs('Avenue');approach(E,G,M);
 E.groupAs('B007');A.library();E.groupAs('SouthGate');A.gate();
 Object.assign(E.plans.find(p=>p.kind==='library'),{id:7,modelHeight:54.34});E.entries.find(p=>p.type==='library').id=7;
 vectorBlocks(E,M,A,G);
 artsCampus(E,M,G);
 axialCourt(E,M,G);
 westCampus(E,M,G);
 E.groupAs('Parks');const terrain=parks(E,M,G);
 E.groupAs('Sports');courts(E,G,M);E.groupAs('Stairs');stepsToTrack(E,M);
 detailsFromPlan(E,G,A); panoramaDetails(E,M,G);
 E.groupAs('Details');photoDetails(E,M,G,A,terrain);
 E.groupAs('Roads');
 // Model centre lines retain all 53 source paths. Fitted bends are in survey-frame.js.
 for(let [id,road] of Object.entries(R)){
   for(let j=1;j<road.length;j++){
     const a=road[j-1],b=road[j],diam=roadSpan(+id,j,road.length)
     if(!diam||Math.hypot(b[0]-a[0],b[1]-a[1])<.001)continue;
     // The linework includes walks along the sports apron. Preserve the
     // digitised axes, switching the surface on the pedestrian sections.
     const apron=+id===28&&j>1||+id===29||+id===30&&j<=4
     G.road(...a,...b,diam,apron?'path':'lane');
     if(!apron)decal(a[0],.012,a[1],diam,diam,M.junction)
   }
 }

 G.road(251,211,251,229,6,'path');
 for(let [id,w,...arr] of places.links)for(let i=1;i<arr.length;i++){
    const [x,z]=arr[i-1],[u,v]=arr[i];if(Math.hypot(u-x,v-z)<.35)continue;
    if(id===63&&i===2)continue // modelled treads between the two landings
    G.road(x,z,u,v,w,w<5?'path':'lane');
    if(w>=5)decal(x,.012,z,w,w,M.junction)
 }
 eastGardens(E,M,G);
 // Rows of booths at the east market; their footprints are interpretive additions.
 E.groupAs('Market');let m=area(708.39,-158.85,.08313);
 for(let j=0;j<4;j++){
    const stall=m.sub((j-1.5)*6.2+(j<2?-3.52:3.52),-3.62);
    stall.box(0,1.42,0,5.98,2.84,4.76,0xb97848);stall.box(0,1.67,2.408,5.53,1.57,.12,0x37535b);
    stall.box(0,2.99,.23,6.23,.34,5.43,0x5a5a49);
    for(let k=0;k<10;k++)stall.shape('box',.609*(k-4.5),2.56,2.89,.61,.134,1.48,k%2?0xc2412c:0xfeebba,0,.22);
    stall.block(0,0,6,4.85,3.12);
    stall.sign(['水果铺','米粉店','热奶茶','小书店'][j],0,3.64,2.46,4.93,1.35,0,'#fff4cd',j%2?'#a0472b':'#285c53');
    let [x,z]=stall.at(0,0);E.plans.push({x,z,w:6,d:5,yaw:.2,color:'#c87648',name:'东门商铺'})
 }
 G.square(710,-152,32,13,M.stone,.2);
 E.groupAs('PathLights');
 for(let [ax,az,bx,bz,w] of E.roads){
    let len=Math.hypot(bx-ax,bz-az);
    if(len<18)continue;
    for(let j=14;j<len-9;j+=32){
      let u=ax+(bx-ax)*j/len+(w*.5+1.29)*(bz-az)/len,v=az+(bz-az)*j/len-(w*.5+1.29)*(bx-ax)/len;
      if(u>355&&u<379&&v>12&&v<422||Math.abs(u-318.4)<4.47&&v>8&&v<35)continue;
      if(!inBounds(u,v)||westClear(u,v)||E.contact(u,v,1.28,3,E.level(u,v))||E.level(u,v)-groundBase(u,v)>.15||u>119&&u<202&&v>27&&v<163||Math.abs(u)<39||E.plans.some(p=>Math.abs(u-p.x)<p.w*.52+2&&Math.abs(v-p.z)<p.d*.52+2)||E.squares.some(([x,z,w,d])=>Math.abs(u-x)<w/2+1&&Math.abs(v-z)<d/2+1))continue;
      G.lamp(u,v)
    }
 }
 localScenery(E,M,G,terrain);
 locate(E);
 // Avoid planting over digitized roads, entry axes, sports grounds and paths.
 E.groupAs('Greens');const random=randomizer(879);
 for(let i=0;i<4160;i++){
    const x=random()*1728-839,z=random()*1032-453;
    if(!inBounds(x,z)||westClear(x,z)||measured(x,z)||Math.abs(x)<48||E.contact(x,z,1,2,E.level(x,z))||E.level(x,z)-groundBase(x,z)>.12||x>119&&x<202&&z>27&&z<163)continue;
    if(x>315&&x<399&&z> -27&&z<273||x>383&&x<436&&z> -38&&z<47)continue;
    if(insidePoly(x,z,places.lawn)||insidePoly(x,z,places.farm))continue;
    if(x< -475&&random()>.27)continue;
    if(E.plans.some(p=>Math.abs(x-p.x)<p.w*.51+3.3&&Math.abs(z-p.z)<p.d*.51+3.3)||E.squares.some(q=>Math.abs(x-q[0])<q[2]*.51+2&&Math.abs(z-q[1])<q[3]*.51+2))continue;
    if(E.roads.some(([a,b,u,v,w])=>gap(x,z,a,b,u,v)<w*.5+2.6)||E.entries.some(b=>Math.hypot(b.x-x,b.z-z)<9))continue;
    if(E.trees.some(([u,v])=>Math.abs(u-x)<7&&Math.abs(v-z)<7)||stops.some(t=>gap(x,z,t.x,t.z,t.tx,t.tz)<6.5))continue;
    G.tree(x,z,5.6+rand()*7.3,pick(['fir','spire','broad','broad']),pick(['green','green','gold','green','pink']))
 }
 avenuePlanting(E,M,G,stops);
 E.meadow=meadow(E,places);
 forecourts(E,M,G);
 E.finish();
 return {E,M,G}
}
