import {stepAt as at,stepLocal as local,drops,stair,flight,interval,bounds,nodes,data} from '../src/survey-frame.js'
import {outpatient,bankBounds,stairCut as C,boulevard,hospitalDrive,northBend,toBoulevard} from '../src/arts-plan.js'
import cdt2d from 'cdt2d'
import {fieldGrid,residencePads} from './field-ground.mjs'
import {flights} from '../src/campus-grade.js'
import {sideFlight as D,sideTread} from '../src/dining-plan.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [x1,z1,x2,z2]=bounds
import {westLocal,westFlights,W,worksZone} from '../src/west-frame.js'
import {ring,edge,height,bg,outside,pads} from './height-design.mjs'
import {plazaSteps as S,secondarySteps as T} from '../src/levels.js'
const mix=(a,b,t)=>a+(b-a)*t;
const pts=[],pos=[],constraints=[],placed=new Map()
function pull(x,z,y){
 const ix=Math.round(x*1e5)+'_'+Math.round(z*1e5)
 if(placed.has(ix))return placed.get(ix);
 const key=pts.length;pts.push([x,z]);placed.set(ix,key);
 let p=[x,y??height(x,z),z];
 // Category only, never satellite pixels. No physical detail is implied by the interpolation.
 const d=outside(x,z);
 const rough=x< -249&&z<92?worksZone(...westLocal(x,z)):0;
 if(rough>0)p.push(6,Math.round(rough*(.938+.056*Math.sin(x*.19+z*.055))*1e3)/1e3)
 else if(d>2)p.push(1+bg(x,z,true),Math.min(1,(d-2)/60))
 pos.push(p);return key
}
function loop(list){for(let i=0;i<list.length;i++)constraints.push([list[i],list[(i+1)%list.length]])}
const border=[]
for(let x=x1;x<x2;x+=40)border.push(pull(x,z1))
for(let z=z1;z<z2;z+=40)border.push(pull(x2,z))
for(let x=x2;x>x1;x-=40)border.push(pull(x,z2))
for(let z=z2;z>z1;z-=40)border.push(pull(x1,z))
loop(border)
loop(ring.map(([x,y,z])=>pull(x,z,y)))
function grid(x,z){
 const [inside,d]=edge(x,z),[u,v]=local(x,z);
 if(inside||d<.57||v>=stair.start-1&&v<=stair.end+1&&Math.abs(u-stair.x)<4.96)return;
 if(x>=S.start-1.6&&x<=S.end+1.1&&Math.abs(z-S.z)<S.edge+.43)return;
 if(x>=T.start-.81&&x<=T.end+.9&&Math.abs(z-T.z)<T.width/2+.54)return;
 pull(x,z)
}
for(let z=z1+8;z<z2;z+=4)for(let x=x1+8;x<x2;x+=4){
  const detail= x>=42&&x<=355&&z>=-310&&z<=51 || x>=110&&x<=210&&z>=16&&z<=178 || x>=345&&x<=476&&z>=-96&&z<114;
  if(detail)continue;
  const city=x>=-896&&x<=944&&z>=-608&&z<=744;
  const hill=city&&((x>352&&x<619&&z>=-45&&z<530)||(x<12&&x>-617&&z>=-36&&z<592));
  const stride=city?(hill?8:12):32;
  if(x%stride||z%stride)continue;
  grid(x,z)
}
for(let z=-310;z<=54;z+=2)for(let x=42;x<359;x+=2){
   if((x>215||z< -106||x<80)&&((z+310)%4||(x-42)%4))continue;
   grid(x,z)
}
fieldGrid(grid)
// Keep long faces of the eastern verge out of the flat lawn.
for(let z=-30;z<=12;z+=2)for(let x of [217.5,219,220.5,221])grid(x,z)
for(let x=216;x<=276;x+=2)for(let z of [3,4])grid(x,z)
for(let z=18;z<=178;z+=2)for(let x=110;x<=210;x+=2)grid(x,z)
for(let z=-96;z<=114;z+=3)for(let x=345;x<=481;x+=3)grid(x,z)
for(let z=-55;z<45;z+=1)for(let x=90;x<131;x+=1)grid(x,z)
for(let z=-103;z<-52;z+=2)for(let x=-64;x<96;x+=2)grid(x,z)
for(let z=-100;z<=-44;z++)for(let x=19;x<=103;x++)grid(x,z)
// Keep the edges of axial treads and the crown of the high road distinct.
for(let z=-316;z<=108;z+=4)for(let x=-244;x<143;x+=4)grid(x,z)
for(let z=-262;z<=-176;z+=2)for(let x=-150;x<=149;x+=3)grid(x,z)
for(let z=-113;z<=-78;z+=2)for(let x=-115;x<66;x+=3)grid(x,z)
for(let z=29;z<=90;z+=2)for(let x=-122;x<134;x+=3)grid(x,z)
// Double rows keep triangles from cutting either end of the level apron.
for(let z of [flights[1].z,flights[1].z+.24,flights[0].end-.24,flights[0].end])
 for(let i=-221;i<=221;i++)grid(i*.15,z)
