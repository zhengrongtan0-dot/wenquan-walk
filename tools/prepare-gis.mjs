import fs from 'node:fs'
import sharp from 'sharp'
const source=['xjnu','road','point'].map(k=>JSON.parse(fs.readFileSync('地图资料/建模输入/'+k+'.json','utf8')).features)
const [polys,lines,pts]=source;
const center=pts.find(p=>p.id===4).geometry.coordinates;
const gate=pts.find(p=>p.id===1).geometry.coordinates;
const xDir=polys.find(p=>p.id===7).geometry.coordinates[0][0];
const axis=([x,y])=>{let d=Math.hypot(x,y);return [x/d,y/d]};
const right=axis(xDir[1].map((v,i)=>v-xDir[0][i])),forward=axis(gate.map((v,i)=>v-center[i]));
const det=right[0]*forward[1]-right[1]*forward[0];
function local([east,north]){
  const x=east-center[0],y=north-center[1],a=(x*forward[1]-y*forward[0])/det,b=(right[0]*y-right[1]*x)/det;
  return [a,b-19].map(v=>Math.round(v*100)/100)
}
const P={},R={},Q={};
for(const a of polys)P[a.id]=a.geometry.coordinates[0][0].slice(0,-1).map(local);
for(const a of lines)R[a.id]=a.geometry.coordinates[0].map(local);
for(const a of pts)Q[a.id]=local(a.geometry.coordinates);
const data={P,R,Q};
fs.writeFileSync('src/layout.json',JSON.stringify(data));fs.mkdirSync('地图资料',{recursive:true})
fs.writeFileSync('地图资料/坐标转换.json',JSON.stringify({source:'ESRI:102025',unit:'m',origin: center,axisRight:right,axisGate:forward,formula:'[E,N] = origin + x*axisRight + (z+19)*axisGate',det},null,2));
console.log(center,right,forward,det);
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1040 -650 2060 1410" width="2060" height="1410"><rect x="-1040" y="-650" width="2060" height="1410" fill="#f0f8ff"/>';
function path(arr,color,f='none',w=1){
  svg+='<polyline points="'+arr.map(v=>v.join(',')).join(' ')+'" stroke="'+color+'" fill="'+f+'" stroke-width="'+w+'"/>'
}
function label(x,y,t,c='#151518',s=14){svg+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="'+s+'" fill="'+c+'">'+t+'</text>'}
for(let k of [1,36,78,...Object.keys(P).map(Number).filter(k=>![1,36,78].includes(k))]){
 let arr=P[k],avg=[0,1].map(i=>arr.reduce((s,a)=>s+a[i],0)/arr.length);
 path([...arr,arr[0]],'#343222',k===1?'#f9f8db':k===36||k===78?'#cedcb8':'#ebc884');label(...avg,k)
}
for(let i=-1000;i<=900;i+=100){path([[i,-620],[i,680]],'#33333326');label(i,-626,i);label(i,710,i)}
for(let i=-600;i<=700;i+=100){path([[-1000,i],[931,i]],'#33333326');label(-1010,i,i);label(950,i,i)}
for(let [k,arr] of Object.entries(R)){path(arr,'#c95847',undefined,2.2);let t=arr.length>>1;label(...arr[t].map((v,i)=>(v+arr[t-1][i])*.5),k,'#a8422c',11)}
for(let [k,[x,z]] of Object.entries(Q)){svg+='<circle cx="'+x+'" cy="'+z+'" r="5" fill="blue"/>';label(x,z-9,'P'+k,'blue')}
let descr=a=>Object.entries(a).map(([n,p])=>n+' '+p.map(q=>q.map(Math.round).join(',')).join(' ')).join('\n');
fs.writeFileSync('.work/coords.txt',descr(P)+'\nROADS\n'+descr(R)+'\nANCHORS\n'+JSON.stringify(Q));
await sharp(Buffer.from(svg+'</svg>')).png().toFile('.work/vector.png')
