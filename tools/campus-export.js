import * as T from 'three'
import {makeCampus} from '../src/campus.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {skyWeather} from '../src/weather.js'
const scene=new T.Scene();
const {E,M}=makeCampus(scene,true);
skyWeather(scene,{shadowMap:{}},E,M);
const containers=new Map(),idGroups=new Map();
const labels={Lixing:'立行广场',NewCourts:'西区台阶与运动场',WestAnnex:'六七餐厅附楼与西区细部',Shansi:'善思亭',Zhiyuan:'致远亭',Ruoshui:'若水溪步道',Horizon:'天际线背景',Farm:'春晖农场',Lawn:'食堂旁草地',Terrain:'地形与远山',Survey:'实测三角网',Greens:'道路绿化',SurveyObjects:'草坡测量场景',Avenue:'中轴与广场',Stairs:'田径场楼梯',Market:'东门集市',SouthGate:'南门与中轴入口',Details:'街景细节',Parks:'山地步道',Sports:'球场及体育设施',Roads:'道路',PathLights:'沿线路灯'};
function attach(mesh,owner,part){
  if(!containers.has(owner)){
    const group=new T.Group();
    const item=/^[BS]\d+$/.test(owner)&&E.plans.find(p=>p.id===Number(owner.substring(1)));
    if(item){
      group.name=owner+'_'+item.name;
      group.position.set(item.x,0,item.z);
      group.userData={...(item.derived?{supplement_ID:item.id,source_basis:'campus diagrams, approximate'}:{xjnu_ID:item.id}),displayName:item.name,use:item.kind,placement:'interpretive',height_m:item.modelHeight||0};
      idGroups.set(item.id,group);
    }else group.name=owner+'_'+(labels[owner]||'环境');
    root.add(group);containers.set(owner,group)
  }
  let group=containers.get(owner);
  mesh.position.sub(group.position);
  mesh.name=owner+'_'+part;
  group.add(mesh)
}
const root=new T.Group();root.name='Wenquan_Campus';
const mats=new Map(),colors=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0});
colors.name='Campus_color';
function mat(m){
 if(!mats.has(m)){
    let a=new T.MeshStandardMaterial({color:m.color,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,map:m.map,roughness:.88,metalness:0});
    if(m.map){let tex=m.map.clone();tex.needsUpdate=true;a.map=tex}
    a.name=m.name||'Material_'+mats.size;mats.set(m,a)
 }
 return mats.get(m)
}
const pieces=new Map()
let another=0;
for(let mesh of [...E.world.children,...scene.children.filter(m=>m.name.startsWith('Tianshan_'))]){
 if(!mesh.isMesh||mesh.userData.dormant||mesh.material===M.lamp||mesh.material.opacity<=0)continue;
 const owner=mesh.userData.owner||(mesh===E.surveyMesh?'Survey':'Terrain');
 if(!mesh.isInstancedMesh){
   if(mesh.material.transparent)continue;
   const n=new T.Mesh(mesh.geometry,mat(mesh.material));n.position.copy(mesh.position);n.quaternion.copy(mesh.quaternion);n.scale.copy(mesh.scale);n.userData={...mesh.userData};
   const suffix=mesh.name?.startsWith('Surface_')?'Surfaces_'+(++another):(mesh.name||'Ground_'+(++another));
   attach(n,owner,suffix);continue
 }
 let key=mesh.name.split('_')[0];
 // Keep branch silhouettes and planted grass, leave the costly per-leaf sprays to the real-time version.
 if(key==='spray')continue;
 let kind=['grassTips','grassCone','bud','leaf','cone','crown','twig','bloom','bough0','bough1','bough2','grove0','grove1','grove2'].includes(key)?'Trees':key==='post'||key==='bikeRing'?'Fixtures':'Structures';
 const tuft=mesh.material.userData.sprouts
 if(tuft)kind='Shoots_'+mesh.name.split('_')[1]
 let m=new T.Matrix4(),c=new T.Color();
 for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);mesh.getColorAt(i,c);
   const x=m.elements[12],z=m.elements[14];
   const chunk=owner+'|'+kind+(/^([BS]\d+|Stairs|SurveyObjects)$/.test(owner)?'':'_'+Math.floor((x+25)/50)+'_'+Math.floor((z+25)/50));
   if(!pieces.has(chunk))pieces.set(chunk,[]);
   pieces.get(chunk).push({geom:mesh.geometry,m:m.clone(),c:c.clone(),tuft:tuft?mesh.material:null})
 }
}
// Bake instances into spatially separated meshes for DCC tools without GPU-instancing support.
for(let [name,list] of pieces){
 let len=0,count=0;
 for(let l of list){len+=l.geom.attributes.position.count;count+=l.geom.index?.count||l.geom.attributes.position.count}
 let pos=new Float32Array(len*3),nor=new Float32Array(len*3),cl=new Uint8Array(len*4),idx=len<=65535?new Uint16Array(count):new Uint32Array(count);
 const textured=list[0].tuft,uv=textured?new Float32Array(len*2):null;
 let point=new T.Vector3(),nm=new T.Matrix3(),v=0,ix=0;
 for(let {geom:g,m,c} of list){
   const {position:p,normal:n,color}=g.attributes;
   let index=g.index;
   for(let i=0;i<(index?.count||p.count);i++)idx[ix++]=v+(index?index.getX(i):i);
   nm.getNormalMatrix(m);
   for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i).applyMatrix4(m).toArray(pos,v*3);
     if(textured){
        uv[v*2]=g.attributes.uv.getX(i)
        uv[v*2+1]=g.attributes.uv.getY(i)
     }
     point.fromBufferAttribute(n,i).applyNormalMatrix(nm).toArray(nor,v*3);
     cl[v*4]=Math.round(255*Math.min(1,c.r*(color?color.getX(i):1)));
     cl[v*4+1]=Math.round(255*Math.min(1,c.g*(color?color.getY(i):1)));
     cl[v*4+2]=Math.round(255*Math.min(1,c.b*(color?color.getZ(i):1)));cl[v*4+3]=255;v++
   }
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.BufferAttribute(pos,3));shape.setAttribute('normal',new T.BufferAttribute(nor,3));shape.setAttribute('color',new T.BufferAttribute(cl,4,true));shape.setIndex(new T.BufferAttribute(idx,1));
 if(textured)shape.setAttribute('uv',new T.BufferAttribute(uv,2))
 const part=new T.Mesh(shape,textured?mat(textured):colors);attach(part,...name.split('|'))
}
if(idGroups.size!==75)throw Error('Footprint groups: '+idGroups.size);
console.log('Baked',root.children.length,'groups,',idGroups.size,'numbered buildings');
const exporter=new GLTFExporter()
exporter.parseAsync(root,{binary:true,onlyVisible:false,maxTextureSize:1536}).then(buffer=>{
 const link=document.createElement('a');link.download='wenquan.glb';link.href=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));link.click()
}).catch(e=>{console.error(e);window.failed=e.message})
