import * as T from 'three'
import {restaurant,upstairs,westStairs} from './canteen.js'
import {westLocal,westFlights,onWest,inLampCourt} from './west-frame.js'
import {rearRoute} from './levels.js'
import {searchKey,matchesQuery} from './finder.js'
import {inGlassHall} from './hall-plan.js'
import {installHallReflection} from './hall-reflection.js'
import {inQixue} from './qixue.js'
import overlooks from './lookouts.json' with {type:'json'}
import panoramas from './vistas.json' with {type:'json'}
import {makeActor,names,heights} from './cast.js'
import {motorway} from './outskirts.js'
import {fourSeasons} from './postcard.js'
import {makeCampus,stops,fieldCenter} from './campus.js'
import {texture,clamp,lerp,pi,TAU,inBounds} from './engine.js'
import {skyPanel} from './sky-panel.js'
import {skyWeather} from './weather.js'
import {roomDirectory,rooms,groups} from './directory.js'
import {mapSystem} from './map.js'
import {trailCards,walkingScript,streetZone} from './trails.js'
import {navigation} from './path.js'
import {fillIcons,icon} from './icons.js'
import {worldLife,shadow} from './ambient.js'
import {effects} from './audio.js'
import {viewGallery} from './gallery.js'
import {walkers} from './walkers.js'
import {surveyView} from './survey-view.js'
import {stepAt as surveyAt,stair} from './survey-frame.js'
const $=id=>document.getElementById(id),$$=s=>Array.from(document.querySelectorAll(s));
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const save=(k,v)=>{try{localStorage.setItem('wenquan.v1.'+k,JSON.stringify(v));return true}catch{return false}};
function read(k,v){try{return JSON.parse(localStorage.getItem('wenquan.v1.'+k))??v}catch{return v}}
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v)),turn=(v,goal,t)=>v+wrap(goal-v)*(1-Math.exp(-t));
const dist=(x,z,u,v)=>Math.hypot(x-u,z-v),pad=n=>String(n).padStart(2,'0');
async function main(){
 fillIcons();
 const canvas=$('scene'),progress=$('loader').querySelector('progress');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance',alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.061,2860);
 renderer.setSize(innerWidth,innerHeight,false);
 const sound=effects();progress.value=28;await waitFrame();
 const {E,M}=makeCampus(scene),weather=skyWeather(scene,renderer,E,M),directory=roomDirectory(E),destinations=[...stops,...directory],nav=navigation(E),map=mapSystem(E,directory,nav);
 progress.value=64;$('loading').textContent='奶蛙、奶鼠和奶蛋正在集合…';await waitFrame();
 let timer=0;
 function toast(text,k=''){
   const e=$('toast');e.replaceChildren();
   if(k){let i=document.createElement('i');i.innerHTML=icon(k);e.append(i)}
   e.append(document.createTextNode(text));e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,2350)
 }
 const viaduct=motorway(scene),traffic=walkers(scene,E,nav),survey=surveyView(scene,E,goToSample);
 let showPeople=read('crowd',true)!==false;
 $('people').checked=showPeople;
 $('people').onchange=()=>{showPeople=$('people').checked;save('crowd',showPeople)};
 const life=worldLife(scene,E,sound,toast),party=names.map((n,i)=>{
   const a=makeActor(i);a.blob=shadow(i===2?.84:i===1?1.22:1.23);a.phase=0;a.speed=0;
   scene.add(a.root,a.blob);return a
 });
 const highlight=new T.PointLight(0xffeed2,0,10,1.7);scene.add(highlight);
 installHallReflection(scene,party,renderer)
 const p=new T.Vector3(),flying=new T.Vector3(),cameraTarget=new T.Vector3(),look=new T.Vector3(),aim=new T.Vector3(),stateKeys=new Set();
 let selected=0,leader=0,mode=0,photo=false,companions=true,paused=false,ready=false,gesture=0,gestureTime=0,emoteSwitch=1;
 let yaw=0,pitch=-.054,zoom=4.48,heading=0,isPosing=true,step=0,t=0,vy=0,onGround=true,canKick=false;
 let manualViewUntil=0,vista=-1,resumeView=null,panoramaIndex=-1,vrScale=1;
 let moving=0,touchX=0,touchY=0,route=null,breadcrumbs=[],indoor=null,zone='',nearId=0,stampTime=0,travel=0;
 const stored=read('stamps',[]),visited=new Set(Array.isArray(stored)?stored.filter(k=>stops[k]):[]);
 const modeNames=['跟随视角','第一人称','自由航拍'];
 let quality=read('quality','auto'),dynScale=1,manualHigh=false,frameMS=16,lastFrame=0,autoTime=0;
 // Render the portraits from the same 3D meshes used for play.
 function portraits(){
    const portraitScene=new T.Scene(),lens=new T.OrthographicCamera(-.34,.34,.34,-.34,.02,5);
    let sun=new T.DirectionalLight(0xfff2d5,2.24);sun.position.set(-3,5,4);portraitScene.add(sun,new T.HemisphereLight(0xfffbff,0xffddb1,2.1));
    renderer.setSize(180,180,false);renderer.setClearColor(0xffffff,1);
    for(let a of party){
       const i=a.id,h=a.height;
       const m=a.root.clone();m.rotation.y=-.163;m.scale.setScalar(1/h);portraitScene.add(m);
       let cy=[.848,.784,.76][i],span=[.177,.399,.372][i];
       lens.position.set(0,cy+.02,2.27);lens.lookAt(0,cy,0);lens.zoom=.34/span;lens.updateProjectionMatrix();
       portraitScene.background=new T.Color([0xffdc72,0xf7e0b1,0xbadfce][i]);renderer.render(portraitScene,lens);
       let b=document.createElement('button');b.setAttribute('aria-label','切换到'+names[i]);b.title=names[i]+'  '+(i+1);
       b.innerHTML='<img alt="" draggable="false" src="'+canvas.toDataURL()+'"><small>'+(i+1)+'</small><span>'+names[i]+'</span>';
       b.onclick=()=>switchActor(i);$('portraits').append(b);portraitScene.remove(m)
    }
    renderer.setClearColor(0x94c9e6,1)
 }
 portraits();
 function resize(){
   const w=innerWidth,h=innerHeight;
   const frame=panoramas[panoramaIndex]
   if(frame?.portrait&&(camera.aspect<.88)!==(w/h<.88)){
      pitch=clamp(pitch+(w/h<.88?1:-1)*(frame.portrait[0]-frame.pitch),-1.48,1.48)
   }
   let ratio=quality==='fine'?Math.min(devicePixelRatio,1.8):quality==='fast'?.81:Math.min(devicePixelRatio,1.46)*dynScale;
   ratio=Math.min(ratio,Math.sqrt((quality==='fine'?5800000:3300000)/Math.max(1,w*h)));
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 addEventListener('resize',resize);resize();
 function qualitySet(q){
   quality=['fast','fine','auto'].includes(q)?q:'auto';$('quality').value=quality;
   renderer.shadowMap.enabled=quality!=='fast';
   let size=quality==='fine'?4096:2048;
   if(size!==weather.sun.shadow.mapSize.width){
     weather.sun.shadow.mapSize.set(size,size);weather.sun.shadow.map?.dispose();weather.sun.shadow.map=null;
   }
   dynScale=1;resize();save('quality',quality)
 }
 qualitySet(quality);
 const portraitButtons=$$('#portraits button');
 function avatars(){
   portraitButtons.forEach((b,i)=>{b.classList.toggle('picked',i===leader);b.setAttribute('aria-pressed',i===leader)});
   $('together').classList.toggle('active',companions);$('together').setAttribute('aria-pressed',companions)
 }
 function radius(id){return [.40,.39,.221][id]}
 function clearAt(x,z,id,y=p.y){
   return inBounds(x,z)&&!E.contact(x,z,radius(id),heights[id],E.level(x,z,y))
 }
 function positionParty(pose=true){
   let row=0;breadcrumbs=[];
   for(let a of party){
     const root=a.root;root.position.copy(p);root.rotation.y=heading;a.speed=0;
     if(a.id===leader)continue;
     const s=row++===0?-1:1;
     let horizontal=s*(a.id===2?1.09:1.22);
     for(let [dx,dz] of [[horizontal,pose?-.13:.99],[horizontal*.76,-.7],[0,1+row],[0,-1-row],[s*1.52,0]]){
        let u=p.x+Math.cos(yaw)*dx-Math.sin(yaw)*dz,v=p.z+Math.sin(yaw)*dx+Math.cos(yaw)*dz;
        if(clearAt(u,v,a.id)&&Math.abs(E.level(u,v,p.y)-p.y)<.68){root.position.set(u,E.level(u,v,p.y),v);break}
     }
   }
 }
 function switchActor(i){
    if(i===leader)return;
    if(!clearAt(p.x,p.z,i)){toast('这里有点挤，往旁边走一步再切换');return}
    leader=i;positionParty(isPosing);avatars();toast('现在由'+names[leader]+'带路','team')
 }
 function changeParty(){
   companions=!companions;positionParty(isPosing);avatars();toast(companions?'结伴出发':'独自游览','team')
 }
 function warp(id,first=false){
    if(photo)shoot(false);
    survey.show(false);
    const b=destinations[id];yaw=b.yaw;
    p.set(b.x,E.level(b.x,b.z,b.yHint),b.z);mode=0;vy=0;onGround=true;pitch=b.building===108?-.153:id===0?-.054:({21:.194,23:.149,28:.157,29:.244,37:.119,39:.069}[id]??(b.building?.078:-.022));zoom=id===0?4.48:4.97;heading=-yaw;viewDistance=zoom;
    moving=0;gesture=0;isPosing=true;stateKeys.clear();setRoute(null);positionParty();refreshView();updateZone();
    if(!first)toast(id===0?'已回到图书馆广场':'已到达 · '+b.name,'map')
 }
 function inspect(){
   if(photo)shoot(false);
   if(survey.active){survey.show(false);return}
   if(route?.auto)stopAuto();
   if(Math.hypot(p.x-151,p.z+18)>=75.9){warp(23);$('toast').hidden=true}
   survey.show(true)
 }
 function goToSample([x,y,z,id]){
    let q=null;
    for(let r=0;r<=2.401&&!q;r+=.12)for(let j=0;j<24;j++){
       let a=x+r*Math.cos(TAU*j/24),b=z+r*Math.sin(TAU*j/24),h=E.level(a,b);
       if(!E.contact(a,b,.48,1.61,h)){q=[a,h,b,r];break}
    }
    if(!q){toast('附近有遮挡，试试俯看地形','map');return}
    setRoute(null);mode=0;refreshView();p.set(q[0],q[1],q[2]);vy=0;moving=0;isPosing=true;onGround=true;gesture=0;
    zoom=4.18;pitch=.36;heading=-yaw;viewDistance=zoom;
    positionParty();updateZone();cameraStep(2);
    toast('08TP '+String(id).padStart(3,'0')+(q[3]>.02?' · 已停在测点旁':' · 已到达'),'map')
 }
 function stairView(){
   const [x,z]=surveyAt(stair.x,stair.start-.64),[u,v]=surveyAt(stair.x,stair.end);
   mode=0;refreshView();setRoute(null);
   p.set(x,E.level(x,z),z);yaw=Math.atan2(u-x,z-v);pitch=.305;heading=-yaw;zoom=4.7;viewDistance=4.7;
   vy=0;moving=0;isPosing=true;onGround=true;gesture=0;positionParty();updateZone();cameraStep(2);
   toast('下行往田径场，右手边是实测草坡','map')
 }
 function overview(){
    if(mode===2){mode=0;pitch=.145;yaw=pi-heading;if(isPosing)yaw=-heading}
    else{
      mode=2;pitch=1.161;yaw=.18;
      const h=innerWidth<innerHeight?Math.min(270,114/camera.aspect):104;
      const radius=(h+6)/Math.tan(pitch);
      flying.set(151-Math.sin(yaw)*radius,h,-11+Math.cos(yaw)*radius)
    }
    refreshView();cameraStep(2)
 }
 const climateUI=skyPanel(weather,toast,()=>stateKeys.clear());
 const gallery=viewGallery(panoramas,showScene,()=>{stateKeys.clear();if(climateUI.open)climateUI.toggle(false)});
 $('vrGrid').onclick=()=>gallery.show(panoramaIndex);
 $('skyReset').addEventListener('click',()=>{$('skyPin').checked=$('framePin').checked=false});
 function light(k){
   weather.set(k);climateUI.refresh(true)
 }
 function setTime(){climateUI.next('time')}
 function panoramaUI(active){
   $('vrbar').hidden=!active;
   $('shoot').classList.toggle('inVR',active)
 }
 function vrZoom(d){
   vrScale=clamp(vrScale*d,.257,1.461);
   cameraStep(2)
 }
 function showScene(index){
   if(route?.auto)stopAuto();
   if(!resumeView)resumeView={mode,yaw,pitch,zoom,light:weather.snapshot(),where:flying.clone()};
   vista=-1;vrScale=1;panoramaIndex=(index+panoramas.length)%panoramas.length;
   const view=panoramas[panoramaIndex];
   mode=2;flying.set(...view.xyz);pitch=camera.aspect<.88&&view.portrait?view.portrait[0]:view.pitch;yaw=view.yaw;
   stateKeys.clear();if(!gallery.keep)light(view.light);
   if(!photo)shoot(true);
   panoramaUI(true);$('viewLabel').hidden=true;$('toast').hidden=true;
   $('vrCount').textContent='模型全景　'+String(panoramaIndex+1).padStart(2,'0')+' / '+panoramas.length;
   $('vrList').value=String(panoramaIndex);
   $('vrWalk').textContent=view.high?'到附近':'到这里';
   refreshView();cameraStep(2);canvas.focus({preventScroll:true})
 }
 function stepIntoView(){
   const v=panoramas[panoramaIndex],rot=yaw;
   if(!v)return;
   const [x,eyeY,z]=v.xyz;
   if(v.high||!inBounds(x,z)||E.contact(x,z,.53,1.6,E.level(x,z,eyeY-1.66)))return warp(v.stop);
   shoot(false);survey.show(false);setRoute(null);mode=0;
   p.set(x,E.level(x,z,eyeY-1.66),z);vy=0;moving=0;gesture=0;onGround=true;isPosing=true;
   pitch=-.036;yaw=rot;heading=-yaw;viewDistance=zoom=4.84;
   stateKeys.clear();positionParty();refreshView();updateZone();cameraStep(2);
   toast('已到达 · '+v.name,'map')
 }
 function overlook(){
   panoramaIndex=-1;vrScale=1;panoramaUI(false);
   if(route?.auto)stopAuto();
   if(!resumeView)resumeView={mode,yaw,pitch,zoom,light:weather.snapshot(),where:flying.clone()};
   vista=(vista+1)%overlooks.length;
   const view=overlooks[vista];
   mode=2;flying.set(...view.xyz);pitch=camera.aspect<.88&&view.portrait?view.portrait[0]:view.pitch;yaw=view.yaw;
   if(!gallery.keep)light(view.light);stateKeys.clear();
   if(!photo)shoot(true);
   $('panorama').textContent='下一景';
   $('face').textContent='回到身边';$('pose').hidden=true;
   $('viewLabel').textContent=(vista+1)+' / '+overlooks.length+'　'+view.name;
   $('viewLabel').hidden=false;$('toast').hidden=true;refreshView();cameraStep(2)
 }
 function endOverlook(){
   if(!resumeView)return;
   vista=-1;panoramaIndex=-1;vrScale=1;panoramaUI(false);
   ({mode,yaw,pitch,zoom}=resumeView);
   flying.copy(resumeView.where);if(!gallery.keep)light(resumeView.light);resumeView=null;
   $('panorama').textContent='山上取景';$('face').innerHTML='<i>'+icon('team')+'</i>看镜头';
   $('pose').hidden=false;$('viewLabel').hidden=true;refreshView();cameraStep(2)
 }
 function refreshView(){
   $('status').hidden=mode===0;$('status').textContent=mode===1?'第一人称 · V 切换':('航拍 · '+(touchDevice?'跑降低 / 跳升高':'Q 降低  E 升高')+' · V 返回')
 }
 function cycleView(){
   if(resumeView){shoot(false);return}
   if(mode===1&&route?.auto)stopAuto();
   mode=(mode+1)%3;
   if(mode===2){flying.set(p.x,p.y+76,p.z);pitch=.63}
   else pitch=.08;
   refreshView();if(mode===0)toast('已回到'+names[leader]+'身边','eye')
 }
 function shoot(on){
    if(!on)endOverlook();
    if(on&&route?.auto)stopAuto();
    photo=on;$('hud').hidden=on;$('shoot').hidden=!on;
    if(on&&mode===0)pose();
    if(on)toast('拖动调整镜头，按 Enter 保存照片','camera')
 }
 function pose(){
   endOverlook();
   if(mode!==0){mode=0;pitch=-.054;zoom=4.48;refreshView()}
   heading=-yaw;isPosing=true;positionParty()
 }
 function emote(){
   gesture=emoteSwitch;emoteSwitch=gesture===1?2:1;gestureTime=0;
   if(mode===0){heading=-yaw;isPosing=true}
 }
 function postcard(){
   if(!photo)return;
   if(climateUI.open)climateUI.toggle(false)
   const stamp=locationName(),lamp=highlight.intensity;
   const renderSeason=(restore=false)=>{
     E.cull(camera,quality==='fine'?1.33:quality==='fast'?.56:1)
     weather.update(t,camera,mode===2?camera.position:p)
     life.weatherShot(t,camera.position,weather,restore)
     traffic.update(t,p,camera,showPeople&&panoramas[panoramaIndex]?.crowd===true,!!indoor&&mode!==2,weather.dark,weather)
     highlight.intensity=restore?lamp:mode===2?0:indoor?10.4:weather.lightLevel*10.6
     renderer.render(scene,camera)
   }
   try {
     const out=fourSeasons({camera,stamp,renderer,weather,renderSeason,resetScene:()=>renderSeason(true)});
     saveImage(out,stamp+'_四季同框')
   }catch(e){console.error(e);toast('生成四季照片失败，请重试')}
 }
 function capture(){
   const stamp=locationName(),out=document.createElement('canvas'),c=out.getContext('2d');
   const w=out.width=canvas.width,h=out.height=canvas.height;
   renderer.render(scene,camera);c.drawImage(canvas,0,0);
   const size=Math.max(13,w*.013);
   c.font='bold '+size+'px "Microsoft YaHei",sans-serif';c.textAlign='right';c.fillStyle='#fffdf3';
   c.shadowColor='#18332d';c.shadowBlur=5;c.shadowOffsetY=1;
   c.fillText('新师大 · 温泉校区    /    '+stamp,w*.976,h*.958);
   saveImage(out,stamp)
 }
 function saveImage(out,stamp){
   out.toBlob(blob=>{
      if(!blob){toast('照片生成失败，请再试一次');return}
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=names[leader]+'游新师_'+stamp+'_'+Date.now()+'.png';
      a.click();setTimeout(()=>URL.revokeObjectURL(url),16000)
   },'image/png');
   sound.play('shutter');$('burst').classList.remove('on');void $('burst').offsetWidth;$('burst').classList.add('on')
 }
 function updateCount(){
    $('count').textContent=visited.size+' / '+stops.length;
    $('atlasCount').textContent='已收集 '+visited.size+' / '+stops.length+' 枚印章'
 }
 function updateZone(){
   let nearest=Infinity;
   for(let b of stops){
     let d=dist(p.x,p.z,b.tx,b.tz);
     if(b.dining&&(!restaurant(p.x,p.z)||Math.abs(p.y-b.yHint)>2.35))continue;
     if(d<nearest){nearest=d;nearId=b.id}
   }
   indoor=E.entries.find(b=>{
      if(b.dining)return !!restaurant(p.x,p.z)&&p.y>=b.y-.22&&p.y<b.y+11.71;
      if(b.id===108&&inGlassHall(p.x,p.z))return p.y>=b.y-.22&&p.y<b.y+11.81;
      if(b.through)return inQixue(p.x,p.z)&&p.y>=b.y-.22&&p.y<b.y+4.46;
      let dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
      let z=dx*s+dz*c;
      return Math.abs(dx*c-dz*s)<b.width/2+.03&&z<.35&&z>-b.depth-.1&&p.y>=b.y-.22&&p.y<b.y+4.46
   });
   const nearSpawn=stops.find(b=>dist(p.x,p.z,b.x,b.z)<3.5);
   if(indoor?.dining)zone=westStairs(p.x,p.z)?'六餐至七餐 · 楼梯':upstairs(p.x,p.z,p.y)?'7号餐厅 · 二楼':'6号餐厅 · 一楼';
   else if(p.x< -400&&westFlights.some(f=>onWest(...westLocal(p.x,p.z),f)))zone='西区大台阶';
   else if(indoor?.id===108)zone='大学生活动中心 · '+(p.y>indoor.y+4.469?'二层平台':inGlassHall(p.x,p.z)?'玻璃顶大厅':'东门门厅');
   else if(indoor)zone=indoor.name+' · '+(indoor.through?p.z<114.49?'一层走廊':p.x>92?'地理信息实验室':'教室':rooms[indoor.type]);
   else if(p.x>125.17&&p.x<141&&Math.abs(p.z-108.9)<6)zone='二教后门';
   else if(p.x>160&&p.x<191&&Math.abs(p.z-112.9)<7.32)zone='若水溪 · 立行广场台阶';
   else if(nearSpawn?.id)zone=nearSpawn.name;
   else if(inLampCourt(p.x,p.z))zone=stops[22].name;
   else if(nearest<14)zone=stops[nearId].name;
   else if(streetZone(p.x,p.z))zone=streetZone(p.x,p.z);
   else if(Math.abs(p.x)<35&&p.z>23&&p.z<144)zone='图书馆广场';
   else if(Math.abs(p.x)<38&&p.z>=144&&p.z<300)zone='校园中轴';
   else if(Math.abs(p.z-fieldCenter[1])<84&&Math.abs(p.x-fieldCenter[0])<53)zone='田径场';
   else if(p.x>297&&p.z<-160&&p.x<648)zone='北苑';
   else if(p.x>560&&p.z>56&&nearest>74)zone='家属区';
   else if(nearest>108)zone='校园漫步';
   else zone=stops[nearId].name;
   if($('location').textContent!==zone)$('location').textContent=zone;
   if(nearest<5.25&&mode!==2)collect(nearId)
 }
 function locationName(){return panoramaIndex>=0?panoramas[panoramaIndex].name+' · 模型全景':vista>=0?overlooks[vista].name:mode===2?'校园航拍':zone}
 function collect(id){
   if(visited.has(id))return;
   visited.add(id);save('stamps',[...visited]);updateCount();sound.play('stamp');stampTime=t;
   toast(visited.size<stops.length?'已盖章 · '+stops[id].name+'  '+visited.size+' / '+stops.length:'集齐 '+stops.length+' 枚印章，温泉校区游览完成！','stamp')
 }
 const toggleTrails=trailCards(E,startTrail)
 function showModal(id){
    toggleTrails(false)
    if(climateUI.open)climateUI.toggle(false);
    if(photo)shoot(false);
    $('toast').hidden=true;
    $('atlas').hidden=id!=='atlas';$('manual').hidden=id!=='manual';
    paused=!!id;stateKeys.clear();stickReset();sound.pause(paused);
    if(!id){canvas.focus({preventScroll:true});lastFrame=performance.now()}
    if(id==='atlas'){
       $('lookup').value='';
       $('tour').textContent=route?.auto?'暂停漫游':route?.queue?.length||route?.scenic||route?.rear?'继续漫游':'自动漫游';
       selectStop(route?.id??(indoor?directory.find(b=>b.building===indoor.id&&(!b.dining||b.level===(upstairs(p.x,p.z,p.y)?2:1))).id:null)??(zone==='图书馆广场'?0:stops.find(b=>zone===b.name)?.id??nearId),true)
    }
 }
 let buildingMode=false,lastStop=0;

 function selectStop(id,scroll=false){
    selected=id;
    const b=destinations[id];buildingMode=!!b.building;
    if(!buildingMode)lastStop=id;
    $('useView').setAttribute('aria-pressed',buildingMode);
    $('stampView').setAttribute('aria-pressed',!buildingMode);
    $('maplegend').hidden=!buildingMode;
    $('searchRow').hidden=false;
    $('lookup').placeholder=buildingMode?'查楼名、用途或模型编号':'查印章地，如二教、十三号楼、七餐';
    $('warp').innerHTML='<i>'+icon('bolt')+'</i>'+(buildingMode?'进楼':'传送');
    const query=searchKey($('lookup').value),lst=$('list'),card=$('selected');
    const matches=(buildingMode?directory:stops).filter(v=>matchesQuery(v,query,groups));
    if(query&&matches.length&&!matches.includes(b)){selectStop(matches[0].id,true);return}
    card.hidden=matches.length===0;
    const isView=v=>buildingMode?b.dining?v.stop===50+b.level:b.building===(v.building??(v.stop===0?7:stops[v.stop].where)):!v.building&&v.stop===id;
    let viewIndex=panoramas.findIndex(v=>isView(v)&&(v.featured||buildingMode&&v.building));
    if(viewIndex<0)viewIndex=panoramas.findIndex(isView);
    $('vrJump').hidden=viewIndex<0;
    $('vrJump').onclick=()=>{if(viewIndex<0)return;showModal();showScene(viewIndex)};
    card.querySelector('h2').textContent=b.name;
    card.querySelector('span').textContent=b.type+(visited.has(b.id)?' · 已打卡':'');
    card.querySelector('p').textContent=b.desc;
    const offset=lst.scrollTop,frag=document.createDocumentFragment();
    for(let v of matches){
       const k=v.id,d=Math.round(dist(p.x,p.z,v.tx,v.tz));
       const e=document.createElement('button');e.onclick=()=>selectStop(k);
       e.classList.toggle('active',k===id);
       e.innerHTML=(buildingMode?'<b class="roomTag" style="background:'+groups[v.category][1]+'">'+v.tag+'</b>':'<b>'+(k+1)+'</b>')+v.name+(visited.has(k)?'<i>'+icon('stamp')+'</i>':'<small>'+d+' m</small>');
       e.setAttribute('aria-pressed',k===id);frag.appendChild(e)
    }
    if(!matches.length){const e=document.createElement('p');e.className='noResults';e.textContent=buildingMode?'没有找到对应的楼宇，试试楼名或模型编号。':'没有找到对应的印章。也可以切换到楼宇用途搜索。';frag.appendChild(e)}
    lst.replaceChildren(frag);lst.scrollTop=offset;
    if(scroll)lst.querySelector('.active')?.scrollIntoView({block:'nearest'});
    map.compose(p.x,p.z,yaw,id,visited,k=>{$('lookup').value='';selectStop(k,true)},p.y)
 }
 $('maplegend').innerHTML=groups.map(([t,c])=>'<span><b style="background:'+c+'"></b>'+t+'</span>').join('');
 $('useView').onclick=()=>{
    if(buildingMode)return;
    $('lookup').value='';
    const s=stops[selected],r=directory.find(v=>s.dining?v.dining&&s.level===v.level:v.building===s.where)??directory.reduce((a,b)=>dist(a.x,a.z,s.tx,s.tz)<dist(b.x,b.z,s.tx,s.tz)?a:b);
    selectStop(r.id,true)
 };
 $('stampView').onclick=()=>{if(buildingMode){$('lookup').value='';selectStop(lastStop,true)}};
 $('lookup').oninput=()=>selectStop(selected,true);
 $('clearFilter').onclick=()=>{$('lookup').value='';selectStop(selected,true);$('lookup').focus()};
 function setRoute(value){route=value;$('route').hidden=!route}
 function guide(id,refresh=false,auto=false,queue=null){
   const b=destinations[id];if(mode===2){mode=0;pitch=.09;refreshView()}
   const pts=nav.plan(p.x,p.z,b.tx,b.tz,p.y,b.yHint);
   if(!pts){setRoute(null);toast('找不到连续步道，可以换个位置或直接前往');return}
   let old=route;
   if(pts.length>1)pts.shift();
   const fixed=pts.fixed||pts.some(q=>q[0]< -400&&(Math.abs(westLocal(...q)[1]-116.43)<.05||westFlights.some(f=>onWest(...westLocal(...q),f))))||westStairs(p.x,p.z)||upstairs(p.x,p.z,p.y)!==upstairs(b.tx,b.tz,b.yHint);
   setRoute({id,path:pts,time:t,auto,fixed,queue,stuck:0,retries:refresh?old?.retries||0:0});
   if(!refresh){
     const [x,z]=pts[0];yaw=Math.atan2(x-p.x,p.z-z);pitch=.18;manualViewUntil=0;
     toast(auto?'自动前往'+b.name+'，移动可接管':'跟着青色路标前往'+b.name,'arrow')
   }
   updateRoute()
 }
 function stopAuto(){
    if(!route?.auto)return;
    route.auto=false;route.stuck=0;
    if(route.waiting){
       $('route').querySelector('span').textContent='已暂停 · 下一站 '+stops[route.queue[0]].name;
    }
    toast('已暂停漫游，按 J 继续','arrow')
 }
 function rearWalk(){
   if(paused)showModal();
   if(photo)shoot(false);if(climateUI.open)climateUI.toggle(false);
   survey.show(false);
   let [x,z]=rearRoute[0];
   p.set(x,E.level(x,z),z);mode=0;yaw=pi/2;heading=pi/2;pitch=.064;
   vy=0;moving=0;gesture=0;onGround=true;isPosing=false;manualViewUntil=0;
   stateKeys.clear();positionParty(false);zoom=viewDistance=4.63;
   refreshView();updateZone();
   setRoute({id:45,path:rearRoute.slice(1),auto:true,rear:true,fixed:true,stuck:0,retries:0,time:t,queue:null});
   updateRoute();toast('从二教后门出发，左手边是善思亭','arrow')
 }
 function startTrail(n){
   if(paused)showModal();
   if(photo)shoot(false);if(climateUI.open)climateUI.toggle(false)
   survey.show(false)
   const {id,start:[x,z],path,stages,name}=walkingScript(n)
   p.set(x,E.level(x,z),z);mode=0;vy=0;onGround=true
   yaw=Math.atan2(path[0][0]-x,z-path[0][1]);heading=pi-yaw;pitch=n===7?-.072:.036
   moving=0;gesture=0;isPosing=false;manualViewUntil=0;stateKeys.clear()
   zoom=viewDistance=n===7?4.45:4.18
   positionParty(false);refreshView();updateZone()
   setRoute({id,path,stages,scenic:n,auto:true,fixed:true,stuck:0,retries:0,time:t,queue:null})
   updateRoute();toast(name+'，按 J 暂停或继续','arrow')
 }
 function rejoinTrail(){
   const [u,v]=route.path[0]
   const path=nav.rejoin(p.x,p.z,u,v)
   if(!path?.length){route.auto=false;toast('暂时接不上步道，回到地图可重新出发');return}
   for(const pt of path.slice(1,-1).reverse()){
      route.path.unshift(pt)
      route.stages.unshift({label:'回到步道',pace:4.53,hold:0})
   }
   route.time=t;route.stuck=0;route.auto=true;route.until=0;manualViewUntil=0
 }
 function tour(){
   if(photo)shoot(false);
   if(route?.auto){stopAuto();return}
   if(route){
      if(route.scenic){rejoinTrail();return}
      if(route.rear&&dist(p.x,p.z,...route.path[0])<42){route.auto=true;route.stuck=0;return}
      if(route.waiting||dist(p.x,p.z,destinations[route.id].tx,destinations[route.id].tz)<2.22){
        if(route.queue?.length){let queue=route.queue;guide(queue.shift(),false,true,queue);return}
      }
      guide(route.id,false,true,route.queue);return
   }
   const order=[1,2,41,3,4,26,6,5,44,46,45,42,34,36,47,37,40,14,38,0,8,19,20,7,17,28,50,43,51,52,49,48,22,18,13,9,32,21,23,53,15,31,10,11,12,35,33,39,16,25,24,30,27,29];
   let pending=order.filter(k=>!visited.has(k));if(!pending.length)pending=order;
   const cost=k=>dist(p.x,p.z,stops[k].tx,stops[k].tz);
   const first=pending.reduce((a,b)=>cost(a)<cost(b)?a:b),i=pending.indexOf(first);
   const queue=pending.slice(i+1).concat(pending.slice(0,i));
   guide(first,false,true,queue)
 }
 function steerAuto(dt){
   if(!route?.auto||route.waiting)return [0,0,0];
   let a=route.path;
   while(a.length>1&&dist(p.x,p.z,...a[0])<.09){
      if(route.scenic){
        const step=route.stages[0]
        if(step.hold&&!route.until)route.until=t+step.hold
        if(t<route.until)break
        route.stages.shift();route.until=0
      }
      a.shift()
   }
   if(route.scenic){
     const step=route.stages[0],dx=a[0][0]-p.x,dz=a[0][1]-p.z,len=Math.hypot(dx,dz)
     if(!drag&&t>manualViewUntil){
        let tx=a[0][0],tz=a[0][1],h=.075
        if(step.focus){
           ;[tx,tz]=step.focus
           h=clamp(Math.atan2(p.y+1.56-E.level(tx,tz)-step.focus[2],dist(tx,tz,p.x,p.z)+3.84),-.54,.33)
        }else{
           if(a.length>1&&len<7.26){
              let [nx,nz]=a[1],f=Math.min(.87,(7.26-len)/(dist(nx,nz,tx,tz)||1))
              tx+=f*(nx-tx);tz+=f*(nz-tz)
           }
           h=clamp(.072+Math.atan2(p.y-E.level(tx,tz),dist(tx,tz,p.x,p.z)+2),-.23,.337)
        }
        yaw=turn(yaw,Math.atan2(tx-p.x,p.z-tz),dt*2.92)
        pitch=lerp(pitch,h,1-Math.exp(-dt*2.67))
     }
     if(route.until>t||len<.001)return [0,0,0]
     const speed=step.pace*((down('ShiftLeft')||down('ShiftRight'))?1.64:1)
     return [dx/len,dz/len,Math.min(speed,len/dt)]
   }
   let [x,z]=a[0],len=dist(x,z,p.x,p.z);
   if(len<.001)return [0,0,0];
   const dx=(x-p.x)/len,dz=(z-p.z)/len;
   if(!drag&&t>manualViewUntil){
     const nearPavilion=route.rear&&p.x>128&&p.x<155,nearSteps=route.rear&&p.x>156&&p.x<190;
     let lookAside=nearPavilion?-.54*Math.sin(pi*(p.x-128)/27):0;
     yaw=turn(yaw,Math.atan2(dx,-dz)+lookAside,dt*5.2);
     pitch=lerp(pitch,nearSteps?.338:nearPavilion?.028:indoor?.08:.148,1-Math.exp(-dt*3.1))
   }
   const pace=route.rear?4.314:indoor?3.78:down('ShiftLeft')||down('ShiftRight')?10.24:6.91;
   return [dx,dz,Math.min(pace,len/dt)]
 }
 function updateRoute(){
   if(!route)return;
   const b=destinations[route.id],a=route.path;
   if(route.waiting){
      if(route.auto&&t>=route.waiting){
        let q=route.queue;guide(q.shift(),true,true,q)
      }
      return
   }
   if((!route.scenic||a.length===1&&route.auto)&&dist(p.x,p.z,b.tx,b.tz)<(route.scenic?.24:route.auto?b.building?.376:2.25:4.92)&&(!b.dining||Math.abs(p.y-b.yHint)<2.31)&&(!b.building||indoor?.id===b.building)){
     if(b.id<stops.length)collect(b.id);
     if(route.auto&&route.queue?.length){
        route.waiting=t+3.35;route.stuck=0;
        $('route').querySelector('span').textContent='下一站　'+stops[route.queue[0]].name;
        if(mode===0)pose();
        return
     }
     if(route.queue?.length&&!route.auto)return;
     const finished=route.auto&&route.queue?.length===0;
     setRoute(null);
     if(finished||t-stampTime>.8)toast(finished?'漫游结束，温泉校区再见！':'已到达 · '+b.name,'check');
     return
   }
   while(!route.scenic&&a.length>1&&(dist(p.x,p.z,...a[0])<(route.auto?.055:.91)||!route.fixed&&nav.lineClear(p.x,p.z,...a[1],p.y)))a.shift();
   if(route.scenic&&!route.auto){
     $('route').querySelector('span').textContent='已暂停 · '+route.stages[0].label+'　J 继续';return
   }
   if(route.stuck>1.3||t-route.time>1.2&&!nav.lineClear(p.x,p.z,...a[0],p.y)){
     if(route.stuck>1.3&&++route.retries>2){
        setRoute(null);toast('前面有障碍，试着换条路吧','map');return
     }
     if(route.scenic){rejoinTrail();return}
     if(route.stuck>1.3||!E.contact(p.x,p.z,.46,1.61,E.level(p.x,p.z,p.y)))guide(b.id,true,route.auto,route.queue);
     else route.time=t;return
   }
   let len=0,x=p.x,z=p.z;for(let [u,v] of a){len+=dist(x,z,u,v);x=u;z=v}
   $('route').querySelector('span').textContent=(route.scenic?route.stages[0].label:(route.auto?'漫游 · ':'')+b.name)+'　'+Math.ceil(len)+' m';
   $('route').querySelector('i').style.transform='rotate('+(Math.atan2(a[0][0]-p.x,p.z-a[0][1])-yaw)+'rad)'
 }
 const touchDevice=matchMedia('(pointer:coarse)').matches;
 function toggleSound(){
    let on=sound.toggle();$('sound').querySelector('i').innerHTML=icon(on?'sound':'mute');
    $('sound').dataset.tip=(on?'关闭':'打开')+'音效  B';$('sound').ariaLabel=$('sound').dataset.tip;toast('音效已'+(on?'开启':'关闭'),on?'sound':'mute')
 }
 function jump(){
    if(mode===2||!onGround)return;
    if(route?.auto)stopAuto();
    if(canKick&&life.kick(p,yaw)){heading=pi-yaw;isPosing=false;gesture=3;gestureTime=0;return}
    vy=6.06;onGround=false;sound.play('jump')
 }
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器未能切换全屏')}}
 $('countVr').textContent=panoramas.length;
 for(const [index,v] of panoramas.entries())$('vrList').add(new Option(String(index+1).padStart(2,'0')+'　'+v.name,String(index)));
 $('vrList').onchange=e=>showScene(+e.target.value);
 const actions={KeyZ:()=>gallery.show(panoramaIndex),KeyK:()=>showScene(panoramaIndex+1),KeyL:overlook,KeyI:inspect,KeyJ:tour,KeyU:rearWalk,KeyM:()=>showModal('atlas'),KeyV:cycleView,KeyH:()=>showModal('manual'),KeyT:setTime,KeyY:()=>climateUI.next('season'),KeyN:()=>climateUI.next('weather'),KeyO:()=>climateUI.toggle(),KeyR:()=>warp(0),KeyC:changeParty,KeyG:emote,KeyB:toggleSound,KeyF:fullscreen,KeyP:()=>shoot(!photo),Space:jump,Digit1:()=>switchActor(0),Digit2:()=>switchActor(1),Digit3:()=>switchActor(2),Digit7:()=>startTrail(7),Digit8:()=>startTrail(8),Digit9:()=>startTrail(9)};
 for(let [id,f] of Object.entries({postcard,rearWalk,quickFrames:actions.KeyZ,quickSky:actions.KeyO,vrOpen:actions.KeyK,vrNext:actions.KeyK,vrPrev:()=>showScene(panoramaIndex-1),vrReset:()=>showScene(panoramaIndex),vrIn:()=>vrZoom(.814),vrOut:()=>vrZoom(1/.814),vrWalk:stepIntoView,vrSave:capture,vrExit:()=>shoot(false),panorama:overlook,surveyToggle:inspect,surveyClose:inspect,surveyAerial:overview,surveyStair:stairView,place:actions.KeyM,album:actions.KeyM,mini:actions.KeyM,help:actions.KeyH,time:actions.KeyO,shootTime:actions.KeyO,view:cycleView,together:changeParty,photo:actions.KeyP,full:fullscreen,sound:toggleSound,emote,face:pose,pose:emote,capture,finish:()=>shoot(false),backhome:()=>{showModal();warp(0)},warp:()=>{showModal();warp(selected)},lead:()=>{showModal();guide(selected)},auto:()=>{showModal();guide(selected,false,true)},tour:()=>{showModal();tour()},route:()=>{setRoute(null);toast('导航已结束')},clear:()=>{
    if($('clear').dataset.armed==='1'){visited.clear();save('stamps',[]);updateCount();$('clear').textContent='清空印章';$('clear').dataset.armed='0';toast('印章已清空')}
    else{$('clear').dataset.armed='1';$('clear').textContent='再次点击确认';setTimeout(()=>{$('clear').dataset.armed='0';$('clear').textContent='清空印章'},3200)}
 }}))$(id).onclick=f;
 $('quality').onchange=e=>qualitySet(e.target.value);
 for(let b of $$('.close'))b.onclick=()=>showModal();
 for(let b of $$('.modal'))b.onclick=e=>{if(e.target===b)showModal()};
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||!ready||gallery.active)return;
   if(climateUI.open){
     if(e.code==='Escape'){e.preventDefault();climateUI.toggle(false);return}
     if(e.target.closest?.('#skyPanel')&&['Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageDown','PageUp','Home','End'].includes(e.code))return
   }
   if((e.target===$('surveySelect')||e.target===$('vrList'))&&e.code!=='Escape')return;
   if((e.code==='Enter'||e.code==='Space')&&(e.target===$('vrGrid')||e.target.closest?.('#keybar button')))return;
   if(e.code==='Enter'&&e.target===$('vrSource'))return;
   if(e.target===$('lookup')&&e.code!=='Escape'){
     if(e.code==='Enter'){e.preventDefault();$('list').querySelector('button.active')?.click();e.target.blur()}
     return
   }
   const k=e.code;
   if(k==='Escape'){
     if(!$('trailPanel').hidden)toggleTrails(false);else if(paused)showModal();else if(photo)shoot(false);else if(mode){mode=0;pitch=.08;refreshView()}else if(survey.active)survey.show(false);else if(route)setRoute(null);else showModal('manual');return
   }
   if(paused){if(!e.repeat&&!$('atlas').hidden&&['Digit7','Digit8','Digit9'].includes(k)){actions[k]();return}if(!e.repeat&&((k==='KeyM'&&!$('atlas').hidden)||(k==='KeyH'&&!$('manual').hidden)))showModal();return}
   if(photo&&k==='KeyX'){e.preventDefault();if(!e.repeat)postcard();return}
   if(k==='Enter'&&photo){e.preventDefault();if(!e.repeat)(e.target===$('postcard')?postcard:capture)();return}
   if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
   if(!e.repeat&&actions[k])actions[k]();
   stateKeys.add(k)
 });
 addEventListener('keyup',e=>stateKeys.delete(e.code));
 const down=k=>stateKeys.has(k)?1:0;
 let drag=null,joystick=null;
 canvas.onpointerdown=e=>{
    if(paused||drag)return;
    canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 };
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId||paused)return;
   manualViewUntil=t+2.75;
   let k=(e.pointerType==='touch'?.0072:.0045)*(panoramaIndex>=0?-vrScale:1);yaw+=(e.clientX-drag.x)*k;pitch=clamp(pitch+(e.clientY-drag.y)*k,panoramaIndex>=0?-1.562:-1.12,panoramaIndex>=0?1.562:1.36);
   drag.x=e.clientX;drag.y=e.clientY
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{
    if(panoramaIndex>=0)vrZoom(Math.exp(e.deltaY*.00122));
    else if(mode===2)flying.y=clamp(flying.y+e.deltaY*.073,E.level(flying.x,flying.z)+1.6,730);
    else zoom=clamp(zoom*Math.exp(e.deltaY*.0013),2.25,12.5);
    e.preventDefault()
 };
 const stick=$('stick'),knob=stick.querySelector('span');
 function stickReset(){joystick=null;touchX=touchY=0;knob.style.transform='none'}
 function setStick(e){
   if(e.pointerId!==joystick)return;
   let r=stick.getBoundingClientRect(),x=e.clientX-(r.left+r.width*.5),y=e.clientY-(r.top+r.height*.5),d=Math.hypot(x,y),v=r.width*.33;
   touchX=x/Math.max(v,d);touchY=-y/Math.max(v,d);
   knob.style.transform='translate('+touchX*v+'px,'+(-touchY*v)+'px)'
 }
 stick.onpointerdown=e=>{joystick=e.pointerId;stick.setPointerCapture(e.pointerId);setStick(e)};
 stick.onpointermove=setStick;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=stickReset;
 for(let k of ['jump','run']){
   let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(k==='jump'){jump();stateKeys.add('KeyE')}else{stateKeys.add('ShiftLeft');stateKeys.add('KeyQ')}};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(k==='jump')stateKeys.delete('KeyE');else{stateKeys.delete('ShiftLeft');stateKeys.delete('KeyQ')}}
 }
 addEventListener('blur',()=>{stateKeys.clear();drag=null;stickReset()});
 document.addEventListener('visibilitychange',()=>{sound.pause(document.hidden||paused);lastFrame=performance.now()});
 // Camera-relative locomotion, fixed substeps to prevent tunneling at low frame rates.
 function move(dt){
    yaw+=(down('ArrowRight')-down('ArrowLeft'))*dt*1.87;pitch=clamp(pitch+(down('ArrowDown')-down('ArrowUp'))*dt*1.43,panoramaIndex>=0?-1.562:-1.12,panoramaIndex>=0?1.562:1.36);
    if(panoramaIndex>=0){moving=0;return}
    let x=down('KeyD')-down('KeyA')+touchX,z=down('KeyW')-down('KeyS')+touchY;
    let norm=Math.max(Math.hypot(x,z),1);
    let dx=(Math.sin(yaw)*z+Math.cos(yaw)*x)/norm,dz=(Math.sin(yaw)*x-Math.cos(yaw)*z)/norm;
    let fast=down('ShiftLeft')||down('ShiftRight');
    if(mode===2){
      let speed=fast&&!touchDevice?84:34;
      flying.x=clamp(flying.x+dx*speed*dt,-899,953);flying.z=clamp(flying.z+dz*speed*dt,-625,758);
      flying.y=clamp(flying.y+(down('KeyE')-down('KeyQ'))*speed*.72*dt,E.level(flying.x,flying.z)+1.6,730);moving=0;
      flying.y=Math.max(flying.y,E.level(flying.x,flying.z)+1.5);
      for(let j=0;j<58&&E.contact(flying.x,flying.z,.22,.23,flying.y,'camera');j++)flying.y+=1;
      return
    }
    let speed=fast?10.24:4.19;if(indoor)speed*=.72;
    if(route?.auto){
      if(Math.abs(x)+Math.abs(z)>.04)stopAuto();
      else{
        if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(down))manualViewUntil=t+2.75;
        [dx,dz,speed]=steerAuto(dt)
      }
    }
    let length=speed*dt,oldX=p.x,oldZ=p.z;
    if(Math.hypot(dx,dz)>.04){
      isPosing=false;if(gesture!==3)gesture=0;
      heading=turn(heading,Math.atan2(dx,dz),dt*16);
      let [u,v]=E.resolve(p.x,p.z,dx*length,dz*length,radius(leader),heights[leader],p.y);
      p.x=u;p.z=v
    }else if(mode===1)heading=pi-yaw;
    const g=E.level(p.x,p.z,p.y);
    if(onGround&&p.y-g>.38)onGround=false;
    if(!onGround){
      vy-=16*dt;p.y+=vy*dt;
      if(p.y<=g){onGround=true;p.y=g;vy=0;sound.play('land')}
    }else p.y=g;
    let len=dist(p.x,p.z,oldX,oldZ);
    if(route?.auto&&!route.waiting)route.stuck=speed>.55&&len<.003?route.stuck+dt:0;
    moving=lerp(moving,len/dt,1-Math.exp(-dt*19));
    if(len>.00001){
      travel+=len;step+=len*(fast?1.73:2.41);
      if(!breadcrumbs.length||dist(p.x,p.z,breadcrumbs[0][0],breadcrumbs[0][1])>.21){
        breadcrumbs.unshift([p.x,p.z,p.y]);if(breadcrumbs.length>38)breadcrumbs.pop()
      }
    }
 }
 function actors(dt){
    if(gesture){gestureTime+=dt;if(gestureTime>(gesture===3?.56:gesture===1?2.08:3.05))gesture=0}
    const stage=gesture?gestureTime/(gesture===3?.56:gesture===1?2.08:3.05):0;
    const a=party[leader],phase=a.phase;a.phase=step;
    if(Math.floor(step/pi)!==Math.floor(phase/pi)&&onGround&&moving>1)sound.play('walk');
    a.root.position.copy(p);a.root.rotation.y=heading;
    let n=0;
    for(let b of party){
      let actor=b.root,pos=actor.position,id=b.id;
      if(id!==leader&&companions){
        const side=n++?1:-1;
        if(isPosing){
          actor.rotation.y=turn(actor.rotation.y,heading,dt*9);b.speed*=Math.exp(-dt*9)
        }else{
          const ux=Math.sin(heading),uz=Math.cos(heading);
          const u=p.x+side*uz*1.01-ux*1.56,v=p.z-side*ux*1.01-uz*1.56;
          let tx=u,tz=v;
          if(!clearAt(u,v,id)||!nav.lineClear(pos.x,pos.z,u,v,pos.y,p.y)){
             let j=Math.min(breadcrumbs.length-1,n===1?6:11);
             if(j>=0){[tx,tz]=breadcrumbs[j]}
             else{tx=p.x;tz=p.z}
          }
          let len=dist(pos.x,pos.z,tx,tz),dl=Math.min(len,(moving+Math.min(10,len*4.54))*dt);
          let px=pos.x,pz=pos.z;
          if(len>.045){
            let [xx,zz]=E.resolve(px,pz,(tx-px)*dl/len,(tz-pz)*dl/len,radius(id),heights[id],pos.y);
            pos.set(xx,E.level(xx,zz,pos.y),zz);actor.rotation.y=turn(actor.rotation.y,Math.atan2(tx-px,tz-pz),dt*10)
          }else actor.rotation.y=turn(actor.rotation.y,heading,dt*4);
          let d=dist(px,pz,pos.x,pos.z);b.speed=lerp(b.speed,d/dt,1-Math.exp(-dt*13));b.phase+=d*(id===2?3.17:2.51);
          if(dist(p.x,p.z,pos.x,pos.z)>5.7){
             const q=breadcrumbs[Math.min(5+n*3,breadcrumbs.length-1)];
             if(q&&clearAt(q[0],q[1],id))pos.set(q[0],E.level(q[0],q[1],q[2]??p.y),q[1]);
             else pos.copy(p)
          }
        }
      }
      actor.visible=panoramaIndex<0&&(id===leader?mode!==1:companions);
      if(id!==leader&&dist(p.x,p.z,pos.x,pos.z)<.54)actor.visible=false;
      let ground=E.level(pos.x,pos.z,pos.y);
      b.animate(t,b.phase,Math.min(1,(id===leader?moving:b.speed)*.267),id===leader&&!onGround?clamp((p.y-ground)*1.42,0,1):0,gesture===3&&id!==leader?0:gesture,stage);
      b.blob.visible=actor.visible;b.blob.position.set(pos.x,ground+.022,pos.z);b.blob.material.opacity=.52/(1+Math.abs(pos.y-ground)*1.8);
    }
 }
 let viewDistance=4.48;
 function cameraStep(dt){
    const h=heights[leader],s=Math.sin(yaw),c=Math.cos(yaw),v=Math.cos(pitch);
    aim.set(s*v,-Math.sin(pitch),-c*v);
    const wide=camera.aspect<1.05;
    const featured=panoramaIndex>=0?panoramas[panoramaIndex]:overlooks[vista];
    const fov=featured?.portrait&&camera.aspect<.88?360/pi*Math.atan(Math.tan(featured.portrait[1]*pi/360)*vrScale):featured ? 360/pi*Math.atan(Math.tan(featured.fov*pi/360)*vrScale*clamp(featured.aspect/camera.aspect,.672,1.49))
       :mode===0?(wide?64:58):mode===1?74:60;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    if(mode===2){camera.position.copy(flying);look.copy(camera.position).add(aim);camera.lookAt(look)}
    else if(mode===1){
      camera.position.copy(p);camera.position.y+=h*.864;look.copy(camera.position).add(aim);camera.lookAt(look)
    }else{
      const factor=leader===0?1:leader===1?.87:companions?.79:.48;
      let desired=zoom*factor;
      if(wide&&companions)desired=Math.max(desired,4.15/camera.aspect);
      let centerY=h*(isPosing?1.024:.774);if(h<1&&companions)centerY+=.36;
      cameraTarget.copy(p);cameraTarget.y+=centerY;
      if(indoor)desired=Math.min(desired,3.72);
      let mx=desired;
      for(let j=.12;j<=desired+.09;j+=.095){
        let x=p.x-aim.x*j,z=p.z-aim.z*j,y=cameraTarget.y-aim.y*j;
        if(y<E.level(x,z,p.y)+.20||E.contact(x,z,.138,.18,y-.088,'camera')){mx=Math.max(.16,j-.18);break}
      }
      viewDistance=mx<viewDistance||dt>1?mx:lerp(viewDistance,mx,1-Math.exp(-dt*11));
      camera.position.copy(cameraTarget).addScaledVector(aim,-viewDistance);camera.lookAt(cameraTarget);
      for(let b of party)if(b.root.visible){
         let pos=b.root.position;
         if(Math.hypot(camera.position.x-pos.x,camera.position.z-pos.z)<radius(b.id)*1.31&&camera.position.y<pos.y+b.height+.27)b.root.visible=false
      }
    }
    highlight.position.copy(p);highlight.position.y+=2.6;highlight.position.x-=s*1.6;highlight.position.z+=c*1.6;
    highlight.intensity=mode===2?0:indoor?10.4:weather.lightLevel*10.6;
    E.cull(camera,quality==='fine'?1.33:quality==='fast'?.56:1);
    
    weather.update(t,camera,mode===2?camera.position:p)
 }
 let nextZone=0,nextMap=0;
 function tick(dt){
   t+=dt;weather.advance(dt);climateUI.refresh();let n=Math.ceil(dt/.015);
   for(let i=0;i<n;i++)move(dt/n);
   if(t>nextZone){updateZone();updateRoute();nextZone=t+.125}
   actors(dt);cameraStep(dt);
   canKick=life.update(t,dt,p,visited,route,photo,indoor&&mode!==2,weather.id,weather,camera.position,mode===2,party,leader);
   viaduct(t,camera);traffic.update(t,p,camera,showPeople&&(!photo||panoramas[panoramaIndex]?.crowd===true),!!indoor&&mode!==2,weather.dark,weather);
   survey.update(t,p,mode===2,photo);
   $('match').hidden=!canKick||mode===2;
   if(canKick)$('match').textContent=touchDevice?'转向球门，按跳射门':'面向球门 · 空格射门';
   M.lamp.color.set(0xffe6c7);
   if(t>nextMap&&!photo){
     const loc=mode===2?flying:p;
     map.renderMini(loc.x,loc.z,yaw,visited,route);nextMap=t+.072
   }
   renderer.render(scene,camera)
 }
 function frame(now){
    if(!lastFrame)lastFrame=now;
    const since=now-lastFrame;lastFrame=now;
    if(!document.hidden&&!paused&&!gallery.active){
      let dt=clamp(since/1000,.001,.08);
      if(quality==='auto'&&t>3&&since<160&&since>2){
        frameMS=lerp(frameMS,since,.025);
        if(t>autoTime&&(frameMS>31&&dynScale>.61||frameMS<17&&dynScale<.97)){
          dynScale=frameMS>31?Math.max(.6,dynScale-.16):Math.min(1,dynScale+.09);autoTime=t+4;resize()
        }
      }
      tick(dt)
    }
    requestAnimationFrame(frame)
 }
 // Tests inject this callback only into the locally built diagnostic page.
 if(typeof __WENQUAN_QA__!=='undefined'&&__WENQUAN_QA__)window.audit={scene,highlight,E,M,sound,viaduct,traffic,survey,tour,setPitch(q){pitch=q;cameraStep(2)},stepSim(seconds){
    let target=t+seconds,nextCheck=t;
    while(t<target){
      let dt=Math.min(.0136,target-t);t+=dt;move(dt);
      if(t>=nextCheck){updateZone();updateRoute();nextCheck=t+.13}
    }
    updateZone();updateRoute();actors(.016);cameraStep(2)
  },party,p,visited,stops,directory,warp,guide,switchActor,weather,view:cycleView,life,nav,camera,renderer,tick,pose,get state(){return {leader,mode,vista,panoramaIndex,vrScale,yaw,pitch,zone,route,photo,paused,onGround,canKick,travel,t,companions,moving,frameMS}},place(x,z,d=0,y){p.set(x,E.level(x,z,y),z);yaw=d;heading=-yaw;vy=0;onGround=true;positionParty();updateZone();cameraStep(2)},get dt(){return t}};
 avatars();updateCount();warp(0,true);cameraStep(2);progress.value=85;await waitFrame();
 tick(.01);progress.value=100;await waitFrame();
 $('loader').hidden=true;$('hud').hidden=false;ready=true;canvas.focus();
 const startView=/^#view=([0-9]{1,2})$/.exec(location.hash)
 if(startView&&+startView[1]>0&&+startView[1]<=panoramas.length)showScene(+startView[1]-1)
 requestAnimationFrame(frame)
}
main().catch(e=>{console.error(e);window.failCampus(e)})
