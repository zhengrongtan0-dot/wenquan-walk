import fs from 'node:fs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const {P,R}=read('src/layout.json'),{extra,links}=read('src/places.json'),sites={...P,...extra}
const inside=([x,z],P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){
 let [a,b]=P[i],[u,v]=P[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c
}return c}
const bad=[]
for(let [id,w,...a] of [...links,...(process.argv.includes('--base')?Object.entries(R).map(([id,a])=>['R'+id,5,...a]):[])]){
 let hits={}
 for(let j=1;j<a.length;j++){
   let [x,z]=a[j-1],[u,v]=a[j],d=Math.hypot(x-u,z-v)
   for(let t=0;t<=d;t+=1){
     let p=[x+(u-x)*t/d,z+(v-z)*t/d]
     for(let [k,pg] of Object.entries(sites)){
        if([22,43].includes(+k))continue;
        if(inside(p,pg)!=(k==='1')){hits[k]??=[];hits[k].push(p.map(Math.round))}
     }
   }
 }
 for(let [k,v] of Object.entries(hits)){
    if(+k===36||+k===78)continue
    bad.push([id,k,v.length,v[0],v.at(-1)])
 }
}
console.log(JSON.stringify(bad));if(bad.length)process.exitCode=1
