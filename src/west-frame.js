// Local U axis follows the long arm of dorm 12. V increases from dorm 12 toward 13.
// Plan measurements are preserved inside each pair. The translation and rotation are fitted to the two student maps.
export const westAngle=-.5018;
const C=Math.cos(westAngle),S=Math.sin(westAngle),ox=-402.941,oz=-366.472;
export const W=(u,v)=>[ox+C*u+S*v,oz-S*u+C*v]
export const westLocal=(x,z)=>[C*(x-ox)-S*(z-oz),S*(x-ox)+C*(z-oz)]
export const westBase={2:13.71,3:13.71,10:8.67,11:5.5,12:5.5,110:8.07,116:8.07,117:15.27}
export const westParapet={2:24.3,3:24.45,110:24.4,116:24.4,117:12.6}
export const westRoof={2:27,3:27.15,110:28.1,116:28.1,117:15.6}
export const westNums={2:12,3:13,110:14,116:15}
const mirror=(p,n)=>p.map(([u,v])=>[u,n-v])
const unit12=[[0,0],[53.7,0],[53.7,18.5],[18.5,18.5],[18.5,48.7],[0,48.7]];
const unit15=[[-76.5,0],[-25.2,0],[-25.2,18.2],[-58.3,18.2],[-58.3,50.6],[-76.5,50.6]];
const westPlan={2:unit12,3:mirror(unit12,98),110:mirror(unit15,101.8),116:unit15,
  117:[[-47.5,145.4],[-39.24,145.4],[-39.24,141.36],[3.23,141.36],[3.23,145.4],[17.96,145.4],[17.96,169.2],[11.87,169.2],[11.87,185.75],[3.23,185.75],[3.23,189.96],[-39.24,189.96],[-39.24,185.75],[-47.5,185.75]]}
export const westFootprints=Object.fromEntries(Object.entries(westPlan).map(([k,p])=>[k,p.map(q=>W(...q).map(t=>+t.toFixed(4)))]))
export const westFlights=[{start:-85.96,dir:1,run:3.58,count:5,risers:9,step:5.91},{start:-17.26,dir:-1,run:3.37,count:4,risers:11,step:5.61}].map(p=>({...p,v:116.43,width:8.31,end:p.start+p.dir*p.count*p.step}))
export function westHeight(u,p,physical=false){
  const d=(u-p.start)*p.dir,at=Math.max(0,Math.min(p.count,d/p.step)),n=Math.floor(at);
  let t=Math.max(0,Math.min(1,((at-n)*p.step-(p.step-p.run)*.5)/p.run));
  if(physical)t=Math.min(1,Math.floor(p.risers*t+1e-7)/p.risers)
  return westBase[110]+(westBase[117]-westBase[110])*(n+t)/p.count
}
export const onWest=(u,v,p)=>Math.abs(v-p.v)<p.width/2+.21&&(u-p.start)*p.dir>=-.7&&(u-p.end)*p.dir<.76;
export const westCourts=[[-78.6,141.92],[-78.6,175.92],[-78.6,211.22],[-78.6,245.03]];
export const westSources={
   2:'原图第 2 号面。根据 12、13 号楼批后总平面图修正为 12 号楼北侧 L 形轮廓',
   3:'原图第 3 号面。根据 12、13 号楼批后总平面图修正为 13 号楼南侧 L 形轮廓',
   110:'第二套矢量宿舍楼 23 号覆盖范围南半部。按 14 号楼批后公示及 14、15 号楼合图估放',
   116:'第二套矢量宿舍楼 23 号覆盖范围北半部。按 14、15 号公寓总平面图估放',
   117:'公示名为二期 6 号学生食堂。按 2026 年秋季影像与用户确认的楼层分作一层六餐、二层七餐'
}
// The landing centres of 12 and 13 share this axis. The courtyard location
// follows the student's correction. Lamp spacing and footprint are scenic estimates.
const cu=(unit12[1][0]+unit12[3][0])/2,cv=49;
export const lampCourt={
  u:cu,v:cv,w:31,d:44,rows:[cu-8.32,cu+8.32],stations:[-20,-12,-4,4,12,20].map(v=>v+cv),
  spawn:W(cu,cv+20.5),goal:W(cu,cv),link:[61.95,cv]
};
export function inLampCourt(x,z){
  const [u,v]=westLocal(x,z);
  return Math.abs(u-cu)<=lampCourt.w/2&&Math.abs(v-cv)<=lampCourt.d/2
}
export const lampOutline=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>W(cu+a*lampCourt.w/2,cv+b*lampCourt.d/2));
export function westLinks(){
 return [
   [6.66,[-97,268],[-64,269],[-32,245],[4,219],[30,199],[57,185],[63.22,172],[63.22,137],[61.6,115.3]],
   [5.55,[61.6,115.3],[49.5,114.6],[1.1,110.58],[-4.83,105.69],[-10.176,103.61],[-14.86,102.917],[-14.86,60.9],[-14.86,-8.74]],
   [5.23,[-86.72,109.03],[-87.49,33.5],[-88.59,-8.59]],
   [6.48,[-58.59,132.4],[-56.47,190.97],[-50.13,199.05],[-14.81,199.71],[8.29,199.06],[21.62,193.78],[35.49,173.88],[53.542,173.88],[63.22,169]],
   [4.8,lampCourt.link,[cu+lampCourt.w/2,cv]],
   [4.9,[-15,56.01],[-31.38,55.48],[-39.3,55.22]]
 ].map(([w,...a])=>[w,...a.map(q=>W(...q))])
}

export const annex={u:24.16,v:145.4,w:29.2,d:23.5,h:6.45};
export const annexShape=[[24.16,145.4],[53.36,145.4],[53.36,168.9],[24.16,168.9]].map(([u,v])=>W(u,v));
const S01=(a,b,n)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
export const worksZone=(u,v)=>S01(8,32,u)*S01(198,135,u)*S01(185.8,195,v+(u-48)*.43)*S01(368,312,v);
export const westClear=(x,z)=>{
  if(x> -282||z>58)return false;
  const [u,v]=westLocal(x,z);
  return u>=-107&&u<=72&&v>=-19&&v<282||u>=33&&u<143&&v>=111&&v<229||worksZone(u,v)>.012
}