for(let z=45.7;z<=77;z+=1.1)for(let x of [-33.26,33.26])grid(x,z)
for(const f of flights){
 for(let x of [f.x-f.w/2-1.5,f.x-f.w/2-.47,f.x-f.w/2,f.x,f.x+f.w/2,f.x+f.w/2+.47,f.x+f.w/2+1.5]){
    for(let t=-1;t<=f.n+1;t++){
       const z=f.z-t*f.run-(t>f.n/2?f.landing:0)
       grid(x,z);if(t===f.n/2&&f.landing)grid(x,z-f.landing)
    }
 }
}
// Sample the level kerbs and the faces of the bank independently so
// the constrained triangulation cannot cut across an edge of the roadway.
for(let z=86;z<=478;z+=3)for(let x=160;x<211;x+=3)grid(x,z)
for(let z=-47;z<460;z+=2.25){
 let x=boulevard(z)
 for(let dx of [-12.1,-7,-5.73,0,5.73,7,7.64,11.17,12.57,16.29,21.62,26.4,34,48])grid(x+dx,z)
 const [lo,hi]=bankBounds(z)
 for(let a of [lo-.19,lo,hi,hi+.22,hi+2.8,hi+4.29,hi+7.7,hi+13])grid(a,z)
}
for(let i=-5;i<C.count+6;i++){
 const u=C.low+i*C.step
 for(let v of [-3.7,-2.53,-2.02,-1.87,-1.72,0,1.72,1.87,2.02,2.53,3.7])
   grid(...outpatient(u,v+C.v))
}
for(let u=-12;u<33;u+=2.65)for(let v=-3;v<76;v+=2.1)grid(...outpatient(u,v))
for(let z=-70;z<5;z+=1.2)for(let x=343;x<382;x+=1.2)grid(x,z)
for(let z=-44;z< -5;z+=.483)for(let x of [351.68,351.754,352.22,352.293,357.997,358.25,358.64])grid(x,z)
for(let z of [-37.17,-32.1,-31.425,-34.33,-33.5,-32.4,-23.2,-21.71,-21.23,-20.96,-20.24,-19.9,D.end,D.z,-5.7,...Array.from({length:18},(_,i)=>sideTread(i))])
 for(let x of [350,351.66,352.008,352.22,353,D.x,357.6,358.03,358.42,359,360.5,364,368,371,372.49,373.2])grid(x,z)
