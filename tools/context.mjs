// Extract the portions outside the campus only. All coordinates are in the campus model frame.
// The complete public way IDs and the alignment are retained with the project inputs.
import fs from 'node:fs'
import {outside} from './height-design.mjs'
const data=JSON.parse(fs.readFileSync('.work/context.json','utf8'));
const roads=[],blocks=[],micros=[],round=v=>Math.round(v*100)/100
const width={trunk:10.6,primary:9.4,secondary:8.24,tertiary:7.88,residential:6.34,service:4.74,trunk_link:6.6,pedestrian:3.81}
function exterior(x,z,margin=7.4){return Math.abs(x)<1585&&Math.abs(z)<1372&&outside(x,z)>margin}
for(let [id,type,label,elevated,points] of data.roads){
 let w=width[type]||6.5,chain=[];
 const add=(p)=>{if(!chain.length||Math.hypot(chain.at(-1)[0]-p[0],chain.at(-1)[1]-p[1])>.01)chain.push(p.map(round))};
 function commit(){if(chain.length>1)roads.push([id,type,label,elevated,w,chain]);chain=[]}
 for(let k=1;k<points.length;k++){
   const [x,z]=points[k-1],[u,v]=points[k],n=Math.ceil(Math.hypot(x-u,z-v)/2.5);
   let prev;
   for(let j=0;j<=n;j++){
     let a=x+(u-x)*j/n,b=z+(v-z)*j/n;
     if(exterior(a,b,Math.max(w*.6,5))){
        if(!chain.length||j===n)add([a,b]);
        prev=[a,b]
     }else if(chain.length){if(prev)add(prev);commit()}
   }
 }
 commit()
}
for(let [id,type,rect] of data.blocks){
 if(rect.length!==5||!rect.every(([x,z])=>exterior(x,z)))continue;
 const mid=q=>rect.slice(0,4).reduce((sum,p)=>sum+p[q],0)/4;
 let pts=rect.slice(0,4)
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 if(len(pts[0],pts[1])<len(pts[1],pts[2]))pts.push(pts.shift())
 const [a,b,c,d]=pts,h=Math.atan2(a[1]-b[1],b[0]-a[0])
 blocks.push([id,type,round(mid(0)),round(mid(1)),round((len(a,b)+len(c,d))/2),round((len(b,c)+len(d,a))/2),+h.toFixed(5)])
}
// Rough bounding boxes by visual interpretation of the supplied AMAP raster.
// Exterior silhouettes only. No internal data or apartment addresses.
const ref=[
 [-564,784,67,17,18],[-635,802,60,18,17],[-340,703,73,21,24],[-274,694,49,20,22],[-263,758,49,18,22],[-265,810,55,21,20],[-278,891,57,19,21],[-305,976,64,21,22],
 [-125,925,67,20,19],[-49,930,64,18,18],[48,919,59,21,17],[41,981,67,17,18],[48,1045,62,19,19],[31,1100,68,22,19],[37,1175,61,20,18],
 [-111,973,58,19,20],[-128,1030,59,18,18],[-126,1089,57,17,19],[-142,1140,58,18,18],
 [139,1030,40,48,7],[142,1122,94,19,5],[201,967,21,45,6],[427,871,79,67,6],
 [876,686,66,19,18],[877,728,54,16,20],[874,784,66,21,18],[876,843,54,20,19],
 [-14,-949,65,17,17],[99,-945,69,19,16],[94,-1016,46,21,21],[285,-959,75,21,22],[380,-969,64,17,16],[371,-1025,57,18,20],
 [-383,-928,52,20,20],[-291,-935,60,18,21],[-204,-945,57,22,19],[-181,-1012,83,21,16],
 [-528,-947,61,18,19],[-615,-938,53,19,18],[-711,-931,61,19,22],[-733,-986,45,18,18]
];
function near([u,v],w){
 for(let [,,,,r,a] of roads)for(let j=1;j<a.length;j++){
    let [x,z]=a[j-1],[l,t]=a[j],dx=l-x,dz=t-z;
    let k=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)))
    if(Math.hypot(x+k*dx-u,z+k*dz-v)<r*.5+w)return true
 }
 return false
}
for(let [i,[x,z,w,d,h]] of ref.entries()){
 let ang=z<0?.049:.035;
 // North skyline locations beyond the published footprint set are illustrative only.
 for(let shift of [0,-9,9,-16,16,-23,23,-36,36]){
    const a=x+shift,b=z+.25*Math.abs(shift);
    if(!exterior(a,b,67)||near([a,b],Math.min(15,d/2))||near([a-w*.42,b],6.4)||near([a+w*.42,b],6.4))continue;
    if([...blocks,...micros].some(([,,u,v,r,t])=>Math.abs(a-u)<(w+r)*.52&&Math.abs(b-v)<(d+t)*.57))continue
    micros.push([i+1,z<-880?'sky':'image',a,b,w,d,ang,h]);break
 }
}
const bounds={license:'© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright',roads,blocks};
fs.writeFileSync('src/context.json',JSON.stringify(bounds));
fs.writeFileSync('src/silhouettes.json',JSON.stringify(micros));
console.log('outer road chains',roads.length,'of which elevated',roads.filter(a=>a[3]).length,'OSM rectangles',blocks.length,'approximate silhouette masses',micros.length)

