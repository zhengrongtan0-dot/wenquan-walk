// Survey frame. Positive local Y follows the direction of descent; positive X is to the right.
import data from './survey.json' with { type:'json' }
import {W} from './west-frame.js'
import {eastDrive,hospitalDrive,toBoulevard} from './arts-plan.js'
import {descent} from './campus-grade.js'
const {ref,origin,right,down,zero,low}=data;
export const interval=zero-low,stair={x:-23,start:79,end:152,width:8.36,flights:8,risers:9};
export const at=(x,y)=>[origin[0]+right[0]*(x-ref[0])+down[0]*(y-ref[1]),origin[1]+right[1]*(x-ref[0])+down[1]*(y-ref[1])];
export function local(x,z){
   const u=x-origin[0],v=z-origin[1];
   return [ref[0]+u*right[0]+v*right[1],ref[1]+u*down[0]+v*down[1]]
}
export const nodes=data.p.map(([x,y,h,code])=>{let [u,v]=at(x,y);return [u,h-zero,v,code]});
// The northern edge bends at the middle survey vertex. Parallel the chord
// between the ends of the two long edges. Rotate the *stair*, never the TIN.
export const stairEdge=[11,10,9].map(i=>nodes[data.hull[i]])
const [A,B,C]=stairEdge,L=Math.hypot(C[0]-A[0],C[2]-A[2])
const dx=(C[0]-A[0])/L,dz=(C[2]-A[2])/L
const [X,Z]=at(stair.x,80)
export const stepAt=(u,v)=>[X-dz*(u-stair.x)+dx*(v-80),Z+dx*(u-stair.x)+dz*(v-80)]
export const stepLocal=(x,z)=>[stair.x-dz*(x-X)+dx*(z-Z),80+dx*(x-X)+dz*(z-Z)]
export const stairAngle=Math.atan2(-dx,-dz)
export const bounds=[-1720,-1480,1720,1480]
export const shoulder=stairEdge.map(([x,y,z])=>{const [u,v]=stepLocal(x,z);return {u,v,y}})
// The first two runs descend from the lip to the upper survey edge.
// Set the following landings by the elevations along the two measured edges.
// Offsets leave room for a flat between successive nine-riser runs.
const dy=interval/(stair.flights*stair.risers)
function station(h){
 const [a,b]=h>shoulder[1].y?shoulder:shoulder.slice(1)
 return a.v+(b.v-a.v)*(h-a.y)/(b.y-a.y)
}
export const surveyRuns=Array.from({length:stair.flights},(_,i)=>{
   const first=i<2?79.12+3.43*i:i===2?85.98:station(-i*9*dy)+1
   const last=i<2?first+2.43:station(-(i+1)*9*dy)-(i===7?.51:1)
   return {first,last,pitch:(last-first)/8}
})
export const drops=surveyRuns.flatMap(({first,pitch},i)=>Array.from({length:stair.risers},(_,k)=>({
   v:first+k*pitch,h:-(i*stair.risers+k+1)*dy,landing:k===stair.risers-1
})))
export function flight(v,steps=false){
 if(v<drops[0].v)return 0
 if(v>=drops.at(-1).v)return -interval
 let lo=0,hi=drops.length-1
 while(hi>lo+1){let m=(lo+hi)>>1;if(v+1e-7>=drops[m].v)lo=m;else hi=m}
 if(steps)return drops[lo].h
 // Mid-riser interpolation, regularised at landings.
 const a=drops[lo],b=drops[hi]
 return a.h+dy*(.5-(v-a.v)/(b.v-a.v))
}
export function alignRoads(R){
   const road=Object.fromEntries(Object.entries(R).map(([i,a])=>[i,a.map(v=>v.slice())]));
   // The APRX digitization was oblique. These junctions move just enough to fit the 1:1 survey and step landings.
   const top=stepAt(stair.x,stair.start),bottom=stepAt(stair.x,stair.end);
   road[25].splice(-7,7,...[[62,-7.87],[61.94,71.75],[61.6,115.3],[54.66,125.3],[19.31,126.85],[-6,121.83],[-8.6,111.34],[-8.6,-9.6],[-14.86,-8.74]].map(q=>W(...q)));
   road[25].splice(12,8,...descent.slice().reverse());
   // Trim the old overshoot into the 12/13 lawn at the adjusted road 25 centreline.
   road[55][0]=W(61.96228,42.18889);
   road[33].splice(-4,4,[88.73,-55.98],[89.64,-49.31],[94.35,-39.81],[100.5,-13],[107.8,18],[111.8,34.9],[122,40.5]);
   road[32]=[[136.16,85.48],[103,85.48],[82,85.48],[73.1,80.58],[44.38,80.58]];
   road[31]=[[195.08,115.4],[194.22,108.9],[159.66,108.9],[136.16,108.9],[136.16,85.48],[134,37.97],[122,40.5],[111.8,34.9],[93,32.46],[56.48,32.95]];
   road[45]=[[197.08,22.68],[194,37.97],[189.31,37.97],[134,37.97]];
   road[44]=[road[44][0],[201,-64],[206,-22],[207,3.6],[197.08,22.68],road[44].at(-1)];
   road[54]=[road[54][0],[181,-75.6],bottom,top];
   // Leave the tree strip outside the red apron. Move the shared junction
   // within the gap between 7 and 8, preserving both street connections.
   road[34][2]=road[37][1]=[340.35,-241.75];
   // Keep the full carriageway in the gap between parallel housing wings.
   road[1].splice(-9,2,[613,305.5],[648.1,326.6]);
   // Keep rounded road edges outside re-traced house corners. Leave all
   // shared endpoints in place, including the two loops and market stub.
   road[4].splice(3,2,[751.8,354.2],[763.11,353.96]);
   road[5].splice(2,3,[663.02,275.76],[670.87,261.91],[689.88,223.17]);
   road[9].splice(17,3,[750.65,-48.78],[749.77,-60.27],[744.99,-71.96]);
   road[15].splice(1,3,[803.8,117.15],[793.91,134.77],[777.86,145.5]);
   road[21][3]=[721.28,-187.74];
   road[18].splice(-1,1,[826,421],[788.26,419.84]);
   road[34][9]=road[38][0]=road[39][0]=[421.91,-333.64];
   road[24][1]=road[25][0]=[611.15,-99.79];
   road[24][2]=[606.81,-174.58];road[24][3]=[683.91,-187.2];
   road[35][5]=road[39][1]=[481.95,-345.53];
   road[35][6]=[495.23,-346.71];road[35][7]=[515.84,-348.83];
   road[40][1]=road[41][0]=[420.42,-226.15];
   road[40][2]=[562.58,-257.21];road[40][3]=[572.27,-250.91];road[40][4]=[577.42,-193.8];
   // The original outline clipped the two south corners of 3 and 5.
   road[40].splice(-2,2,[568.15,-180.32],[425.92,-152.87]);
   road[41][1]=road[43][0]=road[40].at(-1);
   road[42][1]=[514.91,-152.87-(514.91-425.92)*27.45/142.23];
   road[20].splice(6,6,...hospitalDrive);
   road[26]=[...toBoulevard,eastDrive[1]];
   road[27][0]=eastDrive[0];
   road[1].splice(9,4,...eastDrive.slice(1));
   return road
}
export {data}
