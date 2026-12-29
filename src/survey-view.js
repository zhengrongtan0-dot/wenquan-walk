import * as T from 'three'
import {data,nodes,at,stair} from './survey-frame.js'
import {measured} from './land.js'
// Heights displayed here always come from original TIN Z values or barycentric interpolation of a source triangle.
export function surveyView(scene,E,goTo){
 const el=id=>document.getElementById(id),toggle=el('surveyToggle'),card=el('surveyPanel'),readout=el('surveyElev'),info=el('surveyFace'),nearest=el('surveyPoint')
 const root=new T.Group();root.name='Field Survey · overlay';root.visible=false;scene.add(root)
 const palette=[0x3487ba,0x40b3ae,0xaed486,0xeec452,0xdf763b].map(k=>new T.Color(k));
 const geom=E.surveyMesh.geometry.clone(),vertex=[],tmp=new T.Color();
 for(let [x,y,z] of nodes){
   let a=T.MathUtils.clamp(1+y/(data.zero-data.low),0,1)*3.9999,k=Math.floor(a);
   tmp.copy(palette[k]).lerp(palette[k+1],a-k);vertex.push(tmp.r,tmp.g,tmp.b)
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(vertex,3));
 let surface=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,opacity:.61,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2}));
 surface.position.y=.042;root.add(surface);
 const wire=new T.LineSegments(new T.WireframeGeometry(geom),new T.LineBasicMaterial({color:0xfffee3,transparent:true,opacity:.84,depthWrite:false}));
 wire.position.y=.088;wire.renderOrder=2;root.add(wire);
 const pin=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0xfffbd0}),nodes.length);
 const transform=new T.Object3D();
 nodes.forEach(([x,y,z],i)=>{
   transform.position.set(x,y+.119,z);transform.scale.set(.121,.116,.121);transform.updateMatrix();pin.setMatrixAt(i,transform.matrix)
 })
 pin.renderOrder=4;root.add(pin);
 const ring=new T.Mesh(new T.TorusGeometry(.46,.075,8,36),new T.MeshBasicMaterial({color:0xff6523}));
 ring.rotation.x=-Math.PI/2;ring.renderOrder=5;root.add(ring);
 const peg=new T.Mesh(new T.CylinderGeometry(.044,.044,1.56,8),new T.MeshBasicMaterial({color:0xff692d}));
 root.add(peg);
 const sphere=new T.Mesh(new T.SphereGeometry(.176,16,10),new T.MeshBasicMaterial({color:0xffdf56}));root.add(sphere)
 const cn=el('surveyPlot'),ctx=cn.getContext('2d'),cache=document.createElement('canvas');cn.width=cache.width=446;cn.height=cache.height=252;
 const pen=cache.getContext('2d');
 const X=x=>98+(x-101)*2.45,Y=z=>8+(z+61)*2.45
 function plot(){
    pen.fillStyle='#45665a';pen.font='bold 20px "Microsoft YaHei"';
    pen.fillText('高',48,157);pen.fillText('低',377,73);
    pen.strokeStyle='#436752';pen.lineWidth=4;
    pen.beginPath();pen.moveTo(25,190);pen.lineTo(74,190);pen.stroke();pen.font='17px Arial';pen.fillText('20 m',27,211);
    for(let tri of data.tri){
       const a=tri.map(i=>nodes[i]),v=tri.reduce((s,i)=>s+nodes[i][1],0)/3;
       let u=Math.max(0,Math.min(3.9999,(1+v/(data.zero-data.low))*4)),k=Math.floor(u);
       pen.fillStyle='#'+tmp.copy(palette[k]).lerp(palette[k+1],u-k).getHexString();
       pen.beginPath();for(let [x,y,z] of a)pen.lineTo(X(x),Y(z));pen.closePath();
       pen.fill();pen.lineWidth=1.27;pen.strokeStyle='#fbf8e5b5';pen.stroke()
    }
    pen.beginPath();for(let i of data.hull)pen.lineTo(X(nodes[i][0]),Y(nodes[i][2]));pen.closePath();pen.lineWidth=2.7;pen.strokeStyle='#376d57';pen.stroke();
    for(let [x,y,z] of nodes){pen.beginPath();pen.arc(X(x),Y(z),2.27,0,Math.PI*2);pen.fillStyle='#1b5145';pen.fill()}
 }
 plot()
 let active=false,last=0,chosen=-1,closest=0;
 const select=el('surveySelect');
 const codes=nodes.map((p,i)=>[p[3],i]).sort((a,b)=>a[0]-b[0]);
 for(let [id,i] of codes)select.add(new Option('08TP '+String(id).padStart(3,'0'),i));
 function choose(i){
    chosen=i;select.value=String(i);last=0;
    el('surveyMode').textContent=i<0?'最近测点':'选中测点'
 }
 select.onchange=()=>{choose(Number(select.value));select.blur()};
 cn.onclick=e=>{
    let box=cn.getBoundingClientRect(),a=(e.clientX-box.left)/box.width*cn.width,b=(e.clientY-box.top)/box.height*cn.height;
    let d=Infinity,i=0;
    nodes.forEach(([x,y,z],k)=>{let q=(X(x)-a)**2+(Y(z)-b)**2;if(q<d){d=q;i=k}});
    choose(i)
 };
 el('surveyGo').onclick=()=>{if(chosen<0)choose(closest);goTo(nodes[chosen]);last=0};
 el('surveyStair').addEventListener('click',()=>choose(-1));
 function show(on){
   card.hidden=!on;active=on;last=0;
   if(!on){root.visible=false;choose(-1)}
   toggle.hidden=on;
 }
 function update(t,p,fly,photo){
   const near=Math.hypot(p.x-151,p.z+18)<75.9;
   if(!near&&active)show(false);
   toggle.hidden=!near||active||fly;
   card.hidden=!active||photo;root.visible=active&&!photo;
   if(!root.visible||t<last)return;
   last=t+.092;
   let nearestPt=null,best=Infinity;
   for(let node of nodes){
     const q=(p.x-node[0])**2+(p.z-node[2])**2;if(q<best){nearestPt=node;best=q}
   }
   closest=nodes.indexOf(nearestPt);
   const i=chosen<0?closest:chosen;
   el('surveyXY').textContent='X '+data.p[i][0].toFixed(3)+'　Y '+data.p[i][1].toFixed(3);
   const [x,y,z,id]=nodes[i],v=measured(p.x,p.z),code=String(id).padStart(3,'0');
   ring.position.set(x,y+.18,z);peg.position.set(x,y+.841,z);sphere.position.set(x,y+1.642,z);
   readout.textContent=v?v.h.toFixed(3)+' m':'实测区外';
   info.textContent=v?'脚下插值 · 第 '+v.id+' 面':'此处没有实测面';
   nearest.textContent='08TP '+code+'　'+(y+data.zero).toFixed(3)+' m';
   el('surveyAerial').textContent=fly?'回到角色':'俯看地形';
   ctx.clearRect(0,0,cn.width,cn.height);ctx.drawImage(cache,0,0);
   function dot(x,z,r,fill,outline,w){
      ctx.beginPath();ctx.arc(X(x),Y(z),r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=outline;ctx.lineWidth=w;ctx.stroke()
   }
   dot(x,z,chosen<0?8:13,'#ff6a2e','#fff5da',3);
   if(v)dot(p.x,p.z,8.5,'#13473a','#fff',3.15)
 }
 return {get active(){return active},update,show}
}
