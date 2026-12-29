import {nameplates} from './road-plan.js'
import {libraryFootprint} from './library.js'
import {shadedRelief,walkProfile,graphProfile} from './map-relief.js'
import {boundary,clamp,pi,TAU} from './engine.js'
import {stops,fieldCenter} from './campus.js'
import {nodes,data,stair,stepAt as at} from './survey-frame.js'
import layout from './layout.json' with {type:'json'}
import places from './places.json' with {type:'json'}
import {groups,buildingAt} from './directory.js'
const minX=-890,minZ=-616,mapW=1840,mapH=1360;
const mx=x=>(x-minX)/mapW,my=z=>(z-minZ)/mapH;
export function mapSystem(E,directory,nav){
 const all=[...stops,...directory];
 const sheet=document.createElement('canvas'),q=2;sheet.width=mapW*q;sheet.height=mapH*q;
 const c=sheet.getContext('2d');c.scale(q,q);c.translate(-minX,-minZ);
 function rect(x,z,w,d,col,angle=0,ctx=c){
    ctx.save();ctx.translate(x,z);ctx.rotate(-angle);ctx.fillStyle=col;ctx.fillRect(-w/2,-d/2,w,d);ctx.restore()
 }
 function circle(ctx,x,z,r,col,border='',weight=2){
    ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fillStyle=col;ctx.fill();
    if(border){ctx.strokeStyle=border;ctx.lineWidth=weight;ctx.stroke()}
 }
 function line(ctx,x,z,u,v,w,col){
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()
 }
 c.fillStyle='#e2ead6';c.fillRect(minX,minZ,mapW,mapH);
 function poly(points,fill,stroke,width=1,ox=0,oz=0){
   c.beginPath();for(let [x,z] of points)c.lineTo(x+ox,z+oz);c.closePath();c.fillStyle=fill;c.fill();
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.lineJoin='round';c.stroke()}
 }
 poly(boundary,'#c6deae','#92b28b',2.1);
 for(let [id,cx,cz,sx,sz] of [[36,-356,292,146,180],[78,477,262,86,157]]){
   c.save();poly(layout.P[id],'#b1d29e','#9bbc89',1.5);c.clip();
   for(let i=0;i<12;i++){
     c.beginPath();c.ellipse(cx,cz,sx*(.23+i*.195),sz*(.23+i*.195),-.21,0,TAU);c.lineWidth=1.84;c.strokeStyle='#719e734b';c.stroke()
   }
   c.restore()
 }
 poly(places.farm,'#91c075','#689357',1.3);poly(places.lawn,'#a4ce80','#88b966',1.3);
 for(let j=0;j<2;j++)for(let [x,z,u,v,w,t] of E.roads)line(c,x,z,u,v,j?w:w+2,j?t==='lane'?'#fff8df':'#fff0c8':'#d0c5a4');
 const slope=data.hull.map(i=>[nodes[i][0],nodes[i][2]]);
 poly(slope,'#89bf86','#58927b',.95);
 for(let tri of data.tri){
   let shade=tri.reduce((s,i)=>s+nodes[i][1],0)/3;
   poly(tri.map(i=>[nodes[i][0],nodes[i][2]]),shade< -8?'#76b7a65a':shade< -4?'#b3cd6c63':'#ead1718a','#dcecc566',.32)
 }
 for(let v=stair.start;v<=stair.end;v+=1.34)line(c,...at(stair.x-4.2,v),...at(stair.x+4.2,v),.64,'#ae8965');
 for(let [x,z,w,d,r,col] of E.squares)rect(x,z,w,d,col,r);
 for(let [a,b,u,v,w,t] of E.roads)if(t==='steps'){
    rect(a,(v+b)*.5,w,b-v,'#cabaa7')
    for(let i=0;i<9;i++)line(c,a-w/2,b+(v-b)*i/9,a+w/2,b+(v-b)*i/9,.397,'#977c5e')
 }
 for(let [x,z] of [[-75,-97.4],[-24.21,61.29],[24.21,61.29]]){
   circle(c,x,z,4.98,'#56869c');c.fillStyle='#fff';c.font='bold 7.67px sans-serif';c.textAlign='center';c.fillText('P',x,z+2.72)
 }
 rect(222,74,48,74,'#509f89');rect(222,72,42,64,'#78b873');rect(222,42.14,20.6,5.55,'#b45040');
 rect(222,76,29,29,'#edf9be');rect(222,76,27,27,'#8cc986');
 for(let [x,z,r,col] of E.trees)circle(c,x,z,Math.max(r,2),'#'+(col).toString(16).padStart(6,'0')+'9b');
 for(let [x,z,w,d] of [[...fieldCenter,96,157],[...fieldCenter,90,151]]){
   c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,w/2);c.strokeStyle='#f4e6c7';c.lineWidth=1.43;c.stroke()
 }
 for(let p of E.plans){
    if(p.points){
       poly(p.points,'#73684a70',null,1,2,3);
       poly(p.points,p.color,'#976848',1.6);c.save();c.clip();c.strokeStyle='#ffe7c5';c.lineWidth=4.2;c.stroke();c.restore();continue
    }
    rect(p.x+2,p.z+3,p.w+1,p.d+1,'#7c6e4d69',p.yaw);
    rect(p.x,p.z,p.w+2,p.d+2,'#956d52',p.yaw);rect(p.x,p.z,p.w,p.d,p.color,p.yaw);
    rect(p.x,p.z,p.w-4,p.d-4,'#f9e4c0',p.yaw);rect(p.x,p.z,p.w-7,Math.max(1,p.d-7),p.color,p.yaw)
 }
 for(let b of E.entries)circle(c,b.x,b.z,2.7,'#246f61','#fff7dd',1.35);
 const mini=document.querySelector('#mini canvas'),mc=mini.getContext('2d');mini.width=mini.height=350;
 const full=document.querySelector('#paper'),fc=full.getContext('2d'),pins=document.querySelector('#pins');
 full.width=mapW*1.5;full.height=mapH*1.5;
 function arrow(ctx,x,z,yaw,k=1){
   ctx.save();ctx.translate(x,z);ctx.rotate(yaw);ctx.scale(k,k);
   ctx.fillStyle='#1665592b';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,64,-pi*.675,-pi*.325);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(11,11);ctx.lineTo(0,6);ctx.lineTo(-11,11);ctx.closePath();
   ctx.lineJoin='round';ctx.strokeStyle='#fffcf3';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#174f46';ctx.fill();ctx.restore()
 }
 function renderMini(px,pz,yaw,visited,route){
   let h=mini.width/2;c.imageSmoothingEnabled=true;mc.fillStyle='#e3e9cb';mc.fillRect(0,0,h*2,h*2);mc.save();
   mc.translate(h,h);mc.rotate(-yaw);mc.scale(2.22,2.22);mc.translate(-px,-pz);mc.drawImage(sheet,minX,minZ,mapW,mapH);
   for(let b of stops){
     if(Math.hypot(b.tx-px,b.tz-pz)>96)continue;
     circle(mc,b.tx,b.tz,5,visited.has(b.id)?'#298573':'#c97b42','#fffce8',1.23);
     circle(mc,b.tx,b.tz,1.63,'#fffce8')
   }
   if(route){
     mc.beginPath();mc.moveTo(px,pz);for(let [x,z] of route.path)mc.lineTo(x,z);mc.lineWidth=2.7;mc.strokeStyle='#078b86';mc.setLineDash([3,3]);mc.stroke()
   }
   mc.restore();arrow(mc,h,h,0,2.36);
   mc.save();let a=-yaw-pi*.5+.482445;
   mc.translate(h+(h-28)*Math.cos(a),h+(h-28)*Math.sin(a));circle(mc,0,0,19,'#fffdf2ed');
   mc.textAlign='center';mc.textBaseline='middle';mc.font='bold 23px Arial';mc.fillStyle='#23524b';mc.fillText('N',0,1);mc.restore()
 }
 let zoom=1,cx=minX+mapW/2,cz=minZ+mapH/2,snapshot,pan;
 const control=document.querySelector('#maptools'),area=document.querySelector('#maparea');
 // Offset only the screen labels of close neighbours. Preserve the actual locations in the map and routing graph.
 function spreadLabels(left,top,w,h,selected){
    const width=pins.offsetWidth,height=pins.offsetHeight;
    if(!width||!height)return;
    const tokens=[];
    for(let b of stops){
       const btn=pins.children[b.id],x=(b.tx-left)/w*width,y=(b.tz-top)/h*height;
       if(!btn||btn.hidden)continue;
       tokens.push({btn,x,y,u:x,v:y,r:btn.offsetWidth*(b.id===selected?.64:.5)+1.4})
    }
    for(let n=0;n<19;n++){
       for(let i=0;i<tokens.length;i++){
          const a=tokens[i];
          for(let j=i+1;j<tokens.length;j++){
             const b=tokens[j],dx=b.u-a.u,dy=b.v-a.v,d=Math.hypot(dx,dy),sep=a.r+b.r;
             if(d>=sep)continue;
             const x=d>0?dx/d:1,y=d>0?dy/d:0,k=(sep-d)*.51;
             a.u-=x*k;a.v-=y*k;b.u+=x*k;b.v+=y*k
          }
          a.u=clamp(a.u,a.r,width-a.r);a.v=clamp(a.v,a.r,height-a.r)
       }
    }
    for(let {x,y,u,v,btn} of tokens){
       btn.style.left=(u*100/width)+'%';btn.style.top=(v*100/height)+'%';
       const dx=full.width/width,dy=full.height/height;
       if(Math.hypot(x-u,y-v)>2){
         line(fc,x*dx,y*dy,u*dx,v*dy,3.3*dx,'#fff9e9');
         line(fc,x*dx,y*dy,u*dx,v*dy,1.3*dx,'#44695f');
         circle(fc,x*dx,y*dy,2*dx,'#2d564d')
       }
    }
 }
 new ResizeObserver(()=>{if(!area.closest('[hidden]'))draw()}).observe(pins);
 let relief=false,underlay=null,samples=[],point=null;
 const $=id=>document.getElementById(id);
 function profileChange(){
    $('relief').setAttribute('aria-pressed',String(relief));
    $('routeProfile').hidden=$('reliefKey').hidden=!relief;
    $('selected').classList.toggle('withProfile',relief);
    $('maplegend').hidden=relief||!snapshot?.uses;
    point=null;
    if(relief&&snapshot){
       underlay??=shadedRelief(minX,minZ,mapW,mapH);
       samples=walkProfile(E,nav,snapshot,all[snapshot.selected]);graphProfile(samples,null)
    }
 }
 $('relief').onclick=()=>{relief=!relief;profileChange();draw()};
 const pointer=e=>{
    if(!samples.length||!relief)return;
    const r=$('profile').getBoundingClientRect(),t=clamp(((e.clientX-r.left)*646/r.width-76)/547,0,1)*samples.at(-1).d;
    let a=0,b=samples.length-1;
    while(a<b){let m=(a+b)>>1;if(samples[m].d<t)a=m+1;else b=m}
    point=samples[a];graphProfile(samples,point);draw()
 }
 $('profile').onpointerdown=pointer;$('profile').onpointermove=pointer;
 $('profile').onpointerleave=()=>{point=null;graphProfile(samples,null);draw()};
 function draw(){
   if(!snapshot)return;
   let {px,pz,yaw,selected}=snapshot,uses=selected>=stops.length;
   const w=mapW/zoom,h=mapH/zoom;
   cx=clamp(cx,minX+w/2,minX+mapW-w/2);cz=clamp(cz,minZ+h/2,minZ+mapH-h/2);
   let left=cx-w/2,top=cz-h/2,k=full.width/w;
   fc.drawImage(sheet,(left-minX)*q,(top-minZ)*q,w*q,h*q,0,0,full.width,full.height);
   fc.save();fc.scale(k,k);fc.translate(-left,-top);
   if(relief&&underlay){
      fc.globalAlpha=.837;
      fc.drawImage(underlay,minX,minZ,mapW,mapH);
      fc.globalAlpha=1;
      for(const [a,b,u,v,w] of E.roads)line(fc,a,b,u,v,w*.81,'#f9f5dae3');
      for(const p of E.plans){
         if(!p.points){rect(p.x,p.z,p.w,p.d,'#99775885',p.yaw,fc);continue}
         fc.beginPath();for(const [x,z] of p.points)fc.lineTo(x,z);fc.closePath();fc.fillStyle='#87685483';fc.fill()
      }
   }
   const note=(x,z,t,size=24,ink='#42694d')=>{
      fc.font='bold '+(size/Math.pow(zoom,.7))+'px "Microsoft YaHei",sans-serif';fc.textAlign='center';fc.fillStyle=ink;
      fc.strokeStyle='#f4f7e6ec';fc.lineWidth=6/zoom;
      fc.lineJoin='round';fc.strokeText(t,x,z);fc.fillText(t,x,z)
   };
   if(uses){
     const chosen=all[selected];
     for(let b of directory){
       let p=b.plan,steps=p.points??layout.P[7];
       if(p.id===7)steps=libraryFootprint();
       const active=b===chosen;
       fc.beginPath();for(let [x,z] of steps)fc.lineTo(x,z);fc.closePath();
       fc.fillStyle=groups[b.category][1];fc.fill();
       fc.setLineDash(p.derived?[5/zoom,3/zoom]:[]);
       fc.lineWidth=(active?6:1.69)/zoom;
       fc.strokeStyle=active?'#963a09':'#725846';fc.stroke();fc.setLineDash([]);
       circle(fc,...b.door,3.76/zoom**.7,'#144e49','#fffdf3',1.25/zoom)
     }
     for(let b of directory){
       const p=b.plan;
       if(zoom>3.01||b===chosen)note(p.x,p.z+3,b===chosen?b.name:b.tag,b===chosen?26:19,'#5c3c2a')
     }
     const [x,z]=chosen.door;
     circle(fc,x,z,10/zoom,'#ef683a','#fff9de',3/zoom)
   }
   for(let [x,z,t] of [[-205,-352,'学生公寓'],[502,-371,'北苑'],[279,-280,'田径场'],[114,186,'教学区'],[222,104,'立行广场'],[734,180,'家属区'],[-452,239,'春晖山'],[-290,343,'春晖农场'],[245,-22,'食堂旁草地'],[489,249,'桃李山'],[116,535,'南门'],[267,440,'文科楼群'],[791,-141,'东门'],[-544,-131,'西区']])if(!uses||Math.hypot(x-all[selected].plan.x,z-all[selected].plan.z)>93/zoom)note(x,z,t);
   if(!uses||all[selected].building!==7)note(0,-46,'黄文弼图书馆',21,'#85481b');
   if(zoom>1.46&&!uses){
     for(let [x,z,t] of [[0,349,'校训石'],[116,366,'行政楼'],[-93,166,'三教'],[70,165,'二教'],[119,283,'一教'],[-155,-24,'四教'],[-12,-204,'山坡弯道'],[317,-16,'博雅餐厅'],[98,-186,'篮球场'],[326,305,'排球场'],[325,355,'足球场'],[409,11,'校医院'],[149,-7,'实测草坡'],[396,-143,'商业街']])note(x,z,t,19,'#764b30')
   }
   if(zoom>2.03){
     for(const [name,x,z,,,major] of nameplates)if(major||zoom>5.5)note(x,z-5,name,17.2,'#245484');
     if(!uses)for(const [name,x,z] of [['善思亭',154,93],['致远亭',174,-59],['若水溪',187,129],['生科实验楼',-74,-131],['西区大台阶',-522,-301],['六、七餐厅',-493,-225]])note(x,z,name,19.5,'#336341');
   }
   if(relief&&samples.length){
     fc.lineJoin='round';fc.lineCap='round';fc.beginPath();
     for(let i=0;i<samples.length;i+=3)fc.lineTo(samples[i].x,samples[i].z);
     const end=samples.at(-1);fc.lineTo(end.x,end.z)
     for(let [w,col] of [[14,'#fff8e7'],[8,'#0a6868']]){fc.lineWidth=w/zoom;fc.strokeStyle=col;fc.stroke()}
     circle(fc,end.x,end.z,14/zoom,'#d0682c','#fffeeb',4/zoom)
     if(point)circle(fc,point.x,point.z,16/zoom,'#ff803d','#fff4c5',7/zoom);
   }
   arrow(fc,px,pz,yaw,1.74/zoom);
   fc.restore();
   for(let b of stops){
     const btn=pins.children[b.id],vx=(b.tx-left)/w,vz=(b.tz-top)/h;
     btn.hidden=uses||relief&&selected!==b.id||vx<0||vx>1||vz<0||vz>1;
     btn.style.left=(vx*100)+'%';btn.style.top=(vz*100)+'%';
   }
   if(!uses)spreadLabels(left,top,w,h,selected);
   control.querySelector('#zout').disabled=zoom<1.01;control.querySelector('#zin').disabled=zoom>4.999;
   pins.classList.toggle('canpan',zoom>1)
 }
 function scale(factor,s=.5,t=.5){
   const next=clamp(zoom*factor,1,5);
   cx+=(s-.5)*mapW*(1/zoom-1/next);cz+=(t-.5)*mapH*(1/zoom-1/next);zoom=next;draw()
 }
 function compose(px,pz,yaw,selected,visited,onPick,py){
   let b=all[selected];
   const uses=!!b.building,changed=uses!==!!snapshot?.uses;
   if(changed&&uses){zoom=1.82;cx=b.tx;cz=b.tz}
   if(changed&&!uses){zoom=1;cx=minX+mapW/2;cz=minZ+mapH/2}
   snapshot={px,pz,py,yaw,selected,uses,onPick};profileChange();
   pins.classList.toggle('selectable',uses);
   if(zoom>1&&(Math.abs(b.tx-cx)>mapW/zoom*.44||Math.abs(b.tz-cz)>mapH/zoom*.435)){cx=b.tx;cz=b.tz}
   if(!pins.children.length)for(let s of stops){
     const btn=document.createElement('button');
     btn.title=s.name;btn.textContent=s.id+1;
     btn.ariaLabel='选择'+s.name;btn.onclick=()=>onPick(s.id);
     pins.appendChild(btn)
   }
   for(let s of stops){
     const btn=pins.children[s.id];
     btn.className='pin'+(s.id===selected?' active':'')+(visited.has(s.id)?' stamped':'');
     btn.setAttribute('aria-pressed',s.id===selected)
   }
   draw()
 }
 area.addEventListener('wheel',e=>{
   const r=full.getBoundingClientRect();e.preventDefault();
   scale(e.deltaY<0?1.28:1/1.28,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 },{passive:false});
 pins.onpointerdown=e=>{
   if(e.target!==pins||zoom<=1&&!snapshot?.uses)return;
   pins.setPointerCapture(e.pointerId);pan=[cx,cz,e.clientX,e.clientY,e.pointerId];
 };
 pins.onpointermove=e=>{
   if(!pan||pan[4]!==e.pointerId)return;
   let r=pins.getBoundingClientRect();cx=pan[0]-(e.clientX-pan[2])*mapW/r.width/zoom;cz=pan[1]-(e.clientY-pan[3])*mapH/r.height/zoom;draw()
 };
 pins.onpointerup=e=>{
   if(!pan||pan[4]!==e.pointerId||!snapshot.uses||Math.hypot(e.clientX-pan[2],e.clientY-pan[3])>6)return;
   const r=pins.getBoundingClientRect(),x=cx+((e.clientX-r.left)/r.width-.5)*mapW/zoom,z=cz+((e.clientY-r.top)/r.height-.5)*mapH/zoom;
   const b=buildingAt(directory,x,z)??directory.find(t=>Math.hypot(t.door[0]-x,t.door[1]-z)<9/zoom);
   if(b)snapshot.onPick(b.id)
 };
 pins.onlostpointercapture=()=>pan=null;
 document.querySelector('#zin').onclick=()=>{if(zoom===1&&snapshot){let s=all[snapshot.selected];cx=s.tx;cz=s.tz}scale(1.56)};
 document.querySelector('#zout').onclick=()=>scale(1/1.56);
 document.querySelector('#zreset').onclick=()=>scale(1/zoom);
 return {renderMini,compose}
}