for(let lane of [hospitalDrive,northBend,toBoulevard])for(let j=1;j<lane.length;j++){
 const [x,z]=lane[j-1],[u,v]=lane[j],l=Math.hypot(u-x,v-z)
 for(let i=0;i<l;i+=1.47)for(let o of [-5.8,-3.49,-1.4,0,1.4,3.49,5.8])
     grid(x+(i*(u-x)+o*(v-z))/l,z+(i*(v-z)-o*(u-x))/l)
}
for(const p of pads){
  for(let i=0;i<p.p.length;i++){
    let [x,z]=p.p[i],[u,v]=p.p[(i+1)%p.p.length];
    const len=Math.hypot(x-u,z-v)
    if(p.id in residencePads)for(let j=0;j<=Math.ceil(len/2.1);j++){
       const t=j/Math.ceil(len/2.1)
       for(const s of [-.65,.65])grid(mix(x,u,t)+s*(v-z)/len,mix(z,v,t)-s*(u-x)/len)
    }
    let n=Math.ceil(len/5.8);
    for(let j=0;j<n;j++)for(const [dx,dz] of [[0,0],[-5,0],[0,-5],[5,0],[0,5]])grid(mix(x,u,j/n)+dx,mix(z,v,j/n)+dz)
  }
}
for(let z=80;z<=106;z+=1.5)for(let x of [157.83,158.12,158.36,158.72,159.12,159.39,161])grid(x,z)
for(let u=-109;u<=93;u+=3)for(let v=-27;v<=275;v+=3)grid(...W(u,v))
for(let u=-93;u<=22;u++)for(let v=100;v<=132;v++)grid(...W(u,v))
for(let u=5;u<=186;u+=2.4)for(let v=128;v<=326;v+=2.4)if(worksZone(u,v)>.004)grid(...W(u,v))
for(let p of westFlights)for(let i=-6;i<=p.count*p.step/.17+6;i++)for(let dv of [-4.4,0,4.4])grid(...W(p.start+p.dir*i*.17,p.v+dv))
for(let x=206;x<=278;x+=4)for(let z of [-55.5,-55,-48,-4,9])grid(x,z)
for(let z=20;z<=168;z+=4)for(let x of [192,195,203])grid(x,z)
for(let z=34;z<=115;z+=3)for(let x of [197,199,245,247])grid(x,z)
for(let x=197;x<=247;x+=2.5)for(let z of [34,36,38,110,112,114])grid(x,z)
for(let [a,b,c,d] of [[89.64,-49.31,94.35,-39.81],[94.35,-39.81,100.5,-13],[100.5,-13,104.28,3],[104.28,3,107.8,18]]){
   const n=Math.ceil((d-b)/.203)
   for(let k=0;k<=n;k++)for(let r of [-4.088,-3.71,3.74,4.04,4.35])
     grid(mix(a,c,k/n)+r,mix(b,d,k/n))
}
for(const {start,end,z,edge,width,flights,risers,run,landing} of [S,T]){
  const half=(edge||width/2)+.28;
  function row(x){
     for(let dz of [-half,0,half])pull(x,z+dz)
  }
  row(start-.79);row(start);
  for(let i=0;i<flights;i++){
     let x=start+(run+landing)*i+landing/2
     for(let j=0;j<=risers;j++)row(x+j*run/risers);
     row(x+run+landing/2)
  }
  row(end+.86)
}
for(let v of [stair.start-1,stair.start-.9,stair.start-.6,stair.start,...drops.map(p=>p.v),...Array.from({length:8},(_,i)=>145+i),stair.end+1]){
   for(let u of [-4.63,-4.41,-4.24,-2.6,-1.3,0,1.3,2.6,4.24,4.41,4.63])pull(...at(stair.x+u,v))
   for(let u of [-13,-9,-6.42,-5.1,5.1,6.42,8.4])grid(...at(stair.x+u,v))
}
// Keep the 15 original constrained edges as-is. Parallel samples follow
// the true perimeter normal, including the longest 62 m face. No resampling
// of a measured triangle is involved in this exterior grading.
for(let i=0;i<ring.length;i++){
 const [x,h,z]=ring[i],[a,k,b]=ring[(i+1)%ring.length]
 const L=Math.hypot(a-x,b-z),n=Math.ceil(L/1.38),nx=(z-b)/L,nz=(a-x)/L
 for(const t of [.43,1.22,2.46,4.12,6.49,9,12.3,16,20])for(let j=0;j<n;j++){
   let r=(j+.5)/n
   const u=mix(x,a,r)+t*nx,v=mix(z,b,r)+t*nz
   if(t<.5){assert(!edge(u,v)[0]);pull(u,v)}
   else grid(u,v)
 }
}
let cells=cdt2d(pts,constraints,{exterior:false,interior:true,delaunay:true});
let sum=0
for(let f of cells){
 let [[x,z],[a,b],[c,d]]=f.map(i=>pts[i]);
 const area=((a-x)*(d-z)-(c-x)*(b-z))*.5;
 if(area>0)f.reverse();
 sum+=Math.abs(area)
}
assert.ok(Math.abs((x2-x1)*(z2-z1)-5511.536080878228-sum)<.0001,'The terrain mask must match the measured perimeter');
let file='src/terrace.json'
fs.writeFileSync(file,JSON.stringify({pos:pos.map(v=>v.map(q=>+q.toFixed(6))),cells}))
console.log(pts.length,cells.length,Math.round(sum),Math.round(fs.statSync(file).size/1024)+'KB')
