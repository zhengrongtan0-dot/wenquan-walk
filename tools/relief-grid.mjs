// One metre projected sampling of the walkable outdoor ground. Not an absolute-height survey.
import fs from 'node:fs'
import {groundBase} from '../src/land.js'
import {boundary,inBounds} from '../src/engine.js'
const {origin:o,axisRight:r,axisGate:g}=JSON.parse(fs.readFileSync('地图资料/坐标转换.json'))
const en=(x,z)=>o.map((c,i)=>c+r[i]*x+g[i]*(z+19)),corners=boundary.map(p=>en(...p))
const det=r[0]*g[1]-r[1]*g[0]
function inverse(e,n){
 const de=e-o[0],dn=n-o[1];
 return [(de*g[1]-dn*g[0])/det,(dn*r[0]-de*r[1])/det-19]
}
const xy=corners.map(([x,y])=>[Math.floor(x),Math.floor(y)])
const lim=(i,f)=>f(...xy.map(q=>q[i]))
const west=lim(0,Math.min)-24,north=lim(1,Math.max)+25;
const nx=lim(0,Math.max)+25-west,ny=north-lim(1,Math.min)+24;
const a=new Float32Array(nx*ny).fill(-9999)
let lo=Infinity,hi=-Infinity,count=0
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const [x,z]=inverse(west+i+.5,north-j-.5)
   if(!inBounds(x,z))continue;
   const y=groundBase(x,z);if(!isFinite(y))throw Error('No height at '+[x,z]);
   lo=Math.min(lo,y);hi=Math.max(hi,y)
   a[j*nx+i]=Math.round(y*1000)/1000;count++
}
const header={west,north,nx,ny,lo,hi,count}
console.log(header)
fs.writeFileSync('.work/relative-height.f32',a)
fs.writeFileSync('.work/relative-height.json',JSON.stringify(header))

