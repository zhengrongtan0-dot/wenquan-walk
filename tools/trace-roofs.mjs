// Re-trace *model* wall lines from the user's georeferenced ArcMap campus
// raster. No map-service pixels are required, cached or packaged.
// This tool takes a path to a privately held 2131x1283 air.png. The fitted
// vertices are checked in so the game, terrain and GIS build offline.
import fs from 'node:fs'
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import layout from '../src/layout.json' with {type:'json'}
import places from '../src/places.json' with {type:'json'}
const raw={...layout.P,...places.recut,...places.extra}
const source=fs.readFileSync(process.argv[2]||'.work/second/air.png')
assert.equal(createHash('sha256').update(source).digest('hex'),'375a52b97ae0f7fccd1e26ab68daf6a0687c1fcf3a41261107171146608dba6a','Wrong registration. Refit the pixel transform before using different imagery.')
const {data,info:{width:w,height:h}}=await sharp(source).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
assert(w===2131&&h===1283&&data.length===w*h*3)
// Pixel column/row from the inverse of the 46-pair ArcMap fit, campus
// frame, ESRI:102025 -> WGS84, and original raster geotransform. Checked
// against GDAL on a 75 x 60 m lattice (max affine error < 0.04 pixel).
function sample([x,z]){
 const a=.942762917*x+.490283575*z+1036.22338-.5,b=-.382435882*x+.610852789*z+525.806551-.5
 const u=Math.floor(a),v=Math.floor(b)
 if(u<0||v<0||u+1>=w||v+1>=h)return null
 let lum=0
 for(const i of [0,1])for(const j of [0,1]){
   const n=3*(u+i+(v+j)*w),r=data[n],g=data[n+1],blue=data[n+2]
   // Reject lettering, pictograms, bright outlines and painted blue borders.
   if(Math.max(r,g,blue)>224||blue-r>49||r-g>61||Math.max(r,g,blue)<16)return null
   lum+=(.26*r+.57*g+.17*blue)*(i?a-u:1-a+u)*(j?b-v:1-b+v)
 }
 return lum
}
const rnd=n=>+n.toFixed(5),stats={},sites={}
const set=(id,p,mode,edges=[])=>{
 sites[id]=p.map(xz=>xz.map(rnd))
 stats[id]={mode,edges}
}
const frame=(x,z,degrees)=>{
 const t=degrees*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
 return {local:([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s],world:([u,v])=>[x+c*u-s*v,z+s*u+c*v]}
}
const median=a=>a.sort((x,y)=>x-y)[a.length>>1]
const mean=a=>a.reduce((n,v)=>n+v,0)/a.length
// Search normal to each seeded edge. Sample three independent bands of
// the wall, robust to local trees and roof plant. A single legible patch
// cannot reposition a facade. Unreadable edges keep the geometric prior.
function trace(world,axis,start,mid,span){
 const ray=(d,t)=>sample(world(axis?[t,start+d]:[start+d,t]))
 const scan=[]
 for(let n=-16;n<=16;n++){
   const d=n/4,zones=[[],[],[]]
   for(let j=0;j<45;j++){
     const t=mid+(j-22)*span*.01775
     const [a,b,c,e]=[-2.25,-1,1,2.25].map(r=>ray(d+r,t))
     if([a,b,c,e].some(v=>v==null))continue
     zones[Math.floor(j/15)].push(Math.max(-60,Math.min(60,(c+e-a-b)/2)))
   }
   const diffs=zones.filter(v=>v.length>=6).map(median)
   if(diffs.length<2||Math.min(...diffs)*Math.max(...diffs)<0)continue
   const strength=Math.abs(mean(diffs)),support=zones.flat().length/45
   scan.push({d,strength,support,score:strength*Math.sqrt(support)-1.85*Math.abs(d)})
 }
 const peak=scan.sort((a,b)=>b.score-a.score)[0]
 if(!peak||peak.strength<10||peak.support<.48||Math.abs(peak.d)===4)return [start,0]
 return [start+peak.d*Math.min(.85,peak.support*.86),1]
}
function block(id,degrees,minDepth=14.5){
 const p=raw[id],{world,local}=frame(mean(p.map(u=>u[0])),mean(p.map(u=>u[1])),degrees)
 const xy=p.map(local)
 const dims=[0,1].map(i=>{const q=xy.map(a=>a[i]).sort((a,b)=>a-b);return [mean(q.slice(0,2)),mean(q.slice(-2))]})
 const hits=[]
 const [[l,r],[a,b]]=dims.map(([lo,hi],ax)=>{
    const [m,n]=dims[1-ax]
    const [L,R]=[lo,hi].map(edge=>trace(world,ax,edge,(m+n)/2,n-m))
    hits.push(L[1],R[1])
    const half=Math.max(ax?minDepth/2:10,(R[0]-L[0])/2),mid=(L[0]+R[0])/2
    return [mid-half,mid+half]
 })
 set(id,[[l,a],[r,a],[r,b],[l,b]].map(world),'strip',hits)
}
// Parallel roofs in a compound use the same local bearing. These bearings
// come from the long roof runs and not the normal of a single digitized edge.
for(const id of [10,11,12])block(id,31.8)
for(const id of [45,46,47,48,49,50,51,52,53,54,55,56,57,112,113])block(id,-11.8,id===49?17.2:14.6)
for(const id of [...Array.from({length:20},(_,i)=>58+i),114])block(id,31.55)
block(109,-7.5,19)

// Roof breaklines traced by eye on the registered image. Stepped and
// recessed facades retain the surveyed/confirmed entrance axes and gaps.
// Small roof details are not new buildings. The curved Activity Centre,
// published west compounds, library and fitted clinic stay independent.
const simple=(id,l,r,a,b)=>set(id,[[l,a],[r,a],[r,b],[l,b]],'manual')
const wings=(id,p,x=0,z=0,t=0)=>set(id,p.map(frame(x,z,t).world),'wings')
simple(4,-105.1,-38.6,46.94,75.2)
simple(5,63.22,119.05,47.55,69.25)
simple(6,53.75,94.1,-15.7,19.3)
wings(8,[[-190,-41.8],[-160,-41.8],[-160,-1.52],[-108.095,-1.52],[-108.095,27.63],[-190,27.63]])
wings(9,[[-35.8,-177.8],[-35.8,-157.1],[-80.055,-157.1],[-80.055,-135.6],[-56.3,-135.6],[-56.3,-115.46],[-99.35,-115.46],[-99.35,-135.6],[-90.8,-135.6],[-90.8,-157.1],[-95.7,-157.1],[-95.7,-177.8]])
simple(13,-136.5,-100.28,-318.3,-251.91)
simple(14,-78.8,-31,-309.1,-245.27)
simple(15,-7.08,48.13,-290.5,-247.11)
wings(19,[[65.65,339.2],[112.45,339.2],[112.45,399.5],[41.2,399.5],[41.2,375.1],[65.65,375.1]])
// Wen Yu's diagonal end follows the south perimeter, not a missing corner.
set(20,[[145.9,445.05],[239.34,445.05],[273.1,471.18],[273.1,491.7],[145.9,491.7]],'angled')
wings(37,[[-58.6,84.2],[-38.365,84.2],[-38.365,176.2],[-120.1,176.2],[-120.1,149.7],[-113.2,149.7],[-113.2,124.96],[-115.25,124.96],[-115.25,97.4],[-58.6,97.4]])
wings(38,[[125.2758,97.4],[125.2758,176.2],[49.39988,176.2],[49.39988,84.2],[69.33,84.2],[69.33,97.4]])
wings(39,[[132.8,236.44],[132.8,264.03],[125.28,264.03],[125.28,275.67],[132.8,275.67],[132.8,301.2],[68.25,301.2],[68.25,282.45],[79.41,282.45],[79.41,258.6],[68.25,258.6],[68.25,235.31],[84.2,235.31],[84.2,236.44]])
simple(40,243.96,293.77,274.44,291.01)
wings(41,[[259.26,229.4],[312.66,229.4],[312.66,255.8],[298.14,255.8],[298.14,245.77],[259.26,245.77]])
simple(42,293.42,346.98,-45.97,8.68)
wings(44,[[26.45,-26.25],[26.45,-8.15],[-18.8,-8.15],[-18.8,9.42],[26.45,9.42],[26.45,27.2],[-30.2,27.2],[-30.2,-26.25]],382,-289,-11.8)
simple(101,244.66,318.26,178.21,194.41)
simple(102,298.86,349.28,132.44,148.38)
simple(103,298.86,349.28,86.22,102.09)
simple(104,262.8,325.9,42.5,58.1)
wings(105,[[-15.62,-34],[12.55,-34],[12.55,-25.42],[37.58,-25.42],[37.58,30.52],[-25.39,30.52],[-25.39,13.8],[-39.75,13.8],[-39.75,-22],[-15.62,-22]],476,-116,-9.35)
wings(106,[[378.45,-134.6],[412.4,-134.6],[412.4,-83.84],[353.39,-83.84],[353.39,-123.02],[378.45,-123.02]])
wings(115,[[225.73,319.34],[259.12,319.34],[259.12,325.03],[272.54,325.03],[272.54,338.33],[225.73,338.33]])
const result={sites}
fs.writeFileSync('src/footprints.json',JSON.stringify(result,null,1)+'\n')
const report=Object.entries(sites).map(([id,model])=>{
 const {mode,edges}=stats[id]
 return [id,mode,edges.length?edges.reduce((a,b)=>a+b):null]
})
const count=report.filter(p=>p[1]==='strip')
console.log({redrawn:report.length,strips:count.length,matched:count.reduce((a,p)=>a+p[2],0),weak:count.filter(p=>p[2]<2)})
fs.writeFileSync('地图资料/楼宇取边记录.json',JSON.stringify(stats,null,1)+'\n')
