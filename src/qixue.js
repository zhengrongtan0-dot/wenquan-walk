import * as T from 'three'
import {texture,pi} from './engine.js'
import {nodes,data,alignRoads} from './survey-frame.js'
import {qixue} from './levels.js'
import layout from './layout.json' with {type:'json'}
import {sites} from './sites.js'
import {libraryFootprint} from './library.js'

// A through hallway between the two mapped facade lines. The rooms and exhibit are an interpretation.
export const inQixue=(x,z)=>x>49.24&&x<125.65&&z>104.81&&z<114.52||
  z>=114.52&&z<128.68&&(Math.abs(x-69.54)<7.02||Math.abs(x-99.88)<7.02)
export function secondFloorHall(E,M,G,A,opening,decorate){
 const chalk=0xeee5ce,milk=0xf9eddb,jade=0x4d7668,trim=0xad865e;
 const {x,z,ang}=opening,{door:[u,v]}=qixue;
 const rear=E.area(u,v,ang);
 A.portal(rear,8.7,4.47);
 for(let s of [-1,1])rear.block(s*3.29,0,2.19,.43,3.76);
 rear.box(0,4.089,1.125,10.69,.281,2.85,0xa77250);
 rear.box(0,4.288,1.21,10.94,.153,3.06,0xf5dfc1);
 rear.block(0,1.17,10.77,3.05,.42,3.905);
 rear.sign('齐 学 楼',0,4.014,2.77,4.61,.914,0,'#ffe8a3','#794235',{script:true});
 rear.sign('二 教  ·  东 门',0,3.17,-.265,3.97,.678,pi,'#ffeac6','#28665c');
 const outer=E.area(87.319,109.68);
 outer.box(0,4.368,0,75.57,.17,9.71,milk);
 outer.block(0,0,75.57,9.72,.286,4.19);
 E.decal(87.325,.057,109.68,75.885,9.71,M.indoor,15.17,1.94);
 for(let side of [-1,1]){
    E.decal(87.16,.061,109.68+side*2.85,75.501,.116,M.trim,8,1,0,0x587369);
    E.decal(87.16,.062,109.68+side*3.03,75.501,.046,M.trim,8,1,0,0xba8d5b)
 }
 E.roads.push([49.39988,110.61664,125.2758,108.9,5.61,'hall']);
 function wall(x1,x2,z,s=1){
    const a=E.area((x1+x2)/2,z,s<0?pi:0),w=x2-x1;
    a.box(0,2.211,0,w,4.42,.196,chalk);
    a.box(0,.618,.103,w,1.245,.09,0xbad1be);
    a.box(0,.142,.138,w,.285,.136,jade,0,1);
    a.box(0,1.278,.131,w,.092,.117,trim,0,1);
    a.box(0,4.121,.138,w,.228,.315,milk,0,1);
    a.block(0,0,w,.34,4.48);
 }
 wall(49.43,125.31,104.846);
 wall(49.03,67.79,114.49,-1);wall(71.29,98.13,114.49,-1);wall(101.63,125.686,114.49,-1);
 for(let i=0;i<13;i++){
   let x=52.88+i*5.68;
   for(let s of [-1,1]){
      E.box(x,4.243,109.68+1.86*s,2.321,.067,.459,0xe6e1d9,0,1);
      E.box(x,4.192,109.68+1.86*s,2.18,.072,.318,0xfff9e1,0,1,'glow');
   }
   if([1,3,5,7,9,11].includes(i)){
       E.box(x,4.1,109.68,.294,.476,9.56,0xe5cdaf);
       for(let s of [-1,1]){
         let z=109.68+4.59*s;
         E.box(x,2.176,z,.589,4.35,.54,0xf2dcbe);
         E.box(x,.77,z,.637,1.541,.589,0xb99264);
         E.block(x,z,.629,.631,4.36)
       }
   }
 }
 for(let [x,kind,name] of [[69.54,'classroom','普通教室'],[99.88,'lab','地理信息实验室']]){
    const a=E.area(x,114.49,pi);
    for(let s of [-1,1]){
       a.box(s*7.061,2.23,-7.12,.24,4.46,14.24,chalk);
       a.block(s*7.061,-7.12,.24,14.24,4.59);
       a.box(s*1.8,1.59,.042,.183,3.221,.31,jade);a.block(s*1.81,.01,.184,.278,3.45);
       a.box(s*2.485,1.532,-.163,1.262,3.067,.094,0x815239);
       a.box(s*2.469,1.918,-.222,.986,1.404,.068,0x44686e)
    }
    a.box(0,3.768,0,3.805,1.153,.251,milk);a.box(0,3.209,.086,3.872,.135,.29,jade);
    a.block(0,0,3.74,.3,1.455,3.063);
    a.box(0,2.26,-14.13,14.14,4.54,.18,chalk);a.block(0,-14.13,14.165,.224,4.53);
    a.box(0,4.397,-7.11,14.14,.192,14.14,0xfff4da);
    a.block(0,-7.11,14.14,14.14,.28,4.291);
    a.sign(name,0,3.7,.154,3.79,.689,0,'#ffebbe','#276055');
    E.decal(x,.057,121.555,14.17,14.16,M.indoor,2.84,2.84);
    decorate(a,kind,14,14.04,4.42,name)
 }
 for(let x of [60.77,82.3,113.86]){
   for(let s of [-1,1])E.box(x,3.953,109.68+1.41*s,.053,.627,.066,0x684e37,0,1)
   E.box(x,3.54,109.68,.166,.665,3.851,jade);
   E.sign('善思亭  ·  立行广场  ↑',x-.096,3.542,109.68,3.78,.615,-pi/2,'#fff1cb','#21594f');
   E.sign('教学区  ·  图书馆  ↑',x+.096,3.542,109.68,3.78,.615,pi/2,'#fff1cb','#21594f');
 }
 const diagram=E.canvasMat('全校示意',()=>texture(1224,830,(c,w,h)=>{
   c.fillStyle='#f6f0dc';c.fillRect(0,0,w,h);
   c.save();c.translate(581,377);c.scale(.622,.568);
   function path(p,fill,stroke,width=4,close=true){
      c.beginPath();for(let [x,z] of p)c.lineTo(x,z);if(close)c.closePath();
      if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
   }
   path(layout.P[1],'#e6eaba','#3e6b53');
   path(layout.P[36],'#94b573');path(layout.P[78],'#94b573');
   for(let p of Object.values(alignRoads(layout.R)))path(p,null,'white',13,false);
   for(let [id,f] of Object.entries(sites)){
      if([1,36,43,22,78].includes(+id))continue;
      path(id==='7'?libraryFootprint():f,id==='38'?'#d64829':id==='7'?'#1e786c':'#d39a6e','#a47753',2)
   }
   c.lineWidth=6;c.strokeStyle='#db4326';c.beginPath();c.arc(91,127,76,0,pi*2);c.stroke();c.restore();
   c.fillStyle='#245848';c.font='bold 39px Microsoft YaHei';c.fillText('温泉校区',52,98);
   c.font='27px Microsoft YaHei';c.fillText('校园建筑与道路',52,146);
   c.fillStyle='#aa4428';c.fillText('齐学楼',675,536)
 }));
 for(let x of [63.97,109.33]){
   E.box(x,2.49,105.107,3.528,2.376,.179,trim);
   E.panel(x,2.49,105.203,3.423,2.27,0,diagram)
 }
 for(let x of [54.09,71.43,103.31,119.87]){
   G.bench(x,105.511,0);
   E.sign(['博学','笃行','为人','师表'][[54.09,71.43,103.31,119.87].indexOf(x)],x,2.305,105.044,1.518,1.271,0,'#7c4e29','#fff3dd',{script:true})
 }
 // The hall exhibit reproduces the original triangulation and its measured variations in height.
 const pv=[],colors=[],cx=85.94,cz=106.552;
 for(let [x,y,z] of nodes){
   pv.push((x-151)*.044,y*.058,(z+15)*.044);
   const a=new T.Color(0x80b766).lerp(new T.Color(0xd7b86d),-y/13);
   colors.push(a.r,a.g,a.b)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pv,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(data.tri.flat());geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.name='TIN_model';mesh.userData.owner='B038';mesh.position.set(cx,1.627,cz+.811);mesh.castShadow=mesh.receiveShadow=true;E.world.add(mesh);
 const side=[];
 for(let i=0;i<data.hull.length;i++){
    const pick=(j,y)=>[pv[3*j],y??pv[3*j+1],pv[3*j+2]];
    let j=data.hull[i],k=data.hull[(i+1)%data.hull.length];
    side.push(...pick(j),...pick(k),...pick(j,-.751),...pick(k),...pick(k,-.751),...pick(j,-.751))
 }
 const edge=new T.BufferGeometry();edge.setAttribute('position',new T.Float32BufferAttribute(side,3));edge.computeVertexNormals();
 const rim=new T.Mesh(edge,new T.MeshLambertMaterial({color:0xb78d5a,side:T.DoubleSide}));
 rim.position.copy(mesh.position);rim.userData.owner='B038';rim.name='TIN_exhibit_base';E.world.add(rim);
 const wire=new T.LineSegments(new T.WireframeGeometry(geo),new T.LineBasicMaterial({color:0x2e6252,transparent:true,opacity:.78}));
 wire.position.copy(mesh.position);wire.position.y+=.008;E.world.add(wire);
 E.box(cx,.46,cz+.811,5,.84,4.51,0x9d704f);E.box(cx,.836,cz+.811,5.17,.1,4.56,0xe2c890);
 E.block(cx,cz+.811,5.24,4.61,1.62,0,0,'bench');
 E.sign('测量实习  ·  三角网模型',cx,.597,cz+3.074,3.649,.427,0,'#ffe7b2','#235f55');
 E.sign('实测草坡   /   106 个测点    195 个三角面',cx,2.783,105.095,6.91,.708,0,'#2b544a','#f7edd6');
}
