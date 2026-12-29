// Survey frame. Positive local Y follows the direction of descent; positive X is to the right.
import data from './survey.json' with { type:'json' }
import {W} from './west-frame.js'
import {eastDrive,hospitalDrive,toBoulevard} from './arts-plan.js'
import {descent} from './campus-grade.js'
const {ref,origin,right,down,zero,low}=data;
export const interval=zero-low,stair={x:-23,start:80,end:152,width:8.36,flights:8,risers:9,run:6.21,landing:2.79};
export const at=(x,y)=>[origin[0]+right[0]*(x-ref[0])+down[0]*(y-ref[1]),origin[1]+right[1]*(x-ref[0])+down[1]*(y-ref[1])];
export function local(x,z){
   const u=x-origin[0],v=z-origin[1];
   return [ref[0]+u*right[0]+v*right[1],ref[1]+u*down[0]+v*down[1]]
}
export const nodes=data.p.map(([x,y,h,code])=>{let [u,v]=at(x,y);return [u,h-zero,v,code]});
export const stairAngle=Math.atan2(-down[0],-down[1]);
export const bounds=[-1720,-1480,1720,1480];
export function flight(y,steps=false){
   let q=(Math.min(stair.end,Math.max(stair.start,y))-stair.start)/9,run=Math.floor(q);
   let f=Math.max(0,Math.min(1,((q-run)*9-stair.landing*.5)/stair.run));
   if(steps)f=Math.min(1,Math.floor(f*stair.risers+.000001)/stair.risers);
   return -interval*(run+f)/stair.flights
}
export function alignRoads(R){
   const road=Object.fromEntries(Object.entries(R).map(([i,a])=>[i,a.map(v=>v.slice())]));
   // The APRX digitization was oblique. These junctions move just enough to fit the 1:1 survey and step landings.
   const top=at(stair.x,stair.start),bottom=at(stair.x,stair.end);
   road[25].splice(-7,7,...[[62,-7.87],[61.94,71.75],[61.6,115.3],[54.66,125.3],[19.31,126.85],[-6,121.83],[-8.6,111.34],[-8.6,-9.6],[-14.86,-8.74]].map(q=>W(...q)));
   road[25].splice(12,8,...descent.slice().reverse());
   road[33].splice(-4,4,[88.73,-55.98],[89.64,-49.31],[94.35,-39.81],[100.5,-13],[107.8,18],[111.8,34.9],[122,40.5]);
   road[32]=[[136.16,85.48],[103,85.48],[82,85.48],[73.1,80.58],[44.38,80.58]];
   road[31]=[[195.08,115.4],[194.22,108.9],[159.66,108.9],[136.16,108.9],[136.16,85.48],[134,37.97],[122,40.5],[111.8,34.9],[93,32.46],[56.48,32.95]];
   road[45]=[[197.08,22.68],[194,37.97],[189.31,37.97],[134,37.97]];
   road[44]=[road[44][0],[201,-64],[206,-22],[207,3.6],[197.08,22.68],road[44].at(-1)];
   road[54]=[road[54][0],[181,-75.6],bottom,top];
   road[20].splice(6,6,...hospitalDrive);
   road[26]=[...toBoulevard,eastDrive[1]];
   road[27][0]=eastDrive[0];
   road[1].splice(9,4,...eastDrive.slice(1));
   return road
}
export {data}
