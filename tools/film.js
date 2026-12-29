// Run inside the diagnostic game after suspending the interactive clock. All frames use the actual 3-D scene.
window.studio=function({width:w,height:h,fps,views,frame,points}){
 const {E,scene,camera,renderer,weather,life,highlight,party,p,viaduct,traffic,survey,stops}=audit;
 const {sin,cos,PI,atan2,max,min}=Math,rate=w/1920,cut=v=>Math.max(0,Math.min(v,1)),smooth=v=>{let f=cut(v);return f*f*(3-2*f)},mix=(a,b,u)=>a+(b-a)*u;
 let tmp=camera.position.clone(),g=(x,z,hint)=>E.level(x,z,hint);
 const yawW=-.5018,W=(u,v)=>[-402.941+cos(yawW)*u+sin(yawW)*v,-366.472-sin(yawW)*u+cos(yawW)*v];
 const stage=document.createElement('canvas');stage.width=w;stage.height=h;
 const c=stage.getContext('2d',{alpha:false});
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 function aim(x,y,z,tx,ty,tz,fov){
    camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix()
 }
 function preset(i,u){
    const v=views[i],[x,y,z]=v.xyz,s=sin(v.yaw),k=cos(v.yaw);
    const offset=(u-.5)*(i===1?15:9.5),a=v.yaw+(i===1?.19:.073)*(u-.5),b=v.pitch+.015*(u-.5);
    const cx=x+s*offset,cy=y+1.3-3.2*u,cz=z-k*offset;
    aim(cx,cy,cz,cx+sin(a)*cos(b),cy-sin(b),cz-cos(a)*cos(b),360/PI*Math.atan(Math.tan(v.fov*PI/360)*v.aspect*w**-1*h))
 }
 const at=(x,y)=>[frame.origin[0]+(x-frame.ref[0])*frame.right[0]+(y-frame.ref[1])*frame.down[0],frame.origin[1]+(x-frame.ref[0])*frame.right[1]+(y-frame.ref[1])*frame.down[1]];
 let shotName='',didKick=false,lastSeason=-1;
 function sceneDraw(shot,t,u,prev,dt,seconds){
    const age=u*seconds,l=smooth(u),a=(v1,v2)=>mix(v1,v2,u),sw=(v1,v2)=>mix(v1,v2,l);
    if(shotName!==shot){
      shotName=shot;didKick=false;life.reset();
      weather.set(({open:4,gate:0,lookout:4,plaza:3,late:6,snowbank:5})[shot]??0)
      if(['walk','steps','library','arches','pavilion'].includes(shot))weather.setOptions({season:0,minutes:692})
      if(['farm','west','climb','lawn','five'].includes(shot))weather.setOptions({season:2,minutes:shot==='farm'?1146:992})
      if(shot==='seasons')lastSeason=-1;
      if(shot==='tracks')weather.setOptions({season:3,minutes:894,cover:true,condition:0})
      if(shot==='rain')weather.setOptions({season:1,condition:3,minutes:952,strength:.91})
    }
    const indoors=['class','library','dining','up','seven'].includes(shot),actorsOn=!['open','class','arches','late','stream','lookout','survey','bird','stand','northbench','square','west','snowbank','rain','lapse','seven','climb','five','clock','double','ridge','bank','asphalt','corridor','four','longroad','clinic'].includes(shot);
    const high=shot==='seven'||shot==='up'?21.03:undefined;
    function vista(id,turn=.14,dist=0,dy=0,drop=0){
       const v=points[id],{xyz:[x,y,z],yaw,pitch}=v,step=(u-(id===20?0:.5))*dist;
       let h=y+(u-.5)*dy,q=yaw+(u-.5)*turn,vp=pitch+(u-.5)*drop,cx=x+sin(yaw)*step,cz=z-cos(yaw)*step;
       aim(cx,h,cz,cx+sin(q)*cos(vp),h-sin(vp),cz-cos(q)*cos(vp),v.fov+(u-.5)*-3);
       hero(x+sin(yaw)*6,z-cos(yaw)*6)
    }
    let yaw=0,speed=0,emotion=0,progress=0,jump=0,row=false;
    function hero(x,z,d=0,v=0,move=0,f=0){
       p.set(x,g(x,z,high),z);yaw=d;speed=v;emotion=move;progress=cut(f)
    }
    switch(shot){
    case 'open':
       hero(0,103);preset(0,u);break;
    case 'gate':{
       hero(0,541.61,0,0,1,(age-.57)/2.24);
       aim(a(.52,-.5),p.y+a(2.89,2.32),sw(551.7,547.38),0,p.y+1.42,541.61,52);break
    }
    case 'walk':{
       let z=a(104.9,87.2);hero(0,z,PI,3.58);
       aim(a(-.46,.74),p.y+sw(1.48,1.95),z+6.16,0,p.y+sw(2.46,2.07),z-4.88,55.1);break
    }
    case 'double':vista(64,.102,18,-5.5,.011);break;
    case 'four':vista(66,-.134,17.06,-4.12,.038);break;
    case 'ridge':vista(67,.156,11,-4.11,.033);break;
    case 'longroad':vista(69,.054,13.33,-.566,.015);break;
    case 'bank':vista(70,.31,4.81,.511,-.021);break;
    case 'asphalt':vista(71,-.204,16.1,1.452,.05);break;
    case 'corridor':vista(75,.156,3.01,1.55,.01);break;
    case 'clinic':vista(14,.162,3.023,-1.22,-.067);break;
    case 'steps':{
       const z=a(47.8,30.4);hero(0,z,PI,3.77);
       // Continuous camera over the tread edges. Both actors use true stair contact.
       let y=2.88+2.88*cut((45.65-z)/11.76);
       aim(a(2.48,-.71),y+3.2,z+7.06,0,y+3.01,z-3.38,57.1);break
    }
    case 'library':{
       const z=a(-4.61,-11.19);hero(0,z,PI,1.98);
       aim(a(.89,-.62),p.y+2.07,z+4.97,0,p.y+1.25,z-3,62.3);break
    }
    case 'arches':{
       const z=a(155,133);hero(0,z);
       aim(a(-14.6,-9.8),a(10.16,5.7),z,52.95,9.7,a(106.5,145.47),55.82);break
    }
    case 'bird':{
       hero(0,38);
       aim(a(-16,32),a(147,136),a(113,92),a(18,71),1,-33,64.1);break
    }
    case 'down':{
       const [ox,oz]=frame.stairTop,dx=frame.stairNext[0]-ox,dz=frame.stairNext[1]-oz
       const along=(u,v)=>[ox+dx*(v-80)-dz*u,oz+dz*(v-80)+dx*u]
       const v=a(79,112.3),[x,z]=along(0,v),[x1,z1]=along(-2.1,v-5.42),[x2,z2]=along(1.13,v+3.34);
       hero(x,z,atan2(dx,dz),5.73);
       const level=(g(x-1.5*dx,z-1.5*dz)+g(x,z)+g(x+1.5*dx,z+1.5*dz))/3;
       aim(x1,level+3.55,z1,x2,level+.836,z2,58.2);break
    }
    case 'survey':{
       let [x,z]=at(17,118);hero(x,z);
       aim(a(113,161),a(103,123),a(33,12),148,-6.721,-18,53);break
    }
    case 'class':vista(23,.298,.71,-.127);break;
    case 'pavilion':{
       hero(147.02,101.69,-1.09,0,1,(age-.45)/2.76);
       aim(a(141.11,141.64),p.y+sw(1.51,1.32),a(103.6,103.16),149.31,2.22,99.62,55.73);break
    }
    case 'late':vista(20,.178,2.61,.177);break;
    case 'stairs':{
       let x=a(158.4,187.66),height=-6.4*cut((x-160.6)/24.48);
       hero(x,108.9,PI/2,4.83);
       aim(x-5.91,height+a(3.61,4.257),a(108.24,109.524),x+4.53,height+.911,109.91,58.45);break
    }
    case 'stream':vista(22,-.132,18.8,-8.63,-.061);break;
    case 'rain':{
       hero(710,-149);aim(a(708.51,711.02),p.y+1.42,a(-144.84,-147.23),a(711.61,714.12),p.y+1.961,-157.15,54.13);break
    }
    case 'five':vista(27,.089,5.32,-1.024,-.083);break;
    case 'west':vista(24,-.224,53,-20.6,.016);break;
    case 'climb':vista(25,.136,3.51,1.032,.044);break;
    case 'dining':{
       let v=a(148.75,154.09),[x,z]=W(-18,v),[ex,ez]=W(-17.307,v-5.757),[tx,tz]=W(-18,v+4.139);
       hero(x,z,yawW,1.37);
       aim(ex,17.014,ez,tx,17.22,tz,59.17);break
    }
    case 'up':{
       let v=a(155,177.55),h=15.27+5.76*cut((v-153)/21.04);
       let [x,z]=W(-18,v),[ex,ez]=W(-17.914,v-5.67),[tx,tz]=W(-18,v+2.132);
       hero(x,z,yawW,3.86);
       aim(ex,h+1.334,ez,tx,h+1.771,tz,57.9);break
    }
    case 'seven':vista(29,.34,.45,.184);break;
    case 'snowbank':vista(26,-.094,0,0,.033);break;
    case 'lapse':{
       weather.setOptions({season:1,condition:0,minutes:a(1238,1387)})
       hero(0,67.5);
       aim(a(-3.7,1.88),a(5.36,5.58),a(79.2,67.18),0,21.56,-18.7,53.86);break
    }
    case 'stand':{
       hero(320,-227.5);aim(a(322,319),p.y+a(1.55,2.03),a(-230,-221),211,2.95,a(-158,-162),26.15);break
    }
    case 'northbench':{
       hero(279,-177);
       aim(a(151,181),a(70,57),a(-37,-31),a(302,325),-14.38,-145,a(52,49));break
    }
    case 'track':{
       const start=1.02,b=life.ball.position;
       const {tx:cx,tz:cz}=stops[10];hero(cx,cz+3.28-min(age,start)*2.68,PI,age<start?2.68:0);
       emotion=3;progress=cut((age-.76)/.56);
       if(age>=start&&!didKick){life.kick(p,0);didKick=true}
       const f=smooth((age-start)/2.22);
       aim(cx+1.31+f*2.6,p.y+1.56+4.56*f,p.z+5.55+f*(b.z-p.z)*.83,cx,p.y+1.09,b.z-5.56,52.9-f*9.5);break
    }
    case 'lawn':{
       hero(245,-23.5,0,0,1,age/2.64);
       aim(sw(247.7,245.89),p.y+sw(3.01,1.51),sw(-16.64,-18.31),245,p.y+1.47,-24.59,52.8);break
    }
    case 'square':{
       hero(222,74);
       aim(a(206,220),sw(14.31,7.61),a(34.71,43),241,-2.151,102,57.88);break
    }
    case 'farm':{
       hero(-308.96,316.57,-2.77,0,1,(age-.4)/2.51);
       aim(a(-307,-312.2),p.y+a(2.47,3.7),310.48,-306,p.y+2.1,321,53.69);break
    }
    case 'lookout':hero(72,251);preset(1,u);break;
    case 'clock':{
       const minute=sw(1155,1374)
       weather.setOptions({season:1,minutes:minute,condition:0})
       hero(282.64,369.73)
       aim(a(295.55,301.21),a(22.13,24.65),a(359.71,364.23),282.64,21.77,369.73,a(44.3,39));break
    }
    case 'seasons':{
       let stage=min(3,Math.floor(u*4))
       if(stage!==lastSeason){
          weather.setOptions({season:stage,condition:[0,0,0,5][stage],minutes:[719,914,967,969][stage],strength:.785},lastSeason!==-1)
          lastSeason=stage
       }
       weather.advance(Math.max(dt,(u-prev)*seconds))
       let z=a(-27.8,-5.93)
       hero(-85.84,z,0,2.694)
       aim(a(-85.78,-85.97),p.y+sw(1.585,1.888),z-4.91,-85.84,p.y+sw(1.738,1.938),z+3.26,61.5);break
    }
    case 'tracks':{
       let z=a(103.82,91.41);
       hero(0,z,PI,3.262)
       aim(sw(-.93,.44),sw(2.9,5.19),z+4.71,0,.071,z+sw(.92,1.566),61.2);break
    }
    case 'plaza':{
       const d=stops[22],s=sin(d.yaw),k=cos(d.yaw),z=d.z-k*u*13,x=d.x+s*u*13;
       hero(x,z,PI-d.yaw,3.56);
       aim(x-s*6.14+k*.47,p.y+2,z+k*6.14+s*.47,x+s*3.43,p.y+1.64,z-k*3.43,53.1);break
    }
    case 'end':{
       hero(0,103,0,0,1,(age-.68)/2.83);
       aim(sw(-.45,.2),sw(1.39,1.083),sw(107.96,106.98),0,sw(1.64,1.54),103,58.5);break
    }
    }
    if(!window.checkFilm)window.checkFilm={};
    const test=(k,x,y,z,r,h)=>{
       let m=E.contact(x,z,r,h,y+.03);
       if(m){
          const key=shot+' / '+k+' / '+m.b.type;
          const warn=window.checkFilm[key]??={first:+u.toFixed(3),last:0,xyz:[x,y,z].map(x=>+x.toFixed(3)),count:0};
          warn.last=+u.toFixed(3);warn.count++
       }
    };
    test('camera',...camera.position.toArray(),.061,.11);
    const moving=speed>.1,phase=age*min(16,speed*2.5);
    for(let b of party){
       let i=b.id,side=i===0?0:i===1?-1:1;
       const stepAway=side?(moving?(indoors?.83:.68):.05):0,across=side*(i===2?1.08:1.213);
       const x=p.x+across*cos(yaw)-stepAway*sin(yaw),z=p.z-across*sin(yaw)-stepAway*cos(yaw);
       let y=g(x,z,high);
       if(actorsOn)test('actor'+i,x,y,z,i===2?.186:.342,i===2?.472:i===1?1.19:1.46);
       b.root.position.set(x,y,z);b.root.rotation.y=yaw-side*.119*(moving?0:1);
       b.blob.position.set(x,y+.021,z);b.root.visible=b.blob.visible=actorsOn;
       b.animate(t,phase*(i===2?1.32:1)+.61*i,cut(speed*.331),i===0?jump:0,i&&emotion===3?0:emotion,cut(progress-i*.053))
    }
    E.cull(camera,1.48);
    highlight.position.copy(p);highlight.position.y+=2.73;highlight.position.z+=Math.cos(yaw)*2.05;highlight.position.x+=Math.sin(yaw)*2.05;
    highlight.intensity=indoors?11.65:weather.id===3?9.84:weather.id===1?3.66:0;
    weather.update(t,camera,p);
    viaduct(t,camera);traffic.update(t,p,camera,shot==='late'||shot==='rain'||actorsOn&&!['gate','end','tracks','seasons'].includes(shot),indoors,weather.dark,weather);
    survey.show(shot==='survey');survey.update(t,p,true,false);
    life.update(t,dt,p,new Set(),null,true,indoors,weather.id,weather,camera.position,!actorsOn,party,0);
    if(!window.checkOnly)renderer.render(scene,camera)
 }
 function type(shot,time,u,seconds,name,small){
   let moment=u*seconds;
   c.save();c.scale(rate,rate);
   const first=shot==='open',last=shot==='end';
   c.globalAlpha=smooth(moment/.43)*smooth((seconds-moment)/.38);
   function font(size,weight=600){c.font=weight+' '+size+'px "Microsoft YaHei",sans-serif'}
   c.lineJoin='round';c.shadowBlur=11*rate;c.shadowColor='#10231f5c';c.shadowOffsetY=2.15*rate;
   if(first){
     const y=336+(1-smooth(moment/.84))*16;
     c.textAlign='center';c.fillStyle='#fffdf1';font(89,850);c.fillText('新疆师范大学云游览|奶蛙漫游',960,y);
     font(33,550);c.fillText('温 泉 校 区     ·     四 季 掠 影',960,y+76);
     c.fillStyle='#ffda69';c.fillRect(913,y-144,94,8)
   }else{
     let shade=c.createLinearGradient(0,786,0,1080);shade.addColorStop(0,'#0e282300');shade.addColorStop(1,'#0d242594');
     c.fillStyle=shade;c.shadowBlur=0;c.fillRect(0,786,1920,294);
     c.translate(98,949+(1-smooth(moment/.62))*16);c.fillStyle='#ffda65';c.fillRect(0,-47,8,97);
     c.fillStyle='#fffff3';c.shadowBlur=9*rate;font(50,750);c.fillText(name,31,0);
     if(shot==='clock'){
        const m=Math.floor(weather.cfg.minutes)
        small='北京时间   '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+'    ·    文科楼旁'
     }
     if(shot==='seasons')small=['春日，树梢上的新绿','盛夏，树荫下的脚步','深秋，金黄色的树叶','初冬，雪落在路上'][lastSeason]
     c.fillStyle='#fff8e3';font(28,500);c.fillText(small,33,47)
   }
   c.restore()
 }
 return function draw({shot,time,u,prev,dt,seconds,name,small,raw=false,checkOnly=false}){
    window.checkOnly=checkOnly;
    sceneDraw(shot,time,u,prev,dt,seconds);
    if(checkOnly)return;
    c.drawImage(renderer.domElement,0,0,w,h);
    if(!raw){
       type(shot,time,u,seconds,name,small);
       const edge=shot==='open'?1-smooth(time/.67):shot==='end'?1-smooth((1-u)*seconds/.87):0;
       if(edge>0){c.fillStyle='rgba(18,39,47,'+edge+')';c.fillRect(0,0,w,h)}
    }
    return stage.toDataURL('image/jpeg',.962).split(',')[1]
 }
}
