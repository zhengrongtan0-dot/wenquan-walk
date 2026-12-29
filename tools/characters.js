import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import frog from '../三维模型/奶蛙.glb'
import mouse from '../三维模型/奶鼠.glb'
import egg from '../三维模型/奶蛋.glb'

const $=id=>document.getElementById(id)
const people=['奶蛙','奶鼠','奶蛋'],modes=['三视图','自由环视','身高对照']
const clips=['Idle','Walk','Run','Wave','Dance','Jump','Kick'],labels=['待机','走路','跑步','挥手','跳舞','跳跃','踢球']
async function start(){
 const canvas=$('canvas'),stage=$('stage'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.setClearColor(0xffffff,0)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const cam=new T.OrthographicCamera(-1,1,1,-1,.05,50)
 const scene=new T.Scene(),main=new T.DirectionalLight(0xfff7e5,2.07)
 main.position.set(-2,6,3.4);main.castShadow=true
 Object.assign(main.shadow.camera,{top:3.3,bottom:-3.3,left:-3.3,right:3.3,near:.1,far:15})
 main.shadow.camera.updateProjectionMatrix();main.shadow.mapSize.set(2048,2048);main.shadow.normalBias=.003;main.shadow.bias=-.00032;main.shadow.radius=4
 const rim=new T.DirectionalLight(0xfffbe8,1.74)
 rim.position.set(1.81,3.53,-4.3)
 const sky=new T.HemisphereLight(0xfffffd,0xffdabc,1.77)
 const bounce=new T.DirectionalLight(0xd9edff,.75);bounce.position.set(3.04,.42,2.36)
 scene.add(sky,main,rim,bounce)
 const g=new T.Mesh(new T.PlaneGeometry(32,32),new T.ShadowMaterial({opacity:.142,color:0x594b25,depthWrite:false}))
 g.rotation.x=-Math.PI/2;g.position.y=-.008;g.receiveShadow=true;scene.add(g)
 const tex=document.createElement('canvas');tex.width=tex.height=128
 const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,1,64,64,62)
 grad.addColorStop(0,'rgba(78,55,18,.42)');grad.addColorStop(.38,'rgba(82,69,36,.23)');grad.addColorStop(1,'rgba(74,56,26,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const blob=new T.CanvasTexture(tex);blob.colorSpace=T.SRGBColorSpace
 const shadow=()=>{const a=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}))
   a.rotation.x=-Math.PI/2;a.position.y=-.003;a.renderOrder=1;scene.add(a);return a}
 const loader=new GLTFLoader()
 const assets=await Promise.all([frog,mouse,egg].map(b=>loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')))
 const heights=assets.map(v=>{
   if(!clips.every(k=>v.animations.some(a=>a.name===k)))throw Error('模型缺少动作')
   v.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
   const bounds=new T.Box3().setFromObject(v.scene,true)
   return bounds.max.y-bounds.min.y
 })
 const slots=Array.from({length:3},()=>{
   const group=new T.Group()
   scene.add(group)
   return {group,shadow:shadow()}
 })
 let who=0,mode=0,action=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches
 let cursor=0,last=0,dirty=true,az=-.36,alt=.115,zoom=1,drag=null,drawH=1.88,shownH=heights[0],spread=1
 const buttonRow=(name,list,fn)=>{
   list.forEach((title,i)=>{
      let b=document.createElement('button');b.textContent=title;b.onclick=()=>fn(i);$(name).append(b)
   })
 }
 function press(name,k){Array.from($(name).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))}
 function resize(){
   let w=stage.clientWidth,h=stage.clientHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(w,h,false)
   layout(w/h);dirty=true
 }
 function layout(r){
   shownH=mode===2?heights[0]:heights[who]
   const h=shownH
   const full=mode!==1
   const roll=action===5?1.12:0
   // Spacing accounts for the ear span and for the side view of the mouse tail.
   const spreadByClip=[[.90,.94,.94,1.42,1.51,1.28,1.14],[1.14,1.18,1.18,1.23,1.35,1.22,1.16],[1.11,1.16,1.16,1.25,1.46,1.23,1.29]]
   const stride=h*(mode===2?[.91,.96,.96,1.42,1.51,1.28,1.14][action]:spreadByClip[who][action])
   const span=full?stride*3:Math.max(h*(who===1?1.51:1.17),stride)
   const top=h*[1.01,1.06,1.06,1.02,1.11,1.02,1.01][action]+roll
   drawH=Math.max(top+h*.16,span/r)/(full?1:zoom)
   spread=Math.min(drawH*r/3,stride*1.22)
   let yp=top*.493
   Object.assign(cam,{left:-drawH*r/2,right:drawH*r/2,top:drawH/2,bottom:-drawH/2})
   const tilt=mode===1?alt:mode===2?.064:.026
   cam.position.set(0,yp+Math.sin(tilt)*9,Math.cos(tilt)*9)
   cam.lookAt(0,yp,0);cam.updateProjectionMatrix()
   slots.forEach(({group,shadow},i)=>{
      const x=(i-1)*spread
      group.position.x=shadow.position.x=x
      group.rotation.y=mode===0?[0,-Math.PI/2,Math.PI][i]:mode===2?0:az
   })
   const width=spread/(drawH*r)*100
   $('legend').style.marginInline=(50-width*1.5)+'%'
 }
 const active=()=>mode===2?[0,1,2]:[who,who,who]
 function setInfo(){
   $('name').textContent=mode===2?'身高对照':people[who]
   $('height').textContent=mode===2?'相同尺度':'模型高度约 '+heights[who].toFixed(2)+' 米'
   $('hint').textContent=['点击任一角度进入自由环视。拖动进度条可逐段查看动作。','拖动角色转向，滚轮缩放。双击恢复视角。','三只角色按相同尺度展示，点击角色可单独查看。'][mode]
   $('legend').replaceChildren()
   for(let i=0;i<3;i++){
     const s=document.createElement('span')
     if(mode===1&&i!==1)s.hidden=true
     s.append(document.createElement('i'),mode===0?['正面','侧面','背面'][i]:mode===1?labels[action]:people[i]+' '+heights[i].toFixed(2)+' m')
     $('legend').appendChild(s)
   }
   press('people',mode===2?-1:who);press('viewModes',mode);press('clips',action)
   $('play').textContent=playing?'暂停':'播放'
   stage.classList.toggle('single',mode===1)
 }
 function refresh(){
   for(let [i,k] of active().entries()){
     const s=slots[i]
     s.mixer?.stopAllAction()
     if(s.root)s.mixer?.uncacheRoot(s.root)
     s.group.clear()
     s.group.visible=s.shadow.visible=mode!==1||i===1
     if(!s.group.visible)continue
     const asset=assets[k]
     s.root=asset.scene.clone(true);s.group.add(s.root)
     s.mixer=new T.AnimationMixer(s.root)
     s.clip=asset.animations.find(v=>v.name===clips[action])
     s.mixer.clipAction(s.clip).play()
     const h=heights[k]
     s.shadow.scale.set(h*(k===0?.72:k===1?.88:1),h*.46,1)
   }
   setInfo();resize();draw(cursor)
 }
 function reset(){
   alt=.115;az=-.36;zoom=1;resize()
 }
 function play(on){
    playing=on;$('play').textContent=playing?'暂停':'播放';dirty=true
 }
 function draw(f){
   for(let s of slots)if(s.group.visible){
     s.mixer.setTime(s.clip.duration*Math.min(.999998,f))
     s.shadow.material.opacity=action===5?1-.81*Math.sin(Math.PI*f):1
   }
   const d=slots[1].clip.duration
   $('cursor').value=Math.round(f*1000)
   $('values').textContent=(f*d).toFixed(2)+' / '+d.toFixed(2)+' s'
   renderer.render(scene,cam);dirty=false
 }
 function loop(t){
   let dt=Math.min(.065,(t-last)/1000);last=t
   if(!document.hidden&&(playing||dirty)){
      if(playing)cursor=(cursor+dt*Number($('speed').value)/slots[1].clip.duration)%1
      draw(cursor)
   }
   requestAnimationFrame(loop)
 }
 buttonRow('people',people,i=>{who=i;if(mode===2)mode=0;cursor=0;reset();refresh()})
 buttonRow('viewModes',modes,i=>{mode=i;reset();refresh()})
 buttonRow('clips',labels,i=>{action=i;cursor=0;play(true);refresh()})
 $('play').onclick=()=>play(!playing)
 $('cursor').oninput=e=>{play(false);cursor=e.target.value/1000;draw(cursor)}
 $('reset').onclick=()=>{reset();cursor=0;draw(cursor)}
 stage.onpointerdown=e=>{
    if(e.button!==0)return
    stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:az,v:alt}
 }
 stage.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||mode!==1)return
   az=drag.a+(e.clientX-drag.x)*.012;alt=T.MathUtils.clamp(drag.v+(e.clientY-drag.y)*.009,-.19,1.33)
   layout(stage.clientWidth/stage.clientHeight);dirty=true
 }
 stage.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(mode!==1&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12){
     const box=stage.getBoundingClientRect()
     let i=T.MathUtils.clamp(Math.round(1+(e.clientX-box.x-box.width*.5)*drawH/box.height/spread),0,2)
     if(mode===2){who=i;az=0}else az=[0,-Math.PI/2,Math.PI][i]
     mode=1;zoom=1;alt=.052;refresh()
   }
   drag=null
 }
 stage.onpointercancel=()=>drag=null
 stage.ondblclick=reset
 stage.addEventListener('wheel',e=>{
   if(mode!==1)return
   e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.66,2.45)
   resize()
 },{passive:false})
 addEventListener('keydown',e=>{
   if(['BUTTON','INPUT','SELECT'].includes(e.target.tagName)||e.ctrlKey||e.altKey||e.metaKey)return
   if(e.code==='Space'){e.preventDefault();play(!playing)}
   if(mode===1&&['ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault();az+=(e.key==='ArrowRight'?1:-1)*Math.PI/12;resize()
   }
 })
 $('save').onclick=()=>{
   const out=document.createElement('canvas'),w=out.width=2560,h=mode===1?1950:1220
   out.height=h+308
   const c=out.getContext('2d')
   c.fillStyle='#faf9f2';c.fillRect(0,0,w,out.height)
   try{
     renderer.setDrawingBufferSize(w,h,1);layout(w/h);draw(cursor)
     c.drawImage(canvas,0,144,w,h)
     const text=(s,x,y,font,color,align='left')=>{
        c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font=font+'px "Microsoft YaHei",sans-serif';c.fillText(s,x,y)
     }
     text(mode===2?'奶蛙、奶鼠和奶蛋':people[who]+'    /    '+modes[mode],84,90,'bold 53','#174d43')
     text((mode===2?'相同尺度':'模型高度约 '+heights[who].toFixed(2)+' 米')+'    ·    '+labels[action],w-84,92,'bold 37','#456154','right')
     for(let i=0;i<3;i++)if(slots[i].group.visible){
       text($('legend').children[i].textContent,w/2+(i-1)*spread*h/drawH,h+184,'bold 39','#235246','center')
     }
     c.fillStyle='#bdc9b9';c.fillRect(82,h+238,w-164,2)
     text('奶蛙游新师     /     新疆师范大学温泉校区',84,h+274,'500 27','#60766c')
     text('游戏模型     ·     '+(mode===1?'环视取景':'正交视图'),w-84,h+274,'500 27','#60766c','right')
   }finally{resize();draw(cursor)}
   const title=(mode===2?'角色身高对照':people[who]+'_'+modes[mode])+'_'+labels[action]+'.png'
   out.toBlob(b=>{
      const a=document.createElement('a'),url=URL.createObjectURL(b)
      a.href=url;a.download=title;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
   })
 }
 addEventListener('resize',resize)
 refresh();$('message').hidden=true;requestAnimationFrame(loop)
}
start().catch(e=>{$('message').textContent='角色加载遇到问题，请在支持 WebGL 2 的浏览器中打开。';console.error(e)})
