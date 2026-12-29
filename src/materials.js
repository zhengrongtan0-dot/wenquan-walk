import * as T from 'three'
import {texture,pi,rand,randomizer,TAU} from './engine.js'
export function buildMaterials(E){
 const random=randomizer(6782);
 const material=(map,props)=>new T.MeshLambertMaterial({map,...props});
 function noise(c,w,h,st=8){
   const d=c.getImageData(0,0,w,h),a=d.data;
   for(let i=0;i<a.length;i+=4){let n=(random()+random()-1)*st;for(let j=0;j<3;j++)a[i+j]+=n}
   c.putImageData(d,0,0)
 }
 function tiles(key,sx,sy,width,base,light,dark,alt=8,grain=9){
   return E.canvasMat(key,()=>texture(1024,1024,(c,w,h)=>{
     const dx=w/sx,dy=h/sy;
     c.fillStyle=dark;c.fillRect(0,0,w,h);
     for(let i=0;i<sx;i++)for(let j=0;j<sy;j++){
       let x=i*dx,y=j*dy;c.fillStyle=light;c.fillRect(x+width,y+width,dx-width,dy-width);
       let f=(random()-.56)*alt;
       c.fillStyle='rgb('+base.map(b=>b+f).join(',')+')';c.fillRect(x+width*2,y+width*2,dx-width*2,dy-width*2);
     }
     noise(c,w,h,grain)
   },true))
 }
 const stone=tiles('stone',8,8,2,[228,216,195],'#fef3db','#b8a791',16,14);
 const wood=tiles('wood',2,28,4,[178,122,76],'#dd9959','#73492b',27,15);
 const trim=tiles('trim',4,4,1,[134,126,118],'#bcae99','#706962',9,7);
 const indoor=tiles('indoor',8,8,2,[224,213,188],'#fff4d5','#cabbab',6,6);
 const walk=tiles('walk',8,10,2,[192,176,156],'#d8cbbc','#92897e',21,17);
 const step=tiles('step',14,2,2,[212,209,194],'#ebe9da','#a59182',6,12);
 const field=E.canvasMat('field',()=>texture(1024,1024,(c,w,h)=>{
    c.fillStyle='#98b858';c.fillRect(0,0,w,h);
    for(let i=0;i<13000;i++){let x=random()*w,y=random()*h;c.fillStyle=random()<.5?'#456d2310':'#f0d95714';let r=random()*10+1;c.fillRect(x,y,r,r*.83)}
    noise(c,w,h,15)
 },true));
 const junction=E.canvasMat('junction',()=>texture(128,128,c=>{c.fillStyle='#606569';c.beginPath();c.arc(64,64,64,0,TAU);c.fill()}),{alphaTest:.45});
 const asphalt=E.canvasMat('asphalt',()=>texture(512,512,(c,w,h)=>{c.fillStyle='#606569';c.fillRect(0,0,w,h);noise(c,w,h,34);
    const r=randomizer(6243)
    for(let j=0;j<6200;j++){
       c.fillStyle=j%3?'#e9e3d914':'#161a1e2a'
       c.fillRect(r()*w,r()*h,1.2+r()*1.7,.75+r()*1.3)
    }
 },true));
 const paint=E.canvasMat('roadPaint',()=>texture(8,8,c=>{c.fillStyle='#fff';c.fillRect(0,0,8,8)}))
 const paving=tiles('courtSlabs',10,14,1.38,[196,185,174],'#dfd4cf','#857c76',15,13)
 const panes={};
 function facade(style='normal'){
  if(panes[style])return panes[style];
  let ss=randomizer(910), rows=4,cols=4;
  const faculty=style==='faculty'||style==='attic',attic=style==='attic';
  const tower=style==='tower',dorm=style==='dorm',atrium=style==='atrium',wing=style==='wing',wall=style==='wall';
  const wallColor={tower:'#e3bd91',faculty:'#e7cda7',attic:'#c8ac93',dorm:'#f1d19d',atrium:'#836447',wing:'#f2dfbe',normal:'#efc889',wall:'#f5dba7'}[style];
  const cells=Array.from({length:16},()=>[ss(),ss(),ss(),ss()]);
  function paint(lit){
    return texture(1024,1024,(c,w,h)=>{
      c.fillStyle=lit?'black':wallColor;c.fillRect(0,0,w,h);
      function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
      for(let k=0;k<16;k++){
        c.save();c.translate((k%cols)*256,Math.floor(k/cols)*256);
        let [a,b,d,e]=cells[k];
        if(!lit){
          rect(0,0,256,256,'rgba(98,48,20,'+(.03*a)+')');
          for(let i=0;i<4;i++){rect(0,i*64,256,1.6,'#aa714331');rect(i*64,0,1.1,256,'#ad704024')}
          if(!tower&&!atrium&&!wall){rect(0,0,256,8,'#f8e8c6');rect(0,8,256,3,'#ad835e66')}
        }
        if(!wall){
          let x=atrium?2:attic?51:faculty?42:tower?59:wing?45:dorm?40:52,y=atrium?3:attic?16:faculty?31:tower?55:wing?32:33;
          let ww=256-x*2,hh=atrium?250:attic?219:faculty?180:tower?134:wing?191:dorm?162:170;
          if(!lit){
            rect(x-9,y-8,ww+18,hh+24,faculty?'#805f4c':'#bd905d');rect(x-8,y-7,ww+14,hh+17,faculty?'#c6a687':'#ffe8b8');
            rect(x,y,ww,hh,'#584444');
            let grad=c.createLinearGradient(x,y,x+ww*.25,y+hh);
            grad.addColorStop(0,'#243445');grad.addColorStop(.1,'#3a5164');grad.addColorStop(1,faculty?(b>.54?'#42505a':'#344b60'):b>.67?'#617987':b>.28?'#537287':'#3d556e');
            rect(x+4,y+4,ww-8,hh-8,grad);
            c.beginPath();c.moveTo(x+4,y+hh*.65);c.lineTo(x+ww*.59,y+8);c.lineTo(x+ww-5,y+5);c.lineTo(x+ww-6,y+hh*.39);c.lineTo(x+ww*.37,y+hh-5);c.lineTo(x+5,y+hh-5);c.fillStyle='#adcdd719';c.fill();
            if(e<.41&&!atrium){rect(x+4,y+6,ww*(.22+a*.3),hh-11,'#fbe9d563');if(d>.5)rect(x+ww-32,y+6,28,hh-11,'#fdf4de46')}
            rect(x,y,ww,hh*.07,'#17243465');rect(x,y,6,hh,'#2b203b73');
            rect(x-10,y+hh+5,ww+20,7,'#fff1cc');rect(x-8,y+hh+12,ww+20,5,'#58372c52')
          }else if(b>.43){
            rect(x+4,y+6,ww-8,hh-11,b>.76?'#ffd387':'#ff9d3f');rect(x+5,y+hh*.54,ww-10,hh*.43,'#753b1880')
          }
          let bar=lit?'black':dorm?'#e0dfca':'#393f47';
          rect(126,y,4.5,hh,bar);rect(x,y+hh*(tower?.42:.30),ww,5,bar);
          if(faculty&&!attic){rect(x+ww*.287,y,5,hh,bar);rect(x+ww*.713,y,5,hh,bar)}
          if(dorm||atrium){rect(x+.25*ww,y,4,hh,bar);rect(x+.75*ww,y,4,hh,bar)}
        }
        c.restore()
      }
      if(!lit)noise(c,w,h,7)
    },true)
  }
  const map=paint(false),a=material(map,wall?{}:{emissiveMap:paint(true),emissive:0xffe3b1,emissiveIntensity:0});
  if(!wall)E.twilight.push(a);panes[style]=a;return a
 }
 const arch=material(texture(512,768,(c,w,h)=>{
   c.fillStyle='#e8cba4';c.fillRect(0,0,w,h);
   let cy=255;
   function arc(r,color){c.fillStyle=color;c.beginPath();c.arc(256,cy,r,pi,TAU);c.lineTo(256+r,768);c.lineTo(256-r,768);c.fill()}
   arc(254,'#bc9059');arc(244,'#ffde83');arc(236,'#ac773e');arc(222,'#d2a155');arc(203,'#915325');arc(193,'#956334');arc(175,'#613e2d');
   let g=c.createLinearGradient(0,40,0,768);g.addColorStop(0,'#5889a4');g.addColorStop(.4,'#355b76');g.addColorStop(1,'#24384f');arc(162,g);
   c.clip();c.strokeStyle='#141e30';c.lineWidth=7;
   for(let a=0;a<pi+.01;a+=pi/6){c.beginPath();c.moveTo(256,cy);c.lineTo(256+166*Math.cos(a),cy-166*Math.sin(a));c.stroke()}
   for(let i=-2;i<=2;i++)c.fillStyle='#182b3a',c.fillRect(252+i*56,cy,8,550);
   for(let i=0;i<6;i++)c.fillRect(70,cy+i*99,380,8);
   c.fillStyle='#d0ece61a';c.beginPath();c.moveTo(50,450);c.lineTo(500,40);c.lineTo(500,280);c.lineTo(50,700);c.fill();noise(c,w,h,6);
 }));
 const lamp=material(texture(128,128,(c,w,h)=>{
   const grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#ffefbb');grad.addColorStop(.3,'#ffce7455');grad.addColorStop(1,'#ff993300');c.fillStyle=grad;c.fillRect(0,0,w,h)
 }),{transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending});
 function sports(type){
  return E.canvasMat(type,()=>texture(1024,1536,(c,w,h)=>{
    function rect(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
    function circ(x,y,r,a=0,b=TAU){c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
    let soccer=type==='soccer',basket=type==='basket',tennis=type==='tennis';
    c.strokeStyle='#fff8db';c.lineWidth=soccer?4:7;
    if(soccer){
      for(let i=0;i<16;i++)rect(0,i*96,1024,96,i%2?'#93c64b':'#559840');
      c.strokeRect(48,48,928,1440);circ(512,768,122);c.strokeRect(48,768,928,0);
      for(let i=0;i<2;i++){c.save();if(i){c.translate(w,h);c.rotate(pi)}
        c.strokeRect(232,48,560,232);c.strokeRect(382,48,260,78);circ(512,199,117,.755,pi-.755);circ(512,199,3);circ(48,48,17,0,pi*.5);circ(976,48,17,pi*.5,pi);c.restore()}
    }else if(type==='shuttleEast'){
        rect(0,0,w,h,'#c9485e');rect(125,115,w-250,h-230,'#19926e')
        c.lineWidth=3.8;c.strokeRect(125,115,w-250,h-230);c.strokeRect(192,115,w-384,h-230)
        for(let y of [191,569,768,967,1345])rect(125,y,w-250,4,'#efeede')
        rect(510,115,4,454,'#efeede');rect(510,967,4,454,'#efeede')
    }else if(type==='badminton'){
        rect(0,0,w,h,'#3f6b8b');rect(39,77,w-78,h-154,'#5181a2');
        c.lineWidth=5;c.strokeRect(39,77,w-78,h-154);c.strokeRect(117,77,w-234,h-154);
        for(let y of [158,572,768,964,1378])rect(39,y,w-78,5,'#fff6dc');
        rect(510,77,5,495,'#fff6dc');rect(510,964,5,495,'#fff6dc');
      }else if(type==='volley'){
      rect(0,0,w,h,'#c9485e');rect(122,108,w-244,h-216,'#149570');c.lineWidth=4;
      c.strokeRect(122,108,w-244,h-216);
      for(let j of [-1,0,1])rect(122,766+221*j,w-244,4,'#fff8df');
    }else if(tennis||basket){
      rect(0,0,w,h,basket?'#c65c63':'#5a9f8b');rect(78,66,w-156,h-132,basket?'#26997b':'#568aba');
      c.strokeRect(78,66,868,1404);c.strokeRect(78,768,868,0);
      if(basket){
        circ(512,768,106);
        for(let i=0;i<2;i++){c.save();if(i){c.translate(w,h);c.rotate(pi)}
          rect(375,66,274,290,'#cc475c');c.strokeRect(375,66,274,290);circ(512,356,98);circ(512,146,374,0,pi);
          c.strokeRect(138,66,0,80);c.strokeRect(886,66,0,80);c.restore()}
      }else{c.strokeRect(192,66,640,1404);c.strokeRect(192,400,640,736);c.strokeRect(512,400,0,736)}
    }else{
      // The white lanes are narrow lines on a red apron. Use metres in both
      // axes, so the bends stay circular on the 101 x 164 m decal.
      rect(0,0,w,h,'#c45b50')
      c.save();c.translate(w/2,h/2);c.scale(w/101,h/164)
      const arc=34.12,inside=36.8,pitch=1.195
      c.lineWidth=.164
      for(let i=0;i<=8;i++){
        const r=inside+i*pitch
        c.beginPath();c.roundRect(-r,-arc-r,2*r,2*(arc+r),r);c.stroke()
      }
      // Red end sectors and the paired dark green run-ups north of the goal.
      for(const s of [-1,1]){
         c.save();c.scale(s,1)
         c.fillStyle='#367462';c.beginPath();c.moveTo(3,-54.5)
         c.lineTo(5,-66.92);c.quadraticCurveTo(15,-65.95,26.7,-54.5)
         c.closePath();c.fill()
         if(s<0)c.scale(1,-1)
         rect(inside,-arc-.08,pitch*8,.16,'#ffefd6')
         rect(inside,arc-.08,pitch*8,.16,'#ffefd6')
         for(let i=0;i<8;i++){
           let x=inside+i*pitch,y=arc-5-i*3.68
           rect(x,y,pitch,.145,'#fff5df')
           c.fillStyle='#fff7e1';c.font='bold 1.12px Arial';c.textAlign='center'
           c.fillText(i+1,x+pitch/2,y-.45)
         }
         c.rotate(pi);rect(47.32,-66.4,.137,33.6,'#f9e6ce')
         rect(48.36,-66.4,.137,33.6,'#f9e6ce')
         c.restore()
      }
      c.restore()
    }
    noise(c,w,h,12)
  }))
 }
 const net=E.canvasMat('sports-net',()=>texture(128,128,(c,w,h)=>{
   c.fillStyle='#445151';for(let i=0;i<128;i+=8){c.fillRect(i,0,1.19,h);c.fillRect(0,i,w,1.19)}
 },true),{alphaTest:.31,side:T.DoubleSide});
 lamp.userData.lantern=true;
 return {net,paint,paving,stone,walk,field,indoor,wood,trim,step,asphalt,junction,facade,arch,lamp,sports}
}
